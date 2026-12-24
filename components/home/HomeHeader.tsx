import { PressableScale } from "@/components/ui/PressableScale";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { radius, spacing, typography } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import type { UserProfile } from "@/lib/profile";
import { Ionicons } from "@expo/vector-icons";
import type { Session } from "@supabase/supabase-js";
import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui/Text";

// แถบบนของหน้าแรก (ย้ายมาจาก app/(tabs)/index.tsx ไม่เปลี่ยนโค้ด)
type Props = {
  session: Session | null | undefined;
  profile: UserProfile | null;
};

export function HomeHeader({ session, profile }: Props) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.headerWrap}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Ionicons name="library" size={22} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.greeting}>{t("home_greeting")}</Text>
            <Text style={styles.headerTitle}>{t("home_title")}</Text>
          </View>
        </View>

        {/* Avatar หรือ icon ถ้าไม่ login */}
        {session ? (
          <PressableScale
            onPress={() => router.push("/(tabs)/account" as any)}
          >
            <UserAvatar
              uri={profile?.avatar_url}
              seed={session.user.id}
              size={40}
            />
          </PressableScale>
        ) : (
          <PressableScale accessibilityLabel={t('login_btn')}
            style={styles.loginBtn}
            onPress={() => router.push("/(auth)/login" as any)}
          >
            <Ionicons name="person-outline" size={20} color={colors.primary} />
          </PressableScale>
        )}
      </View>
      {/* ช่องค้นหาแบบเส้นใต้ แตะแล้วไปหน้าค้นหา */}
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={t("search_placeholder")}
        style={styles.searchBar}
        onPress={() => router.push("/search")}
      >
        <Ionicons name="search" size={18} color={colors.text.primary} />
        <Text style={styles.searchText}>{t("search_placeholder")}</Text>
      </PressableScale>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    headerWrap: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.sm,
      backgroundColor: colors.background,
      gap: spacing.sm,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      height: 44,
      borderBottomWidth: 1.5,
      borderBottomColor: colors.text.primary,
    },
    searchText: { ...typography.bodySmall, color: colors.text.muted },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    logoBox: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    greeting: { ...typography.caption, color: colors.text.secondary },
    headerTitle: { ...typography.h2, color: colors.primary },

    // Avatar
    loginBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
  });
}
