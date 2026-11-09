import { StyleSheet } from "react-native";
import { radius, spacing, typography } from "@/constants/theme";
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
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    relatedCover: { width: 100, height: 140 },
    relatedTitle: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.text.primary,
      padding: spacing.xs,
      lineHeight: 15,
    },
  });
}
