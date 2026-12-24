import { StyleSheet } from "react-native";
import { fonts, spacing, typography } from "@/constants/theme";
import type { useTheme } from "@/hooks/useTheme";

// สไตล์รายการงานที่เกี่ยวข้อง ย้ายมาจาก app/research/[slug].tsx ไม่เปลี่ยนค่า
// (infoRow/infoLabel ใช้ร่วมกับแท็บบทคัดย่อ จึงมีสำเนาอยู่ทั้งสองที่)
export function createRelatedStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    infoLabel: {
      ...typography.label,
      color: colors.text.primary,
      paddingLeft: spacing.sm,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    infoRow: { gap: spacing.xs },
    relatedCard: {
      width: 100,
      marginRight: spacing.sm,
    },
    relatedCover: { width: 100, height: 140 },
    relatedTitle: {
      fontFamily: fonts.serif,
      fontSize: 12,
      color: colors.text.primary,
      paddingTop: spacing.xs,
      lineHeight: 20,
    },
  });
}
