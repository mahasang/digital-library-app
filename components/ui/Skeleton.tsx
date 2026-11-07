import { useEffect } from 'react';
import { View, StyleSheet, ViewStyle, LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/constants/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  style?: ViewStyle;
  borderRadius?: number;
}

/**
 * บล็อกโครงร่างระหว่างโหลด: มีแถบแสงวิ่งผ่าน (shimmer) ทำงานบน UI thread
 * และหยุดเมื่อ component ถูกถอดออก; ถ้าผู้ใช้เปิด "ลดการเคลื่อนไหว" จะเป็นบล็อกนิ่ง
 */
export function Skeleton({ width = '100%', height = 16, style, borderRadius = radius.sm }: SkeletonProps) {
  const { colors, isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const blockWidth = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = 0;
    progress.value = withRepeat(
      withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );
    return () => cancelAnimation(progress);
  }, [progress, reduceMotion]);

  const sweepStyle = useAnimatedStyle(() => ({
    width: blockWidth.value,
    transform: [{ translateX: (progress.value * 2 - 1) * blockWidth.value }],
  }));

  function onLayout(e: LayoutChangeEvent) {
    blockWidth.value = e.nativeEvent.layout.width;
  }

  const clear = 'rgba(255,255,255,0)';
  const highlight = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.65)';

  return (
    <View
      onLayout={onLayout}
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.border,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {!reduceMotion && (
        <Animated.View pointerEvents="none" style={[skStyles.sweep, sweepStyle]}>
          <LinearGradient
            colors={[clear, highlight, clear]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}

export function ResearchCardSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[skStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Skeleton width={80} height={110} borderRadius={0} />
      <View style={skStyles.content}>
        <Skeleton height={16} width="90%" />
        <Skeleton height={12} width="60%" style={{ marginTop: 6 }} />
        <Skeleton height={12} width="40%" style={{ marginTop: 6 }} />
        <View style={skStyles.meta}>
          <Skeleton height={10} width={40} />
          <Skeleton height={10} width={60} />
        </View>
      </View>
    </View>
  );
}

const skStyles = StyleSheet.create({
  sweep: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  card: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    padding: 12,
    gap: 4,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
});
