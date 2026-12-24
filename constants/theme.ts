// สีอิงจาก design tokens ของเว็บ (digital-library/app/globals.css):
// พื้นหลังโทนกระดาษ + indigo (โหมดสว่าง), โทนน้ำเงินเข้ม (โหมดมืด)
// โหมดมืด: primary เป็นสีอ่อนเพื่อให้ตัวอักษร/ไอคอนอ่านออก (contrast) ส่วน text.inverse เป็นสีเข้ม
// สำหรับตัวอักษรบนปุ่ม primary — สถานะ error/success/warning คงค่าเดิมของแอป

// แนวดีไซน์ "ห้องสมุดอบอุ่น" (แบบ B): พื้นสีกระดาษ เขียวเข้ม + ทอง
// โหมดมืด: primary เป็นสีเขียวอ่อนเพื่อให้ตัวอักษร/ไอคอนอ่านออก ส่วน text.inverse เป็นสีเข้ม
// สำหรับตัวอักษรบนปุ่ม primary — accent (ทอง) ใช้กับดาวคะแนนและจุดเน้นเล็ก ๆ

export const colors = {
  background: '#F6F1E7',
  surface: '#FBF7EF',
  primary: '#1F4D3A',
  primaryLight: '#E4EBE1',
  primaryDark: '#123326',
  accent: '#A8841A',
  onAccent: '#2B2418', // ตัวอักษรบนพื้นทอง
  text: {
    primary: '#2B2418',
    secondary: '#5E5038',
    muted: '#76674D',
    inverse: '#FBF7EF',
  },
  border: '#E3D8C4',
  error: '#C0392B',
  success: '#2E7D4F',
  warning: '#B7791F',
  // แบนเนอร์หน้าแรก: เขียวเกือบทึบ
  heroGradient: ['#1F4D3A', '#173D2D'] as readonly [string, string],
};

export const darkColors = {
  background: '#14120E',
  surface: '#1E1B15',
  primary: '#8FC2A6',
  primaryLight: '#24332B',
  primaryDark: '#5E9C7D',
  accent: '#D9B74A',
  onAccent: '#2B2418',
  text: {
    primary: '#F1EADC',
    secondary: '#C9BFA9',
    muted: '#9E937C',
    inverse: '#14120E',
  },
  border: '#352F25',
  error: '#EF6F5E',
  success: '#5CBF85',
  warning: '#E0A84A',
  heroGradient: ['#24332B', '#1A2620'] as readonly [string, string],
};

// ฟอนต์ลาวที่ฝังในแอป (assets/fonts, โหลดใน app/_layout.tsx) — ชื่อตรงกับคีย์ที่ useFonts ลงทะเบียน
// ภาษาไทย/เวียดนาม/อังกฤษที่ฟอนต์ไม่มี Android จะใช้ฟอนต์ระบบแทนเอง
export const fonts = {
  regular: 'NotoSansLao',
  semibold: 'NotoSansLao-SemiBold',
  bold: 'NotoSansLao-Bold',
  serif: 'NotoSerifLao-SemiBold',
  serifBold: 'NotoSerifLao-Bold',
};

export const spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};

export const radius = {
  sm: 6, md: 10, lg: 14, xl: 18, full: 9999,
};

// lineHeight ≈ 1.6 เท่าของ fontSize เพื่อไม่ให้สระ/วรรณยุกต์ลาวและไทยถูกตัด
// หัวข้อใช้ Noto Serif Lao (มีเชิง) เนื้อหาใช้ Noto Sans Lao — น้ำหนักอยู่ในชื่อฟอนต์ จึงไม่ใส่ fontWeight
export const typography = {
  h1: { fontSize: 28, fontFamily: fonts.serifBold, lineHeight: 44 },
  h2: { fontSize: 22, fontFamily: fonts.serifBold, lineHeight: 35 },
  h3: { fontSize: 18, fontFamily: fonts.serif, lineHeight: 29 },
  body: { fontSize: 16, fontFamily: fonts.regular, lineHeight: 26 },
  bodySmall: { fontSize: 14, fontFamily: fonts.regular, lineHeight: 22 },
  caption: { fontSize: 12, fontFamily: fonts.regular, lineHeight: 19 },
  label: { fontSize: 14, fontFamily: fonts.semibold, lineHeight: 22 },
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
