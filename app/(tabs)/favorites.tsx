import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  RefreshControl,
  Animated, PanResponder, Alert,
} from 'react-native';
import { PressableScale } from '@/components/ui/PressableScale';
import * as Haptics from 'expo-haptics';
import { useReducedMotion } from 'react-native-reanimated';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useSession } from '@/hooks/useSession';
import { useT } from '@/contexts/LanguageContext';
import { ResearchRowCard } from '@/components/ui/ResearchRowCard';
import { getFavoriteResearch, toggleFavorite } from '@/lib/profile';
import { ResearchItem } from '@/lib/research';
import { setCache, getCache, CACHE_KEYS } from '@/lib/cache';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { ResearchCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';

type SortKey = 'latest' | 'name';

// Swipeable card component
function SwipeableCard({
  item,
  onPress,
  onRemove,
  styles,
}: {
  item: ResearchItem;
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
  // ตอนลบ: หลังการ์ดเลื่อนออกแล้ว ให้ความสูงหดเหลือ 0 + จางหาย เพื่อให้การ์ดล่างค่อยๆ เลื่อนขึ้น (ไม่กระโดด)
  const reduceMotion = useReducedMotion();
  const measuredH = useRef(0);
  const collapseH = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [collapsing, setCollapsing] = useState(false);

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
      onPanResponderRelease: () => {
        closeCard();
      },
    })
  ).current;

  function collapseThenRemove() {
    if (reduceMotion || measuredH.current <= 0) {
      onRemove();
      return;
    }
    collapseH.setValue(measuredH.current);
    setCollapsing(true);
    Animated.parallel([
      Animated.timing(collapseH, { toValue: 0, duration: 200, useNativeDriver: false }),
      Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: false }),
    ]).start(() => onRemove());
  }

  function handleRemove() {
    Alert.alert(t('fav_remove'), t('fav_remove_q'), [
      { text: t('common_cancel'), style: 'cancel', onPress: closeCard },
      {
        text: t('common_delete'), style: 'destructive', onPress: () => {
          Animated.timing(translateX, { toValue: -400, duration: 250, useNativeDriver: true }).start(() => collapseThenRemove());
        },
      },
    ]);
  }

  return (
    <Animated.View
      onLayout={(e) => {
        if (!collapsing) measuredH.current = e.nativeEvent.layout.height;
      }}
      style={collapsing ? { height: collapseH, opacity: fade, overflow: 'hidden' } : undefined}
    >
      <View style={{ position: 'relative', marginBottom: spacing.sm }}>
        {/* พื้นหลังแดง */}
        <View style={styles.swipeBg}>
          <PressableScale onPress={handleRemove} style={styles.swipeAction}>
            <Ionicons name="trash-outline" size={22} color="#fff" />
            <Text style={styles.swipeText}>{t('common_delete')}</Text>
          </PressableScale>
        </View>
        {/* Card */}
        <Animated.View
          style={{ transform: [{ translateX }] }}
          {...panResponder.panHandlers}
        >
          <ResearchRowCard item={item} onPress={onPress} showDownloads />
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

export default function FavoritesScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const session = useSession();
  const { isOnline } = useNetworkStatus();
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sort, setSort] = useState<SortKey>('latest');

  const load = useCallback(async () => {
    setLoading(true);
    if (isOnline) {
      const data = await getFavoriteResearch();
      setItems(data);
      setCache(CACHE_KEYS.FAVORITES, data);
    } else {
      const cached = await getCache<ResearchItem[]>(CACHE_KEYS.FAVORITES);
      if (cached) setItems(cached);
    }
    setLoading(false);
  }, [isOnline]);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  async function handleRemove(item: ResearchItem) {
    await toggleFavorite(item.id);
    setItems(prev => prev.filter(i => i.id !== item.id));
  }

  const sorted = useMemo(() => {
    if (sort === 'name') return [...items].sort((a, b) => a.title_th.localeCompare(b.title_th));
    return items; // latest = order from DB
  }, [items, sort]);

  if (session === undefined) return null;

  if (!session) {
    return (
      <View style={styles.container}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('tab_favorites')}</Text>
        </View>
        <EmptyState
          icon="heart-outline"
          title={t('fav_login')}
          text={t('fav_login_text')}
          actionLabel={t('login_btn')}
          onAction={() => router.push('/(auth)/login' as any)}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('tab_favorites')}</Text>
        {items.length > 0 && (
          <Text style={styles.headerCount}>{items.length} {t('fav_items')}</Text>
        )}
      </View>

      {/* Sort bar */}
      {items.length > 1 && (
        <View style={styles.sortBar}>
          <Text style={styles.sortLabel}>{t('fav_sort_by')}</Text>
          {(['latest', 'name'] as SortKey[]).map(s => (
            <PressableScale
              key={s}
              style={[styles.sortBtn, sort === s && styles.sortBtnActive]}
              onPress={() => setSort(s)}
            >
              <Text style={[styles.sortBtnText, sort === s && styles.sortBtnTextActive]}>
                {s === 'latest' ? t('fav_sort_latest') : t('fav_sort_name')}
              </Text>
            </PressableScale>
          ))}
        </View>
      )}

      {loading ? (
        <View style={styles.list}>
          {[1, 2, 3].map(i => <ResearchCardSkeleton key={i} />)}
        </View>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title={t('fav_empty_title')}
          text={t('fav_empty_text')}
          actionLabel={t('fav_search')}
          onAction={() => router.push('/search' as any)}
        />
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <SwipeableCard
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
        />
      )}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headerTitle: { ...typography.h3, color: colors.text.primary },
    headerCount: { ...typography.caption, color: colors.text.muted },
    sortBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    sortLabel: { ...typography.caption, color: colors.text.secondary },
    sortBtn: {
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
      borderRadius: radius.full,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    sortBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    sortBtnText: { ...typography.caption, color: colors.text.secondary },
    sortBtnTextActive: { color: '#fff' },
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
