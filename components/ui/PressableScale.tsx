import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { motion } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** ขนาดตอนกด (1 = ไม่ย่อ) ค่าเริ่มต้นมาจาก motion.pressScale */
  scaleTo?: number;
  /** สั่นเบาๆ ตอนกด (ปิดไว้เป็นค่าเริ่มต้น) */
  haptic?: boolean;
};

/**
 * Pressable ที่ย่อเล็กน้อยตอนกดแล้วเด้งกลับ
 * ถ้าผู้ใช้เปิด "ลดการเคลื่อนไหว" ในระบบ จะไม่มีแอนิเมชัน (ยังกดได้ปกติ)
 */
export function PressableScale({
  style,
  scaleTo = motion.pressScale,
  haptic = false,
  accessibilityRole = 'button',
  onPressIn,
  onPressOut,
  children,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const reduceMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      accessibilityRole={accessibilityRole}
      onPressIn={(e) => {
        if (!reduceMotion) scale.value = withSpring(scaleTo, motion.spring.press);
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reduceMotion) scale.value = withSpring(1, motion.spring.press);
        onPressOut?.(e);
      }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
