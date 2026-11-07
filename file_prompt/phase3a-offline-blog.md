# Phase 3a — Offline reading: Auto-cache Blog

## Objective
Blog list and blog detail screens serve cached content when the device is offline.
No new dependencies. Uses existing: `lib/cache.ts`, `hooks/useNetworkStatus.ts`, `components/ui/OfflineBanner.tsx`.

## Files to change — exactly 3, nothing else

---

### 1. `lib/cache.ts`

Add two keys to the `CACHE_KEYS` object. Do not change anything else.

```ts
// BEFORE
export const CACHE_KEYS = {
  HOME_POPULAR: 'home_popular',
  HOME_LATEST: 'home_latest',
  HOME_STATS: 'home_stats',
  RESEARCH_LIST: 'research_list',
  FAVORITES: 'favorites_list',
  RESEARCH_DETAIL: (slug: string) => `research_detail_${slug}`,
} as const;

// AFTER
export const CACHE_KEYS = {
  HOME_POPULAR: 'home_popular',
  HOME_LATEST: 'home_latest',
  HOME_STATS: 'home_stats',
  RESEARCH_LIST: 'research_list',
  FAVORITES: 'favorites_list',
  RESEARCH_DETAIL: (slug: string) => `research_detail_${slug}`,
  BLOG_LIST: 'blog_list',
  BLOG_DETAIL: (slug: string) => `blog_detail_${slug}`,
} as const;
```

---

### 2. `app/(tabs)/blog.tsx`

Add offline support to the Blog tab list screen.

Changes:
- Import `useNetworkStatus` from `@/hooks/useNetworkStatus`
- Import `CACHE_KEYS`, `getCache`, `setCache` from `@/lib/cache`
- Import `OfflineBanner` from `@/components/ui/OfflineBanner`
- Replace the simple `useEffect` fetch with online/offline logic:
  - Online: fetch from Supabase → save to cache
  - Offline: load from cache → if cache empty show empty state
- Add `isFromCache` state (boolean) to track whether data came from cache
- Show `OfflineBanner` when `!isOnline`
- Wrap container in `position: 'relative'` so banner overlays correctly

Full file after changes:

```tsx
import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useT } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { spacing, typography, radius, shadows } from "@/constants/theme";
import {
  getPublishedBlogPosts,
  getLocalizedBlogField,
  type BlogPost,
} from "@/lib/blog";
import { CACHE_KEYS, getCache, setCache } from "@/lib/cache";
import { OfflineBanner } from "@/components/ui/OfflineBanner";

export default function BlogTabScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const { isOnline } = useNetworkStatus();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFromCache, setIsFromCache] = useState(false);

  useEffect(() => {
    if (isOnline) {
      getPublishedBlogPosts(20).then((data) => {
        setPosts(data);
        setIsFromCache(false);
        setLoading(false);
        if (data.length > 0) {
          setCache(CACHE_KEYS.BLOG_LIST, data);
        }
      });
    } else {
      getCache<BlogPost[]>(CACHE_KEYS.BLOG_LIST).then((cached) => {
        if (cached) {
          setPosts(cached);
          setIsFromCache(true);
        }
        setLoading(false);
      });
    }
  }, [isOnline]);

  function renderItem({ item }: { item: BlogPost }) {
    const title = getLocalizedBlogField(item, "title", language);
    const excerpt = getLocalizedBlogField(item, "excerpt", language);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/blog/${item.slug}` as any)}
        activeOpacity={0.8}
      >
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
            <Ionicons
              name="newspaper-outline"
              size={32}
              color={colors.primary}
            />
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {title || item.slug}
          </Text>
          {!!excerpt && (
            <Text style={styles.cardExcerpt} numberOfLines={3}>
              {excerpt}
            </Text>
          )}
          <Text style={styles.cardDate}>
            {item.published_at
              ? new Date(item.published_at).toLocaleDateString("lo-LA", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : ""}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <OfflineBanner isOnline={isOnline} />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Ionicons name="newspaper" size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>{t("blog_title")}</Text>
            <Text style={styles.headerSubtitle}>{t("blog_subtitle")}</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : posts.length === 0 ? (
        <View style={styles.center}>
          <Ionicons
            name="newspaper-outline"
            size={48}
            color={colors.text.muted}
          />
          <Text style={styles.emptyText}>{t("blog_empty")}</Text>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    logoBox: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: { ...typography.h3, color: colors.text.primary },
    headerSubtitle: { ...typography.caption, color: colors.text.secondary },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
    },
    emptyText: { ...typography.body, color: colors.text.muted },
    list: { padding: spacing.md, paddingBottom: spacing.xxl },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      ...shadows.sm,
    },
    cover: { width: "100%", height: 180 },
    coverPlaceholder: {
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    cardBody: { padding: spacing.md, gap: spacing.xs },
    cardTitle: { ...typography.h3, color: colors.text.primary },
    cardExcerpt: {
      ...typography.body,
      color: colors.text.secondary,
      lineHeight: 22,
    },
    cardDate: {
      ...typography.caption,
      color: colors.text.muted,
      marginTop: spacing.xs,
    },
  });
}
```

---

### 3. `app/blog/[slug].tsx`

Add offline support to the Blog detail screen.

Changes:
- Import `useNetworkStatus` from `@/hooks/useNetworkStatus`
- Import `CACHE_KEYS`, `getCache`, `setCache` from `@/lib/cache`
- After successful fetch (online), save post to cache: `setCache(CACHE_KEYS.BLOG_DETAIL(slug), data)`
- When offline: try `getCache<BlogPost>(CACHE_KEYS.BLOG_DETAIL(slug))` as fallback
- Add `isFromCache` state (boolean)
- When `isFromCache === true`, show a subtle banner below the cover image (inside body):

```tsx
{isFromCache && (
  <View style={styles.cacheBadge}>
    <Ionicons name="cloud-offline-outline" size={12} color={colors.text.muted} />
    <Text style={styles.cacheBadgeText}>ສະແດງຂໍ້ມູນທີ່ບັນທຶກໄວ້</Text>
  </View>
)}
```

Add these two styles to `createStyles`:
```ts
cacheBadge: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
  paddingHorizontal: spacing.lg,
  paddingVertical: spacing.xs,
  backgroundColor: colors.primaryLight,
  borderBottomWidth: 1,
  borderBottomColor: colors.border,
},
cacheBadgeText: {
  ...typography.caption,
  color: colors.text.muted,
  fontSize: 11,
},
```

Replace the existing `useEffect` that calls `getBlogPostBySlug`:

```tsx
// BEFORE
useEffect(() => {
  if (!slug) return;
  getBlogPostBySlug(slug).then((data) => {
    setPost(data);
    setLoading(false);
  });
}, [slug]);

// AFTER
useEffect(() => {
  if (!slug) return;

  if (isOnline) {
    getBlogPostBySlug(slug).then((data) => {
      setPost(data);
      setIsFromCache(false);
      setLoading(false);
      if (data) setCache(CACHE_KEYS.BLOG_DETAIL(slug), data);
    });
  } else {
    getCache<BlogPost>(CACHE_KEYS.BLOG_DETAIL(slug)).then((cached) => {
      setPost(cached);
      setIsFromCache(Boolean(cached));
      setLoading(false);
    });
  }
}, [slug, isOnline]);
```

Also add to the state declarations at top of component:
```tsx
const [isFromCache, setIsFromCache] = useState(false);
```

And add to imports:
```tsx
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { CACHE_KEYS, getCache, setCache } from "@/lib/cache";
```

And add to hook calls inside component (after existing hooks):
```tsx
const { isOnline } = useNetworkStatus();
```

Place the `cacheBadge` view inside the `<View style={styles.body}>` section, right after the `<View style={styles.divider} />` line and before `<Text style={styles.content}>`.

---

## Verification steps

```bash
npx tsc --noEmit
```

Manual test checklist:
1. Online: open Blog tab → list loads → open a post → content loads
2. Turn off WiFi/data
3. Offline: open Blog tab → red banner appears → list shows cached posts
4. Offline: open a post that was viewed before → content shows + "ສະແດງຂໍ້ມູນທີ່ບັນທຶກໄວ້" badge appears
5. Offline: open a post never viewed → shows not-found state (no crash)

## Files changed
- `lib/cache.ts` — +2 keys to CACHE_KEYS
- `app/(tabs)/blog.tsx` — online/offline fetch logic + OfflineBanner
- `app/blog/[slug].tsx` — cache write on fetch + cache read when offline + cacheBadge UI

## Files NOT changed
- `lib/blog.ts`
- `hooks/useNetworkStatus.ts`
- `components/ui/OfflineBanner.tsx`
- `lib/cache.ts` logic (only CACHE_KEYS object)
