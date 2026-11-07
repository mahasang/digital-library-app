// สีอิงจาก design tokens ของเว็บ (digital-library/app/globals.css):
// พื้นหลังโทนกระดาษ + indigo (โหมดสว่าง), โทนน้ำเงินเข้ม (โหมดมืด)
// โหมดมืด: primary เป็นสีอ่อนเพื่อให้ตัวอักษร/ไอคอนอ่านออก (contrast) ส่วน text.inverse เป็นสีเข้ม
// สำหรับตัวอักษรบนปุ่ม primary — สถานะ error/success/warning คงค่าเดิมของแอป

export const colors = {
  background: '#F5F2ED',
  surface: '#FDFCFA',
  primary: '#2D4A8C',
  primaryLight: '#E8EDF8',
  primaryDark: '#1E3363',
  text: {
    primary: '#1A2235',
    secondary: '#4A5568',
    muted: '#7A8599',
    inverse: '#FFFFFF',
  },
  border: '#DDD8CF',
  error: '#ef4444',
  success: '#22c55e',
  warning: '#f59e0b',
  // ไล่สีของ hero banner หน้าแรก
  heroGradient: ['#2D4A8C', '#1E3363'] as readonly [string, string],
};

export const darkColors = {
  background: '#0D1525',
  surface: '#141E30',
  primary: '#7F9AD9',
  primaryLight: '#1A2A4A',
  primaryDark: '#4A6FC4',
  text: {
    primary: '#EEF1F8',
    secondary: '#AAB4CC',
    muted: '#7986A6',
    inverse: '#0D1525',
  },
  border: '#283554',
  error: '#ef4444',
  success: '#22c55e',
  warning: '#f59e0b',
  heroGradient: ['#24375C', '#0D1525'] as readonly [string, string],
};

export const spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 24, full: 9999,
};

// lineHeight ≈ 1.5 เท่าของ fontSize เพื่อไม่ให้สระ/วรรณยุกต์ลาวและไทยถูกตัด (เว็บใช้ 1.5 สำหรับลาวเช่นกัน)
export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 42 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 33 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 27 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
  label: { fontSize: 14, fontWeight: '600' as const, lineHeight: 21 },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
};

// ค่ากลางของ motion — ใช้ร่วมกันทุก component เพื่อให้จังหวะการเคลื่อนไหวเป็นชุดเดียวกัน
export const motion = {
  duration: { fast: 150, base: 300, slow: 450 },
  spring: {
    press: { damping: 18, stiffness: 320, mass: 0.6 },
    soft: { damping: 20, stiffness: 180, mass: 1 },
  },
  pressScale: 0.97,
  stagger: 60,
};
