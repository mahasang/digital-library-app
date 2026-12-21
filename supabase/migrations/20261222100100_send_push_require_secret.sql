-- send-push ต้องมี x-push-secret ทุกโหมดแล้ว (ดู supabase/functions/send-push/index.ts)
--
-- เดิมโหมดส่งรายคน (user_id) ไม่เช็คผู้เรียก ใครมี anon key ที่ฝังในแอปก็ส่ง push
-- ข้อความอะไรก็ได้หาผู้ใช้คนไหนก็ได้ ตอนนี้ send-push ปฏิเสธคำขอที่ไม่มี
-- x-push-secret ตรงกับ PUSH_BROADCAST_SECRET
--
-- trigger ที่เรียก send-push แบบรายคนจึงต้องส่ง secret ด้วย ใช้ Vault secret
-- ชุดเดียวกับ notify_on_new_blog_post ที่มีอยู่แล้ว:
--   send_push_secret   = ค่าเดียวกับ function secret PUSH_BROADCAST_SECRET
--   send_push_anon_key = anon key ของโปรเจกต์ (ผ่านด่าน verify_jwt ของ Edge Functions)
-- ถ้ายังไม่ได้ตั้ง Vault secret จะข้ามการส่ง push พร้อม WARNING และการ insert ยังสำเร็จ
--
-- notify_on_new_comment: เลิกใส่อีเมลของคนคอมเมนต์ในข้อความ push ด้วย
-- (เดิม coalesce(full_name, email, ...) ทำให้เจ้าของงานวิจัยเห็นอีเมลคนที่ไม่ได้ตั้งชื่อ)

create or replace function public.notify_on_new_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_author_id uuid;
  v_research_slug text;
  v_commenter_name text;
  v_secret text;
  v_anon_key text;
begin
  -- คอมเมนต์ของบทความ (blog) ไม่มี research_id — ไม่ต้องแจ้งเจ้าของงานวิจัย
  if new.research_id is null then
    return new;
  end if;

  select submitted_by, slug into v_author_id, v_research_slug
  from public.research_items where id = new.research_id;

  if v_author_id is null or v_author_id = new.user_id then
    return new;
  end if;

  select ds.decrypted_secret into v_secret
  from vault.decrypted_secrets ds where ds.name = 'send_push_secret' limit 1;
  select ds.decrypted_secret into v_anon_key
  from vault.decrypted_secrets ds where ds.name = 'send_push_anon_key' limit 1;

  if v_secret is null or v_anon_key is null then
    raise warning 'notify_on_new_comment: Vault secret send_push_secret / send_push_anon_key ไม่ครบ - ข้ามการส่ง push (comment %)', new.id;
    return new;
  end if;

  select coalesce(nullif(btrim(full_name), ''), 'ຜູ້ໃຊ້')
  into v_commenter_name
  from public.profiles where id = new.user_id;

  perform net.http_post(
    url := 'https://wpiaynjqnmqimcuhexaq.supabase.co/functions/v1/send-push'::text,
    body := jsonb_build_object(
      'type', 'new_comment',
      'title', 'ຄຳເຫັນໃໝ່',
      'body', coalesce(v_commenter_name, 'ຜູ້ໃຊ້') || ' ໄດ້ comment ໃນງານວິໄຈຂອງທ່ານ',
      'user_id', v_author_id,
      'data', jsonb_build_object('research_slug', v_research_slug)
    ),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_anon_key,
      'x-push-secret', v_secret
    )
  );

  return new;
exception when others then
  -- การแจ้งเตือนต้องไม่ทำให้การคอมเมนต์ล้มเหลว
  raise warning 'notify_on_new_comment ล้มเหลว (comment %): %', new.id, sqlerrm;
  return new;
end;
$$;

create or replace function public.notify_on_new_research()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_category_slug text;
  v_subscriber record;
  v_secret text;
  v_anon_key text;
begin
  select c.slug into v_category_slug
  from public.research_categories rc
  join public.categories c on c.id = rc.category_id
  where rc.research_id = new.id
  limit 1;

  if v_category_slug is null then
    return new;
  end if;

  select ds.decrypted_secret into v_secret
  from vault.decrypted_secrets ds where ds.name = 'send_push_secret' limit 1;
  select ds.decrypted_secret into v_anon_key
  from vault.decrypted_secrets ds where ds.name = 'send_push_anon_key' limit 1;

  if v_secret is null or v_anon_key is null then
    raise warning 'notify_on_new_research: Vault secret send_push_secret / send_push_anon_key ไม่ครบ - ข้ามการส่ง push (research %)', new.id;
    return new;
  end if;

  for v_subscriber in
    select cs.user_id
    from public.category_subscriptions cs
    join public.categories c on c.id = cs.category_id
    where c.slug = v_category_slug
      and cs.user_id != new.submitted_by
  loop
    perform net.http_post(
      url := 'https://wpiaynjqnmqimcuhexaq.supabase.co/functions/v1/send-push'::text,
      body := jsonb_build_object(
        'type', 'new_research',
        'title', 'ງານວິໄຈໃໝ່',
        'body', new.title_th || ' ໄດ້ຖືກເພີ່ມໃນໝວດທີ່ທ່ານຕິດຕາມ',
        'user_id', v_subscriber.user_id,
        'data', jsonb_build_object('research_slug', new.slug)
      ),
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || v_anon_key,
        'x-push-secret', v_secret
      )
    );
  end loop;

  return new;
exception when others then
  -- การแจ้งเตือนต้องไม่ทำให้การเผยแพร่งานวิจัยล้มเหลว
  raise warning 'notify_on_new_research ล้มเหลว (research %): %', new.id, sqlerrm;
  return new;
end;
$$;
