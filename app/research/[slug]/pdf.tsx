import { radius, spacing, typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { getResearchPdfUrl } from "@/lib/research";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

const SCREEN_WIDTH = Dimensions.get("window").width;

function buildFlipbookHtml(pdfUrl: string, isDark: boolean): string {
  const bg = isDark ? "#1a1a2e" : "#f0f0f0";
  const pageBg = isDark ? "#2d2d44" : "#ffffff";
  const textClr = isDark ? "#e0e0e0" : "#333333";
  const accent = "#185ff2";

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<style>
  * { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  body {
    background:${bg};
    display:flex; flex-direction:column; align-items:center;
    height:100vh; overflow:hidden; font-family:sans-serif;
    touch-action:pan-y;
  }
  #loader {
    position:fixed; inset:0; background:${bg};
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    gap:16px; z-index:100;
  }
  .spinner {
    width:48px; height:48px; border:4px solid rgba(255,255,255,0.2);
    border-top-color:${accent}; border-radius:50%;
    animation:spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform:rotate(360deg); } }
  #loader p { color:${textClr}; font-size:14px; }

  #book-container {
    flex:1; width:100%; display:flex; align-items:center; justify-content:center;
    perspective:1500px; padding:16px;
  }
  .page-wrapper {
    position:relative; width:100%; max-width:420px;
    display:none; transform-style:preserve-3d;
  }
  .page-wrapper.active { display:block; }
  .page-wrapper.flip-left {
    animation:flipLeft 0.5s ease-in-out forwards;
  }
  .page-wrapper.flip-right {
    animation:flipRight 0.5s ease-in-out forwards;
  }
  @keyframes flipLeft {
    0%   { transform:rotateY(0deg);    opacity:1; }
    50%  { transform:rotateY(-90deg);  opacity:0.3; }
    100% { transform:rotateY(0deg);    opacity:1; }
  }
  @keyframes flipRight {
    0%   { transform:rotateY(0deg);   opacity:1; }
    50%  { transform:rotateY(90deg);  opacity:0.3; }
    100% { transform:rotateY(0deg);   opacity:1; }
  }
  canvas {
    width:100%; border-radius:8px;
    box-shadow:0 8px 32px rgba(0,0,0,0.35);
    background:${pageBg};
    display:block;
  }

  #controls {
    width:100%; padding:12px 16px;
    display:flex; align-items:center; justify-content:space-between;
    background:${isDark ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.8)"};
    backdrop-filter:blur(8px);
  }
  .ctrl-btn {
    width:44px; height:44px; border-radius:22px;
    background:${accent}; border:none; cursor:pointer;
    display:flex; align-items:center; justify-content:center;
    font-size:20px; color:#fff;
    transition:opacity 0.2s; -webkit-appearance:none;
  }
  .ctrl-btn:disabled { opacity:0.3; }
  #page-info { color:${textClr}; font-size:14px; font-weight:600; }

  /* swipe zone */
  #swipe-left, #swipe-right {
    position:fixed; top:60px; bottom:60px; width:25%;
    z-index:50; cursor:pointer;
  }
  #swipe-left  { left:0; }
  #swipe-right { right:0; }
</style>
</head>
<body>
<div id="loader">
  <div class="spinner"></div>
  <p>ກຳລັງໂຫລດ...</p>
</div>

<div id="book-container">
  <div class="page-wrapper active" id="page-wrapper">
    <canvas id="pdf-canvas"></canvas>
  </div>
</div>

<div id="controls">
  <button class="ctrl-btn" id="btn-prev" disabled>‹</button>
  <span id="page-info">1 / 1</span>
  <button class="ctrl-btn" id="btn-next">›</button>
</div>

<div id="swipe-left"  onclick="prevPage()"></div>
<div id="swipe-right" onclick="nextPage()"></div>

<script>
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfDoc = null;
let currentPage = 1;
let totalPages = 0;
let rendering = false;

const canvas    = document.getElementById('pdf-canvas');
const ctx       = canvas.getContext('2d');
const wrapper   = document.getElementById('page-wrapper');
const pageInfo  = document.getElementById('page-info');
const btnPrev   = document.getElementById('btn-prev');
const btnNext   = document.getElementById('btn-next');
const loader    = document.getElementById('loader');

async function renderPage(num) {
  if (rendering) return;
  rendering = true;
  const page = await pdfDoc.getPage(num);
  const vp = page.getViewport({ scale: window.devicePixelRatio || 2 });
  canvas.height = vp.height;
  canvas.width  = vp.width;
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  pageInfo.textContent = num + ' / ' + totalPages;
  btnPrev.disabled = num <= 1;
  btnNext.disabled = num >= totalPages;
  window.ReactNativeWebView && window.ReactNativeWebView.postMessage(
    JSON.stringify({ type:'page', current:num, total:totalPages })
  );
  rendering = false;
}

function flipAnim(direction, cb) {
  wrapper.classList.remove('flip-left','flip-right');
  void wrapper.offsetWidth;
  wrapper.classList.add(direction === 'next' ? 'flip-left' : 'flip-right');
  setTimeout(() => { wrapper.classList.remove('flip-left','flip-right'); cb(); }, 500);
}

function nextPage() {
  if (currentPage >= totalPages || rendering) return;
  flipAnim('next', () => { currentPage++; renderPage(currentPage); });
}
function prevPage() {
  if (currentPage <= 1 || rendering) return;
  flipAnim('prev', () => { currentPage--; renderPage(currentPage); });
}

btnNext.onclick = nextPage;
btnPrev.onclick = prevPage;

// touch swipe
let touchX = 0;
document.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, {passive:true});
document.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) dx < 0 ? nextPage() : prevPage();
}, {passive:true});

// โหลด PDF
pdfjsLib.getDocument({
  url: '${pdfUrl.replace(/'/g, "\\'")}',
  cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
  cMapPacked: true,
}).promise.then(pdf => {
  pdfDoc = pdf;
  totalPages = pdf.numPages;
  loader.style.display = 'none';
  renderPage(1);
}).catch(err => {
  loader.innerHTML = '<p style="color:#ef4444">ໂຫລດ PDF ບໍ່ໄດ້</p>';
  console.error(err);
  window.ReactNativeWebView && window.ReactNativeWebView.postMessage(
    JSON.stringify({ type:'error', message: err.message })
  );
});
</script>
</body>
</html>`;
}

export default function PdfViewerScreen() {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pageInfo, setPageInfo] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const progressAnim = useMemo(() => new Animated.Value(0), []);
  const [htmlLoading, setHtmlLoading] = useState(true);

  const fetchUrl = useCallback(async () => {
    setError(false);
    setLoading(true);
    setPdfUrl(null);
    setPageInfo(null);
    if (!slug) return;
    const url = await getResearchPdfUrl(slug);
    if (url) setPdfUrl(url);
    else setError(true);
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    fetchUrl();
  }, [fetchUrl]);

  useEffect(() => {
    if (htmlLoading && pdfUrl) {
      progressAnim.setValue(0);
      Animated.timing(progressAnim, {
        toValue: 0.85,
        duration: 8000,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [htmlLoading, pdfUrl]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const displayTitle = slug ? slug.split("-").slice(0, 4).join(" ") : "PDF";

  function handleWebViewMessage(event: any) {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === "page") {
        setPageInfo({ current: msg.current, total: msg.total });
        setHtmlLoading(false);
      }
      if (msg.type === "error") {
        setError(true);
      }
    } catch {}
  }

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {displayTitle}
        </Text>
        {pageInfo && (
          <Text style={styles.pageChip}>
            {pageInfo.current}/{pageInfo.total}
          </Text>
        )}
      </View>

      {pdfUrl && htmlLoading && (
        <View style={styles.progressTrack}>
          <Animated.View
            style={[styles.progressBar, { width: progressWidth }]}
          />
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>ກຳລັງໂຫລດ PDF...</Text>
        </View>
      ) : error || !pdfUrl ? (
        <View style={styles.center}>
          <View style={styles.errorIcon}>
            <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
          </View>
          <Text style={styles.errorTitle}>ບໍ່ສາມາດໂຫລດ PDF ໄດ້</Text>
          <Text style={styles.errorSub}>
            ກວດສອບການເຊື່ອມຕໍ່ ຫຼື ລອງໃໝ່ອີກຄັ້ງ
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchUrl}>
            <Ionicons name="refresh-outline" size={18} color={colors.primary} />
            <Text style={styles.retryText}>ລອງໃໝ່</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginTop: spacing.sm }}
          >
            <Text style={styles.backLink}>ກັບໄປ</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <WebView
          source={{ html: buildFlipbookHtml(pdfUrl, isDark) }}
          style={styles.webview}
          onMessage={handleWebViewMessage}
          onLoadEnd={() => {}}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={["*"]}
          mixedContentMode="always"
          allowsInlineMediaPlayback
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
      alignItems: "center",
      paddingHorizontal: spacing.md,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.md,
    },
    backBtn: { padding: 4 },
    headerTitle: {
      ...typography.h3,
      color: colors.text.primary,
      flex: 1,
      textTransform: "capitalize",
    },
    pageChip: {
      ...typography.caption,
      color: colors.primary,
      fontWeight: "700",
      minWidth: 48,
      textAlign: "right",
    },
    progressTrack: { height: 3, backgroundColor: colors.border },
    progressBar: {
      height: 3,
      backgroundColor: colors.primary,
      borderRadius: 2,
    },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      padding: spacing.xl,
    },
    loadingText: { ...typography.body, color: colors.text.secondary },
    errorIcon: {
      width: 80,
      height: 80,
      borderRadius: radius.full,
      backgroundColor: "#fef2f2",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing.xs,
    },
    errorTitle: { ...typography.h3, color: colors.text.primary },
    errorSub: {
      ...typography.body,
      color: colors.text.secondary,
      textAlign: "center",
    },
    retryBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      marginTop: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    retryText: { ...typography.label, color: colors.primary },
    backLink: { ...typography.label, color: colors.text.secondary },
    webview: { flex: 1 },
  });
}
