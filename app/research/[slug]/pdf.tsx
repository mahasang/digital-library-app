// app/research/[slug]/pdf.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Pdf, { type PdfRef } from "react-native-pdf";
import { spacing, typography, radius } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { getResearchPdfUrl } from "@/lib/research";

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

type ViewerState =
  | { status: "loading-url" }
  | { status: "ready"; url: string }
  | { status: "error"; message: string };

// ─────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────

export default function NativePdfScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyles(colors, insets.top),
    [colors, insets.top]
  );

  const [state, setState] = useState<ViewerState>({ status: "loading-url" });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const pdfRef = useRef<PdfRef>(null);

  // ── โหลด Signed URL ──
  const loadPdf = useCallback(async () => {
    if (!slug) return;
    setState({ status: "loading-url" });
    setCurrentPage(1);
    setTotalPages(0);
    setIsLoading(true);

    const signedUrl = await getResearchPdfUrl(slug as string);
    if (!signedUrl) {
      setState({
        status: "error",
        message: "ບໍ່ສາມາດດຶງ URL ຂອງ PDF ໄດ້\nກວດສອບສິດທິ໌ ຫຼື ລອງໃໝ່",
      });
      return;
    }

    setState({ status: "ready", url: signedUrl });
  }, [slug]);

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  // ── Navigation ──
  const goToPrev = useCallback(() => {
    if (currentPage <= 1) return;
    pdfRef.current?.setPage(currentPage - 1);
  }, [currentPage]);

  const goToNext = useCallback(() => {
    if (currentPage >= totalPages) return;
    pdfRef.current?.setPage(currentPage + 1);
  }, [currentPage, totalPages]);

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
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          ອ່ານ PDF
        </Text>

        <TouchableOpacity
          onPress={loadPdf}
          style={styles.iconBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="ໂຫລດໃໝ່"
        >
          <Ionicons name="refresh-outline" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Loading URL state */}
      {state.status === "loading-url" && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>ກຳລັງດຶງ URL...</Text>
        </View>
      )}

      {/* Error state */}
      {state.status === "error" && (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={52} color={colors.error} />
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

      {/* PDF Viewer */}
      {state.status === "ready" && (
        <View style={styles.pdfContainer}>
          {/* Loading overlay ขณะ PDF กำลังโหลด */}
          {isLoading && (
            <View style={styles.pdfLoadingOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>ກຳລັງໂຫລດ PDF...</Text>
            </View>
          )}

          <Pdf
            ref={pdfRef}
            source={{
              uri: state.url,
              cache: false, // ห้าม cache Signed URL
            }}
            style={styles.pdf}
            // ── Page tracking ──
            onLoadComplete={(numberOfPages) => {
              setTotalPages(numberOfPages);
              setIsLoading(false);
            }}
            onPageChanged={(page) => {
              setCurrentPage(page);
            }}
            onError={(error) => {
              setIsLoading(false);
              setState({
                status: "error",
                message: "ເກີດຂໍ້ຜິດພາດ: " + String(error).substring(0, 100),
              });
            }}
            onLoadProgress={() => {
              // อาจแสดง progress ได้ในอนาคต
            }}
            // ── Layout ──
            horizontal={true}        // swipe ซ้าย-ขวาพลิกหน้า
            enablePaging={true}      // snap ทีละหน้า
            fitPolicy={0}            // fit width
            // ── UI ──
            showsHorizontalScrollIndicator={false}
            enableAntialiasing={true}
            // ── Security ──
            trustAllCerts={false}
          />

          {/* Controls bar */}
          {!isLoading && totalPages > 0 && (
            <View style={styles.controls}>
              <TouchableOpacity
                onPress={goToPrev}
                disabled={currentPage <= 1}
                style={[styles.navBtn, currentPage <= 1 && styles.navBtnDisabled]}
                accessibilityLabel="ໜ້າກ່ອນ"
              >
                <Ionicons
                  name="chevron-back"
                  size={22}
                  color={currentPage <= 1 ? "rgba(255,255,255,0.3)" : "#fff"}
                />
              </TouchableOpacity>

              <Text style={styles.pageInfo}>
                {currentPage} / {totalPages}
              </Text>

              <TouchableOpacity
                onPress={goToNext}
                disabled={currentPage >= totalPages}
                style={[styles.navBtn, currentPage >= totalPages && styles.navBtnDisabled]}
                accessibilityLabel="ໜ້າຕໍ່ໄປ"
              >
                <Ionicons
                  name="chevron-forward"
                  size={22}
                  color={currentPage >= totalPages ? "rgba(255,255,255,0.3)" : "#fff"}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────

function createStyles(
  colors: ReturnType<typeof import("@/hooks/useTheme").useTheme>["colors"],
  topInset: number
) {
  const { width } = Dimensions.get("window");

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#1a1a1a",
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
    pdfContainer: {
      flex: 1,
      position: "relative",
    },
    pdf: {
      flex: 1,
      width,
      backgroundColor: "#1a1a1a",
    },
    pdfLoadingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "#1a1a1a",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
      zIndex: 10,
    },
    controls: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 56,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.lg,
      backgroundColor: "rgba(0,0,0,0.75)",
    },
    navBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(255,255,255,0.15)",
      alignItems: "center",
      justifyContent: "center",
    },
    navBtnDisabled: {
      backgroundColor: "rgba(255,255,255,0.05)",
    },
    pageInfo: {
      color: "#ffffff",
      fontSize: 14,
      fontWeight: "500",
      letterSpacing: 0.5,
    },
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
