import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';

export function HapticTab(props: BottomTabBarButtonProps) {
  return (
    <PlatformPressable
      {...props}
      onPressIn={(ev) => {
        // สั่นเบาๆ ตอนกดแท็บ ทั้ง iOS และ Android (เดิมสั่นเฉพาะ iOS)
        // .catch กัน error บนเครื่องที่ไม่รองรับ haptic
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        props.onPressIn?.(ev);
      }}
    />
  );
}
