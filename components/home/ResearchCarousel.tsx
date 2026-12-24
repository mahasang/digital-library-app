import { PressableScale } from "@/components/ui/PressableScale";
import { StaggerItem } from "@/components/ui/StaggerItem";
import { fonts, spacing, typography } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { formatRelativeDays } from "@/lib/relativeTime";
import { useTheme } from "@/hooks/useTheme";
import type { ResearchItem } from "@/lib/research";
import { Ionicons } from "@expo/vector-icons";
import { BookCover } from "@/components/ui/BookCover";
import { router } from "expo-router";
import { useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui/Text";

// แถวหนังสือเลื่อนแนวนอนของหน้าแรก ใช้ทั้ง "ยอดนิยม" และ "ล่าสุด"
// (ย้ายมาจาก app/(tabs)/index.tsx ไม่เปลี่ยนโค้ด — สองส่วนเดิมซ้ำกัน จึงรวมเป็นตัวเดียว)
const H_CARD_WIDTH = 140;
const H_COVER_HEIGHT = 196; // ratio 1:1.4

// แสดง rating เป็นตัวเลข เช่น "4.6 ★"
function RatingBadge({ score, count, color }: { score: number; count: number; color: string }) {
  if (count === 0) return null;
  return (
    <Text
      style={{
        fontSize: 11,
        color,
        fontWeight: "600",
        marginTop: 2,
      }}
    >
      {score.toFixed(1)} ★
    </Text>
  );
}

function SkeletonCard({ colors }: { colors: any }) {
  return (
    <View
      style={{
        width: H_CARD_WIDTH,
        borderRadius: 8,
        backgroundColor: colors.border,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          width: H_CARD_WIDTH,
          height: H_COVER_HEIGHT,
          backgroundColor: colors.border,
        }}
      />
      <View style={{ padding: 8, gap: 4 }}>
        <View
          style={{
            height: 10,
            backgroundColor: colors.primaryLight,
            borderRadius: 4,
          }}
        />
        <View
          style={{
            height: 10,
            width: "60%",
            backgroundColor: colors.primaryLight,
            borderRadius: 4,
          }}
        />
      </View>
    </View>
  );
}

type Props = {
  title: string;
  items: ResearchItem[];
  total: number;
  ratings: Record<string, { avg: number; count: number }>;
};

export function ResearchCarousel({ title, items, total, ratings }: Props) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const renderHCard = ({ item, index }: { item: ResearchItem; index: number }) => {
    const rating = ratings[item.id];
    return (
      <StaggerItem index={index}>
        <PressableScale
          style={styles.hCard}
          onPress={() => router.push(`/research/${item.slug}` as any)}
        >
          <BookCover uri={item.cover_image} width={H_CARD_WIDTH} height={H_COVER_HEIGHT} iconSize={32} />
          <View style={styles.hInfo}>
            <Text style={styles.hTitle} numberOfLines={2}>
              {item.title_th}
            </Text>
            {rating && rating.count > 0 && (
              <RatingBadge score={rating.avg} count={rating.count} color={colors.accent} />
            )}
            {item.views > 0 && (
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 4,
                  marginTop: 2,
                }}
              >
                <Ionicons name="eye-outline" size={11} color={colors.text.muted} />
                <Text style={styles.hMeta}>{item.views}</Text>
                {item.published_at ? (
                  <Text style={[styles.hMeta, { marginLeft: 2 }]}>
                    {formatRelativeDays(item.published_at, t)}
                  </Text>
                ) : null}
              </View>
            )}
          </View>
        </PressableScale>
      </StaggerItem>
    );
  };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {total > 10 && (
          <PressableScale
            onPress={() => router.push("/(tabs)/research" as any)}
          >
            <Text style={styles.seeAll}>{t("home_see_more")}</Text>
          </PressableScale>
        )}
      </View>
      {items.length === 0 ? (
        <View
          style={{
            flexDirection: "row",
            gap: spacing.sm,
            paddingLeft: spacing.xs,
          }}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonCard key={i} colors={colors} />
          ))}
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderHCard}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hList}
          ItemSeparatorComponent={() => (
            <View style={{ width: spacing.sm }} />
          )}
        />
      )}
      <View style={styles.shelf} />
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    section: {},
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: spacing.sm,
    },
    sectionTitle: { ...typography.h3, color: colors.text.primary },
    seeAll: { ...typography.bodySmall, color: colors.primary },

    // เส้นชั้นวางใต้แถวปก ให้ดูเหมือนหนังสือวางบนชั้น
    hList: {
      paddingTop: spacing.xs,
      paddingBottom: spacing.xs,
      paddingHorizontal: spacing.xs,
    },
    hCard: { width: H_CARD_WIDTH },
    hInfo: { paddingTop: spacing.sm, paddingRight: spacing.xs },
    hTitle: {
      fontFamily: fonts.serif,
      fontSize: 13,
      color: colors.text.primary,
      lineHeight: 21,
    },
    shelf: { height: 6, borderRadius: 3, backgroundColor: colors.border, marginTop: -spacing.xs },
    hMeta: { fontSize: 11, color: colors.text.muted },
  });
}
