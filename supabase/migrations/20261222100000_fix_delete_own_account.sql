-- แก้ delete_own_account(): ผู้ใช้ที่เคยคอมเมนต์หรือให้ดาวลบบัญชีไม่ได้
--
-- ของเดิมพยายาม "anonymize" ด้วย UPDATE comments/ratings SET user_id = NULL
-- แต่ comments.user_id และ ratings.user_id เป็น NOT NULL ทั้งคู่ คำสั่งจึง error
-- และ rollback การลบบัญชีทั้งหมด (คนที่ไม่เคยคอมเมนต์/ให้ดาวเท่านั้นที่ลบได้)
--
-- ทั้งสองตารางมี FK ไป auth.users แบบ ON DELETE CASCADE อยู่แล้ว แปลว่า schema
-- ตั้งใจให้ข้อมูลเหล่านี้หายไปพร้อมบัญชี จึงลบตรงๆ แทนการ set null
-- (ความเห็นและคะแนนของบัญชีที่ถูกลบจะหายไป ค่าเฉลี่ยดาวคำนวณใหม่เองจากแถวที่เหลือ)

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'not authenticated';
  end if;

  -- ความเห็นและคะแนนของผู้ใช้ (ทั้งงานวิจัยและบทความ)
  delete from public.comments where user_id = v_user_id;
  delete from public.ratings where user_id = v_user_id;

  -- ข้อมูลส่วนตัว
  delete from public.favorites where user_id = v_user_id;
  delete from public.reading_history where user_id = v_user_id;
  delete from public.notification_preferences where user_id = v_user_id;
  delete from public.notifications where user_id = v_user_id;
  delete from public.profiles where id = v_user_id;

  -- บัญชี auth (ตารางอื่นที่อ้างถึงจะ cascade / set null ตาม FK)
  delete from auth.users where id = v_user_id;
end;
$$;

-- ต้องล็อกอินก่อนถึงจะเรียกได้ (ในฟังก์ชันเช็ค auth.uid() อยู่แล้ว แต่ไม่ต้องเปิดให้ anon)
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
