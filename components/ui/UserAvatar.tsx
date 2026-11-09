import React from 'react';
import { ImageStyle, StyleProp } from 'react-native';
import { Image } from 'expo-image';

// รูปเริ่มต้น 8 แบบ (สัตว์ 3D สีสด) ใช้เมื่อผู้ใช้ยังไม่ได้อัปโหลดรูปเอง
const DEFAULT_AVATARS = [
  require('../../assets/avatars/avatar-owl.png'),
  require('../../assets/avatars/avatar-fox.png'),
  require('../../assets/avatars/avatar-cat.png'),
  require('../../assets/avatars/avatar-bear.png'),
  require('../../assets/avatars/avatar-panda.png'),
  require('../../assets/avatars/avatar-rabbit.png'),
  require('../../assets/avatars/avatar-penguin.png'),
  require('../../assets/avatars/avatar-frog.png'),
];

// เลือกรูปจากรหัสผู้ใช้ — รหัสเดิมได้รูปเดิมเสมอ (ไม่ต้องเก็บอะไรในฐานข้อมูล)
function pickDefault(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return DEFAULT_AVATARS[h % DEFAULT_AVATARS.length];
}

type UserAvatarProps = {
  /** รูปที่ผู้ใช้อัปโหลดเอง (avatar_url) — ถ้าไม่มีจะใช้รูปเริ่มต้น */
  uri?: string | null;
  /** รหัสผู้ใช้ (user id) ใช้เลือกรูปเริ่มต้นให้คงที่ทุกหน้า */
  seed: string;
  size: number;
  transition?: number;
  style?: StyleProp<ImageStyle>;
};

export function UserAvatar({ uri, seed, size, transition = 0, style }: UserAvatarProps) {
  const fallback = pickDefault(seed);
  return (
    <Image
      source={uri ? { uri } : fallback}
      placeholder={uri ? fallback : undefined}
      style={[{ width: size, height: size, borderRadius: size / 2 }, style]}
      contentFit="cover"
      cachePolicy="memory-disk"
      transition={transition}
    />
  );
}
