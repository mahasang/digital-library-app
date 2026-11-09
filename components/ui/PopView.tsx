import React, { useEffect, useRef } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { motion } from '@/constants/theme';

type PopViewProps = {
  /** เพิ่มค่านี้ทุกครั้งที่ต้องการให้เด้ง (เช่น นับครั้งที่กดถูกใจ) — ค่าเปลี่ยนเท่านั้นถึงจะเด้ง ตอนเปิดหน้าไม่เด้ง */
  trigger: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** ขนาดสูงสุดตอนเด้ง */
  scaleTo?: number;
};

/**
 * ห่อไอคอน/ปุ่มให้ขยายเด้งสั้นๆ เป็นรางวัลหลังกดสำเร็จ (เช่น หัวใจถูกใจ)
 * ถ้าผู้ใช้เปิด "ลดการเคลื่อนไหว" ในระบบ จะไม่เด้ง
 */
export function PopView({ trigger, children, style, scaleTo = 1.3 }: PopViewProps) {
  const scale = useSharedValue(1);
  const reduceMotion = useReducedMotion();
  const prevTrigger = useRef(trigger);

  useEffect(() => {
    if (prevTrigger.current === trigger) return;
    prevTrigger.current = trigger;
    if (reduceMotion) return;
    scale.value = withSequence(
      withSpring(scaleTo, motion.spring.press),
      withSpring(1, motion.spring.soft),
    );
  }, [trigger, reduceMotion, scaleTo, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
