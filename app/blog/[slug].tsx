import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useT } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { spacing, typography, radius } from "@/constants/theme";
import {
  getBlogPostBySlug,
  getLocalizedBlogField,
  type BlogPost,
} from "@/lib/blog";

export default function BlogDetailScreen() {
  const { colors } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    getBlogPostBySlug(slug).then((data) => {
      setPost(data);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={[styles.container, styles.center]}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.text.muted}
        />
        <Text style={styles.emptyText}>ບໍ່ພົບບົດຄວາມ</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>{t("blog_back")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const title = getLocalizedBlogField(post, "title", language);
  const content = getLocalizedBlogField(post, "content", language);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerBack}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {post.cover_image && (
          <Image
            source={{ uri: post.cover_image }}
            style={styles.cover}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        )}

        <View style={styles.body}>
          <Text style={styles.title}>{title}</Text>
          {post.published_at && (
            <Text style={styles.date}>
              {t("blog_published")}{" "}
              {new Date(post.published_at).toLocaleDateString("lo-LA", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Text>
          )}
          <View style={styles.divider} />
          <Text style={styles.content}>{content}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: { alignItems: "center", justifyContent: "center", gap: spacing.md },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.primary,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      paddingHorizontal: spacing.md,
    },
    headerBack: { width: 40 },
    headerTitle: {
      ...typography.label,
      color: "#fff",
      flex: 1,
      textAlign: "center",
    },
    scroll: { paddingBottom: spacing.xxl },
    cover: { width: "100%", height: 220 },
    body: { padding: spacing.lg, gap: spacing.sm },
    title: { ...typography.h1, color: colors.text.primary },
    date: { ...typography.caption, color: colors.text.muted },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.sm,
    },
    content: { ...typography.body, color: colors.text.primary, lineHeight: 28 },
    emptyText: { ...typography.body, color: colors.text.muted },
    backBtn: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      backgroundColor: colors.primary,
      borderRadius: radius.md,
    },
    backBtnText: { ...typography.label, color: "#fff" },
  });
}
