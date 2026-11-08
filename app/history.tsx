import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet,
  RefreshControl, Alert,
  Animated, PanResponder, SectionList,
} from 'react-native';
import { PressableScale } from '@/components/ui/PressableScale';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, radius, shadows } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/contexts/LanguageContext';
import { TranslationKey } from '@/constants/translations';
import { getReadingHistory, ReadingHistoryItem, clearAllHistory, removeHistoryItem } from '@/lib/profile';
import { ResearchCardSkeleton } from '@/components/ui/Skeleton';

function toAD(year: number) {
  return year > 2500 ? year - 543 : year;
}

type ThemeColors = ReturnType<typeof useTheme>['colors'];

function getDateLabel(dateStr: string, t: (key: TranslationKey) => string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return t('today');
  if (date.toDateString() === yesterday.toDateString()) return t('yesterday');
  return date.toLocaleDateString('lo-LA', { day: 'numeric', month: 'long', year: 'numeric' });
}

// group items by date อ่านจริง (read_at) — ไม่ใช้ published_at ของ research_items
// เพราะนั่นคือวันที่ตีพิมพ์ ไม่เกี่ยวกับวันที่ user เปิดอ่าน
function groupByDate(items: ReadingHistoryItem[], t: (key: TranslationKey) => string): { title: string; data: ReadingHistoryItem[] }[] {
  const groups: Record<string, ReadingHistoryItem[]> = {};
  items.forEach(item => {
    const label = getDateLabel(item.read_at, t);
    if (!groups[label]) groups[label] = [];
    groups[label].push(item);
  });
  return Object.entries(groups).map(([title, data]) => ({ title, data }));
}

// Swipeable card
function SwipeableHistoryCard({
  item,
  onPress,
  onRemove,
  styles,
  colors,
}: {
  item: ReadingHistoryItem;
  onPress: () => void;
  onRemove: () => void;
  styles: ReturnType<typeof createStyles>;
  colors: ThemeColors;
}) {
  const t = useT();
  const translateX = useRef(new Animated.Value(0)).current;
  const SWIPE_THRESHOLD = -80;
  // สถานะเปิด/ปิด: ref ให้ PanResponder อ่านค่าล่าสุด, state ใช้แสดงแผ่นโปร่งใสทับการ์ดตอนเปิด
  const isOpen = useRef(false);
  const [open, setOpen] = useState(false);

  function closeCard() {
    isOpen.current = false;
    setOpen(false);
    Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
  }

  function openCard() {
    isOpen.current = true;
    setOpen(true);
    Animated.timing(translateX, { toValue: -90, duration: 150, useNativeDriver: true }).start();
  }

  const panResponder = useRef(
    PanResponder.create({
      // ปิดอยู่ → ปัดซ้ายเพื่อเปิด / เปิดอยู่ → ปัดขวาเพื่อปิด
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 10 && (isOpen.current ? g.dx > 0 : g.dx < 0),
      onPanResponderMove: (_, g) => {
        if (!isOpen.current && g.dx < 0) translateX.setValue(Math.max(g.dx, -100));
      },
      onPanResponderRelease: (_, g) => {
        if (isOpen.current) {
          closeCard(); // เปิดอยู่ + ปัดขวา → ปิด
        } else if (g.dx < SWIPE_THRESHOLD) openCard(); // ปัดซ้ายเกิน threshold → เปิด
        else closeCard(); // ไม่ถึง threshold → กลับ
      },
      onPanResponderTerminate: () => {
        if (!isOpen.current) closeCard();
      },
    })
  ).current;

  // แผ่นโปร่งใสทับการ์ดตอนเปิด: รับสัมผัสตั้งแต่แรกแตะ → แตะหรือปล่อยนิ้วเมื่อไรก็ปิดการ์ด (ไม่ไปเปิดรายละเอียด)
  const closePan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: () => closeCard(),
    })
  ).current;

  function handleRemove() {
    Alert.alert(t('common_delete'), t('history_remove_q'), [
      { text: t('common_cancel'), style: 'cancel', onPress: closeCard },
      {
        text: t('common_delete'), style: 'destructive', onPress: () => {
          Animated.timing(translateX, { toValue: -400, duration: 250, useNativeDriver: true }).start(() => onRemove());
        },
      },
    ]);
  }

  return (
    <View style={{ position: 'relative', marginBottom: spacing.sm }}>
      <View style={styles.swipeBg}>
        <PressableScale onPress={handleRemove} style={styles.swipeAction}>
          <Ionicons name="trash-outline" size={22} color="#fff" />
          <Text style={styles.swipeText}>{t('common_delete')}</Text>
        </PressableScale>
      </View>
      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        <PressableScale style={styles.card} onPress={onPress}>
          <View style={styles.coverArea}>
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
                <Ionicons name="document-text" size={28} color={colors.primary} />
              </View>
            )}
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.title} numberOfLines={2}>{item.title_th}</Text>
            {item.title_en && (
              <Text style={styles.titleEn} numberOfLines={1}>{item.title_en}</Text>
            )}
            {item.research_categories[0]?.categories?.name_th && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {item.research_categories[0].categories.name_th}
                </Text>
              </View>
            )}
            <View style={styles.meta}>
              <Text style={styles.year}>{toAD(item.year)}</Text>
              <View style={styles.stats}>
                <Ionicons name="eye-outline" size={11} color={colors.text.muted} />
                <Text style={styles.statText}>{item.views}</Text>
              </View>
            </View>
          </View>
        </PressableScale>
        {/* การ์ดเปิดอยู่ → แผ่นโปร่งใสทับการ์ด แตะเพื่อปิด (ไม่ให้ไปเปิดรายละเอียด) */}
        {open && (
          <View
            style={StyleSheet.absoluteFill}
            {...closePan.panHandlers}
            accessible
            accessibilityRole="button"
            accessibilityLabel={t('common_cancel')}
          />
        )}
      </Animated.View>
    </View>
  );
}

export default function HistoryScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [items, setItems] = useState<ReadingHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getReadingHistory();
    setItems(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  function handleRemove(item: ReadingHistoryItem) {
    removeHistoryItem(item.id);
    setItems(prev => prev.filter(i => i.id !== item.id));
  }

  function handleClearAll() {
    Alert.alert(t('history_clear'), t('history_clear_q'), [
      { text: t('common_cancel'), style: 'cancel' },
      {
        text: t('history_clear'), style: 'destructive',
        onPress: () => { clearAllHistory(); setItems([]); },
      },
    ]);
  }

  const sections = useMemo(() => groupByDate(items, t), [items, t]);

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.header}>
        <PressableScale accessibilityLabel={t('common_back')} onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </PressableScale>
        <Text style={styles.headerTitle}>{t('history_title')}</Text>
        {items.length > 0 && (
          <PressableScale onPress={handleClearAll} style={styles.clearBtn}>
            <Text style={styles.clearText}>{t('history_clear')}</Text>
          </PressableScale>
        )}
      </View>

      {loading ? (
        <View style={styles.list}>
          {[1, 2, 3].map(i => <ResearchCardSkeleton key={i} />)}
        </View>
      ) : items.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="time-outline" size={40} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>{t('history_empty_title')}</Text>
          <Text style={styles.emptyText}>
            {t('history_empty_text')}
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <SwipeableHistoryCard
              item={item}
              onPress={() => router.push(`/research/${item.slug}` as any)}
              onRemove={() => handleRemove(item)}
              styles={styles}
              colors={colors}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          stickySectionHeadersEnabled={false}
        />
      )}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.md,
    },
    backBtn: { padding: spacing.xs },
    headerTitle: { ...typography.h3, color: colors.text.primary, flex: 1 },
    clearBtn: { padding: spacing.xs },
    clearText: { ...typography.caption, color: colors.error },
    sectionHeader: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.xs,
    },
    sectionTitle: { ...typography.label, color: colors.text.muted, fontSize: 12 },
    list: { padding: spacing.md },
    swipeBg: {
      position: 'absolute',
      right: 0, top: 0, bottom: 0,
      width: 90,
      backgroundColor: colors.error,
      borderRadius: radius.xl,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swipeAction: { alignItems: 'center', gap: 4 },
    swipeText: { fontSize: 12, color: '#fff', fontWeight: '600' },
    card: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      ...shadows.sm,
    },
    coverArea: { width: 90 },
    cover: { width: 90, height: 120, backgroundColor: colors.primaryLight },
    coverPlaceholder: {
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardContent: { flex: 1, padding: spacing.md, gap: 4, justifyContent: 'center' },
    title: { ...typography.label, color: colors.text.primary, lineHeight: 20 },
    titleEn: { ...typography.caption, color: colors.text.secondary },
    badge: {
      alignSelf: 'flex-start',
      backgroundColor: colors.primaryLight,
      borderRadius: radius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    badgeText: { ...typography.caption, color: colors.primary },
    meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
    year: { ...typography.caption, color: colors.text.muted },
    stats: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    statText: { ...typography.caption, color: colors.text.muted },
    empty: {
      flex: 1, alignItems: 'center', justifyContent: 'center',
      gap: spacing.sm, padding: spacing.xl,
    },
    emptyIcon: {
      width: 80, height: 80, borderRadius: radius.full,
      backgroundColor: colors.primaryLight,
      alignItems: 'center', justifyContent: 'center',
      marginBottom: spacing.xs,
    },
    emptyTitle: { ...typography.h3, color: colors.text.primary },
    emptyText: { ...typography.bodySmall, color: colors.text.secondary, textAlign: 'center' },
  });
}
