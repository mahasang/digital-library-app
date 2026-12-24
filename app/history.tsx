import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, RefreshControl, Alert, Animated, PanResponder, SectionList } from 'react-native';
import { Text } from '@/components/ui/Text';
import { PressableScale } from '@/components/ui/PressableScale';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage, useT } from '@/contexts/LanguageContext';
import { dateLocale } from '@/lib/relativeTime';
import { useCollapseRemove } from '@/hooks/useCollapseRemove';
import { ResearchRowCard } from '@/components/ui/ResearchRowCard';
import { AppLanguage, TranslationKey } from '@/constants/translations';
import { getReadingHistory, ReadingHistoryItem, clearAllHistory, removeHistoryItem } from '@/lib/profile';
import { ResearchCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';


function getDateLabel(dateStr: string, t: (key: TranslationKey) => string, language: AppLanguage): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return t('today');
  if (date.toDateString() === yesterday.toDateString()) return t('yesterday');
  return date.toLocaleDateString(dateLocale(language), { day: 'numeric', month: 'long', year: 'numeric' });
}

// group items by date อ่านจริง (read_at) — ไม่ใช้ published_at ของ research_items
// เพราะนั่นคือวันที่ตีพิมพ์ ไม่เกี่ยวกับวันที่ user เปิดอ่าน
function groupByDate(items: ReadingHistoryItem[], t: (key: TranslationKey) => string, language: AppLanguage): { title: string; data: ReadingHistoryItem[] }[] {
  const groups: Record<string, ReadingHistoryItem[]> = {};
  items.forEach(item => {
    const label = getDateLabel(item.read_at, t, language);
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
}: {
  item: ReadingHistoryItem;
  onPress: () => void;
  onRemove: () => void;
  styles: ReturnType<typeof createStyles>;
}) {
  const t = useT();
  const translateX = useRef(new Animated.Value(0)).current;
  const SWIPE_THRESHOLD = -80;
  // สถานะเปิด/ปิด: ref ให้ PanResponder อ่านค่าล่าสุด, state ใช้แสดงแผ่นโปร่งใสทับการ์ดตอนเปิด
  const isOpen = useRef(false);
  const [open, setOpen] = useState(false);
  // ตอนลบ: หลังการ์ดเลื่อนออกแล้ว ให้ความสูงหดเหลือ 0 + จางหาย (ดู hooks/useCollapseRemove)
  const { collapseThenRemove, wrapperProps } = useCollapseRemove(onRemove);

  function closeCard() {
    isOpen.current = false;
    setOpen(false);
    Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
  }

  function openCard() {
    isOpen.current = true;
    setOpen(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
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
          Animated.timing(translateX, { toValue: -400, duration: 250, useNativeDriver: true }).start(() => collapseThenRemove());
        },
      },
    ]);
  }

  return (
    <Animated.View {...wrapperProps}>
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
          <ResearchRowCard item={item} onPress={onPress} />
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
    </Animated.View>
  );
}

export default function HistoryScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const { language } = useLanguage();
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

  const sections = useMemo(() => groupByDate(items, t, language), [items, t, language]);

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
        <EmptyState
          icon="time-outline"
          title={t('history_empty_title')}
          text={t('history_empty_text')}
        />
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
  });
}
