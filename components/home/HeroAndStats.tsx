import { Card } from "@/components/ui/Card";
import { PressableScale } from "@/components/ui/PressableScale";
import { radius, spacing, typography } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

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
      borderRadius: radius.xl,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      overflow: "hidden",
      position: "relative",
    },
    heroContent: { gap: 4 },
    heroTitle: { ...typography.h3, color: "#fff" },
    heroSubtitle: { ...typography.caption, color: "rgba(255,255,255,0.95)" },
    heroBtn: {
      alignSelf: "flex-start",
      backgroundColor: "rgba(255,255,255,0.2)",
      borderRadius: radius.md,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      marginTop: spacing.xs,
    },
    heroBtnText: { fontSize: 12, fontWeight: "600", color: "#fff" },
    heroIcon: { position: "absolute", right: -8, top: -8, opacity: 0.12 },

    statsRow: { flexDirection: "row", gap: spacing.sm },
    statCard: {
      flex: 1,
      alignItems: "center",
      gap: 4,
      padding: spacing.sm,
      backgroundColor: colors.primaryLight,
      borderRadius: radius.lg,
      borderWidth: 0,
    },
    statIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 2,
    },
    statValue: { ...typography.h3, color: colors.primary },
    statLabel: {
      fontSize: 11,
      color: colors.text.secondary,
      textAlign: "center",
    },
  });
}
