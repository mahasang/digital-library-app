import { HapticTab } from "@/components/haptic-tab";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { fonts } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabsLayout() {
  const { colors } = useTheme();
  const t = useT();
  // เผื่อพื้นที่ใต้แท็บตามแถบท่าทาง/ปุ่มนำทางของเครื่อง (ขั้นต่ำ 10 เท่าเดิม)
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 10);

  // ไม่ต้องตรวจ session ที่นี่อีกต่อไป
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
          height: 55 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
          width: "100%", // เพิ่ม
          left: 0, // เพิ่ม
        },
        tabBarLabelStyle: { fontSize: 11, fontFamily: fonts.semibold },
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tab_home"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="research"
        options={{
          title: t("tab_shelf"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "library" : "library-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="blog"
        options={{
          title: t("tab_blog"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "newspaper" : "newspaper-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: t("tab_favorites"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "heart" : "heart-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t("tab_settings"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "settings" : "settings-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      {/* Contact: hidden from tab bar, still navigable via router.push */}
      <Tabs.Screen
        name="contact"
        options={{
          href: null,
          title: t("tab_contact"),
        }}
      />
    </Tabs>
  );
}
