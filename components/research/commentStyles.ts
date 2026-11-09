import { StyleSheet } from "react-native";
import { radius, spacing, typography } from "@/constants/theme";
import type { useTheme } from "@/hooks/useTheme";

// สไตล์ส่วนคะแนน/คอมเมนต์ของหน้ารายละเอียด ย้ายมาจาก app/research/[slug].tsx ไม่เปลี่ยนค่า
export function createCommentStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    commentAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      borderWidth: 1.5,
      borderColor: colors.primary + "30",
      flexShrink: 0,
    },
    commentBox: {
      flex: 1,
      minHeight: 44,
      maxHeight: 120,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      ...typography.body,
      color: colors.text.primary,
      backgroundColor: colors.surface,
    },
    commentBubble: {
      flex: 1,
      backgroundColor: colors.primaryLight,
      borderRadius: radius.lg,
      borderTopLeftRadius: 4,
      padding: spacing.sm,
      gap: 4,
    },
    commentHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    commentInputRow: {
      flexDirection: "row",
      gap: spacing.sm,
      alignItems: "flex-end",
    },
    commentItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    commentName: { fontSize: 12, fontWeight: "700", color: colors.primary },
    commentSend: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    commentText: {
      ...typography.bodySmall,
      color: colors.text.primary,
      lineHeight: 20,
    },
    commentTime: {
      ...typography.caption,
      color: colors.text.muted,
      fontSize: 12,
    },
    noComment: {
      ...typography.caption,
      color: colors.text.muted,
      textAlign: "center",
      paddingVertical: spacing.lg,
    },
    ratingBig: { ...typography.h2, color: colors.primary, fontWeight: "700" },
    ratingCard: {
      flexDirection: "row",
      backgroundColor: colors.primaryLight,
      borderRadius: radius.lg,
      padding: spacing.md,
      gap: spacing.lg,
      alignItems: "center",
    },
    ratingCountTxt: { ...typography.caption, color: colors.text.secondary },
    ratingLabel: { ...typography.caption, color: colors.text.secondary },
    ratingLeft: {
      alignItems: "center",
      gap: 4,
      paddingRight: spacing.md,
      borderRightWidth: 1,
      borderRightColor: colors.border,
    },
    ratingRight: { flex: 1, gap: 8, alignItems: "flex-start" },
  });
}
