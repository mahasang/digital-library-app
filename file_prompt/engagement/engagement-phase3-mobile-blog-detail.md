# Engagement Phase 3 — Mobile Blog Detail: Like + Comments

## บริบท

- Expo SDK 54, React Native
- `app/blog/[slug].tsx` มีอยู่แล้ว — เพิ่ม like + comments เข้าไป
- `lib/blog.ts` มีอยู่แล้ว — `getBlogPostBySlug`, `getLocalizedBlogField`
- Pattern comments: reuse จาก `app/research/[slug].tsx` (get_comments RPC → `get_blog_comments`)
- Pattern like: `supabase.from("favorites")` insert/delete + `get_blog_favorites_count` RPC
- `useSession()` → `Session | null | undefined` (undefined = loading)
- `useT()` และ `useLanguage()` จาก `@/contexts/LanguageContext`
- Translation keys เพิ่มใน `constants/translations.ts`

## ขอบเขต

- **แก้เฉพาะ `app/blog/[slug].tsx`** — full replace
- **แก้ `constants/translations.ts`** — เพิ่ม keys
- ห้ามแตะ `lib/blog.ts`, `app/blog/index.tsx`, `hooks/useSession.ts`
- ห้ามแตะ research screens ใดๆ

---

## Step 0 — Inspect ก่อน

```bash
# ดู get_blog_comments RPC signature ใน supabase (ตรวจ param names)
grep -n "get_blog_comments\|get_blog_favorites" lib/supabase/database.types.ts 2>/dev/null || echo "not found in web types"

# ดู research [slug].tsx ส่วน comment + like เพื่อ reuse pattern
grep -n "comment\|Comment\|favorite\|like\|Like\|handleFav\|loadComment\|get_blog" app/research/\[slug\].tsx | head -40

# ดู translation keys blog ปัจจุบันทั้งหมด
grep -n "blog_" constants/translations.ts

# ตรวจ supabase client import ใน mobile
head -5 lib/supabase.ts 2>/dev/null || grep -rn "createClient\|supabase" lib/supabase.ts | head -5
```

รายงานสิ่งที่พบก่อน — โดยเฉพาะ:
1. `get_blog_comments` param name ใน mobile types (อาจเป็น `p_blog_post_id` หรืออื่น)
2. blog translation keys ที่มีอยู่แล้วครบหรือยัง

---

## Step 1 — เพิ่ม translation keys ใน `constants/translations.ts`

เพิ่ม keys ต่อไปนี้ต่อท้าย blog section (บรรทัดหลัง `blog_published`):

```typescript
blog_like: { lo: 'ຖືກໃຈ', th: 'ถูกใจ', en: 'Like', vi: 'Thích' },
blog_liked: { lo: 'ຖືກໃຈແລ້ວ', th: 'ถูกใจแล้ว', en: 'Liked', vi: 'Đã thích' },
blog_comments: { lo: 'ຄຳເຫັນ', th: 'ความคิดเห็น', en: 'Comments', vi: 'Bình luận' },
blog_comment_placeholder: { lo: 'ຂຽນຄຳເຫັນ...', th: 'เขียนความคิดเห็น...', en: 'Write a comment...', vi: 'Viết bình luận...' },
blog_comment_login: { lo: 'ເຂົ້າສູ່ລະບົບເພື່ອຄຳເຫັນ', th: 'เข้าสู่ระบบเพื่อแสดงความเห็น', en: 'Sign in to comment', vi: 'Đăng nhập để bình luận' },
blog_comment_empty: { lo: 'ຍັງບໍ່ມີຄຳເຫັນ', th: 'ยังไม่มีความคิดเห็น', en: 'No comments yet', vi: 'Chưa có bình luận' },
blog_comment_delete_confirm: { lo: 'ທ່ານຕ້ອງການລຶບຄຳເຫັນນີ້ບໍ?', th: 'ต้องการลบความคิดเห็นนี้ใช่ไหม?', en: 'Delete this comment?', vi: 'Xóa bình luận này?' },
```

---

## Step 2 — Full replace `app/blog/[slug].tsx`

```typescript
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useT } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSession } from "@/hooks/useSession";
import { spacing, typography, radius } from "@/constants/theme";
import {
  getBlogPostBySlug,
  getLocalizedBlogField,
  type BlogPost,
} from "@/lib/blog";
import { supabase } from "@/lib/supabase";

// ── Types ──────────────────────────────────────────────────────────────────

type BlogComment = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  author_name: string;
  author_avatar_url: string | null;
};

// ── Helpers ────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ເມື່ອກີ້";
  if (mins < 60) return `${mins} ນາທີ`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ຊົ່ວໂມງ`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} ວັນ`;
  return new Date(dateStr).toLocaleDateString("lo-LA");
}

// ── Screen ─────────────────────────────────────────────────────────────────

export default function BlogDetailScreen() {
  const { colors } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const session = useSession();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // post
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  // like
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  // comments
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  // ── Load post ──────────────────────────────────────────────────────────

  useEffect(() => {
    if (!slug) return;
    getBlogPostBySlug(slug).then((data) => {
      setPost(data);
      setLoading(false);
    });
  }, [slug]);

  // ── Load like + comments after post loaded ────────────────────────────

  useEffect(() => {
    if (!post) return;

    // like count
    supabase
      .rpc("get_blog_favorites_count", { p_blog_post_id: post.id })
      .then(({ data }) => setLikeCount(Number(data ?? 0)));

    // my like status
    if (session) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user) return;
        supabase
          .from("favorites")
          .select("id")
          .eq("user_id", user.id)
          .eq("blog_post_id", post.id)
          .maybeSingle()
          .then(({ data }) => setLiked(Boolean(data)));
      });
    }

    // comments
    loadComments(post.id);
  }, [post, session]);

  // ── Handlers ───────────────────────────────────────────────────────────

  async function loadComments(blogPostId: string) {
    const { data } = await supabase.rpc("get_blog_comments", {
      p_blog_post_id: blogPostId,
      p_limit: 50,
    });
    setComments((data as unknown as BlogComment[]) ?? []);
  }

  async function handleLike() {
    if (!session) {
      router.push("/(auth)/login" as any);
      return;
    }
    if (!post || likeLoading) return;
    setLikeLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLikeLoading(false);
      return;
    }

    if (liked) {
      // unlike
      await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("blog_post_id", post.id);
      setLiked(false);
      setLikeCount((prev) => Math.max(0, prev - 1));
    } else {
      // like
      await supabase.from("favorites").insert({
        user_id: user.id,
        blog_post_id: post.id,
      });
      setLiked(true);
      setLikeCount((prev) => prev + 1);
    }
    setLikeLoading(false);
  }

  async function handleAddComment() {
    if (!session) {
      router.push("/(auth)/login" as any);
      return;
    }
    if (!post || !commentText.trim() || commentLoading) return;
    setCommentLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setCommentLoading(false);
      return;
    }

    const { error } = await supabase.from("comments").insert({
      blog_post_id: post.id,
      user_id: user.id,
      content: commentText.trim(),
    });

    if (error) {
      Alert.alert("ຜິດພາດ", "ບໍ່ສາມາດສົ່ງຄຳເຫັນໄດ້");
    } else {
      setCommentText("");
      await loadComments(post.id);
    }
    setCommentLoading(false);
  }

  async function handleDeleteComment(commentId: string) {
    if (!post) return;
    Alert.alert(
      t("blog_comment_delete_confirm"),
      "",
      [
        { text: "ຍົກເລີກ", style: "cancel" },
        {
          text: "ລຶບ",
          style: "destructive",
          onPress: async () => {
            await supabase.from("comments").delete().eq("id", commentId);
            await loadComments(post.id);
          },
        },
      ]
    );
  }

  async function handleEditComment(commentId: string, newContent: string) {
    if (!newContent.trim() || !post) return;
    await supabase
      .from("comments")
      .update({ content: newContent.trim() })
      .eq("id", commentId);
    setEditingId(null);
    setEditingText("");
    await loadComments(post.id);
  }

  // ── Loading / not found ───────────────────────────────────────────────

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
        <Ionicons name="alert-circle-outline" size={48} color={colors.text.muted} />
        <Text style={styles.emptyText}>ບໍ່ພົບບົດຄວາມ</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>{t("blog_back")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const title = getLocalizedBlogField(post, "title", language);
  const content = getLocalizedBlogField(post, "content", language);
  const currentUserId = (session as any)?.user?.id ?? null;

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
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
        keyboardShouldPersistTaps="handled"
      >
        {/* Cover */}
        {post.cover_image && (
          <Image
            source={{ uri: post.cover_image }}
            style={styles.cover}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        )}

        {/* Body */}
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

        {/* ── Like button ─────────────────────────────────────────────── */}
        <View style={styles.likeRow}>
          <TouchableOpacity
            style={[styles.likeBtn, liked && styles.likeBtnActive]}
            onPress={handleLike}
            disabled={likeLoading}
            activeOpacity={0.7}
          >
            {likeLoading ? (
              <ActivityIndicator size="small" color={liked ? "#fff" : colors.primary} />
            ) : (
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={18}
                color={liked ? "#fff" : colors.primary}
              />
            )}
            <Text style={[styles.likeBtnText, liked && styles.likeBtnTextActive]}>
              {liked ? t("blog_liked") : t("blog_like")}
            </Text>
            {likeCount > 0 && (
              <Text style={[styles.likeCount, liked && styles.likeBtnTextActive]}>
                ({likeCount})
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Comments ────────────────────────────────────────────────── */}
        <View style={styles.commentSection}>
          <Text style={styles.commentTitle}>
            {t("blog_comments")} ({comments.length})
          </Text>

          {/* Input */}
          <View style={styles.commentInputRow}>
            <TextInput
              style={styles.commentBox}
              placeholder={
                session ? t("blog_comment_placeholder") : t("blog_comment_login")
              }
              placeholderTextColor={colors.text.muted}
              value={commentText}
              onChangeText={setCommentText}
              multiline
              maxLength={1000}
              editable={!!session}
            />
            <TouchableOpacity
              style={[
                styles.commentSend,
                (!commentText.trim() || !session) && { opacity: 0.4 },
              ]}
              onPress={handleAddComment}
              disabled={!commentText.trim() || !session || commentLoading}
            >
              {commentLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="send" size={16} color="#fff" />
              )}
            </TouchableOpacity>
          </View>

          {/* Comment list */}
          {comments.length === 0 ? (
            <Text style={styles.commentEmpty}>{t("blog_comment_empty")}</Text>
          ) : (
            comments.map((c) => {
              const isOwn = currentUserId && c.user_id === currentUserId;
              const isEditing = editingId === c.id;
              const initials = c.author_name.slice(0, 2).toUpperCase();

              return (
                <View key={c.id} style={styles.commentItem}>
                  {/* Avatar */}
                  <View style={styles.commentAvatar}>
                    {c.author_avatar_url ? (
                      <Image
                        source={{ uri: c.author_avatar_url }}
                        style={styles.avatarImg}
                        contentFit="cover"
                      />
                    ) : (
                      <Text style={styles.avatarInitials}>{initials}</Text>
                    )}
                  </View>

                  {/* Bubble */}
                  <View style={styles.commentBubble}>
                    <View style={styles.commentHeader}>
                      <Text style={styles.commentName}>{c.author_name}</Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Text style={styles.commentTime}>{timeAgo(c.created_at)}</Text>
                        {isOwn && !isEditing && (
                          <>
                            <TouchableOpacity
                              onPress={() => {
                                setEditingId(c.id);
                                setEditingText(c.content);
                              }}
                            >
                              <Ionicons name="pencil" size={12} color={colors.text.muted} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleDeleteComment(c.id)}>
                              <Ionicons name="trash-outline" size={12} color={colors.error} />
                            </TouchableOpacity>
                          </>
                        )}
                      </View>
                    </View>

                    {isEditing ? (
                      <View style={{ gap: 6, marginTop: 4 }}>
                        <TextInput
                          style={styles.commentBox}
                          value={editingText}
                          onChangeText={setEditingText}
                          multiline
                          maxLength={1000}
                          autoFocus
                        />
                        <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
                          <TouchableOpacity
                            onPress={() => {
                              setEditingId(null);
                              setEditingText("");
                            }}
                          >
                            <Text style={{ fontSize: 12, color: colors.text.muted }}>
                              ຍົກເລີກ
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleEditComment(c.id, editingText)}
                          >
                            <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "600" }}>
                              ບັນທຶກ
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <Text style={styles.commentText}>{c.content}</Text>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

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
    scroll: { paddingBottom: spacing.xxl * 2 },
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

    // Like
    likeRow: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    likeBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      alignSelf: "flex-start",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.full ?? 999,
      borderWidth: 1.5,
      borderColor: colors.primary,
      backgroundColor: "transparent",
    },
    likeBtnActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    likeBtnText: {
      ...typography.label,
      fontSize: 13,
      color: colors.primary,
    },
    likeBtnTextActive: { color: "#fff" },
    likeCount: {
      fontSize: 12,
      color: colors.primary,
    },

    // Comments
    commentSection: {
      padding: spacing.lg,
      gap: spacing.md,
    },
    commentTitle: {
      ...typography.h3,
      color: colors.text.primary,
      paddingLeft: spacing.sm,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    commentInputRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: spacing.sm,
    },
    commentBox: {
      flex: 1,
      minHeight: 44,
      maxHeight: 120,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      ...typography.body,
      color: colors.text.primary,
      backgroundColor: colors.surface,
    },
    commentSend: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    commentEmpty: {
      ...typography.caption,
      color: colors.text.muted,
      textAlign: "center",
      paddingVertical: spacing.lg,
    },
    commentItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: spacing.sm,
    },
    commentAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      flexShrink: 0,
    },
    avatarImg: { width: 36, height: 36 },
    avatarInitials: { fontSize: 12, fontWeight: "700", color: colors.primary },
    commentBubble: {
      flex: 1,
      backgroundColor: colors.primaryLight,
      borderRadius: radius.lg,
      borderTopLeftRadius: 4,
      padding: spacing.sm,
      gap: 4,
    },
    commentHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    commentName: { fontSize: 12, fontWeight: "700", color: colors.primary },
    commentTime: { ...typography.caption, color: colors.text.muted, fontSize: 10 },
    commentText: {
      ...typography.bodySmall,
      color: colors.text.primary,
      lineHeight: 20,
    },
  });
}
```

---

## Step 3 — Validate

```bash
npx tsc --noEmit
npm run lint
```

ผลที่คาดหวัง: 0 errors (warnings เดิมได้)

---

## Checklist ตรวจสอบหลังรัน

- [ ] `npx tsc --noEmit` → 0 errors
- [ ] `npm run lint` → 0 errors
- [ ] เปิด blog detail → เห็น content ปกติ
- [ ] เห็นปุ่ม ❤️ ຖືກໃຈ ใต้เนื้อหา + count
- [ ] Guest กดปุ่ม → redirect login
- [ ] Login กดปุ่ม → เปลี่ยนเป็น ຖືກໃຈແລ້ວ + count เพิ่ม
- [ ] กดซ้ำ → unlike → count ลด
- [ ] Comment section แสดงอยู่ใต้ like
- [ ] Login → พิมพ์ comment → กด send → ปรากฏในรายการ
- [ ] Comment ของตัวเอง → เห็น ✏️ 🗑️
- [ ] Research screens ยังทำงานปกติ

---

## Commit message

```
feat(engagement): mobile blog like + comments — Phase 3

- Add like button to blog detail (toggle favorites, optimistic count)
- Add comments section to blog detail (load/add/edit/delete)
- Uses get_blog_comments RPC and favorites table blog_post_id column
- Add blog_like, blog_liked, blog_comments, blog_comment_* translation keys
```
