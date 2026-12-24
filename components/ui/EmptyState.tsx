import React, { useMemo } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Text } from '@/components/ui/Text';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { radius, spacing, typography } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type EmptyStateProps = {
  /** ชื่อไอคอน Ionicons */
  icon: React.ComponentProps<typeof Ionicons>['name'];
  /** ข้อความหลัก (บังคับ) */
  title: string;
  /** คำอธิบายใต้ข้อความหลัก */
  text?: string;
  /** ปุ่มกระทำ (แสดงเมื่อใส่ทั้ง actionLabel และ onAction) */
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * หน้าว่าง/ยังไม่ได้เข้าสู่ระบบ — ไอคอนในวงกลม + ข้อความ + ปุ่ม (ถ้ามี)
 * ใช้ร่วมกันในรายการโปรด ประวัติ ค้นหา บล็อก และแจ้งเตือน
 */
export function EmptyState({ icon, title, text, actionLabel, onAction, style }: EmptyStateProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={40} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {text ? <Text style={styles.text}>{text}</Text> : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          style={{ marginTop: spacing.md, minWidth: 200 }}
        />
      ) : null}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      padding: spacing.xl,
    },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: radius.full,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xs,
    },
    title: { ...typography.h3, color: colors.text.primary, textAlign: 'center' },
    text: { ...typography.bodySmall, color: colors.text.secondary, textAlign: 'center' },
  });
}
