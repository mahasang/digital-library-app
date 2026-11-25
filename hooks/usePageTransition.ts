import { useCallback, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

// เอฟเฟกต์เบาๆ ตอนกดลูกศรเปลี่ยนหน้า PDF: หน้าใหม่เลื่อนเข้ามาจากทิศที่กดเล็กน้อยพร้อมจางเข้า
// ใช้ native driver (opacity + translateX) ครอบตัวอ่าน PDF โดยไม่แตะตัวอ่าน
// ข้ามเอฟเฟกต์ถ้าเปิดโหมดลดการเคลื่อนไหว
//
// ใช้: <Animated.View style={transitionStyle}> ครอบ <Pdf> แล้วเรียก playTransition(1) เมื่อไปหน้าถัดไป, (-1) เมื่อย้อนกลับ
export function usePageTransition() {
  const reduceMotion = useReducedMotion();
  const slideX = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  const playTransition = useCallback(
    (direction: 1 | -1) => {
      if (reduceMotion) return;
      slideX.stopAnimation();
      fade.stopAnimation();
      slideX.setValue(direction * 24);
      fade.setValue(0.6);
      Animated.parallel([
        Animated.timing(slideX, {
          toValue: 0,
          duration: 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    },
    [reduceMotion, slideX, fade]
  );

  const transitionStyle = {
    flex: 1,
    opacity: fade,
    transform: [{ translateX: slideX }],
  };

  return { playTransition, transitionStyle };
}
