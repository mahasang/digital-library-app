import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  
  ActivityIndicator,
} from "react-native";
import { PressableScale } from "@/components/ui/PressableScale";

import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useT } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { spacing, typography, radius, shadows } from "@/constants/theme";
import {
  getPublishedBlogPosts,
  getLocalizedBlogField,
  type BlogPost,
} from "@/lib/blog";

export default function BlogListScreen() {
  const { colors } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedBlogPosts(20).then((data) => {
      setPosts(data);
      setLoading(false);
    });
  }, []);

  function renderItem({ item }: { item: BlogPost }) {
    const title = getLocalizedBlogField(item, "title", language);
    const excerpt = getLocalizedBlogField(item, "excerpt", language);
    return (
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
              ? new Date(item.published_at).toLocaleDateString("lo-LA", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : ""}
          </Text>
        </View>
      </PressableScale>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <PressableScale accessibilityLabel={t('common_back')} onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </PressableScale>
        <Text style={styles.headerTitle}>{t("blog_title")}</Text>
        <View style={{ width: 40 }} />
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
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.primary,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      paddingHorizontal: spacing.md,
    },
    backBtn: { width: 40, alignItems: "flex-start" },
    headerTitle: { ...typography.h2, color: "#fff" },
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
