import { Card } from "@/components/ui/Card";
import { PressableScale } from "@/components/ui/PressableScale";
import { radius, spacing, typography } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/components/ui/Text";

// แบนเนอร์ต้อนรับ + การ์ดสถิติของหน้าแรก (ย้ายมาจาก app/(tabs)/index.tsx ไม่เปลี่ยนโค้ด)
type Props = {
  stats: { research: number; categories: number; organizations: number };
};

export function HeroAndStats({ stats }: Props) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <>
      <LinearGradient
        colors={colors.heroGradient}
        style={styles.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>{t("home_welcome")}</Text>
          <Text style={styles.heroSubtitle}>
            {t("home_hero_sub").replace("{n}", String(stats.research))}
          </Text>
          <PressableScale
            style={styles.heroBtn}
            onPress={() => router.push("/search")}
          >
            <Text style={styles.heroBtnText}>{t("home_search_btn")}</Text>
          </PressableScale>
        </View>
        <Ionicons
          name="library"
          size={56}
          color="rgba(255,255,255,0.15)"
          style={styles.heroIcon}
        />
      </LinearGradient>

      {/* ── Stats ── */}
      <View style={styles.statsRow}>
        {[
          {
            label: t("stat_research"),
            value: stats.research.toString(),
            icon: "document-text-outline",
          },
          {
            label: t("stat_category"),
            value: stats.categories.toString(),
            icon: "folder-outline",
          },
          {
            label: t("stat_org"),
            value: stats.organizations.toString(),
            icon: "business-outline",
          },
        ].map((stat) => (
          <Card key={stat.label} style={styles.statCard}>
            <View style={styles.statIconCircle}>
              <Ionicons
                name={stat.icon as any}
                size={18}
                color={colors.primary}
              />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </Card>
        ))}
      </View>
    </>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    hero: {
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      overflow: "hidden",
      position: "relative",
    },
    heroContent: { gap: 4 },
    heroTitle: { ...typography.h3, color: "#FBF7EF" }, // แบนเนอร์เป็นเขียวเข้มทั้งสองโหมด
    heroSubtitle: { ...typography.bodySmall, color: "#FBF7EF", opacity: 0.9 },
    heroBtn: {
      alignSelf: "flex-start",
      backgroundColor: colors.accent,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      marginTop: spacing.sm,
    },
    heroBtnText: { ...typography.label, fontSize: 13, color: colors.onAccent },
    heroIcon: { position: "absolute", right: -8, top: -8, opacity: 0.12 },

    statsRow: { flexDirection: "row", gap: spacing.sm },
    statCard: {
      flex: 1,
      alignItems: "center",
      gap: 2,
      padding: spacing.sm,
      borderRadius: radius.md,
    },
    statIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 2,
    },
    statValue: { ...typography.h2, color: colors.primary },
    statLabel: {
      fontSize: 12,
      lineHeight: 19,
      color: colors.text.secondary,
      textAlign: "center",
    },
  });
}
