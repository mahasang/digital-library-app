# Mobile App — Native PDF Viewer (react-native-pdf + Reanimated)

## บริบท

- Project: `digital-library-app` (Expo SDK 54, React Native 0.81.5)
- แทนที่: WebView + PDF.js approach ที่ล้มเหลวบน Android (source={{ html }} ไม่รัน JS)
- เป้าหมาย: Native PDF viewer ด้วย `react-native-pdf@7.0.5` + page swipe gesture
- Dependencies ที่ติดตั้งแล้ว:
  - `react-native-pdf@7.0.5`
  - `react-native-blob-util@0.24.11`
  - `react-native-reanimated@4.1.1`
  - `react-native-gesture-handler@2.28.0`

## ขอบเขต (In-Scope)

- `app/research/[slug]/pdf.tsx` — แทนที่ WebView ด้วย native PDF viewer
- ลบ `lib/flipbook-html.ts` — ไม่ใช้แล้ว
- ลบ debug code (Alert, debugMsg) ออกทั้งหมด

## ห้ามทำ (Out-of-Scope)

- ห้ามแตะ `lib/research.ts` — `getResearchPdfUrl()` ไม่เปลี่ยน
- ห้ามแตะ Supabase, RLS, storage policy
- ห้ามแตะ Next.js web app
- ห้ามแตะ assets/pdfjs/, assets/stpageflip/ (ยังคงไว้ใน git)

---

## Step 0 — Inspect ก่อน

```bash
# 1. ดูโค้ดปัจจุบันของ pdf.tsx
cat app/research/\[slug\]/pdf.tsx

# 2. ตรวจ react-native-pdf API
cat node_modules/react-native-pdf/src/index.d.ts 2>/dev/null | head -60

# 3. ตรวจ react-native-reanimated version
grep "reanimated" package.json

# 4. ตรวจ babel config — ต้องมี reanimated plugin
cat babel.config.js 2>/dev/null || cat babel.config.ts 2>/dev/null

# 5. ตรวจว่า getResearchPdfUrl return อะไร
grep -A 10 "getResearchPdfUrl" lib/research.ts | head -15
```

**รายงานสิ่งที่พบก่อนดำเนินการ** โดยเฉพาะ:
- `react-native-pdf` props ที่รองรับ (source, page, onPageChanged, onLoadComplete)
- reanimated version (v2 vs v3 vs v4 — API ต่างกัน)
- babel plugin ที่มีอยู่

---

## Step 1 — แก้ไข `app/research/[slug]/pdf.tsx`

แทนที่ทั้งไฟล์ด้วยโค้ดต่อไปนี้ (ปรับ import paths ตามที่ inspect ได้จริง):

```tsx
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
import Pdf from "react-native-pdf";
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
  const pdfRef = useRef<Pdf>(null);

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
  const { width, height } = Dimensions.get("window");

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
```

---

## Step 2 — ลบ debug code และ cleanup

```bash
# ตรวจว่ามี debug code ค้างอยู่ไหม
grep -n "Alert\|debugMsg\|buildFlipbookHtml\|flipbook-html" app/research/\[slug\]/pdf.tsx

# ถ้ามี lib/flipbook-html.ts — ไม่ต้องลบ เก็บไว้ใน git
# แต่ถ้าต้องการลบ:
# git rm lib/flipbook-html.ts
```

---

## Step 3 — ตรวจสอบ TypeScript และ Build

```bash
npx tsc --noEmit 2>&1 | head -20
npm run build:local -- --device
```

**ปัญหาที่อาจพบ:**

**`Pdf` component ไม่มี `setPage` method:**
ตรวจ react-native-pdf API จริง:
```bash
grep -E "setPage|changePage|page" node_modules/react-native-pdf/src/index.d.ts | head -10
```
ถ้าไม่มี `setPage` ให้ใช้ `page` prop แทน:
```tsx
const [page, setPage] = useState(1);
<Pdf page={page} ... />
// navigation:
const goToNext = () => setPage(p => Math.min(p + 1, totalPages));
```

**`react-native-pdf` ต้องการ `react-native-blob-util`:**
ควรมีแล้ว (ติดตั้งพร้อมกัน) — ถ้า build error ให้ตรวจ:
```bash
grep "react-native-blob-util" package.json
```

**`horizontal` prop ไม่มีใน react-native-pdf@7:**
ตรวจก่อน:
```bash
grep -E "horizontal|enablePaging|fitPolicy" node_modules/react-native-pdf/src/index.d.ts | head -10
```
ถ้าไม่มี ใช้ default (vertical scroll) แล้ว disable scroll จาก controls bar

---

## Step 4 — Checklist ทดสอบ

- [ ] PDF โหลดและแสดงหน้าแรกได้
- [ ] Swipe ซ้าย/ขวา พลิกหน้าได้ (horizontal mode)
- [ ] ปุ่ม ◄ / ► ทำงาน
- [ ] เลขหน้า "X / Y" แสดงถูกต้อง
- [ ] ปุ่ม ◄ disable ที่หน้า 1, ► disable ที่หน้าสุดท้าย
- [ ] กด Retry ทำงาน
- [ ] ไม่ crash หลังใช้ > 5 นาที

---

## รายงานที่ต้องการ

1. **Step 0** — react-native-pdf props ที่มีจริง (โดยเฉพาะ horizontal, setPage)
2. **Step 3** — tsc + build results
3. **Step 4** — screenshot + checklist
