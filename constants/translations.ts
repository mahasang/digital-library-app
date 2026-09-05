export type AppLanguage = "lo" | "th" | "en" | "vi";

export const translations = {
  // ── Navigation / Tabs ──
  tab_home: { lo: "ຫນ້າທຳອິດ", th: "หน้าแรก", en: "Home", vi: "Trang chủ" },
  tab_shelf: {
    lo: "ຊັ້ນຫນັງສື",
    th: "ชั้นหนังสือ",
    en: "Shelf",
    vi: "Kệ sách",
  },
  tab_favorites: {
    lo: "ລາຍການທີ່ມັກ",
    th: "รายการโปรด",
    en: "Favorites",
    vi: "Yêu thích",
  },
  tab_settings: { lo: "ຕັ້ງຄ່າ", th: "ตั้งค่า", en: "Settings", vi: "Cài đặt" },
  tab_contact: { lo: "ຕິດຕໍ່", th: "ติดต่อ", en: "Contact", vi: "Liên hệ" },
  cancel: { lo: "ຍົກເລີກ", th: "ยกเลิก", en: "Cancel", vi: "Hủy" },
  done: { lo: "ສຳເລັດ", th: "เสร็จสิ้น", en: "Done", vi: "Xong" },

  // ── Home ──
  home_greeting: {
    lo: "ສະບາຍດີ 👋",
    th: "สวัสดี 👋",
    en: "Hello 👋",
    vi: "Xin chào 👋",
  },
  home_title: {
    lo: "ຫ້ອງສະໝຸດດິຈິຕອນ",
    th: "ห้องสมุดดิจิทัล",
    en: "Digital Library",
    vi: "Thư viện số",
  },
  home_welcome: {
    lo: "ຍິນດີຕ້ອນຮັບ 👋",
    th: "ยินดีต้อนรับ 👋",
    en: "Welcome 👋",
    vi: "Chào mừng 👋",
  },
  home_search_btn: {
    lo: "ຄົ້ນຫາງານວິໄຈ →",
    th: "ค้นหางานวิจัย →",
    en: "Search Research →",
    vi: "Tìm kiếm →",
  },
  home_popular: {
    lo: "ລາຍການຍອດນິຍົມ",
    th: "รายการยอดนิยม",
    en: "Popular",
    vi: "Phổ biến",
  },
  home_latest: {
    lo: "ງານວິໄຈລ່າສຸດ",
    th: "งานวิจัยล่าสุด",
    en: "Latest",
    vi: "Mới nhất",
  },
  home_see_more: {
    lo: "ເບິ່ງເພີ່ມເຕີມ →",
    th: "ดูเพิ่มเติม →",
    en: "See more →",
    vi: "Xem thêm →",
  },
  stat_research: {
    lo: "ງານວິໄຈ",
    th: "งานวิจัย",
    en: "Research",
    vi: "Nghiên cứu",
  },
  stat_category: {
    lo: "ຫມວດຫມູ່",
    th: "หมวดหมู่",
    en: "Categories",
    vi: "Danh mục",
  },
  stat_org: { lo: "ຫນ່ວຍງານ", th: "หน่วยงาน", en: "Orgs", vi: "Đơn vị" },

  // ── Shelf ──
  shelf_title: {
    lo: "ຊັ້ນຫນັງສື",
    th: "ชั้นหนังสือ",
    en: "Shelf",
    vi: "Kệ sách",
  },
  shelf_search: { lo: "ຄົ້ນຫາ", th: "ค้นหา", en: "Search", vi: "Tìm kiếm" },
  shelf_featured: {
    lo: "ຫນັງສືໂດດເດັ່ນ",
    th: "หนังสือโดดเด่น",
    en: "Featured",
    vi: "Nổi bật",
  },
  shelf_all: { lo: "ທັງໝົດ", th: "ทั้งหมด", en: "All", vi: "Tất cả" },
  shelf_see_all: {
    lo: "ເບິ່ງທັງໝົດ →",
    th: "ดูทั้งหมด →",
    en: "See all →",
    vi: "Xem tất cả →",
  },
  shelf_empty: {
    lo: "ບໍ່ພົບງານວິໄຈ",
    th: "ไม่พบงานวิจัย",
    en: "No research found",
    vi: "Không tìm thấy",
  },

  // ── Search ──
  search_placeholder: {
    lo: "ຄົ້ນຫາງານວິໄຈ...",
    th: "ค้นหางานวิจัย...",
    en: "Search research...",
    vi: "Tìm kiếm...",
  },
  search_result: {
    lo: "ຜົນການຄົ້ນຫາ",
    th: "ผลการค้นหา",
    en: "Results",
    vi: "Kết quả",
  },
  search_items: { lo: "ລາຍການ", th: "รายการ", en: "items", vi: "mục" },
  search_page: { lo: "ໜ້າ", th: "หน้า", en: "Page", vi: "Trang" },
  search_empty: {
    lo: "ບໍ່ພົບງານວິໄຈ",
    th: "ไม่พบงานวิจัย",
    en: "No results found",
    vi: "Không có kết quả",
  },
  search_all: { lo: "ທັງໝົດ", th: "ทั้งหมด", en: "All", vi: "Tất cả" },
  filter_title: { lo: "ຕົວກອງ", th: "ตัวกรอง", en: "Filters", vi: "Bộ lọc" },
  filter_sort: { lo: "ຮຽງຕາມ", th: "เรียงตาม", en: "Sort by", vi: "Sắp xếp" },
  filter_access: {
    lo: "ລະດັບການເຂົ້າເຖິງ",
    th: "ระดับการเข้าถึง",
    en: "Access level",
    vi: "Cấp truy cập",
  },
  filter_year: {
    lo: "ຊ່ວງປີ (ຄ.ສ.)",
    th: "ช่วงปี (ค.ศ.)",
    en: "Year range",
    vi: "Năm",
  },
  filter_apply: { lo: "ນຳໃຊ້", th: "นำใช้", en: "Apply", vi: "Áp dụng" },
  filter_reset: {
    lo: "ລ້າງຕົວກອງ",
    th: "ล้างตัวกรอง",
    en: "Reset",
    vi: "Đặt lại",
  },
  filter_latest: { lo: "ລ່າສຸດ", th: "ล่าสุด", en: "Latest", vi: "Mới nhất" },
  filter_popular: {
    lo: "ຍອດນິຍົມ",
    th: "ยอดนิยม",
    en: "Popular",
    vi: "Phổ biến",
  },
  filter_downloads: {
    lo: "ດາວໂຫລດ",
    th: "ดาวน์โหลด",
    en: "Downloads",
    vi: "Tải về",
  },
  filter_public: {
    lo: "ສາທາລະນະ",
    th: "สาธารณะ",
    en: "Public",
    vi: "Công khai",
  },
  filter_readonly: {
    lo: "ອ່ານໄດ້",
    th: "อ่านได้",
    en: "Read only",
    vi: "Chỉ đọc",
  },
  filter_meta: {
    lo: "ຂໍ້ມູນດ່ວນ",
    th: "ข้อมูลด่วน",
    en: "Metadata only",
    vi: "Chỉ metadata",
  },
  year_from: { lo: "ຈາກປີ", th: "จากปี", en: "From year", vi: "Từ năm" },
  year_to: { lo: "ຫາປີ", th: "ถึงปี", en: "To year", vi: "Đến năm" },

  // ── Research Detail ──
  detail_title: {
    lo: "ລາຍລະອຽດ",
    th: "รายละเอียด",
    en: "Detail",
    vi: "Chi tiết",
  },
  detail_org: {
    lo: "ໜ່ວຍງານ",
    th: "หน่วยงาน",
    en: "Organization",
    vi: "Tổ chức",
  },
  detail_author: {
    lo: "ຜູ້ວິໄຈ",
    th: "ผู้วิจัย",
    en: "Author(s)",
    vi: "Tác giả",
  },
  detail_abstract: {
    lo: "ບົດຄັດຫຍໍ້",
    th: "บทคัดย่อ",
    en: "Abstract",
    vi: "Tóm tắt",
  },
  detail_keywords: {
    lo: "ຄຳສຳຄັນ",
    th: "คำสำคัญ",
    en: "Keywords",
    vi: "Từ khóa",
  },
  detail_related: {
    lo: "ງານວິໄຈທີ່ກ່ຽວຂ້ອງ",
    th: "งานวิจัยที่เกี่ยวข้อง",
    en: "Related research",
    vi: "Liên quan",
  },
  detail_read_pdf: {
    lo: "ອ່ານ PDF ອອນລາຍ",
    th: "อ่าน PDF ออนไลน์",
    en: "Read PDF Online",
    vi: "Đọc PDF",
  },
  detail_not_found: {
    lo: "ບໍ່ພົບງານວິໄຈ",
    th: "ไม่พบงานวิจัย",
    en: "Research not found",
    vi: "Không tìm thấy",
  },
  detail_views: { lo: "ເທື່ອ", th: "ครั้ง", en: "views", vi: "lượt" },
  rating_label: {
    lo: "ໃຫ້ຄະແນນ:",
    th: "ให้คะแนน:",
    en: "Rate this:",
    vi: "Đánh giá:",
  },
  rating_login: {
    lo: "ເຂົ້າສູ່ລະບົບເພື່ອໃຫ້ຄະແນນ",
    th: "เข้าสู่ระบบเพื่อให้คะแนน",
    en: "Login to rate",
    vi: "Đăng nhập để đánh giá",
  },
  rating_count: { lo: "ຄະແນນ", th: "คะแนน", en: "ratings", vi: "đánh giá" },
  comment_title: {
    lo: "ຄຳເຫັນ",
    th: "ความคิดเห็น",
    en: "Comments",
    vi: "Bình luận",
  },
  comment_placeholder: {
    lo: "ຂຽນຄຳເຫັນ...",
    th: "เขียนความคิดเห็น...",
    en: "Write a comment...",
    vi: "Viết bình luận...",
  },
  comment_login: {
    lo: "ເຂົ້າສູ່ລະບົບເພື່ອຄຳເຫັນ",
    th: "เข้าสู่ระบบเพื่อแสดงความเห็น",
    en: "Login to comment",
    vi: "Đăng nhập để bình luận",
  },
  comment_empty: {
    lo: "ຍັງບໍ່ມີຄຳເຫັນ",
    th: "ยังไม่มีความคิดเห็น",
    en: "No comments yet",
    vi: "Chưa có bình luận",
  },

  // ── Auth ──
  login_title: {
    lo: "ເຂົ້າສູ່ລະບົບ",
    th: "เข้าสู่ระบบ",
    en: "Sign In",
    vi: "Đăng nhập",
  },
  login_subtitle: {
    lo: "ເຂົ້າສູ່ລະບົບເພື່ອເຂົ້າເຖິງງານວິໄຈ",
    th: "เข้าสู่ระบบเพื่อเข้าถึงงานวิจัย",
    en: "Sign in to access research",
    vi: "Đăng nhập để truy cập",
  },
  login_btn: {
    lo: "ເຂົ້າສູ່ລະບົບ",
    th: "เข้าสู่ระบบ",
    en: "Sign In",
    vi: "Đăng nhập",
  },
  login_no_account: {
    lo: "ຍັງບໍ່ມີບັນຊີ? ສະໝັກສະມາຊິກ",
    th: "ยังไม่มีบัญชี? สมัครสมาชิก",
    en: "Don't have an account? Register",
    vi: "Chưa có tài khoản? Đăng ký",
  },
  login_forgot: {
    lo: "ລືມລະຫັດຜ່ານ?",
    th: "ลืมรหัสผ่าน?",
    en: "Forgot password?",
    vi: "Quên mật khẩu?",
  },
  login_fail: {
    lo: "ເຂົ້າສູ່ລະບົບບໍ່ສຳເລັດ",
    th: "เข้าสู่ระบบไม่สำเร็จ",
    en: "Sign in failed",
    vi: "Đăng nhập thất bại",
  },
  login_wrong_pw: {
    lo: "ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ",
    th: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
    en: "Invalid email or password",
    vi: "Email hoặc mật khẩu không đúng",
  },
  register_title: {
    lo: "ສະໝັກສະມາຊິກ",
    th: "สมัครสมาชิก",
    en: "Register",
    vi: "Đăng ký",
  },
  register_subtitle: {
    lo: "ສະໝັກສະມາຊິກເພື່ອເຂົ້າເຖິງງານວິໄຈ ແລະ ຟີເຈີເພີ່ມເຕີມ",
    th: "สมัครสมาชิกเพื่อเข้าถึงงานวิจัยและฟีเจอร์เพิ่มเติม",
    en: "Register to access research and more features",
    vi: "Đăng ký để truy cập nghiên cứu",
  },
  register_btn: {
    lo: "ສະໝັກສະມາຊິກ",
    th: "สมัครสมาชิก",
    en: "Register",
    vi: "Đăng ký",
  },
  register_has_account: {
    lo: "ມີບັນຊີຢູ່ແລ້ວ? ເຂົ້າສູ່ລະບົບ",
    th: "มีบัญชีอยู่แล้ว? เข้าสู่ระบบ",
    en: "Already have an account? Sign in",
    vi: "Đã có tài khoản? Đăng nhập",
  },
  register_success: {
    lo: "ສະໝັກສະມາຊິກສຳເລັດ",
    th: "สมัครสมาชิกสำเร็จ",
    en: "Registration successful",
    vi: "Đăng ký thành công",
  },
  register_verify: {
    lo: "ກະລຸນາກວດສອບອີເມວຂອງທ່ານເພື່ອຢືນຢັນບັນຊີ",
    th: "กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี",
    en: "Please check your email to verify your account",
    vi: "Vui lòng kiểm tra email để xác nhận tài khoản",
  },
  register_fail: {
    lo: "ສະໝັກສະມາຊິກບໍ່ສຳເລັດ",
    th: "สมัครสมาชิกไม่สำเร็จ",
    en: "Registration failed",
    vi: "Đăng ký thất bại",
  },

  // ── Form fields ──
  field_email: { lo: "ອີເມວ", th: "อีเมล", en: "Email", vi: "Email" },
  field_password: {
    lo: "ລະຫັດຜ່ານ",
    th: "รหัสผ่าน",
    en: "Password",
    vi: "Mật khẩu",
  },
  field_confirm_pw: {
    lo: "ຢືນຢັນລະຫັດຜ່ານ",
    th: "ยืนยันรหัสผ่าน",
    en: "Confirm password",
    vi: "Xác nhận mật khẩu",
  },
  field_fullname: {
    lo: "ຊື່ເຕັມ",
    th: "ชื่อเต็ม",
    en: "Full name",
    vi: "Họ và tên",
  },
  field_org: {
    lo: "ໜ່ວຍງານ",
    th: "หน่วยงาน",
    en: "Organization",
    vi: "Tổ chức",
  },
  field_phone: {
    lo: "ເບີໂທລະສັບ",
    th: "เบอร์โทรศัพท์",
    en: "Phone number",
    vi: "Số điện thoại",
  },
  field_phone_placeholder: {
    lo: "20 12345678",
    th: "0812345678",
    en: "20 12345678",
    vi: "84 12345678",
  },
  field_dob: {
    lo: "ວັນເດືອນປີເກີດ",
    th: "วันเกิด",
    en: "Date of birth",
    vi: "Ngày sinh",
  },
  field_dob_placeholder: {
    lo: "ເລືອກວັນເດືອນປີ",
    th: "เลือกวันเกิด",
    en: "Select date",
    vi: "Chọn ngày",
  },
  field_address: { lo: "ທີ່ຢູ່", th: "ที่อยู่", en: "Address", vi: "Địa chỉ" },

  // ── Validation ──
  val_email_required: {
    lo: "ກະລຸນາປ້ອນອີເມວ",
    th: "กรุณากรอกอีเมล",
    en: "Please enter email",
    vi: "Vui lòng nhập email",
  },
  val_email_invalid: {
    lo: "ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ",
    th: "รูปแบบอีเมลไม่ถูกต้อง",
    en: "Invalid email format",
    vi: "Email không hợp lệ",
  },
  val_pw_required: {
    lo: "ກະລຸນາປ້ອນລະຫັດຜ່ານ",
    th: "กรุณากรอกรหัสผ่าน",
    en: "Please enter password",
    vi: "Vui lòng nhập mật khẩu",
  },
  val_pw_short: {
    lo: "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 8 ຕົວອັກສອນ",
    th: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร",
    en: "Password must be at least 8 characters",
    vi: "Mật khẩu tối thiểu 8 ký tự",
  },
  val_pw_mismatch: {
    lo: "ລະຫັດຜ່ານບໍ່ຕົງກັນ",
    th: "รหัสผ่านไม่ตรงกัน",
    en: "Passwords do not match",
    vi: "Mật khẩu không khớp",
  },

  // ── Account / Settings ──
  account_title: {
    lo: "ບັນຊີຂອງຂ້ອຍ",
    th: "บัญชีของฉัน",
    en: "My Account",
    vi: "Tài khoản",
  },
  account_guest: {
    lo: "ຍັງບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ",
    th: "ยังไม่ได้เข้าสู่ระบบ",
    en: "Not signed in",
    vi: "Chưa đăng nhập",
  },
  account_guest_sub: {
    lo: "ເຂົ້າສູ່ລະບົບເພື່ອເຂົ້າເຖິງລາຍການທີ່ມັກ ແລະ ປະຫວັດການອ່ານ",
    th: "เข้าสู่ระบบเพื่อเข้าถึงรายการโปรดและประวัติการอ่าน",
    en: "Sign in to access favorites and reading history",
    vi: "Đăng nhập để xem yêu thích và lịch sử",
  },
  account_history: {
    lo: "ປະຫວັດການອ່ານ",
    th: "ประวัติการอ่าน",
    en: "Reading history",
    vi: "Lịch sử đọc",
  },
  account_theme: {
    lo: "ຮູບແບບສີ",
    th: "รูปแบบสี",
    en: "Theme",
    vi: "Giao diện",
  },
  account_language: { lo: "ພາສາ", th: "ภาษา", en: "Language", vi: "Ngôn ngữ" },
  account_logout: {
    lo: "ອອກຈາກລະບົບ",
    th: "ออกจากระบบ",
    en: "Sign out",
    vi: "Đăng xuất",
  },
  account_logout_q: {
    lo: "ທ່ານຕ້ອງການອອກຈາກລະບົບບໍ?",
    th: "ต้องการออกจากระบบไหม?",
    en: "Sign out?",
    vi: "Bạn muốn đăng xuất?",
  },
  account_edit: {
    lo: "ແກ້ໄຂໂປຣໄຟລ",
    th: "แก้ไขโปรไฟล์",
    en: "Edit profile",
    vi: "Sửa hồ sơ",
  },
  account_change_pw: {
    lo: "ປ່ຽນລະຫັດຜ່ານ",
    th: "เปลี่ยนรหัสผ่าน",
    en: "Change password",
    vi: "Đổi mật khẩu",
  },
  account_save: { lo: "ບັນທຶກ", th: "บันทึก", en: "Save", vi: "Lưu" },
  account_avatar_permission: {
    lo: "ກະລຸນາອະນຸຍາດເຂົ້າເຖິງຮູບພາບ",
    th: "กรุณาอนุญาตให้เข้าถึงรูปภาพ",
    en: "Please allow photo library access",
    vi: "Vui lòng cho phép truy cập thư viện ảnh",
  },
  account_avatar_error: {
    lo: "ອັບໂຫລດຮູບໂປຣໄຟລ໌ບໍ່ສຳເລັດ",
    th: "อัปโหลดรูปโปรไฟล์ไม่สำเร็จ",
    en: "Failed to upload avatar",
    vi: "Tải ảnh đại diện lên thất bại",
  },
  account_no_name: {
    lo: "ບໍ່ລະບຸຊື່",
    th: "ไม่ระบุชื่อ",
    en: "No name",
    vi: "Chưa đặt tên",
  },
  pw_current: {
    lo: "ລະຫັດຜ່ານປັດຈຸບັນ",
    th: "รหัสผ่านปัจจุบัน",
    en: "Current password",
    vi: "Mật khẩu hiện tại",
  },
  pw_new: {
    lo: "ລະຫັດຜ່ານໃໝ່",
    th: "รหัสผ่านใหม่",
    en: "New password",
    vi: "Mật khẩu mới",
  },
  pw_confirm: {
    lo: "ຢືນຢັນລະຫັດຜ່ານໃໝ່",
    th: "ยืนยันรหัสผ่านใหม่",
    en: "Confirm new password",
    vi: "Xác nhận mật khẩu mới",
  },
  pw_min8: {
    lo: "ຢ່າງໜ້ອຍ 8 ຕົວອັກສອນ",
    th: "อย่างน้อย 8 ตัวอักษร",
    en: "At least 8 characters",
    vi: "Ít nhất 8 ký tự",
  },
  pw_confirm_label: {
    lo: "ຢືນຢັນລະຫັດຜ່ານ",
    th: "ยืนยันรหัสผ่าน",
    en: "Confirm password",
    vi: "Xác nhận mật khẩu",
  },

  // ── Favorites ──
  fav_empty_title: {
    lo: "ຍັງບໍ່ມີລາຍການທີ່ມັກ",
    th: "ยังไม่มีรายการโปรด",
    en: "No favorites yet",
    vi: "Chưa có yêu thích",
  },
  fav_empty_text: {
    lo: "ກົດ ❤️ ໃນໜ້າລາຍລະອຽດ ເພື່ອບັນທຶກ",
    th: "กด ❤️ ในหน้ารายละเอียด เพื่อบันทึก",
    en: "Tap ❤️ on a research to save",
    vi: "Nhấn ❤️ để lưu nghiên cứu",
  },
  fav_search: {
    lo: "ຄົ້ນຫາງານວິໄຈ",
    th: "ค้นหางานวิจัย",
    en: "Search research",
    vi: "Tìm nghiên cứu",
  },
  fav_login: {
    lo: "ເຂົ້າສູ່ລະບົບກ່ອນ",
    th: "เข้าสู่ระบบก่อน",
    en: "Please sign in",
    vi: "Vui lòng đăng nhập",
  },
  fav_login_text: {
    lo: "ເຂົ້າສູ່ລະບົບເພື່ອເບິ່ງລາຍການທີ່ມັກ",
    th: "เข้าสู่ระบบเพื่อดูรายการโปรด",
    en: "Sign in to view favorites",
    vi: "Đăng nhập để xem yêu thích",
  },
  fav_items: { lo: "ລາຍການ", th: "รายการ", en: "items", vi: "mục" },
  fav_sort_latest: { lo: "ລ່າສຸດ", th: "ล่าสุด", en: "Latest", vi: "Mới nhất" },
  fav_sort_name: { lo: "ຊື່", th: "ชื่อ", en: "Name", vi: "Tên" },
  fav_sort_by: {
    lo: "ຮຽງຕາມ:",
    th: "เรียงตาม:",
    en: "Sort by:",
    vi: "Sắp xếp:",
  },
  fav_remove: { lo: "ລຶບອອກ", th: "ลบออก", en: "Remove", vi: "Xóa" },
  fav_remove_q: {
    lo: "ທ່ານຕ້ອງການລຶບອອກຈາກລາຍການທີ່ມັກບໍ?",
    th: "ต้องการลบออกจากรายการโปรด?",
    en: "Remove from favorites?",
    vi: "Xóa khỏi yêu thích?",
  },

  // ── History ──
  history_title: {
    lo: "ປະຫວັດການອ່ານ",
    th: "ประวัติการอ่าน",
    en: "Reading History",
    vi: "Lịch sử đọc",
  },
  history_clear: {
    lo: "ລົບທັງໝົດ",
    th: "ลบทั้งหมด",
    en: "Clear all",
    vi: "Xóa tất cả",
  },
  history_clear_q: {
    lo: "ທ່ານຕ້ອງການລົບປະຫວັດການອ່ານທັງໝົດບໍ?",
    th: "ต้องการลบประวัติการอ่านทั้งหมด?",
    en: "Clear all reading history?",
    vi: "Xóa toàn bộ lịch sử đọc?",
  },
  history_empty_title: {
    lo: "ຍັງບໍ່ມີປະຫວັດການອ່ານ",
    th: "ยังไม่มีประวัติการอ่าน",
    en: "No reading history",
    vi: "Chưa có lịch sử đọc",
  },
  history_empty_text: {
    lo: "ງານວິໄຈທີ່ທ່ານເປີດອ່ານຈະຖືກບັນທຶກໄວ້ທີ່ນີ້",
    th: "งานวิจัยที่คุณเปิดอ่านจะถูกบันทึกไว้ที่นี่",
    en: "Research you read will appear here",
    vi: "Nghiên cứu bạn đọc sẽ xuất hiện ở đây",
  },
  history_remove_q: {
    lo: "ທ່ານຕ້ອງການລຶບອອກຈາກປະຫວັດການອ່ານບໍ?",
    th: "ต้องการลบออกจากประวัติการอ่าน?",
    en: "Remove from history?",
    vi: "Xóa khỏi lịch sử?",
  },
  today: { lo: "ມື້ນີ້", th: "วันนี้", en: "Today", vi: "Hôm nay" },
  yesterday: { lo: "ມື້ວານ", th: "เมื่อวาน", en: "Yesterday", vi: "Hôm qua" },
  before: {
    lo: "ກ່ອນໜ້ານີ້",
    th: "ก่อนหน้านี้",
    en: "Earlier",
    vi: "Trước đó",
  },

  // ── Notifications ──
  notif_title: {
    lo: "ການແຈ້ງເຕືອນ",
    th: "การแจ้งเตือน",
    en: "Notifications",
    vi: "Thông báo",
  },
  notif_mark_all: {
    lo: "ອ່ານທັງໝົດ",
    th: "อ่านทั้งหมด",
    en: "Mark all read",
    vi: "Đánh dấu đã đọc",
  },
  notif_empty: {
    lo: "ບໍ່ມີການແຈ້ງເຕືອນ",
    th: "ไม่มีการแจ้งเตือน",
    en: "No notifications",
    vi: "Không có thông báo",
  },
  notif_login: {
    lo: "ເຂົ້າສູ່ລະບົບເພື່ອເບິ່ງການແຈ້ງເຕືອນ",
    th: "เข้าสู่ระบบเพื่อดูการแจ้งเตือน",
    en: "Sign in to view notifications",
    vi: "Đăng nhập để xem thông báo",
  },

  // ── Common ──
  common_back: { lo: "ກັບໄປ", th: "กลับไป", en: "Go back", vi: "Quay lại" },
  common_cancel: { lo: "ຍົກເລີກ", th: "ยกเลิก", en: "Cancel", vi: "Hủy" },
  common_ok: { lo: "ຕົກລົງ", th: "ตกลง", en: "OK", vi: "OK" },
  common_delete: { lo: "ລຶບ", th: "ลบ", en: "Delete", vi: "Xóa" },
  common_error: { lo: "ຜິດພາດ", th: "ผิดพลาด", en: "Error", vi: "Lỗi" },
  common_success: {
    lo: "ສຳເລັດ",
    th: "สำเร็จ",
    en: "Success",
    vi: "Thành công",
  },
  common_loading: {
    lo: "ກຳລັງໂຫລດ...",
    th: "กำลังโหลด...",
    en: "Loading...",
    vi: "Đang tải...",
  },
  common_pdf_loading: {
    lo: "ກຳລັງໂຫລດ PDF...",
    th: "กำลังโหลด PDF...",
    en: "Loading PDF...",
    vi: "Đang tải PDF...",
  },
  common_pdf_error: {
    lo: "ບໍ່ສາມາດໂຫລດ PDF ໄດ້",
    th: "ไม่สามารถโหลด PDF ได้",
    en: "Cannot load PDF",
    vi: "Không thể tải PDF",
  },
  common_pdf_retry: { lo: "ລອງໃໝ່", th: "ลองใหม่", en: "Retry", vi: "Thử lại" },
  common_forgot_msg: {
    lo: "ກະລຸນາຕິດຕໍ່ຜູ້ດູແລລະບົບ ຫຼື ສົ່ງອີເມວ info@digitallibrary.la",
    th: "กรุณาติดต่อผู้ดูแลระบบหรือส่งอีเมล info@digitallibrary.la",
    en: "Please contact admin or email info@digitallibrary.la",
    vi: "Vui lòng liên hệ quản trị viên",
  },
  common_no_user: {
    lo: "ບໍ່ພົບຂໍ້ມູນຜູ້ໃຊ້",
    th: "ไม่พบข้อมูลผู้ใช้",
    en: "User not found",
    vi: "Không tìm thấy người dùng",
  },
  common_save_error: {
    lo: "ບໍ່ສາມາດບັນທຶກໂປຣໄຟລໄດ້",
    th: "ไม่สามารถบันทึกโปรไฟล์ได้",
    en: "Cannot save profile",
    vi: "Không thể lưu hồ sơ",
  },
  common_pw_error: {
    lo: "ບໍ່ສາມາດປ່ຽນລະຫັດຜ່ານໄດ້",
    th: "ไม่สามารถเปลี่ยนรหัสผ่านได้",
    en: "Cannot change password",
    vi: "Không thể đổi mật khẩu",
  },
  common_auth_error: {
    lo: "ບໍ່ສາມາດຢືນຢັນຕົວຕົນໄດ້",
    th: "ไม่สามารถยืนยันตัวตนได้",
    en: "Cannot verify identity",
    vi: "Không thể xác thực",
  },
  common_pw_changed: {
    lo: "ປ່ຽນລະຫັດຜ່ານສຳເລັດ",
    th: "เปลี่ยนรหัสผ่านสำเร็จ",
    en: "Password changed successfully",
    vi: "Đổi mật khẩu thành công",
  },
  common_pw_wrong: {
    lo: "ລະຫັດຜ່ານປັດຈຸບັນບໍ່ຖືກຕ້ອງ",
    th: "รหัสผ่านปัจจุบันไม่ถูกต้อง",
    en: "Current password is incorrect",
    vi: "Mật khẩu hiện tại không đúng",
  },
  common_pw_req: {
    lo: "ກະລຸນາປ້ອນລະຫັດຜ່ານປັດຈຸບັນ",
    th: "กรุณากรอกรหัสผ่านปัจจุบัน",
    en: "Please enter current password",
    vi: "Vui lòng nhập mật khẩu hiện tại",
  },
  common_comment_error: {
    lo: "ບໍ່ສາມາດສົ່ງຄຳເຫັນໄດ້",
    th: "ไม่สามารถส่งความคิดเห็นได้",
    en: "Cannot send comment",
    vi: "Không thể gửi bình luận",
  },
  common_rating_error: {
    lo: "ບໍ່ສາມາດບັນທຶກຄະແນນໄດ້",
    th: "ไม่สามารถบันทึกคะแนนได้",
    en: "Cannot save rating",
    vi: "Không thể lưu đánh giá",
  },

  // ── Contact ──
  contact_title: {
    lo: "ຕິດຕໍ່ເຮົາ",
    th: "ติดต่อเรา",
    en: "Contact Us",
    vi: "Liên hệ chúng tôi",
  },
  contact_sub: {
    lo: "ມີຄຳຖາມຫຼືຕ້ອງການຊ່ວຍເຫຼືອ?",
    th: "มีคำถามหรือต้องการความช่วยเหลือ?",
    en: "Have questions or need help?",
    vi: "Có câu hỏi hoặc cần hỗ trợ?",
  },
  contact_channels: {
    lo: "ຊ່ອງທາງຕິດຕໍ່",
    th: "ช่องทางติดต่อ",
    en: "Contact channels",
    vi: "Kênh liên hệ",
  },
  contact_hours: {
    lo: "ເວລາເຮັດວຽກ",
    th: "เวลาทำการ",
    en: "Working hours",
    vi: "Giờ làm việc",
  },
  contact_location: {
    lo: "ທີ່ຕັ້ງ",
    th: "ที่ตั้ง",
    en: "Location",
    vi: "Địa chỉ",
  },
  contact_open_map: {
    lo: "ເປີດໃນແຜນທີ່ →",
    th: "เปิดในแผนที่ →",
    en: "Open in maps →",
    vi: "Mở bản đồ →",
  },
  contact_vientiane: {
    lo: "ວຽງຈັນ, ສປປ ລາວ",
    th: "เวียงจันทน์, สปป.ลาว",
    en: "Vientiane, Lao PDR",
    vi: "Viêng Chăn, CHDCND Lào",
  },
  contact_email: { lo: "ອີເມວ", th: "อีเมล", en: "Email", vi: "Email" },
  contact_phone: {
    lo: "ໂທລະສັບ",
    th: "โทรศัพท์",
    en: "Phone",
    vi: "Điện thoại",
  },
  contact_website: {
    lo: "ເວັບໄຊ",
    th: "เว็บไซต์",
    en: "Website",
    vi: "Website",
  },
  hours_mon_fri: {
    lo: "ຈັນ – ສຸກ",
    th: "จันทร์ – ศุกร์",
    en: "Mon – Fri",
    vi: "Thứ 2 – Thứ 6",
  },
  hours_sat: { lo: "ເສົາ", th: "เสาร์", en: "Saturday", vi: "Thứ 7" },
  hours_sun: { lo: "ອາທິດ", th: "อาทิตย์", en: "Sunday", vi: "Chủ nhật" },
  hours_closed: { lo: "ປິດ", th: "ปิด", en: "Closed", vi: "Đóng cửa" },

  // ── Google Sign-In ──
  login_google: {
    lo: "ເຂົ້າສູ່ລະບົບດ້ວຍ Google",
    th: "เข้าสู่ระบบด้วย Google",
    en: "Continue with Google",
    vi: "Đăng nhập với Google",
  },
  login_or: { lo: "ຫຼື", th: "หรือ", en: "or", vi: "hoặc" },

  // ── Email confirmation deep link ──
  auth_verifying: {
    lo: "ກຳລັງກວດສອບ...",
    th: "กำลังตรวจสอบ...",
    en: "Verifying...",
    vi: "Đang xác minh...",
  },
  auth_verified: {
    lo: "ຢືນຢັນສຳເລັດ",
    th: "ยืนยันสำเร็จ",
    en: "Verified!",
    vi: "Xác nhận thành công!",
  },
  auth_verify_failed: {
    lo: "ການຢືນຢັນລົ້ມເຫລວ",
    th: "การยืนยันล้มเหลว",
    en: "Verification failed",
    vi: "Xác nhận thất bại",
  },
  auth_email_confirmed: {
    lo: "ຢືນຢັນອີເມວສຳເລັດ ກະລຸນາເຂົ້າສູ່ລະບົບ",
    th: "ยืนยันอีเมลสำเร็จ กรุณาเข้าสู่ระบบ",
    en: "Email confirmed. Please sign in.",
    vi: "Xác nhận email thành công. Vui lòng đăng nhập.",
  },

  // ── About / Settings menu ──
  settings_privacy: {
    lo: "ນະໂຍບາຍຄວາມເປັນສ່ວນຕົວ",
    th: "นโยบายความเป็นส่วนตัว",
    en: "Privacy Policy",
    vi: "Chính sách bảo mật",
  },
  settings_terms: {
    lo: "ເງື່ອນໄຂການໃຊ້ງານ",
    th: "เงื่อนไขการใช้งาน",
    en: "Terms of Service",
    vi: "Điều khoản sử dụng",
  },
  settings_rate: {
    lo: "ໃຫ້ຄະແນນແອັບ",
    th: "ให้คะแนนแอป",
    en: "Rate the app",
    vi: "Đánh giá ứng dụng",
  },
  settings_bug: {
    lo: "ລາຍງານບັນຫາ",
    th: "รายงานปัญหา",
    en: "Report a bug",
    vi: "Báo lỗi",
  },
  settings_version: {
    lo: "ເວີຊັນແອັບ",
    th: "เวอร์ชันแอป",
    en: "App version",
    vi: "Phiên bản",
  },
  settings_about: {
    lo: "ກ່ຽວກັບ",
    th: "เกี่ยวกับ",
    en: "About",
    vi: "Giới thiệu",
  },

  // ── Register Google Sign-In ──
  register_google: {
    lo: "ສະໝັກດ້ວຍ Google",
    th: "สมัครด้วย Google",
    en: "Continue with Google",
    vi: "Đăng ký với Google",
  },

  // ── Forgot Password ──
  forgot_title:      { lo: 'ລືມລະຫັດຜ່ານ',           th: 'ลืมรหัสผ่าน',          en: 'Forgot password',        vi: 'Quên mật khẩu' },
  forgot_sub:        { lo: 'ປ້ອນອີເມວເພື່ອຮັບລິ້ງລີເຊັດ', th: 'กรอกอีเมลเพื่อรับลิงก์รีเซ็ต', en: 'Enter your email to receive a reset link', vi: 'Nhập email để nhận link đặt lại' },
  forgot_btn:        { lo: 'ສົ່ງລິ້ງລີເຊັດ',          th: 'ส่งลิงก์รีเซ็ต',        en: 'Send reset link',        vi: 'Gửi link đặt lại' },
  forgot_sent_title: { lo: 'ສົ່ງອີເມວສຳເລັດ',          th: 'ส่งอีเมลสำเร็จ',        en: 'Email sent',             vi: 'Đã gửi email' },
  forgot_sent_sub:   { lo: 'ກວດສອບອີເມວຂອງທ່ານ ແລະ ກົດລິ້ງລີເຊັດລະຫັດຜ່ານ', th: 'ตรวจสอบอีเมลและคลิกลิงก์รีเซ็ต', en: 'Check your email and click the reset link', vi: 'Kiểm tra email và nhấn link đặt lại' },

  // ── Push notification preferences ──
  notif_settings:     { lo: 'ການຕັ້ງຄ່າການແຈ້ງເຕືອນ', th: 'การตั้งค่าการแจ้งเตือน', en: 'Notification settings', vi: 'Cài đặt thông báo' },
  notif_new_research: { lo: 'ງານວິໄຈໃໝ່ໃນໝວດທີ່ຕິດຕາມ', th: 'งานวิจัยใหม่ในหมวดที่ติดตาม', en: 'New research in followed categories', vi: 'Nghiên cứu mới trong danh mục theo dõi' },
  notif_comment:      { lo: 'ມີຄຳເຫັນໃໝ່',              th: 'มีความคิดเห็นใหม่',        en: 'New comments',                       vi: 'Bình luận mới' },
  notif_system:       { lo: 'ແຈ້ງເຕືອນຈາກລະບົບ',        th: 'แจ้งเตือนจากระบบ',         en: 'System notifications',               vi: 'Thông báo hệ thống' },

  // ── Delete Account ──
  account_delete:      { lo: 'ລຶບບັນຊີ',                    th: 'ลบบัญชี',                  en: 'Delete account',              vi: 'Xóa tài khoản' },
  account_delete_q:    { lo: 'ທ່ານຕ້ອງການລຶບບັນຊີບໍ?',        th: 'ต้องการลบบัญชีใช่ไหม?',     en: 'Delete your account?',        vi: 'Xóa tài khoản?' },
  account_delete_warn: { lo: 'ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້ ຂໍ້ມູນທັງໝົດຂອງທ່ານຈະຖືກລຶບ', th: 'การดำเนินการนี้ไม่สามารถยกเลิกได้ ข้อมูลทั้งหมดจะถูกลบ', en: 'This cannot be undone. All your data will be deleted.', vi: 'Không thể hoàn tác. Tất cả dữ liệu sẽ bị xóa.' },
} as const;

export type TranslationKey = keyof typeof translations;
