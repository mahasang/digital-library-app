import { HeroAndStats } from "@/components/home/HeroAndStats";
import { HomeHeader } from "@/components/home/HomeHeader";
import { ResearchCarousel } from "@/components/home/ResearchCarousel";
import { spacing } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { useHomeData } from "@/hooks/useHomeData";
import { useSession } from "@/hooks/useSession";
import { useTheme } from "@/hooks/useTheme";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const session = useSession();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const {
    stats,
    popular,
    popularTotal,
    latest,
    latestTotal,
    profile,
    ratings,
    refreshing,
    onRefresh,
  } = useHomeData(session);

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* ── Header ── */}
      <HomeHeader session={session} profile={profile} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* ── Hero Banner + Stats ── */}
        <HeroAndStats stats={stats} />

        {/* ── ລາຍການຍອດນິຍົມ ── */}
        <ResearchCarousel
          title={t("home_popular")}
          items={popular}
          total={popularTotal}
          ratings={ratings}
        />

        {/* ── ງານວິໄຈລ່າສຸດ ── */}
        <ResearchCarousel
          title={t("home_latest")}
          items={latest}
          total={latestTotal}
          ratings={ratings}
        />
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    scroll: { padding: spacing.md, gap: spacing.md },
  });
}
