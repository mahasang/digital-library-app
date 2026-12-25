-- เลิกโชว์อีเมลในรายการความเห็น
--
-- get_comments() และ get_blog_comments() เป็น security definer ที่ anon เรียกได้
-- และคืน author_name = coalesce(full_name, email, 'ຜູ້ໃຊ້') ทำให้อีเมลของผู้ใช้
-- ที่ไม่ได้ตั้งชื่อโชว์ให้ทุกคนเห็น (รวมคนที่ไม่ได้ล็อกอิน)
-- ตอนนี้ใช้ชื่อถ้ามี ไม่มีก็แสดง 'ຜູ້ໃຊ້' แทน (ชื่อที่เป็นช่องว่างล้วนนับว่าไม่มีชื่อ)
-- คอลัมน์ที่คืนเหมือนเดิมทุกตัว แอปและเว็บไม่ต้องแก้

create or replace function public.get_comments(p_research_id uuid, p_limit integer default 20)
returns table(
  id uuid,
  content text,
  created_at timestamptz,
  user_id uuid,
  author_name text,
  author_avatar_url text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id, c.content, c.created_at, c.user_id,
    coalesce(nullif(btrim(p.full_name), ''), 'ຜູ້ໃຊ້') as author_name,
    p.avatar_url as author_avatar_url
  from public.comments c
  left join public.profiles p on p.id = c.user_id
  where c.research_id = p_research_id
  order by c.created_at desc
  limit p_limit;
$$;

create or replace function public.get_blog_comments(p_blog_post_id uuid, p_limit integer default 50)
returns table(
  id uuid,
  content text,
  created_at timestamptz,
  updated_at timestamptz,
  user_id uuid,
  author_name text,
  author_avatar_url text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id, c.content, c.created_at, c.updated_at, c.user_id,
    coalesce(nullif(btrim(p.full_name), ''), 'ຜູ້ໃຊ້') as author_name,
    p.avatar_url as author_avatar_url
  from public.comments c
  left join public.profiles p on p.id = c.user_id
  where c.blog_post_id = p_blog_post_id
  order by c.created_at asc
  limit p_limit;
$$;
