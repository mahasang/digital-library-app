import { useEffect, useRef } from 'react';
import { Stack, router, useRootNavigationState } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import {
  registerPushToken,
  savePushToken,
  clearPushToken,
  getNotificationRoute,
} from '@/lib/notifications';
import { supabase } from '@/lib/supabase';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { OfflineBanner } from '@/components/ui/OfflineBanner';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isOnline } = useNetworkStatus();
  const notificationListener = useRef<Notifications.EventSubscription | undefined>(undefined);
  const registeredUserId = useRef<string | null>(null);
  const handledResponseId = useRef<string | null>(null);
  const lastResponse = Notifications.useLastNotificationResponse();
  const navigationState = useRootNavigationState();
  // ฟอนต์ลาวที่ฝังในแอป — ชื่อคีย์ต้องตรงกับ fonts ใน constants/theme.ts
  const [fontsLoaded, fontError] = useFonts({
    NotoSansLao: require('../assets/fonts/NotoSansLao-Regular.ttf'),
    'NotoSansLao-SemiBold': require('../assets/fonts/NotoSansLao-SemiBold.ttf'),
    'NotoSansLao-Bold': require('../assets/fonts/NotoSansLao-Bold.ttf'),
    'NotoSerifLao-SemiBold': require('../assets/fonts/NotoSerifLao-SemiBold.ttf'),
    'NotoSerifLao-Bold': require('../assets/fonts/NotoSerifLao-Bold.ttf'),
  });
  const fontsReady = fontsLoaded || !!fontError; // โหลดฟอนต์ไม่ได้ก็เปิดแอปด้วยฟอนต์ระบบ

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync();
  }, [fontsReady]);

  useEffect(() => {

    // Register push token เมื่อ user login
    // INITIAL_SESSION = ผู้ใช้ที่ login ค้างไว้ก่อนเปิดแอป (SIGNED_IN ไม่ยิงให้คนกลุ่มนี้)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session) {
          const userId = session.user.id;
          // กันลงทะเบียนซ้ำเมื่อสอง event ยิงต่อเนื่องในเซสชันเดียวกัน
          if (registeredUserId.current === userId) return;
          registeredUserId.current = userId;
          // เลื่อนออกนอก callback: เรียก supabase.auth.* ภายใน callback ตรง ๆ อาจ deadlock
          setTimeout(async () => {
            try {
              const token = await registerPushToken();
              if (token) await savePushToken(token);
            } catch (e) {
              console.warn('[push] token registration failed:', e);
              registeredUserId.current = null;
            }
          }, 0);
        }
        if (event === 'SIGNED_OUT') {
          registeredUserId.current = null;
          setTimeout(() => {
            clearPushToken().catch(() => {});
          }, 0);
        }
      }
    );

    // Listener: notification received ขณะ app เปิด
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    return () => {
      notificationListener.current?.remove();
      subscription.unsubscribe();
    };
  }, []);

  // แตะ notification ทั้งตอนแอปเปิดอยู่และตอนแอปถูกปิดสนิท (cold start)
  // รอ navigator พร้อมก่อน มิฉะนั้น router.push จะใช้ไม่ได้
  useEffect(() => {
    if (!lastResponse || !navigationState?.key) return;
    if (lastResponse.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;

    const id = lastResponse.notification.request.identifier;
    if (handledResponseId.current === id) return;
    handledResponseId.current = id;

    const route = getNotificationRoute(lastResponse.notification.request.content.data);
    if (route) router.push(route as any);
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
  }, [lastResponse, navigationState?.key]);

  if (!fontsReady) return null;

  return (
    <LanguageProvider>
      <ThemeProvider>
        <OfflineBanner isOnline={isOnline} />
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="research/[slug]" />
          <Stack.Screen name="research/[slug]/pdf" />
          <Stack.Screen name="search" options={{ animation: 'fade_from_bottom' }} />
          <Stack.Screen name="history" />
          <Stack.Screen name="notifications" />
        </Stack>
      </ThemeProvider>
    </LanguageProvider>
  );
}
