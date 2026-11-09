import { useRef, useState } from 'react';
import { Animated, type LayoutChangeEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

// ตอนลบแถวที่ปัดลบ: หลังการ์ดเลื่อนออกแล้ว ให้ความสูงหดเหลือ 0 + จางหาย
// เพื่อให้แถวล่างค่อยๆ เลื่อนขึ้น (ไม่กระโดด) แล้วค่อยเรียก onRemove จริง
// ข้ามส่วนหดถ้าเปิดโหมดลดการเคลื่อนไหว (ย้ายมาจาก favorites.tsx ไม่เปลี่ยนพฤติกรรม)
//
// ใช้: <Animated.View {...wrapperProps}> ครอบทั้งแถว แล้วเรียก collapseThenRemove() หลังการ์ดเลื่อนออก
export function useCollapseRemove(onRemove: () => void) {
  const reduceMotion = useReducedMotion();
  const measuredH = useRef(0);
  const collapseH = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [collapsing, setCollapsing] = useState(false);

  function collapseThenRemove() {
    if (reduceMotion || measuredH.current <= 0) {
      onRemove();
      return;
    }
    collapseH.setValue(measuredH.current);
    setCollapsing(true);
    Animated.parallel([
      Animated.timing(collapseH, { toValue: 0, duration: 200, useNativeDriver: false }),
      Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: false }),
    ]).start(() => onRemove());
  }

  const wrapperProps = {
    onLayout: (e: LayoutChangeEvent) => {
      if (!collapsing) measuredH.current = e.nativeEvent.layout.height;
    },
    style: collapsing
      ? { height: collapseH, opacity: fade, overflow: 'hidden' as const }
      : undefined,
  };

  return { collapseThenRemove, wrapperProps };
}
