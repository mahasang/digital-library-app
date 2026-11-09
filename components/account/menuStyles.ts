import { StyleSheet } from "react-native";
import { radius, shadows, spacing, typography } from "@/constants/theme";
import type { useTheme } from "@/hooks/useTheme";

// สไตล์เมนูในหน้าบัญชีที่ใช้ร่วมกันหลายส่วน (ย้ายมาจาก app/(tabs)/account.tsx ไม่เปลี่ยนค่า)
export function createMenuStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    menuCard: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      ...shadows.sm,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      padding: spacing.md,
    },
    menuText: { ...typography.body, color: colors.text.primary, flex: 1 },
    menuVersion: {
      ...typography.caption,
      color: colors.text.muted,
      marginLeft: "auto" as any,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginHorizontal: spacing.md,
    },
    themeButtons: { flexDirection: "row", gap: 6 },
    themeBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    themeBtnText: { fontSize: 16 },
    langBtn: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 6,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      minWidth: 36,
      alignItems: "center",
    },
    langBtnText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.text.secondary,
    },
  });
}
