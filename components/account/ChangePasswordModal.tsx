import { createModalStyles } from "@/components/account/modalStyles";
import { Button } from "@/components/ui/Button";
import { PressableScale } from "@/components/ui/PressableScale";
import { spacing } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Modal, TextInput as RNTextInput, View } from "react-native";
import { Text } from "@/components/ui/Text";

type SetState<T> = React.Dispatch<React.SetStateAction<T>>;

type Props = {
  pwVisible: boolean;
  setPwVisible: SetState<boolean>;
  pwCurrent: string;
  setPwCurrent: SetState<string>;
  pwNew: string;
  setPwNew: SetState<string>;
  pwConfirm: string;
  setPwConfirm: SetState<string>;
  pwLoading: boolean;
  /** เปลี่ยนรหัสผ่าน (ยืนยันรหัสเดิมก่อน) — ตรรกะอยู่ใน account.tsx (ไม่ได้ย้ายมา) */
  changePassword: () => void;
};

/**
 * หน้าต่างเปลี่ยนรหัสผ่าน
 * ย้ายมาจาก app/(tabs)/account.tsx — เฉพาะส่วนแสดงผล state และ changePassword ยังอยู่ที่หน้าบัญชี
 */
export function ChangePasswordModal({
  pwVisible,
  setPwVisible,
  pwCurrent,
  setPwCurrent,
  pwNew,
  setPwNew,
  pwConfirm,
  setPwConfirm,
  pwLoading,
  changePassword,
}: Props) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createModalStyles(colors), [colors]);

  return (
    <Modal visible={pwVisible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t("account_change_pw")}</Text>
            <PressableScale accessibilityLabel={t('a11y_close')} onPress={() => setPwVisible(false)}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </PressableScale>
          </View>
          <Text style={styles.modalLabel}>{t("pw_current")}</Text>
          <RNTextInput
            style={styles.modalInput}
            value={pwCurrent}
            onChangeText={setPwCurrent}
            placeholder={t("pw_current")}
            placeholderTextColor={colors.text.muted}
            secureTextEntry
          />
          <Text style={styles.modalLabel}>{t("pw_new")}</Text>
          <RNTextInput
            style={styles.modalInput}
            value={pwNew}
            onChangeText={setPwNew}
            placeholder={t("pw_min8")}
            placeholderTextColor={colors.text.muted}
            secureTextEntry
          />
          <Text style={styles.modalLabel}>{t("pw_confirm")}</Text>
          <RNTextInput
            style={styles.modalInput}
            value={pwConfirm}
            onChangeText={setPwConfirm}
            placeholder={t("pw_confirm_label")}
            placeholderTextColor={colors.text.muted}
            secureTextEntry
          />
          <Button
            title={t("account_change_pw")}
            onPress={changePassword}
            loading={pwLoading}
            style={{ marginTop: spacing.md }}
          />
        </View>
      </View>
    </Modal>
  );
}
