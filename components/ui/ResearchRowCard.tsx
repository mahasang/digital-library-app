import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/ui/Text';
import { Ionicons } from '@expo/vector-icons';
import { BookCover } from '@/components/ui/BookCover';
import { PressableScale } from '@/components/ui/PressableScale';
import { fonts, radius, spacing, typography } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { ResearchItem } from '@/lib/research';

function toAD(year: number) {
  return year > 2500 ? year - 543 : year;
}

type ResearchRowCardProps = {
  item: ResearchItem;
  onPress: () => void;
  /** แสดงจำนวนดาวน์โหลดต่อท้ายจำนวนผู้ดู (ใช้ในรายการโปรด) */
  showDownloads?: boolean;
};

/**
 * การ์ดงานวิจัยแบบแถว (ปกซ้าย ข้อมูลขวา) ใช้ร่วมกันในรายการโปรดและประวัติการอ่าน
 * มีขอบทุกโหมดสี เพื่อให้แยกจากพื้นหลังได้แม้ในโหมดมืดที่เงามองไม่เห็น
 */
export function ResearchRowCard({ item, onPress, showDownloads = false }: ResearchRowCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const category = item.research_categories[0]?.categories?.name_th;

  return (
    <PressableScale style={styles.card} onPress={onPress}>
      <BookCover uri={item.cover_image} width={72} height={100} />
      <View style={styles.cardContent}>
        <Text style={styles.title} numberOfLines={2}>{item.title_th}</Text>
        {item.title_en ? (
          <Text style={styles.titleEn} numberOfLines={1}>{item.title_en}</Text>
        ) : null}
        {category ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{category}</Text>
          </View>
        ) : null}
        <View style={styles.meta}>
          <Text style={styles.year}>{toAD(item.year)}</Text>
          <View style={styles.stats}>
            <Ionicons name="eye-outline" size={11} color={colors.text.muted} />
            <Text style={styles.statText}>{item.views}</Text>
            {showDownloads && (
              <>
                <Ionicons name="download-outline" size={11} color={colors.text.muted} />
                <Text style={styles.statText}>{item.downloads}</Text>
              </>
            )}
          </View>
        </View>
      </View>
    </PressableScale>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.sm,
      paddingLeft: spacing.md,
    },
    cardContent: { flex: 1, gap: 4, justifyContent: 'center' },
    title: { ...typography.label, fontFamily: fonts.serif, fontSize: 15, lineHeight: 24, color: colors.text.primary },
    titleEn: { ...typography.caption, color: colors.text.secondary },
    badge: {
      alignSelf: 'flex-start',
      backgroundColor: colors.primaryLight,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    badgeText: { ...typography.caption, color: colors.primary },
    meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
    year: { ...typography.caption, color: colors.text.muted },
    stats: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    statText: { ...typography.caption, color: colors.text.muted },
  });
}
