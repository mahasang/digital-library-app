import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { motion } from '@/constants/theme';

// จำนวนรายการแรกที่เลื่อนเข้าแบบไล่จังหวะ — รายการถัดไปแสดงทันที เพื่อไม่ให้กระตุกตอนเลื่อนรายการยาว
const MAX_ANIMATED = 8;

/**
 * ห่อรายการในลิสต์ให้ค่อยๆ เลื่อนขึ้นและจางเข้าทีละใบ (ไล่ตามลำดับ index)
 * เคารพการตั้งค่า "ลดการเคลื่อนไหว" ของระบบ
 */
export function StaggerItem({
  index,
  children,
  style,
}: {
  index: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  if (index >= MAX_ANIMATED) {
    return <Animated.View style={style}>{children}</Animated.View>;
  }
  return (
    <Animated.View
      entering={FadeInDown.delay(index * motion.stagger)
        .duration(motion.duration.base)
        .reduceMotion(ReduceMotion.System)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
