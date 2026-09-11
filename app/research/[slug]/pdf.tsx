// app/research/[slug]/pdf.tsx
import { radius, spacing, typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { buildFlipbookHtml } from "@/lib/flipbook-html";
import { getResearchPdfUrl } from "@/lib/research";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { WebViewMessageEvent } from "react-native-webview";
import { WebView } from "react-native-webview";

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

type ViewerState =
  | { status: "loading-url" }
  | { status: "building-html" }
  | { status: "ready"; uri: string; html?: string }
  | { status: "error"; message: string };

// ─────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────

export default function FlipbookPdfScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors, isDark } = useTheme();
  const isDarkRef = useRef(isDark);
  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyles(colors, insets.top),
    [colors, insets.top],
  );

  const [state, setState] = useState<ViewerState>({ status: "loading-url" });
  const [debugMsg, setDebugMsg] = useState<string>("");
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
      const html = await buildFlipbookHtml(signedUrl, isDarkRef.current);
      Alert.alert(
        "HTML built",
        "size: " + html.length + " chars\nfirst 100: " + html.substring(0, 100),
      );
      setState({ status: "ready", uri: html });
    } catch (err) {
      setState({
        status: "error",
        message: "ສ້າງ viewer ບໍ່ໄດ້: " + String(err).substring(0, 100),
      });
    }
  }, [slug]);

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
      // แสดง error และ initError บนหน้าจอ
      Alert.alert(
        msg.type,
        JSON.stringify(msg.payload ?? "").substring(0, 300),
      );
      if (
        msg.type === "error" ||
        msg.type === "initError" ||
        msg.type === "renderError"
      ) {
        setDebugMsg(JSON.stringify(msg.payload, null, 2));
      }
      // แสดง status ทุก step
      if (msg.type === "status") {
        setDebugMsg("status: " + JSON.stringify(msg.payload));
      }
    } catch {
      setDebugMsg("parse error: " + e.nativeEvent.data.substring(0, 200));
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
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backLink}
          >
            <Text style={styles.backLinkText}>ກັບໄປ</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── WebView flipbook ── */}
      {state.status === "ready" && (
        <WebView
          ref={webViewRef}
          // inject HTML — baseUrl="about:blank" เพื่อ sandbox
          source={{ html: state.uri, baseUrl: "https://wpiaynjqnmqimcuhexaq.supabase.co" }}
          style={styles.webview}
          // ── Security ──────────────────────────────────
          originWhitelist={["*"]}
          allowFileAccess={true}
          allowUniversalAccessFromFileURLs={true}
          allowFileAccessFromFileURLs={true}
          // ── Storage / Cache ───────────────────────────
          cacheEnabled={false} // ห้าม cache Signed URL
          incognito={true} // ไม่ share cookies กับ tab อื่น
          domStorageEnabled={false} // ไม่ต้องการ localStorage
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

      {debugMsg ? (
        <View
          style={{
            position: "absolute",
            bottom: 80,
            left: 8,
            right: 8,
            backgroundColor: "rgba(220,0,0,0.9)",
            padding: 8,
            borderRadius: 6,
            zIndex: 999,
          }}
        >
          <Text
            style={{ color: "#fff", fontSize: 11, fontFamily: "monospace" }}
          >
            {debugMsg}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

// ─────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────

function createStyles(
  colors: ReturnType<typeof useTheme>["colors"],
  topInset: number,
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
