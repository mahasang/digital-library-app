import { supabase } from './supabase';

export type ResearchItem = {
  id: string;
  slug: string;
  title_th: string;
  title_en: string | null;
  year: number;
  abstract: string | null;
  cover_image: string | null;
  access_level: string;
  status: string;
  views: number;
  downloads: number;
  published_at: string | null;
  organizations: { name_th: string } | null;
  research_authors: {
    author_order: number;
    authors: {
      name: string;
      organization_name: string | null;
    } | null;
  }[];
  research_categories: {
    categories: { slug: string; name_th: string; name_en: string | null } | null;
  }[];
  research_keywords: {
    keywords: { keyword: string } | null;
  }[];
};

export const RESEARCH_SELECT = `
  id, slug, title_th, title_en, year, abstract,
  cover_image, access_level, status, views, downloads, published_at,
  organizations ( name_th ),
  research_authors ( author_order, authors ( name, organization_name ) ),
  research_categories ( categories ( slug, name_th, name_en ) ),
  research_keywords ( keywords ( keyword ) )
`;

// เหมือน RESEARCH_SELECT แต่ join research_categories/categories แบบ !inner —
// จำเป็นสำหรับ .eq('research_categories.categories.slug', ...): ถ้าไม่ใช้ !inner
// PostgREST จะแค่ทำให้ embedded resource ที่ไม่ตรง category เป็น null แต่ไม่กรองแถวนอกออก
// (research_categories เป็นความสัมพันธ์ many จาก research_items จึงต้องระบุ !inner ทั้งสองชั้น)
const RESEARCH_SELECT_BY_CATEGORY = RESEARCH_SELECT.replace(
  'research_categories ( categories ( slug, name_th, name_en ) )',
  'research_categories!inner ( categories!inner ( slug, name_th, name_en ) )'
);

export async function getPublicResearch(params: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  sort?: 'latest' | 'views' | 'downloads';
  yearFrom?: number;
  yearTo?: number;
  accessLevel?: string;
}) {
  const {
    search = '', category = '', page = 1, limit = 20, sort = 'latest',
    yearFrom, yearTo, accessLevel = '',
  } = params;
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const orderCol = sort === 'views' ? 'views' : sort === 'downloads' ? 'downloads' : 'published_at';

  let query = supabase
    .from('research_items')
    .select(category ? RESEARCH_SELECT_BY_CATEGORY : RESEARCH_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .in('access_level', ['public', 'read_only', 'metadata_only'])
    .order(orderCol, { ascending: false })
    .range(from, to);

  if (search) {
    query = query.or(`title_th.ilike.%${search}%,title_en.ilike.%${search}%,abstract.ilike.%${search}%`);
  }

  if (category) {
    query = query.eq('research_categories.categories.slug', category);
  }

  if (accessLevel) {
    query = query.eq('access_level', accessLevel);
  }
  if (yearFrom) {
    query = query.gte('year', yearFrom);
  }
  if (yearTo) {
    query = query.lte('year', yearTo);
  }

  const { data, error, count } = await query;
  if (error) return { data: [], count: 0 };
  return { data: data as unknown as ResearchItem[], count: count ?? 0 };
}

export async function getResearchBySlug(slug: string) {
  const { data, error } = await supabase
    .from('research_items')
    .select(RESEARCH_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error) return null;
  return data as unknown as ResearchItem;
}

// ที่อยู่เว็บที่ให้บริการ endpoint ขอลิงก์ PDF (ไม่ใช่ความลับ) — ตั้งค่าทับได้ด้วย
// EXPO_PUBLIC_WEB_URL เช่นตอนทดสอบกับเว็บที่รันในเครื่อง
const WEB_BASE_URL = (
  process.env.EXPO_PUBLIC_WEB_URL || 'https://digital-library-sls.vercel.app'
).replace(/\/+$/, '');

const PDF_URL_TIMEOUT_MS = 15000;

export type PdfUrlErrorCode =
  | 'unauthorized'
  | 'read_not_allowed'
  | 'not_found'
  | 'scan_pending'
  | 'rate_limited'
  | 'unavailable'
  | 'network';

export type PdfUrlResult =
  | { ok: true; url: string }
  | { ok: false; code: PdfUrlErrorCode };

const KNOWN_PDF_ERRORS: readonly PdfUrlErrorCode[] = [
  'unauthorized',
  'read_not_allowed',
  'not_found',
  'scan_pending',
  'rate_limited',
  'unavailable',
];

function pdfErrorCodeFrom(status: number, bodyError: unknown): PdfUrlErrorCode {
  if (
    typeof bodyError === 'string' &&
    (KNOWN_PDF_ERRORS as readonly string[]).includes(bodyError)
  ) {
    return bodyError as PdfUrlErrorCode;
  }
  // ไม่มี code ที่รู้จัก (เช่น เว็บยังไม่ได้ deploy endpoint นี้ หรือโดน proxy ตอบ)
  // ไม่เดาว่าเป็น not_found/ไม่มีสิทธิ์ — บอกผู้ใช้ว่าบริการใช้งานไม่ได้ชั่วคราว
  if (status === 401) return 'unauthorized';
  if (status === 429) return 'rate_limited';
  return 'unavailable';
}

/**
 * ขอลิงก์อ่าน PDF จากเว็บ — เซิร์ฟเวอร์ตรวจสิทธิ์ (ระดับการเข้าถึง, สิทธิ์ที่
 * อนุมัติรายบุคคล, สถานะสแกนไฟล์) แล้วสร้าง Signed URL อายุสั้นให้ แอปไม่ได้สร้าง
 * ลิงก์เองจาก Storage อีกต่อไป (สมาชิกทั่วไปอ่านจาก Storage ตรงๆ ไม่ได้ตาม RLS)
 */
export async function getResearchPdfUrl(slug: string): Promise<PdfUrlResult> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) return { ok: false, code: 'unauthorized' };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PDF_URL_TIMEOUT_MS);
  try {
    const response = await fetch(
      `${WEB_BASE_URL}/api/mobile/research/${encodeURIComponent(slug)}/read-url`,
      {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      }
    );
    const body: { url?: unknown; error?: unknown } | null = await response
      .json()
      .catch(() => null);

    if (response.ok && typeof body?.url === 'string' && body.url) {
      return { ok: true, url: body.url };
    }
    return { ok: false, code: pdfErrorCodeFrom(response.status, body?.error) };
  } catch {
    return { ok: false, code: 'network' };
  } finally {
    clearTimeout(timer);
  }
}

export async function getResearchStats() {
  const [researchCount, categoryCount, orgCount] = await Promise.all([
    supabase.from('research_items').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('organizations').select('id', { count: 'exact', head: true }),
  ]);

  return {
    research: researchCount.count ?? 0,
    categories: categoryCount.count ?? 0,
    organizations: orgCount.count ?? 0,
  };
}
