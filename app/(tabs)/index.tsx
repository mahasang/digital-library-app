import { radius, spacing, typography } from "@/constants/theme";
import { useLanguage, useT } from "@/contexts/LanguageContext";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useSession } from "@/hooks/useSession";
import { useTheme } from "@/hooks/useTheme";
import { getPublishedBlogPosts, type BlogPost } from "@/lib/blog";
import { CACHE_KEYS, getCache, setCache } from "@/lib/cache";
import { getMyProfile, UserProfile } from "@/lib/profile";
import {
  getPublicResearch,
  getResearchStats,
  ResearchItem,
} from "@/lib/research";
import { supabase } from "@/lib/supabase";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HeroAndStats } from "@/components/home/HeroAndStats";
import { ResearchCarousel } from "@/components/home/ResearchCarousel";

const SCREEN_WIDTH = Dimensions.get("window").width;
// รูปร่างตรงกับ RPC get_rating_stats() — .single() บน rpc() ที่ไม่มี generated types
// infer เป็น {} เฉยๆ จึงต้อง cast ตรงนี้
type RatingStats = { avg_score: number; rating_count: number };

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const session = useSession();
  const { isOnline } = useNetworkStatus();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [stats, setStats] = useState({
    research: 0,
    categories: 0,
    organizations: 0,
  });
  const [popular, setPopular] = useState<ResearchItem[]>([]);
  const [popularTotal, setPopularTotal] = useState(0);
  const [latest, setLatest] = useState<ResearchItem[]>([]);
  const [latestTotal, setLatestTotal] = useState(0);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // rating state: researchId → { avg, count }
  const [ratings, setRatings] = useState<
    Record<string, { avg: number; count: number }>
  >({});
  const [refreshing, setRefreshing] = useState(false);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    getPublishedBlogPosts(5).then(setBlogPosts);
  }, []);

  useEffect(() => {
    if (isOnline) {
      // online: fetch จริง แล้ว cache
      getResearchStats()
        .then((data) => {
          setStats(data);
          setCache(CACHE_KEYS.HOME_STATS, data);
        })
        .catch(console.error);

      getPublicResearch({ limit: 10, sort: "views" })
        .then(({ data, count }) => {
          setPopular(data);
          setPopularTotal(count);
          loadRatings(data);
          setCache(CACHE_KEYS.HOME_POPULAR, { data, count });
        })
        .catch(console.error);

      getPublicResearch({ limit: 10, sort: "latest" })
        .then(({ data, count }) => {
          setLatest(data);
          setLatestTotal(count);
          loadRatings(data);
          setCache(CACHE_KEYS.HOME_LATEST, { data, count });
        })
        .catch(console.error);
    } else {
      // offline: โหลดจาก cache
      getCache<typeof stats>(CACHE_KEYS.HOME_STATS).then((cached) => {
        if (cached) setStats(cached);
      });
      getCache<{ data: ResearchItem[]; count: number }>(
        CACHE_KEYS.HOME_POPULAR,
      ).then((cached) => {
        if (cached) {
          setPopular(cached.data);
          setPopularTotal(cached.count);
        }
      });
      getCache<{ data: ResearchItem[]; count: number }>(
        CACHE_KEYS.HOME_LATEST,
      ).then((cached) => {
        if (cached) {
          setLatest(cached.data);
          setLatestTotal(cached.count);
        }
      });
    }
  }, [isOnline]);

  useEffect(() => {
    if (session) getMyProfile().then(setProfile);
    else setProfile(null);
  }, [session]);

  async function onRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([
        getResearchStats().then(setStats),
        getPublicResearch({ limit: 10, sort: "views" }).then(
          ({ data, count }) => {
            setPopular(data);
            setPopularTotal(count);
            loadRatings(data);
          },
        ),
        getPublicResearch({ limit: 10, sort: "latest" }).then(
          ({ data, count }) => {
            setLatest(data);
            setLatestTotal(count);
            loadRatings(data);
          },
        ),
      ]);
    } catch (err) {
      console.error(err);
    }
    setRefreshing(false);
  }

  async function loadRatings(items: ResearchItem[]) {
    const results = await Promise.all(
      items.map((item) =>
        supabase
          .rpc("get_rating_stats", { p_research_id: item.id })
          .single()
          .then(({ data }) => ({
            id: item.id,
            data: data as unknown as RatingStats | null,
          })),
      ),
    );
    setRatings((prev) => {
      const next = { ...prev };
      for (const { id, data: stats } of results) {
        if (stats) {
          next[id] = {
            avg: Number(stats.avg_score) ?? 0,
            count: stats.rating_count ?? 0,
          };
        }
      }
      return next;
    });
  }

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

    blogCard: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      marginBottom: spacing.sm,
    },
    blogCover: { width: 90, height: 90 },
    blogCoverPlaceholder: {
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    blogInfo: {
      flex: 1,
      padding: spacing.sm,
      gap: 4,
      justifyContent: "center",
    },
    blogTitle: { ...typography.label, color: colors.text.primary },
    blogExcerpt: { ...typography.caption, color: colors.text.secondary },
    blogDate: { ...typography.caption, color: colors.text.muted },
  });
}
