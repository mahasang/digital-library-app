import { createCommentStyles } from "@/components/research/commentStyles";
import { StarRating } from "@/components/research/StarRating";
import { formatRelativeDays } from "@/lib/relativeTime";
import { PressableScale } from "@/components/ui/PressableScale";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useT } from "@/contexts/LanguageContext";
import type { useSession } from "@/hooks/useSession";
import { useTheme } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { ActivityIndicator, TextInput, View } from "react-native";
import { Text } from "@/components/ui/Text";

export type Comment = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  author_name: string;
  author_avatar_url: string | null;
};

type SetState<T> = React.Dispatch<React.SetStateAction<T>>;

type Props = {
  comments: Comment[];
  commentText: string;
  setCommentText: SetState<string>;
  commentLoading: boolean;
  handleComment: () => void;
  editingCommentId: string | null;
  setEditingCommentId: SetState<string | null>;
  editingText: string;
  setEditingText: SetState<string>;
  handleEditComment: (commentId: string, newContent: string) => void;
  handleDeleteComment: (commentId: string) => void;
  session: ReturnType<typeof useSession>;
  myRating: number;
  ratingLoading: boolean;
  handleRate: (score: number) => void;
  avgRating: number;
  ratingCount: number;
};

/**
 * แท็บคะแนน + คอมเมนต์ของหน้ารายละเอียดงานวิจัย (ย้ายมาจาก app/research/[slug].tsx)
 * เฉพาะส่วนแสดงผล — state และฟังก์ชันที่เรียก Supabase (ให้คะแนน เพิ่ม/แก้/ลบคอมเมนต์)
 * ยังอยู่ที่หน้าหลักและส่งเข้ามาทาง props
 */
export function CommentsTab({
  comments,
  commentText,
  setCommentText,
  commentLoading,
  handleComment,
  editingCommentId,
  setEditingCommentId,
  editingText,
  setEditingText,
  handleEditComment,
  handleDeleteComment,
  session,
  myRating,
  ratingLoading,
  handleRate,
  avgRating,
  ratingCount,
}: Props) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createCommentStyles(colors), [colors]);

  return (
    <>
      {/* Rating summary */}
      <View style={styles.ratingCard}>
        <View style={styles.ratingLeft}>
          <Text style={styles.ratingBig}>
            {ratingCount > 0 ? avgRating.toFixed(1) : "—"}
          </Text>
          <StarRating
            score={avgRating}
            readonly
            size={16}
            colors={colors}
          />
          <Text style={styles.ratingCountTxt}>
            {ratingCount} {t("rating_count")}
          </Text>
        </View>
        <View style={styles.ratingRight}>
          <Text style={styles.ratingLabel}>
            {session ? t("rating_label") : t("rating_login")}
          </Text>
          {session && (
            <StarRating
              score={myRating}
              onRate={handleRate}
              size={32}
              readonly={ratingLoading}
              colors={colors}
            />
          )}
          {ratingLoading && (
            <ActivityIndicator size="small" color={colors.primary} />
          )}
        </View>
      </View>

      {/* Comment input */}
      <View style={styles.commentInputRow}>
        <TextInput
          style={styles.commentBox}
          placeholder={
            session ? t("comment_placeholder") : t("comment_login")
          }
          placeholderTextColor={colors.text.muted}
          value={commentText}
          onChangeText={setCommentText}
          multiline
          maxLength={500}
          editable={!!session}
        />
        <PressableScale accessibilityLabel={t('a11y_send')}
          style={[
            styles.commentSend,
            (!commentText.trim() || !session) && { opacity: 0.4 },
          ]}
          onPress={handleComment}
          disabled={!commentText.trim() || !session || commentLoading}
        >
          {commentLoading ? (
            <ActivityIndicator size="small" color={colors.text.inverse} />
          ) : (
            <Ionicons name="send" size={16} color={colors.text.inverse} />
          )}
        </PressableScale>
      </View>

      {/* Comment list */}
      {comments.length === 0 ? (
        <Text style={styles.noComment}>{t("comment_empty")}</Text>
      ) : (
        comments.map((c) => {
          const isOwn = !!session && c.user_id === session.user.id;
          const isEditing = editingCommentId === c.id;
          return (
            <View key={c.id} style={styles.commentItem}>
              <View style={styles.commentAvatar}>
                <UserAvatar
                  uri={c.author_avatar_url}
                  seed={c.user_id}
                  size={36}
                />
              </View>
              <View style={styles.commentBubble}>
                <View style={styles.commentHeader}>
                  <Text style={styles.commentName}>
                    {c.author_name}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Text style={styles.commentTime}>
                      {formatRelativeDays(c.created_at, t)}
                    </Text>
                    {isOwn && !isEditing && (
                      <>
                        <PressableScale accessibilityLabel={t('a11y_edit')}
                          onPress={() => {
                            setEditingCommentId(c.id);
                            setEditingText(c.content);
                          }}
                        >
                          <Ionicons
                            name="pencil-outline"
                            size={12}
                            color={colors.text.muted}
                          />
                        </PressableScale>
                        <PressableScale accessibilityLabel={t('common_delete')}
                          onPress={() => handleDeleteComment(c.id)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={12}
                            color={colors.error}
                          />
                        </PressableScale>
                      </>
                    )}
                  </View>
                </View>

                {isEditing ? (
                  <View style={{ gap: 6 }}>
                    <TextInput
                      style={styles.commentBox}
                      value={editingText}
                      onChangeText={setEditingText}
                      multiline
                      maxLength={500}
                      autoFocus
                    />
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 8,
                        justifyContent: "flex-end",
                      }}
                    >
                      <PressableScale
                        onPress={() => {
                          setEditingCommentId(null);
                          setEditingText("");
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            color: colors.text.muted,
                          }}
                        >
                          {t("common_cancel")}
                        </Text>
                      </PressableScale>
                      <PressableScale
                        onPress={() =>
                          handleEditComment(c.id, editingText)
                        }
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            color: colors.primary,
                            fontWeight: "600",
                          }}
                        >
                          {t("account_save")}
                        </Text>
                      </PressableScale>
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
    </>
  );
}
