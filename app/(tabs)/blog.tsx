import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { PressableScale } from "@/components/ui/PressableScale";
import { StaggerItem } from "@/components/ui/StaggerItem";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useT } from "@/contexts/LanguageContext";
import { dateLocale } from "@/lib/relativeTime";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { spacing, typography, radius, shadows } from "@/constants/theme";
import {
  getPublishedBlogPosts,
  getLocalizedBlogField,
  type BlogPost,
} from "@/lib/blog";
import { CACHE_KEYS, getCache, setCache } from "@/lib/cache";
import { OfflineBanner } from "@/components/ui/OfflineBanner";

export default function BlogTabScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const { isOnline } = useNetworkStatus();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFromCache, setIsFromCache] = useState(false);

  useEffect(() => {
    if (isOnline) {
      getPublishedBlogPosts(20).then((data) => {
        setPosts(data);
        setIsFromCache(false);
        setLoading(false);
        if (data.length > 0) {
          setCache(CACHE_KEYS.BLOG_LIST, data);
        }
      });
    } else {
      getCache<BlogPost[]>(CACHE_KEYS.BLOG_LIST).then((cached) => {
        if (cached) {
          setPosts(cached);
          setIsFromCache(true);
        }
        setLoading(false);
      });
    }
  }, [isOnline]);

  function renderItem({ item, index }: { item: BlogPost; index: number }) {
    const title = getLocalizedBlogField(item, "title", language);
    const excerpt = getLocalizedBlogField(item, "excerpt", language);
    return (
      <StaggerItem index={index}>
        <PressableScale
          style={styles.card}
          onPress={() => router.push(`/blog/${item.slug}` as any)}
        >
          {item.cover_image ? (
            <Image
              source={{ uri: item.cover_image }}
              style={styles.cover}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={200}
            />
          ) : (
            <View style={[styles.cover, styles.coverPlaceholder]}>
              <Ionicons
                name="newspaper-outline"
                size={32}
                color={colors.primary}
              />
            </View>
          )}
          <View style={styles.cardBody}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {title || item.slug}
            </Text>
            {!!excerpt && (
              <Text style={styles.cardExcerpt} numberOfLines={3}>
                {excerpt}
              </Text>
            )}
            <Text style={styles.cardDate}>
              {item.published_at
                ? new Date(item.published_at).toLocaleDateString(dateLocale(language), {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : ""}
            </Text>
          </View>
        </PressableScale>
      </StaggerItem>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <OfflineBanner isOnline={isOnline} />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Ionicons name="newspaper" size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>{t("blog_title")}</Text>
            <Text style={styles.headerSubtitle}>{t("blog_subtitle")}</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : posts.length === 0 ? (
        <View style={styles.center}>
          <Ionicons
            name="newspaper-outline"
            size={48}
            color={colors.text.muted}
          />
          <Text style={styles.emptyText}>{t("blog_empty")}</Text>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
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
      borderRadius: 10,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: { ...typography.h3, color: colors.text.primary },
    headerSubtitle: { ...typography.caption, color: colors.text.secondary },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
    },
    emptyText: { ...typography.body, color: colors.text.muted },
    list: { padding: spacing.md, paddingBottom: spacing.xxl },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      ...shadows.sm,
    },
    cover: { width: "100%", height: 180 },
    coverPlaceholder: {
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    cardBody: { padding: spacing.md, gap: spacing.xs },
    cardTitle: { ...typography.h3, color: colors.text.primary },
    cardExcerpt: {
      ...typography.body,
      color: colors.text.secondary,
      lineHeight: 22,
    },
    cardDate: {
      ...typography.caption,
      color: colors.text.muted,
      marginTop: spacing.xs,
    },
  });
}
