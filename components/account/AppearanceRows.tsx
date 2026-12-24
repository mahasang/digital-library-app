import { PressableScale } from "@/components/ui/PressableScale";
import { createMenuStyles } from "@/components/account/menuStyles";
import { AppLanguage, useLanguage, useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/Text";

/**
 * แถวสลับธีม + ภาษา ใช้ทั้งตอนยังไม่ login และ login แล้ว
 * (ย้ายมาจาก app/(tabs)/account.tsx ซึ่งเคยเขียนซ้ำ 2 ชุด)
 */
export function AppearanceRows() {
  const { colors, mode, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const t = useT();
  const styles = useMemo(() => createMenuStyles(colors), [colors]);

  return (
    <>
      <View style={styles.menuItem}>
        <Ionicons name="moon-outline" size={20} color={colors.primary} />
        <Text style={styles.menuText}>{t("account_theme")}</Text>
        <View style={styles.themeButtons}>
          {(["light", "system", "dark"] as const).map((m) => (
            <PressableScale
              key={m}
              onPress={() => setTheme(m)}
              style={[
                styles.themeBtn,
                mode === m && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.themeBtnText,
                  mode === m && { color: colors.text.inverse },
                ]}
              >
                {m === "light" ? "☀️" : m === "dark" ? "🌙" : "⚙️"}
              </Text>
            </PressableScale>
          ))}
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.menuItem}>
        <Ionicons
          name="language-outline"
          size={20}
          color={colors.primary}
        />
        <Text style={styles.menuText}>{t("account_language")}</Text>
        <View style={styles.themeButtons}>
          {(["lo", "th", "en", "vi"] as AppLanguage[]).map((lang) => (
            <PressableScale
              key={lang}
              onPress={() => setLanguage(lang)}
              style={[
                styles.langBtn,
                language === lang && {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.langBtnText,
                  language === lang && { color: colors.text.inverse },
                ]}
              >
                {lang === "lo"
                  ? "ລາວ"
                  : lang === "th"
                    ? "ไทย"
                    : lang === "en"
                      ? "EN"
                      : "VI"}
              </Text>
            </PressableScale>
          ))}
        </View>
      </View>
    </>
  );
}
