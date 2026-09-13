# Phase 1 — Blog Tab (Mobile)

## Objective
Add a Blog tab to the bottom tab navigator, replacing the Contact tab position.
Contact tab is hidden from the tab bar but NOT deleted (still accessible via Account screen).

## Tab order (after this change)
Home | Shelf | Blog | Favorites | Settings

## Files to change — exactly these 3, nothing else

---

### 1. `constants/translations.ts`

Add ONE new key `tab_blog` after `tab_contact`. Do not touch any other key.

```ts
tab_blog: { lo: "ບົດຄວາມ", th: "บทความ", en: "Blog", vi: "Bài viết" },
```

---

### 2. `app/(tabs)/_layout.tsx`

Two changes:
a) Replace the `contact` Tabs.Screen with a `blog` Tabs.Screen (newspaper icon).
b) Keep the `contact` screen registered but hidden via `tabBarButton: () => null`.

Full file after changes:

```tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/contexts/LanguageContext';

export default function TabsLayout() {
  const { colors } = useTheme();
  const t = useT();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.text.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 65,
          paddingBottom: 10,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tab_home'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="research"
        options={{
          title: t('tab_shelf'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="library-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="blog"
        options={{
          title: t('tab_blog'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'newspaper' : 'newspaper-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: t('tab_favorites'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t('tab_settings'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
      {/* Contact: hidden from tab bar, still navigable via router.push */}
      <Tabs.Screen
        name="contact"
        options={{
          tabBarButton: () => null,
          title: t('tab_contact'),
        }}
      />
    </Tabs>
  );
}
```

---

### 3. `app/(tabs)/blog.tsx` — NEW FILE

This is the tab entry point for Blog. It is a full Blog list screen styled as a tab screen (no back button, header uses tab style like Home/Shelf screens).

Copy the logic from `app/blog/index.tsx` but make these adjustments:
- Remove the back button (`backBtn` / `router.back()` call)
- Replace the colored primary header with a tab-style header matching the Home screen pattern:
  - `backgroundColor: colors.surface`
  - `borderBottomColor: colors.border`
  - Title text uses `colors.text.primary`
  - StatusBar: `isDark ? 'light' : 'dark'`
- Keep all FlatList, loading, empty state, and card rendering logic identical

Full file:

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
import { spacing, typography, radius, shadows } from "@/constants/theme";
import {
  getPublishedBlogPosts,
  getLocalizedBlogField,
  type BlogPost,
} from "@/lib/blog";

export default function BlogTabScreen() {
  const { colors, isDark } = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedBlogPosts(20).then((data) => {
      setPosts(data);
      setLoading(false);
    });
  }, []);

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

## Verification steps (run after changes)

```bash
npx tsc --noEmit
npx expo start --clear
```

Check on device / emulator:
1. Tab bar shows: Home | Shelf | Blog | Favorites | Settings (5 tabs)
2. Contact tab is NOT visible in tab bar
3. Blog tab opens the list screen with tab-style header (no back button)
4. Tapping a blog card navigates to `/blog/[slug]` correctly
5. `router.push('/(tabs)/contact')` from Account screen still works (manual test)

## Files changed
- `constants/translations.ts` — +1 key
- `app/(tabs)/_layout.tsx` — replaced contact with blog, contact hidden
- `app/(tabs)/blog.tsx` — new file

## Files NOT changed
- `app/blog/index.tsx` — untouched (deep-link target for Phase 2)
- `app/blog/[slug].tsx` — untouched
- `app/(tabs)/contact.tsx` — untouched (just hidden from tab bar)
- `lib/blog.ts` — untouched
