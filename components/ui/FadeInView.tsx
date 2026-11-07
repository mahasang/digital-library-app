import { useEffect } from 'react';
import { ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated';
import { motion } from '@/constants/theme';

export function FadeInView({
  children, delay = 0, style,
}: { children: React.ReactNode; delay?: number; style?: ViewStyle }) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  const translateY = useSharedValue(reduceMotion ? 0 : 20);

  useEffect(() => {
    // ผู้ใช้เปิด "ลดการเคลื่อนไหว": แสดงทันที ไม่มีแอนิเมชัน
    if (reduceMotion) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }
    const timer = setTimeout(() => {
      opacity.value = withTiming(1, { duration: motion.duration.base });
      translateY.value = withTiming(0, { duration: motion.duration.base });
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, opacity, translateY, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
