import { PressableScale } from "@/components/ui/PressableScale";
import type { useTheme } from "@/hooks/useTheme";
import React from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/Text";

// ดาวให้คะแนน (ย้ายมาจาก app/research/[slug].tsx ไม่เปลี่ยนโค้ด)
export function StarRating({
  score,
  onRate,
  size = 20,
  readonly = false,
  colors,
}: {
  score: number;
  onRate?: (s: number) => void;
  size?: number;
  readonly?: boolean;
  colors: ReturnType<typeof useTheme>["colors"];
}) {
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <PressableScale
          key={i}
          onPress={() => !readonly && onRate?.(i)}
          disabled={readonly}
          haptic={!readonly}
          scaleTo={readonly ? 1 : 0.9}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
        >
          <Text
            style={{
              fontSize: size,
              color: i <= Math.round(score) ? colors.accent : colors.border,
            }}
          >
            ★
          </Text>
        </PressableScale>
      ))}
    </View>
  );
}
