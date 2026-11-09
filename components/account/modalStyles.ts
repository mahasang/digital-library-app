import { StyleSheet } from "react-native";
import { radius, spacing, typography } from "@/constants/theme";
import type { useTheme } from "@/hooks/useTheme";

// สไตล์หน้าต่าง (Modal) แก้โปรไฟล์/เปลี่ยนรหัสผ่าน ย้ายมาจาก app/(tabs)/account.tsx ไม่เปลี่ยนค่า
export function createModalStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      padding: spacing.lg,
      gap: spacing.xs,
      paddingBottom: spacing.xxl,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: spacing.md,
    },
    modalTitle: { ...typography.h3, color: colors.text.primary },
    modalLabel: {
      ...typography.label,
      color: colors.text.primary,
      marginTop: spacing.sm,
    },
    modalInput: {
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      height: 52,
      ...typography.body,
      color: colors.text.primary,
      backgroundColor: colors.background,
    },
    modalTextArea: {
      height: 80,
      paddingTop: spacing.sm,
      textAlignVertical: "top",
    },
    datePickerBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      height: 52,
      backgroundColor: colors.background,
    },
    datePickerText: {
      ...typography.body,
      color: colors.text.primary,
    },
    iosPickerOverlay: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0,0,0,0.4)',
    },
    iosPickerContainer: {
      backgroundColor: colors.background,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      paddingBottom: spacing.xl,
    },
    iosPickerHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    iosPickerCancel: {
      ...typography.body,
      color: colors.text.muted,
    },
    iosPickerDone: {
      ...typography.body,
      color: colors.primary,
      fontWeight: '600',
    },
  });
}
