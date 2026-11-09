import { createRelatedStyles } from "@/components/research/relatedStyles";
import { PressableScale } from "@/components/ui/PressableScale";
import { spacing } from "@/constants/theme";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import type { ResearchItem } from "@/lib/research";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";

/**
 * รายการงานวิจัยที่เกี่ยวข้อง (ย้ายมาจาก app/research/[slug].tsx ไม่เปลี่ยนโค้ด)
 */
export function RelatedList({ related }: { related: ResearchItem[] }) {
  const { colors } = useTheme();
  const t = useT();
  const styles = useMemo(() => createRelatedStyles(colors), [colors]);

  return (
    <>
      {related.length > 0 && (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t("detail_related")}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: spacing.xs }}
          >
            {related.map((r) => (
              <PressableScale
                key={r.id}
                style={styles.relatedCard}
                onPress={() =>
                  router.push(`/research/${r.slug}` as any)
                }
              >
                {r.cover_image ? (
                  <Image
                    source={{ uri: r.cover_image }}
                    style={styles.relatedCover}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={200}
                  />
                ) : (
                  <View
                    style={[
                      styles.relatedCover,
                      {
                        backgroundColor: colors.primaryLight,
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                  >
                    <Ionicons
                      name="document-text"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                )}
                <Text style={styles.relatedTitle} numberOfLines={2}>
                  {r.title_th}
                </Text>
              </PressableScale>
            ))}
          </ScrollView>
        </View>
      )}
    </>
  );
}
