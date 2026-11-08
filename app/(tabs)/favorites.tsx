import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  RefreshControl,
  Animated, PanResponder, Alert,
} from 'react-native';
import { PressableScale } from '@/components/ui/PressableScale';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { spacing, typography, radius, shadows } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useSession } from '@/hooks/useSession';
import { useT } from '@/contexts/LanguageContext';
import { getFavoriteResearch, toggleFavorite } from '@/lib/profile';
import { ResearchItem } from '@/lib/research';
import { setCache, getCache, CACHE_KEYS } from '@/lib/cache';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { ResearchCardSkeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';

function toAD(year: number) {
  return year > 2500 ? year - 543 : year;
}

type SortKey = 'latest' | 'name';
type ThemeColors = ReturnType<typeof useTheme>['colors'];

// Swipeable card component
function SwipeableCard({
  item,
  onPress,
  onRemove,
  styles,
  colors,
}: {
  item: ResearchItem;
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
      onPanResponderRelease: () => {
        closeCard();
      },
    })
  ).current;

  function handleRemove() {
    Alert.alert(t('fav_remove'), t('fav_remove_q'), [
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
                <Ionicons name="download-outline" size={11} color={colors.text.muted} />
                <Text style={styles.statText}>{item.downloads}</Text>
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
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart-outline" size={40} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>{t('fav_login')}</Text>
          <Text style={styles.emptyText}>{t('fav_login_text')}</Text>
          <Button title={t('login_btn')} onPress={() => router.push('/(auth)/login' as any)} style={{ marginTop: spacing.md, minWidth: 200 }} />
        </View>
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
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart-outline" size={40} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>{t('fav_empty_title')}</Text>
          <Text style={styles.emptyText}>
            {t('fav_empty_text')}
          </Text>
          <Button
            title={t('fav_search')}
            onPress={() => router.push('/search' as any)}
            style={{ marginTop: spacing.sm, minWidth: 200 }}
          />
        </View>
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
              colors={colors}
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
    swipeText: { fontSize: 11, color: '#fff', fontWeight: '600' },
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
    emptyText: { ...typography.bodySmall, color: colors.text.secondary, textAlign: 'center', marginBottom: spacing.sm },
  });
}
