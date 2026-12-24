import React from 'react';
import { StyleSheet, Text as RNText, type TextProps } from 'react-native';
import { fonts } from '@/constants/theme';

// ฟอนต์ที่ฝังไว้แยกไฟล์ตามน้ำหนัก (Android ไม่เลือกน้ำหนักจาก fontWeight ให้ฟอนต์ที่โหลดเอง)
// จึงแปลง fontWeight เป็น fontFamily ที่ตรงกัน แทนการแก้ style ทีละจุดทั้งแอป
const FAMILY_BY_WEIGHT: Record<string, string> = {
  '500': fonts.semibold,
  '600': fonts.semibold,
  '700': fonts.bold,
  '800': fonts.bold,
  '900': fonts.bold,
  bold: fonts.bold,
};

export function Text({ style, ...rest }: TextProps) {
  const flat = StyleSheet.flatten(style);
  // shortcut: ข้อความที่ไม่กำหนดทั้งขนาด น้ำหนัก และฟอนต์ ถือว่าซ้อนอยู่ใน Text อื่น จึงปล่อยให้รับฟอนต์จากตัวแม่
  // ถ้าวันหลังเจอ Text ระดับบนสุดที่ไม่มี style ให้ใส่ typography.* ให้มัน
  if (!flat || (flat.fontWeight == null && flat.fontSize == null && flat.fontFamily == null)) {
    return <RNText style={style} {...rest} />;
  }
  const weight = String(flat.fontWeight);
  let fontFamily: string;
  if (flat.fontFamily === fonts.serif || flat.fontFamily === fonts.serifBold) {
    fontFamily = FAMILY_BY_WEIGHT[weight] === fonts.bold ? fonts.serifBold : flat.fontFamily;
  } else if (flat.fontFamily == null || flat.fontFamily === fonts.regular) {
    fontFamily = FAMILY_BY_WEIGHT[weight] ?? fonts.regular;
  } else {
    return <RNText style={style} {...rest} />; // ฟอนต์อื่นที่ตั้งไว้เอง (เช่น semibold) ใช้ตามนั้น
  }
  return <RNText {...rest} style={[style, { fontFamily, fontWeight: 'normal' }]} />;
}
