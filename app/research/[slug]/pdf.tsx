// app/research/[slug]/pdf.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, StyleSheet, TouchableOpacity, ActivityIndicator, Dimensions, Animated } from "react-native";
import { Text } from "@/components/ui/Text";
import { useLocalSearchParams, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Pdf, { type PdfRef } from "react-native-pdf";
import { spacing, typography, radius } from "@/constants/theme";
import type { TranslationKey } from "@/constants/translations";
import { useT } from "@/contexts/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { usePageTransition } from "@/hooks/usePageTransition";
import { getResearchPdfUrl, type PdfUrlErrorCode } from "@/lib/research";

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

type ViewerState =
  | { status: "loading-url" }
  | { status: "ready"; url: string }
  | { status: "error"; messageKey: TranslationKey; detail?: string };

const PDF_ERROR_MESSAGE_KEYS: Record<PdfUrlErrorCode, TranslationKey> = {
  unauthorized: "pdf_err_login",
  read_not_allowed: "pdf_err_not_allowed",
  not_found: "pdf_err_no_url",
  scan_pending: "pdf_err_scan",
  rate_limited: "pdf_err_busy",
  unavailable: "pdf_err_no_url",
  network: "pdf_err_network",
};

// ─────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────

export default function NativePdfScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors, isDark } = useTheme();
  const t = useT();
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
  const { playTransition, transitionStyle } = usePageTransition();

  // ── โหลด Signed URL ──
  const loadPdf = useCallback(async () => {
    if (!slug) return;
    setState({ status: "loading-url" });
    setCurrentPage(1);
    setTotalPages(0);
    setIsLoading(true);

    const result = await getResearchPdfUrl(slug as string);
    if (!result.ok) {
      setState({
        status: "error",
        messageKey: PDF_ERROR_MESSAGE_KEYS[result.code],
      });
      return;
    }

    setState({ status: "ready", url: result.url });
  }, [slug]);

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  // ── Navigation ──
  const goToPrev = useCallback(() => {
    if (currentPage <= 1) return;
    pdfRef.current?.setPage(currentPage - 1);
    playTransition(-1);
  }, [currentPage, playTransition]);

  const goToNext = useCallback(() => {
    if (currentPage >= totalPages) return;
    pdfRef.current?.setPage(currentPage + 1);
    playTransition(1);
  }, [currentPage, totalPages, playTransition]);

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
          accessibilityLabel={t("common_back")}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {t("pdf_title")}
        </Text>

        <TouchableOpacity
          onPress={loadPdf}
          style={styles.iconBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel={t("pdf_reload")}
        >
          <Ionicons name="refresh-outline" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Loading URL state */}
      {state.status === "loading-url" && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t("pdf_loading_url")}</Text>
        </View>
      )}

      {/* Error state */}
      {state.status === "error" && (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={52} color={colors.error} />
          <Text style={styles.errorTitle}>{t("common_pdf_error")}</Text>
          <Text style={styles.errorSub}>
            {t(state.messageKey)}
            {state.detail ? `: ${state.detail}` : ""}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadPdf}>
            <Ionicons name="refresh-outline" size={15} color={colors.primary} />
            <Text style={styles.retryText}>{t("common_pdf_retry")}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
            <Text style={styles.backLinkText}>{t("common_back")}</Text>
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
              <Text style={styles.loadingText}>{t("common_pdf_loading")}</Text>
            </View>
          )}

          <Animated.View style={transitionStyle}>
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
                  messageKey: "pdf_err_generic",
                  detail: String(error).substring(0, 100),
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
          </Animated.View>

          {/* Controls bar */}
          {!isLoading && totalPages > 0 && (
            <View style={styles.controls}>
              <TouchableOpacity
                onPress={goToPrev}
                disabled={currentPage <= 1}
                style={[styles.navBtn, currentPage <= 1 && styles.navBtnDisabled]}
                accessibilityLabel={t("pdf_prev_page")}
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
                accessibilityLabel={t("pdf_next_page")}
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
