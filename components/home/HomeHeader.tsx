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
import { StyleSheet, Text, View } from "react-native";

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
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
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
    headerTitle: { ...typography.h3, color: colors.text.primary },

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
