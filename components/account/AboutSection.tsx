import { PressableScale } from "@/components/ui/PressableScale";
import { createMenuStyles } from "@/components/account/menuStyles";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Linking, View } from "react-native";
import { Text } from "@/components/ui/Text";

/**
 * การ์ด "เกี่ยวกับ" (นโยบาย เงื่อนไข ให้คะแนนแอป แจ้งบั๊ก เวอร์ชัน)
 * children ใช้ต่อท้ายการ์ด — หน้าบัญชีใส่ปุ่ม "ลบบัญชี" ที่นี่เฉพาะตอน login แล้ว
 * (ย้ายมาจาก app/(tabs)/account.tsx ซึ่งเคยเขียนซ้ำ 2 ชุด)
 */
export function AboutSection({ children }: { children?: React.ReactNode }) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createMenuStyles(colors), [colors]);

  return (
    <View style={styles.menuCard}>
      {/* Privacy Policy */}
      <PressableScale
        style={styles.menuItem}
        onPress={() =>
          Linking.openURL(
            "https://digital-library-sls.vercel.app/lo/privacy",
          )
        }
      >
        <Ionicons
          name="shield-checkmark-outline"
          size={20}
          color={colors.primary}
        />
        <Text style={styles.menuText}>{t("settings_privacy")}</Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.text.muted}
        />
      </PressableScale>

      <View style={styles.divider} />

      {/* Terms of Service */}
      <PressableScale
        style={styles.menuItem}
        onPress={() =>
          Linking.openURL(
            "https://digital-library-sls.vercel.app/lo/terms",
          )
        }
      >
        <Ionicons
          name="document-text-outline"
          size={20}
          color={colors.primary}
        />
        <Text style={styles.menuText}>{t("settings_terms")}</Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.text.muted}
        />
      </PressableScale>

      <View style={styles.divider} />

      {/* Rate the app */}
      <PressableScale
        style={styles.menuItem}
        onPress={() =>
          Linking.openURL(
            "market://details?id=la.org.digitallibrary.mobile",
          ).catch(() =>
            Linking.openURL(
              "https://play.google.com/store/apps/details?id=la.org.digitallibrary.mobile",
            ),
          )
        }
      >
        <Ionicons name="star-outline" size={20} color={colors.primary} />
        <Text style={styles.menuText}>{t("settings_rate")}</Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.text.muted}
        />
      </PressableScale>

      <View style={styles.divider} />

      {/* Report bug */}
      <PressableScale
        style={styles.menuItem}
        onPress={() =>
          Linking.openURL(
            "mailto:info@digitallibrary.la?subject=Bug Report",
          )
        }
      >
        <Ionicons name="bug-outline" size={20} color={colors.primary} />
        <Text style={styles.menuText}>{t("settings_bug")}</Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.text.muted}
        />
      </PressableScale>

      <View style={styles.divider} />

      {/* App version */}
      <View style={styles.menuItem}>
        <Ionicons
          name="information-circle-outline"
          size={20}
          color={colors.primary}
        />
        <Text style={styles.menuText}>{t("settings_version")}</Text>
        <Text style={styles.menuVersion}>1.0.0</Text>
      </View>
      {children}
    </View>
  );
}
