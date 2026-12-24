import React, { useMemo, useState } from 'react';
import { View, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Text } from '@/components/ui/Text';
import { PressableScale } from '@/components/ui/PressableScale';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/contexts/LanguageContext';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  secureToggle?: boolean;
}

export function Input({ label, error, secureToggle, ...props }: InputProps) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, error ? styles.inputError : styles.inputNormal]}>
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.text.muted}
          secureTextEntry={secureToggle && !showPassword}
          {...props}
        />
        {secureToggle && (
          <PressableScale
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
            accessibilityLabel={showPassword ? t('a11y_hide_password') : t('a11y_show_password')}
            hitSlop={8}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.text.secondary}
            />
          </PressableScale>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: { marginBottom: spacing.md },
    label: { ...typography.bodySmall, color: colors.text.secondary },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      // ช่องกรอกแบบเส้นใต้ ตามแนวดีไซน์ห้องสมุด
      borderBottomWidth: 1.5,
      height: 48,
    },
    inputNormal: { borderColor: colors.text.primary },
    inputError: { borderColor: colors.error },
    input: { flex: 1, ...typography.body, color: colors.text.primary },
    eyeIcon: { padding: spacing.xs },
    errorText: { ...typography.caption, color: colors.error, marginTop: 4 },
  });
}
