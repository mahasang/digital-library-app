import { createModalStyles } from "@/components/account/modalStyles";
import { Button } from "@/components/ui/Button";
import { PressableScale } from "@/components/ui/PressableScale";
import { spacing } from "@/constants/theme";
import { useLanguage, useT } from "@/contexts/LanguageContext";
import { dateLocale } from "@/lib/relativeTime";
import { useTheme } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useMemo } from "react";
import { Modal, Platform, TextInput as RNTextInput, View } from "react-native";
import { Text } from "@/components/ui/Text";

type SetState<T> = React.Dispatch<React.SetStateAction<T>>;

type Props = {
  editVisible: boolean;
  setEditVisible: SetState<boolean>;
  editName: string;
  setEditName: SetState<string>;
  editOrg: string;
  setEditOrg: SetState<string>;
  editPhone: string;
  setEditPhone: SetState<string>;
  editDate: Date | null;
  setEditDate: SetState<Date | null>;
  showDatePicker: boolean;
  setShowDatePicker: SetState<boolean>;
  editAddress: string;
  setEditAddress: SetState<string>;
  editLoading: boolean;
  /** บันทึกโปรไฟล์ — ตรรกะอยู่ใน account.tsx (ไม่ได้ย้ายมา) */
  saveProfile: () => void;
};

/**
 * หน้าต่างแก้โปรไฟล์ (ชื่อ หน่วยงาน เบอร์ วันเกิด ที่อยู่)
 * ย้ายมาจาก app/(tabs)/account.tsx — เฉพาะส่วนแสดงผล state และ saveProfile ยังอยู่ที่หน้าบัญชี
 */
export function EditProfileModal({
  editVisible,
  setEditVisible,
  editName,
  setEditName,
  editOrg,
  setEditOrg,
  editPhone,
  setEditPhone,
  editDate,
  setEditDate,
  showDatePicker,
  setShowDatePicker,
  editAddress,
  setEditAddress,
  editLoading,
  saveProfile,
}: Props) {
  const { colors } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const styles = useMemo(() => createModalStyles(colors), [colors]);

  return (
    <Modal visible={editVisible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t("account_edit")}</Text>
            <PressableScale accessibilityLabel={t('a11y_close')} onPress={() => setEditVisible(false)}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </PressableScale>
          </View>
          <Text style={styles.modalLabel}>{t("field_fullname")}</Text>
          <RNTextInput
            style={styles.modalInput}
            value={editName}
            onChangeText={setEditName}
            placeholder={t("field_fullname")}
            placeholderTextColor={colors.text.muted}
          />
          <Text style={styles.modalLabel}>{t("field_org")}</Text>
          <RNTextInput
            style={styles.modalInput}
            value={editOrg}
            onChangeText={setEditOrg}
            placeholder={t("field_org")}
            placeholderTextColor={colors.text.muted}
          />
          <Text style={styles.modalLabel}>{t("field_phone")}</Text>
          <RNTextInput
            style={styles.modalInput}
            value={editPhone}
            onChangeText={setEditPhone}
            placeholder={t("field_phone_placeholder")}
            placeholderTextColor={colors.text.muted}
            keyboardType="phone-pad"
          />
          <Text style={styles.modalLabel}>{t("field_dob")}</Text>
          <PressableScale
            style={styles.datePickerBtn}
            onPress={() => setShowDatePicker(true)}
          >
            <Text
              style={[
                styles.datePickerText,
                !editDate && { color: colors.text.muted },
              ]}
            >
              {editDate
                ? editDate.toLocaleDateString(dateLocale(language))
                : t("field_dob_placeholder")}
            </Text>
            <Ionicons
              name="calendar-outline"
              size={18}
              color={colors.primary}
            />
          </PressableScale>

          {/* Android — calendar grid แสดงทันที */}
          {showDatePicker && Platform.OS === 'android' && (
            <DateTimePicker
              value={editDate ?? new Date(2000, 0, 1)}
              mode="date"
              display="calendar"
              maximumDate={new Date()}
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (event.type === 'set' && date) setEditDate(date);
              }}
            />
          )}

          {/* iOS — spinner ห่อใน Modal พร้อมปุ่ม Done */}
          {Platform.OS === 'ios' && (
            <Modal
              visible={showDatePicker}
              transparent
              animationType="slide"
              onRequestClose={() => setShowDatePicker(false)}
            >
              <View style={styles.iosPickerOverlay}>
                <View style={styles.iosPickerContainer}>
                  <View style={styles.iosPickerHeader}>
                    <PressableScale onPress={() => setShowDatePicker(false)}>
                      <Text style={styles.iosPickerCancel}>{t('common_cancel')}</Text>
                    </PressableScale>
                    <PressableScale onPress={() => setShowDatePicker(false)}>
                      <Text style={styles.iosPickerDone}>{t('common_ok')}</Text>
                    </PressableScale>
                  </View>
                  <DateTimePicker
                    value={editDate ?? new Date(2000, 0, 1)}
                    mode="date"
                    display="spinner"
                    maximumDate={new Date()}
                    onChange={(_, date) => {
                      if (date) setEditDate(date);
                    }}
                  />
                </View>
              </View>
            </Modal>
          )}
          <Text style={styles.modalLabel}>{t("field_address")}</Text>
          <RNTextInput
            style={[styles.modalInput, styles.modalTextArea]}
            value={editAddress}
            onChangeText={setEditAddress}
            placeholder={t("field_address")}
            placeholderTextColor={colors.text.muted}
            multiline
            numberOfLines={3}
          />
          <Button
            title={t("account_save")}
            onPress={saveProfile}
            loading={editLoading}
            style={{ marginTop: spacing.md }}
          />
        </View>
      </View>
    </Modal>
  );
}
