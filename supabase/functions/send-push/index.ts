import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

interface PushPayload {
  type: 'new_research' | 'new_comment' | 'new_blog' | 'system';
  title: string;
  body: string;
  data?: Record<string, string>;
  // ส่งให้ user คนเดียว
  user_id?: string;
  // หรือส่งให้ทุกคน
  broadcast?: boolean;
}

interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  sound?: 'default';
  badge?: number;
  channelId?: string;
}

// type -> คอลัมน์ตั้งค่าใน notification_preferences
const PREF_KEYS = {
  new_research: 'new_research_push_enabled',
  new_comment: 'comment_push_enabled',
  new_blog: 'new_blog_push_enabled',
  system: 'system_push_enabled',
} as const;

// PostgREST คืนสูงสุด 1000 แถวต่อคำขอ — อ่านเป็นหน้าเพื่อไม่ให้ broadcast ตกหล่น
const PAGE_SIZE = 1000;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// เทียบสตริงแบบเวลาคงที่ กัน timing attack กับ x-push-secret
function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  }
  return diff === 0;
}

serve(async (req) => {
  // CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const payload = (await req.json().catch(() => null)) as PushPayload | null;
    if (
      !payload ||
      typeof payload.type !== 'string' || !Object.hasOwn(PREF_KEYS, payload.type) ||
      typeof payload.title !== 'string' || !payload.title.trim() ||
      typeof payload.body !== 'string' || !payload.body.trim()
    ) {
      return jsonResponse({ error: 'invalid payload' }, 400);
    }
    const { type, title, body, data, user_id, broadcast } = payload;

    // ทุกโหมด (broadcast และส่งรายคน) ต้องมี x-push-secret ตรงกับ PUSH_BROADCAST_SECRET
    // ผู้เรียกที่ถูกต้องมีแค่ฝั่งเซิร์ฟเวอร์ (trigger ใน DB อ่าน secret จาก Vault)
    // anon key ที่ฝังในแอปผ่าน verify_jwt ได้ จึงใช้ JWT ยืนยันตัวตนผู้ส่งไม่ได้
    // ไม่ได้ตั้งค่า secret ไว้ = ปฏิเสธทุกคำขอ
    const expected = Deno.env.get('PUSH_BROADCAST_SECRET') ?? '';
    const provided = req.headers.get('x-push-secret') ?? '';
    if (!expected || !safeEqual(provided, expected)) {
      return jsonResponse({ error: 'forbidden' }, 403);
    }

    // ดึง push tokens
    let tokens: string[] = [];

    if (broadcast) {
      // broadcast ส่งถึงผู้ใช้ทุกคน
      const prefKey = PREF_KEYS[type];

      // ผู้ใช้ที่ "ปิด" การแจ้งเตือนชนิดนี้ไว้ — ไม่มีแถวตั้งค่า = ยังเปิดอยู่
      // (ตรงกับโหมดรายคนและหน้าตั้งค่าในแอป) อ่านค่าตั้งค่าไม่ได้ = ล้มเหลวโดยไม่ส่ง
      const optedOut = new Set<string>();
      for (let from = 0; ; from += PAGE_SIZE) {
        const { data: rows, error } = await supabase
          .from('notification_preferences')
          .select('user_id')
          .eq(prefKey, false)
          .order('user_id')
          .range(from, from + PAGE_SIZE - 1);
        if (error) throw new Error(`read notification_preferences failed: ${error.message}`);
        for (const r of rows ?? []) optedOut.add(r.user_id as string);
        if (!rows || rows.length < PAGE_SIZE) break;
      }

      const tokenSet = new Set<string>();
      for (let from = 0; ; from += PAGE_SIZE) {
        const { data: rows, error } = await supabase
          .from('profiles')
          .select('id, push_token')
          .not('push_token', 'is', null)
          .order('id')
          .range(from, from + PAGE_SIZE - 1);
        if (error) throw new Error(`read profiles failed: ${error.message}`);
        for (const p of rows ?? []) {
          if (p.push_token && !optedOut.has(p.id as string)) {
            tokenSet.add(p.push_token as string);
          }
        }
        if (!rows || rows.length < PAGE_SIZE) break;
      }
      tokens = [...tokenSet];
    } else if (user_id) {
      // ส่งให้ user คนเดียว
      const prefKey = PREF_KEYS[type];

      // ตรวจสอบ preference
      const { data: pref } = await supabase
        .from('notification_preferences')
        .select(prefKey)
        .eq('user_id', user_id)
        .single();

      // ถ้าไม่มี row หรือเปิดอยู่ → ส่ง
      const isEnabled = !pref || pref[prefKey] !== false;

      if (isEnabled) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('push_token')
          .eq('id', user_id)
          .single();

        if (profile?.push_token) {
          tokens = [profile.push_token];
        }
      }
    }

    if (tokens.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: 'No tokens' }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // สร้าง messages
    const messages: ExpoPushMessage[] = tokens
      .filter(token => token.startsWith('ExponentPushToken['))
      .map(token => ({
        to: token,
        title,
        body,
        data: data ?? {},
        sound: 'default',
        channelId: 'default',
      }));

    if (messages.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: 'No valid Expo tokens' }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ส่งไปยัง Expo Push API (batch สูงสุด 100 ต่อครั้ง)
    const chunks: ExpoPushMessage[][] = [];
    for (let i = 0; i < messages.length; i += 100) {
      chunks.push(messages.slice(i, i + 100));
    }

    let totalSent = 0;
    for (const chunk of chunks) {
      const response = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(chunk),
      });

      if (response.ok) {
        totalSent += chunk.length;
      }
    }

    // บันทึกใน notifications table
    if (user_id && totalSent > 0) {
      await supabase.from('notifications').insert({
        user_id,
        title,
        message: body,
        type: type === 'new_comment' ? 'info' : type === 'new_research' ? 'success' : 'info',
        research_id: data?.research_id ?? null,
      });
    }

    return new Response(
      JSON.stringify({ sent: totalSent, tokens: tokens.length }),
      { headers: { 'Content-Type': 'application/json' } },
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
});
