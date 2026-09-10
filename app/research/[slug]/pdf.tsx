// app/research/[slug]/pdf.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { WebView } from "react-native-webview";
import type { WebViewMessageEvent } from "react-native-webview";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing, typography, radius } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { getResearchPdfUrl } from "@/lib/research";
import { buildFlipbookHtml } from "@/lib/flipbook-html";

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

type ViewerState =
  | { status: "loading-url" }
  | { status: "building-html" }
  | { status: "ready"; html: string }
  | { status: "error"; message: string };

// ─────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────

export default function FlipbookPdfScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyles(colors, insets.top),
    [colors, insets.top]
  );

  const [state, setState] = useState<ViewerState>({ status: "loading-url" });
  const webViewRef = useRef<WebView>(null);

  // ── โหลด Signed URL แล้วสร้าง HTML ──
  const loadPdf = useCallback(async () => {
    if (!slug) return;

    setState({ status: "loading-url" });

    // Step 1: ดึง Signed URL จาก Supabase (RLS ตรวจสิทธิ์)
    const signedUrl = await getResearchPdfUrl(slug as string);
    if (!signedUrl) {
      setState({
        status: "error",
        message: "ບໍ່ສາມາດດຶງ URL ຂອງ PDF ໄດ້\nກວດສອບສິດທິ໌ ຫຼື ລອງໃໝ່",
      });
      return;
    }

    // Step 2: Build HTML (อ่าน JS assets จาก APK)
    setState({ status: "building-html" });
    try {
      const html = await buildFlipbookHtml(signedUrl, isDark);
      setState({ status: "ready", html });
    } catch (err) {
      setState({
        status: "error",
        message: "ສ້າງ viewer ບໍ່ໄດ້: " + String(err).substring(0, 100),
      });
    }
  }, [slug, isDark]);

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  // ── รับ message จาก WebView (page change, errors) ──
  const onMessage = useCallback((e: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data) as {
        type: string;
        payload?: unknown;
      };
      if (process.env.NODE_ENV === "development") {
        console.log("[Flipbook]", msg.type, msg.payload ?? "");
      }
    } catch {
      // ignore malformed messages
    }
  }, []);

  // ─────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="ກັບໄປ"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          ອ່ານ PDF
        </Text>

        {/* Retry icon — ช่วย re-load ได้เสมอ */}
        <TouchableOpacity
          onPress={loadPdf}
          style={styles.iconBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="ໂຫລດໃໝ່"
          accessibilityRole="button"
        >
          <Ionicons
            name="refresh-outline"
            size={20}
            color={colors.text.secondary}
          />
        </TouchableOpacity>
      </View>

      {/* ── Loading states (native side) ── */}
      {(state.status === "loading-url" || state.status === "building-html") && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>
            {state.status === "loading-url"
              ? "ກຳລັງດຶງ URL..."
              : "ກຳລັງກຽມ viewer..."}
          </Text>
        </View>
      )}

      {/* ── Error (native side) ── */}
      {state.status === "error" && (
        <View style={styles.center}>
          <Ionicons
            name="alert-circle-outline"
            size={52}
            color={colors.error}
          />
          <Text style={styles.errorTitle}>ໂຫລດ PDF ບໍ່ໄດ້</Text>
          <Text style={styles.errorSub}>{state.message}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadPdf}>
            <Ionicons name="refresh-outline" size={15} color={colors.primary} />
            <Text style={styles.retryText}>ລອງໃໝ່</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
            <Text style={styles.backLinkText}>ກັບໄປ</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── WebView flipbook ── */}
      {state.status === "ready" && (
        <WebView
          ref={webViewRef}
          // inject HTML — baseUrl="about:blank" เพื่อ sandbox
          source={{ html: state.html, baseUrl: "about:blank" }}
          style={styles.webview}
          // ── Security ──────────────────────────────────
          originWhitelist={["about:*", "blob:*"]}
          allowFileAccess={false}
          allowUniversalAccessFromFileURLs={false}
          allowFileAccessFromFileURLs={false}
          // ── Storage / Cache ───────────────────────────
          cacheEnabled={false}          // ห้าม cache Signed URL
          incognito={true}             // ไม่ share cookies กับ tab อื่น
          domStorageEnabled={false}    // ไม่ต้องการ localStorage
          // ── Render ────────────────────────────────────
          javaScriptEnabled={true}
          // Android: อนุญาต https (Signed URL) จาก WebView context
          mixedContentMode="compatibility"
          // iOS: ปิด bounce/scroll ที่ WebView level
          bounces={false}
          scrollEnabled={false}
          allowsBackForwardNavigationGestures={false}
          // ── Messages from WebView ─────────────────────
          onMessage={onMessage}
          // ── Errors ────────────────────────────────────
          onError={(e) =>
            setState({
              status: "error",
              message: e.nativeEvent.description || "WebView error",
            })
          }
          onHttpError={(e) => {
            if (e.nativeEvent.statusCode >= 400) {
              setState({
                status: "error",
                message: `HTTP ${e.nativeEvent.statusCode}`,
              });
            }
          }}
        />
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────

function createStyles(
  colors: ReturnType<typeof useTheme>["colors"],
  topInset: number
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: spacing.md,
      paddingTop: topInset + spacing.xs,
      paddingBottom: spacing.sm,
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      gap: spacing.md,
    },
    iconBtn: { padding: 4 },
    headerTitle: {
      ...typography.h3,
      color: colors.text.primary,
      flex: 1,
    },
    webview: { flex: 1 },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
      padding: spacing.xl,
    },
    loadingText: {
      ...typography.body,
      color: colors.text.secondary,
    },
    errorTitle: {
      ...typography.h3,
      color: colors.text.primary,
      textAlign: "center",
    },
    errorSub: {
      ...typography.body,
      color: colors.text.secondary,
      textAlign: "center",
      lineHeight: 22,
    },
    retryBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.primary,
      marginTop: spacing.xs,
    },
    retryText: {
      ...typography.label,
      color: colors.primary,
    },
    backLink: { marginTop: spacing.xs, padding: 4 },
    backLinkText: {
      ...typography.body,
      color: colors.text.secondary,
    },
  });
}
