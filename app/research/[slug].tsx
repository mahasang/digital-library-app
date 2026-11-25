import { Button } from "@/components/ui/Button";
import { FadeInView } from "@/components/ui/FadeInView";
import { radius, shadows, spacing, typography } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import type { TranslationKey } from "@/constants/translations";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useSession } from "@/hooks/useSession";
import { useTheme } from "@/hooks/useTheme";
import { CACHE_KEYS, getCache, setCache } from "@/lib/cache";
import { addReadingHistory, getFavorites, toggleFavorite } from "@/lib/profile";
import {
  getPublicResearch,
  getResearchBySlug,
  ResearchItem,
} from "@/lib/research";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { PressableScale } from "@/components/ui/PressableScale";
import { CommentsTab, type Comment } from "@/components/research/CommentsTab";
import { RelatedList } from "@/components/research/RelatedList";
import { PopView } from "@/components/ui/PopView";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const COVER_W = 120;
const COVER_H = Math.round(COVER_W * 1.4);

function toAD(year: number) {
  return year > 2500 ? year - 543 : year;
}

const ACCESS_LABELS: Record<string, { labelKey: TranslationKey; color: string }> = {
  public: { labelKey: "filter_public", color: "#22c55e" },
  read_only: { labelKey: "filter_readonly", color: "#3b82f6" },
  metadata_only: { labelKey: "filter_meta", color: "#f59e0b" },
  member_only: { labelKey: "access_member_only", color: "#8b5cf6" },
  staff_only: { labelKey: "access_staff_only", color: "#6b7280" },
};

type RatingStats = { avg_score: number; rating_count: number };

type Tab = "abstract" | "comments";

export default function ResearchDetailScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const session = useSession();
  const { isOnline } = useNetworkStatus();
  const { slug, tab } = useLocalSearchParams<{ slug: string; tab: string }>();

  const [item, setItem] = useState<ResearchItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [heartPop, setHeartPop] = useState(0);
  const [favCount, setFavCount] = useState(0);
  const [related, setRelated] = useState<ResearchItem[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const [myRating, setMyRating] = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>(
    tab === "comments" ? "comments" : "abstract",
  );
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const insets = useSafeAreaInsets();
  // ซ่อนแถบปุ่มด้านล่างตอนคีย์บอร์ดเปิด (ตอนพิมพ์คอมเมนต์) ไม่ให้กินพื้นที่
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvt, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvt, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!slug) return;
    if (isOnline) {
      getResearchBySlug(slug).then(async (data) => {
        setItem(data);
        setLoading(false);
        if (data) {
          setCache(CACHE_KEYS.RESEARCH_DETAIL(slug), data);
          // บันทึก view log — ไม่ block UI ถ้า error ก็ไม่พัง
          try {
            const {
              data: { user },
            } = await supabase.auth.getUser();
            await supabase.rpc("increment_research_views", {
              p_research_id: data.id,
              p_user_id: user?.id ?? null,
            });
          } catch (e) {
            console.warn("[view] increment failed:", e);
          }
        }
      });
    } else {
      getCache<ResearchItem>(CACHE_KEYS.RESEARCH_DETAIL(slug)).then(
        (cached) => {
          setItem(cached);
          setLoading(false);
        },
      );
    }
  }, [slug, isOnline]);

  useEffect(() => {
    if (!item) return;
    getFavorites().then((favs) => setIsFavorite(favs.includes(item.id)));
    addReadingHistory(item.slug);

    supabase
      .rpc("get_favorites_count", { p_research_id: item.id })
      .then(({ data }) => setFavCount(data ?? 0));

    supabase
      .rpc("get_rating_stats", { p_research_id: item.id })
      .single()
      .then(({ data }) => {
        const stats = data as unknown as RatingStats | null;
        if (stats) {
          setAvgRating(Number(stats.avg_score));
          setRatingCount(stats.rating_count);
        }
      });

    if (session) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user) return;
        supabase
          .from("ratings")
          .select("score")
          .eq("research_id", item.id)
          .eq("user_id", user.id)
          .single()
          .then(({ data }) => {
            if (data) setMyRating(data.score);
          });
      });
    }

    const catSlug = item.research_categories[0]?.categories?.slug;
    if (catSlug) {
      getPublicResearch({ category: catSlug, limit: 6 }).then(({ data }) => {
        setRelated(data.filter((r) => r.id !== item.id).slice(0, 5));
      });
    }

    loadComments(item.id);
  }, [item, session]);

  async function loadComments(researchId: string) {
    const { data } = await supabase.rpc("get_comments", {
      p_research_id: researchId,
      p_limit: 20,
    });
    setComments((data as unknown as Comment[]) ?? []);
  }

  async function handleFavorite() {
    if (!session) {
      router.push("/(auth)/login" as any);
      return;
    }
    if (!item) return;
    const nowFav = await toggleFavorite(item.id);
    setIsFavorite(nowFav);
    if (nowFav) {
      setHeartPop((n) => n + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setFavCount((prev) => (nowFav ? prev + 1 : Math.max(0, prev - 1)));
  }

  async function handleShare() {
    if (!item) return;
    await Share.share({
      title: item.title_th,
      message: `${item.title_th}\n\nhttps://digital-library-sls.vercel.app/lo/research/${item.slug}`,
    });
  }

  async function handleRate(score: number) {
    if (!session) {
      router.push("/(auth)/login" as any);
      return;
    }
    if (!item || ratingLoading) return;
    setRatingLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setRatingLoading(false);
      return;
    }
    const { error } = await supabase
      .from("ratings")
      .upsert(
        { user_id: user.id, research_id: item.id, score },
        { onConflict: "user_id,research_id" },
      );
    if (error) {
      Alert.alert(t("common_error"), t("common_rating_error"));
      setRatingLoading(false);
      return;
    }
    setMyRating(score);
    const { data: stats } = await supabase
      .rpc("get_rating_stats", { p_research_id: item.id })
      .single();
    const s = stats as unknown as RatingStats | null;
    if (s) {
      setAvgRating(Number(s.avg_score));
      setRatingCount(s.rating_count);
    }
    setRatingLoading(false);
  }

  async function handleComment() {
    if (!session) {
      router.push("/(auth)/login" as any);
      return;
    }
    if (!item || !commentText.trim() || commentLoading) return;
    setCommentLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setCommentLoading(false);
      return;
    }
    const { error } = await supabase
      .from("comments")
      .insert({
        user_id: user.id,
        research_id: item.id,
        content: commentText.trim(),
      });
    if (error) {
      Alert.alert(t("common_error"), t("common_comment_error"));
    } else {
      setCommentText("");
      await loadComments(item.id);
    }
    setCommentLoading(false);
  }

  async function handleDeleteComment(commentId: string) {
    Alert.alert(t("common_delete"), t("blog_comment_delete_confirm"), [
      { text: t("common_cancel"), style: "cancel" },
      {
        text: t("common_delete"),
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase
            .from("comments")
            .delete()
            .eq("id", commentId);
          if (!error && item) await loadComments(item.id);
        },
      },
    ]);
  }

  async function handleEditComment(commentId: string, newContent: string) {
    if (!newContent.trim()) return;
    const { error } = await supabase
      .from("comments")
      .update({ content: newContent.trim() })
      .eq("id", commentId);
    if (!error) {
      setEditingCommentId(null);
      setEditingText("");
      if (item) await loadComments(item.id);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.text.muted}
        />
        <Text style={styles.errorText}>{t("detail_not_found")}</Text>
        <Button
          title={t("common_back")}
          onPress={() => router.back()}
          variant="outline"
        />
      </View>
    );
  }

  const authors = item.research_authors
    .slice()
    .sort((a, b) => a.author_order - b.author_order)
    .map((ra) => ra.authors?.name)
    .filter(Boolean)
    .join(", ");

  const keywords = item.research_keywords
    .map((rk) => rk.keywords?.keyword)
    .filter(Boolean);
  const canReadPdf = ["public", "read_only"].includes(item.access_level);
  const accessInfo = ACCESS_LABELS[item.access_level];
  const categoryName = item.research_categories[0]?.categories?.name_th ?? "";

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* ── Sticky Header ── */}
      <View style={styles.stickyHeader}>
        <PressableScale accessibilityLabel={t('common_back')}
          onPress={() => router.back()}
          style={styles.headerBtn}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text.primary} />
        </PressableScale>
        <Text style={styles.headerSlug} numberOfLines={1}>
          {item.title_th}
        </Text>
        <PressableScale accessibilityLabel={t('a11y_share')} onPress={handleShare} style={styles.headerBtn}>
          <Ionicons
            name="share-outline"
            size={22}
            color={colors.text.primary}
          />
        </PressableScale>
        <PressableScale
          accessibilityLabel={t("tab_favorites")}
          accessibilityState={{ selected: isFavorite }}
          onPress={handleFavorite}
          style={styles.headerBtn}
        >
          <PopView trigger={heartPop}>
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={22}
              color={isFavorite ? "#f87171" : colors.text.primary}
            />
          </PopView>
          {favCount > 0 && <Text style={styles.favCount}>{favCount}</Text>}
        </PressableScale>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <FadeInView>
          {/* ── Hero Row: ปกซ้าย + info ขวา ── */}
          <View style={styles.heroRow}>
            {/* ปก */}
            <View style={styles.coverWrapper}>
              {item.cover_image ? (
                <Image
                  source={{ uri: item.cover_image }}
                  style={styles.cover}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  transition={300}
                />
              ) : (
                <View style={[styles.cover, styles.coverPlaceholder]}>
                  <Ionicons
                    name="document-text-outline"
                    size={40}
                    color={colors.primary}
                  />
                </View>
              )}
            </View>

            {/* Info */}
            <View style={styles.heroInfo}>
              <Text style={styles.title} numberOfLines={4}>
                {item.title_th}
              </Text>
              {item.title_en && (
                <Text style={styles.titleEn} numberOfLines={2}>
                  {item.title_en}
                </Text>
              )}
              {accessInfo && (
                <View
                  style={[
                    styles.accessBadge,
                    {
                      backgroundColor: accessInfo.color + "20",
                      borderColor: accessInfo.color + "50",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.accessDot,
                      { backgroundColor: accessInfo.color },
                    ]}
                  />
                  <Text
                    style={[styles.accessText, { color: accessInfo.color }]}
                  >
                    {t(accessInfo.labelKey)}
                  </Text>
                </View>
              )}
              {/* Rating inline */}
              {ratingCount > 0 ? (
                <View style={styles.ratingInline}>
                  <Text style={styles.ratingNum}>{avgRating.toFixed(1)}</Text>
                  <Text style={{ color: "#f59e0b", fontSize: 14 }}>★</Text>
                  <Text style={styles.ratingInlineCount}>({ratingCount})</Text>
                </View>
              ) : null}
              {/* Stats inline */}
              <View style={styles.statsInline}>
                <Ionicons
                  name="eye-outline"
                  size={13}
                  color={colors.text.muted}
                />
                <Text style={styles.statInlineTxt}>{item.views}</Text>
                <Text style={styles.statDot}>·</Text>
                <Ionicons
                  name="download-outline"
                  size={13}
                  color={colors.text.muted}
                />
                <Text style={styles.statInlineTxt}>{item.downloads}</Text>
              </View>
            </View>
          </View>

          {/* ── Details Grid ── */}
          <View style={styles.detailGrid}>
            {[
              {
                icon: "calendar-outline",
                label: t("detail_year"),
                value: toAD(item.year).toString(),
              },
              {
                icon: "business-outline",
                label: t("detail_org"),
                value: item.organizations?.name_th?.split(" ")[0] ?? "—",
              },
              {
                icon: "folder-outline",
                label: t("detail_category"),
                value: categoryName || "—",
              },
              {
                icon: "heart-outline",
                label: t("detail_likes"),
                value: favCount.toString(),
              },
            ].map((d, i) => (
              <View
                key={i}
                style={[styles.detailCell, i < 3 && styles.detailCellBorder]}
              >
                <Ionicons
                  name={d.icon as any}
                  size={18}
                  color={colors.primary}
                />
                <Text style={styles.detailValue}>{d.value}</Text>
                <Text style={styles.detailLabel}>{d.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Tabs ── */}
          <View style={styles.tabs}>
            {(
              [
                { key: "abstract", label: t("detail_abstract") },
                {
                  key: "comments",
                  label: `${t("comment_title")} (${comments.length})`,
                },
              ] as { key: Tab; label: string }[]
            ).map((tab) => (
              <PressableScale
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === tab.key && styles.tabTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </PressableScale>
            ))}
          </View>

          {/* ── Tab: Abstract ── */}
          {activeTab === "abstract" && (
            <View style={styles.tabContent}>
              {item.abstract && (
                <Text style={styles.abstractText}>{item.abstract}</Text>
              )}
              {authors ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{t("detail_author")}</Text>
                  <Text style={styles.infoValue}>{authors}</Text>
                </View>
              ) : null}
              {keywords.length > 0 && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{t("detail_keywords")}</Text>
                  <View style={styles.keywords}>
                    {keywords.map((kw, i) => (
                      <View key={i} style={styles.keyword}>
                        <Text style={styles.keywordText}>{kw}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              <RelatedList related={related} />
            </View>
          )}

          {/* ── Tab: Comments ── */}
          {activeTab === "comments" && (
            <View style={styles.tabContent}>
              <CommentsTab
                comments={comments}
                commentText={commentText}
                setCommentText={setCommentText}
                commentLoading={commentLoading}
                handleComment={handleComment}
                editingCommentId={editingCommentId}
                setEditingCommentId={setEditingCommentId}
                editingText={editingText}
                setEditingText={setEditingText}
                handleEditComment={handleEditComment}
                handleDeleteComment={handleDeleteComment}
                session={session}
                myRating={myRating}
                ratingLoading={ratingLoading}
                handleRate={handleRate}
                avgRating={avgRating}
                ratingCount={ratingCount}
              />
            </View>
          )}
        </FadeInView>
      </ScrollView>

      {/* ── Bottom action bar: ปุ่มอ่าน PDF ค้างด้านล่างจอ (เงื่อนไข canReadPdf และการตรวจ login เหมือนเดิม) ── */}
      {canReadPdf && !keyboardVisible && (
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, spacing.sm) },
          ]}
        >
          <PressableScale
            style={styles.pdfBtn}
            onPress={() => {
              if (!session) {
                Alert.alert(t("common_error"), t("pdf_login_required"), [
                  {
                    text: t("common_ok"),
                    onPress: () => router.push("/(auth)/login" as any),
                  },
                ]);
                return;
              }
              router.push(`/research/${slug}/pdf` as any);
            }}
          >
            <Ionicons name="document-text" size={18} color="#fff" />
            <Text style={styles.pdfBtnText}>{t("detail_read_pdf")}</Text>
          </PressableScale>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
      padding: spacing.xl,
    },
    errorText: { ...typography.body, color: colors.text.secondary },

    // ── Sticky Header ──
    stickyHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingTop: spacing.xxl,
      paddingBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.xs,
    },
    headerBtn: {
      width: 40,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radius.md,
    },
    headerSlug: {
      flex: 1,
      ...typography.label,
      color: colors.text.primary,
      fontSize: 13,
    },
    favCount: {
      fontSize: 12,
      color: "#f87171",
      fontWeight: "700",
      marginTop: -4,
    },

    scroll: { paddingBottom: spacing.xxl },

    // ── Hero Row ──
    heroRow: {
      flexDirection: "row",
      gap: spacing.md,
      padding: spacing.lg,
      backgroundColor: colors.surface,
    },
    coverWrapper: {
      ...shadows.md,
      borderRadius: radius.md,
      overflow: "hidden",
    },
    cover: { width: COVER_W, height: COVER_H },
    coverPlaceholder: {
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    heroInfo: {
      flex: 1,
      gap: spacing.xs,
      justifyContent: "flex-start",
    },
    title: { ...typography.h3, color: colors.text.primary, lineHeight: 24 },
    titleEn: {
      ...typography.caption,
      color: colors.text.secondary,
      lineHeight: 18,
    },
    accessBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      alignSelf: "flex-start",
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: radius.full,
      borderWidth: 1,
    },
    accessDot: { width: 6, height: 6, borderRadius: 3 },
    accessText: { fontSize: 12, fontWeight: "600" },
    ratingInline: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    ratingNum: { fontSize: 14, fontWeight: "700", color: colors.text.primary },
    ratingInlineCount: { fontSize: 12, color: colors.text.muted },
    statsInline: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    statInlineTxt: { fontSize: 12, color: colors.text.muted },
    statDot: { color: colors.border, fontSize: 12 },

    // ── Bottom action bar (PDF Button) ──
    bottomBar: {
      backgroundColor: colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
    },
    pdfBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      backgroundColor: colors.primary,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
    },
    pdfBtnText: { ...typography.label, color: "#fff", fontSize: 15 },

    // ── Details Grid ──
    detailGrid: {
      flexDirection: "row",
      marginHorizontal: spacing.lg,
      marginTop: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    detailCell: {
      flex: 1,
      alignItems: "center",
      paddingVertical: spacing.md,
      gap: 4,
    },
    detailCellBorder: {
      borderRightWidth: 1,
      borderRightColor: colors.border,
    },
    detailValue: {
      ...typography.label,
      color: colors.text.primary,
      fontSize: 13,
      textAlign: "center",
    },
    detailLabel: {
      fontSize: 12,
      color: colors.text.muted,
      textAlign: "center",
    },

    // ── Tabs ──
    tabs: {
      flexDirection: "row",
      marginTop: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.surface,
    },
    tab: {
      flex: 1,
      paddingVertical: spacing.md,
      alignItems: "center",
      borderBottomWidth: 2,
      borderBottomColor: "transparent",
    },
    tabActive: { borderBottomColor: colors.primary },
    tabText: { ...typography.label, color: colors.text.muted, fontSize: 13 },
    tabTextActive: { color: colors.primary },

    // ── Tab Content ──
    tabContent: {
      padding: spacing.lg,
      gap: spacing.md,
    },
    abstractText: {
      ...typography.body,
      color: colors.text.secondary,
      lineHeight: 26,
    },
    infoRow: { gap: spacing.xs },
    infoLabel: {
      ...typography.label,
      color: colors.text.primary,
      paddingLeft: spacing.sm,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    infoValue: { ...typography.body, color: colors.text.secondary },
    keywords: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    keyword: {
      backgroundColor: colors.primaryLight,
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    keywordText: { ...typography.caption, color: colors.primary },

    // ── Rating Card ──

    // ── Comments ──
  });
}
