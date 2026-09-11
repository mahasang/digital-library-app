// lib/flipbook-html.ts
import { Asset } from "expo-asset";
// expo-file-system@19 (SDK 54) rewrote the default API — readAsStringAsync/
// EncodingType now live under the "legacy" subpath only.
import * as FileSystem from "expo-file-system/legacy";

// ─────────────────────────────────────────────────
// Asset loader
// ─────────────────────────────────────────────────

/**
 * โหลด JS asset จาก APK bundle แล้วคืนเป็น string
 * ใช้ expo-asset เพื่อ resolve localUri → FileSystem อ่านเป็น UTF-8 text
 *
 * หมายเหตุ: require() ต้องเป็น static literal (ไม่ใช่ dynamic) เพื่อให้
 * Metro bundler รวม asset เข้า bundle ได้
 */
const BASE64_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/**
 * Decode base64 → UTF-8 string ด้วยมือ
 *
 * React Native (Hermes) ไม่มี atob/btoa, TextDecoder, หรือ Buffer ใน global
 * scope (ตรวจสอบแล้วใน react-native@0.81.5 — ไม่มีอยู่จริง) และต่อให้มี atob
 * มันก็ทำ Latin1 decode ทีละ byte เท่านั้น ไม่ใช่ UTF-8 decode จริง ซึ่งจะทำให้
 * ไฟล์ที่มี multi-byte UTF-8 (เช่น pdf.min.js/pdf.worker.min.js ที่มี non-ASCII
 * byte จริง) เพี้ยนได้
 */
function base64ToUtf8(b64: string): string {
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, "");
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const e1 = BASE64_CHARS.indexOf(clean[i]);
    const e2 = BASE64_CHARS.indexOf(clean[i + 1]);
    const e3 = BASE64_CHARS.indexOf(clean[i + 2]);
    const e4 = BASE64_CHARS.indexOf(clean[i + 3]);
    const n = (e1 << 18) | (e2 << 12) | ((e3 & 63) << 6) | (e4 & 63);
    bytes.push((n >> 16) & 255);
    if (e3 !== -1) bytes.push((n >> 8) & 255);
    if (e4 !== -1) bytes.push(n & 255);
  }

  let out = "";
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i];
    if (b0 < 0x80) {
      out += String.fromCharCode(b0);
      i += 1;
    } else if ((b0 & 0xe0) === 0xc0) {
      out += String.fromCharCode(((b0 & 0x1f) << 6) | (bytes[i + 1] & 0x3f));
      i += 2;
    } else if ((b0 & 0xf0) === 0xe0) {
      out += String.fromCharCode(
        ((b0 & 0x0f) << 12) |
          ((bytes[i + 1] & 0x3f) << 6) |
          (bytes[i + 2] & 0x3f),
      );
      i += 3;
    } else if ((b0 & 0xf8) === 0xf0) {
      let cp =
        ((b0 & 0x07) << 18) |
        ((bytes[i + 1] & 0x3f) << 12) |
        ((bytes[i + 2] & 0x3f) << 6) |
        (bytes[i + 3] & 0x3f);
      cp -= 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      i += 4;
    } else {
      out += String.fromCharCode(b0);
      i += 1;
    }
  }
  return out;
}

async function loadAssetJs(assetModule: number): Promise<string> {
  const asset = Asset.fromModule(assetModule);

  // downloadAsync() อาจ hang บน physical device ถ้า localUri resolve ได้แล้ว
  // ลอง localUri ก่อน ถ้าไม่มีค่อย downloadAsync
  if (!asset.localUri) {
    await Promise.race([
      asset.downloadAsync(),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Asset timeout: ${String(assetModule)}`)),
          15000,
        ),
      ),
    ]);
  }

  if (!asset.localUri) {
    throw new Error(`localUri null after download: ${String(assetModule)}`);
  }

  // อ่านแบบ base64 — เป็น ASCII ล้วน จึงปลอดภัยกับ RN bridge เสมอ
  // (ไม่เหมือน UTF8 read ที่เจอปัญหา byte เพี้ยนได้กับไฟล์ที่มี non-ASCII char)
  const b64 = await FileSystem.readAsStringAsync(asset.localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return base64ToUtf8(b64);
}

// ─────────────────────────────────────────────────
// HTML Template Builder
// ─────────────────────────────────────────────────

/**
 * สร้าง self-contained HTML string สำหรับ flipbook viewer
 *
 * @param signedUrl  - Supabase Signed URL ของ PDF (อายุ 3600s, ไม่ cache)
 * @param isDark     - dark mode
 * @returns HTML string พร้อม inject เข้า WebView source={{ html }}
 *
 * Security notes:
 * - signedUrl escaped เพื่อกัน quote injection ใน JS string literal
 * - Worker รัน inline ผ่าน Blob URL — ไม่ต้อง fetch cross-origin
 * - ไม่มี localStorage / sessionStorage (domStorageEnabled=false ใน WebView)
 */
export async function buildFlipbookHtml(
  signedUrl: string,
  isDark: boolean = false,
): Promise<string> {
  // โหลด JS จาก APK assets (static require — Metro bundler ต้องเห็น literal path)
  // CDN versions — no asset injection needed

  // ─── Theme colors ───
  const bg = isDark ? "#111111" : "#2a2a2a";
  const pageBg = isDark ? "#1a1a1a" : "#ffffff";
  const controlsBg = "rgba(0,0,0,0.80)";
  const accent = "#185ff2";
  const textColor = "#ffffff";

  // ─── Security: escape URL สำหรับใส่ใน JS string literal ───
  // เปลี่ยน backslash → \\, single quote → \', newline → space
  const safeUrl = signedUrl
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, " ");

  const html = `<!DOCTYPE html>
<html lang="lo">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no"/>
<style>
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}

html,body{
  width:100%;height:100%;
  background:${bg};
  overflow:hidden;
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  touch-action:none;
}

/* ── Loading ── */
#loading{
  position:fixed;inset:0;
  display:flex;flex-direction:column;
  align-items:center;justify-content:center;
  background:${bg};z-index:200;gap:14px;
}
#loading-label{color:${textColor};font-size:13px;opacity:.75}
.spinner{
  width:36px;height:36px;
  border:3px solid rgba(255,255,255,.18);
  border-top-color:${accent};
  border-radius:50%;
  animation:spin .7s linear infinite;
}
#prog-wrap{width:180px;height:3px;background:rgba(255,255,255,.12);border-radius:2px;overflow:hidden}
#prog{height:100%;background:${accent};border-radius:2px;width:0%;transition:width .25s}
@keyframes spin{to{transform:rotate(360deg)}}

/* ── Error ── */
#err{
  position:fixed;inset:0;
  display:none;flex-direction:column;

  background:${bg};z-index:200;gap:10px;padding:32px;text-align:center;
}
#err-icon{font-size:44px}
#err-title{color:${textColor};font-size:15px;font-weight:600}
#err-sub{color:rgba(255,255,255,.55);font-size:12px;line-height:1.6;max-width:260px}
#err-retry{
  margin-top:6px;padding:8px 20px;
  border:1px solid ${accent};border-radius:20px;
  background:transparent;color:${accent};font-size:13px;cursor:pointer;
}

/* ── Viewer ── */
#book-wrap{
  position:fixed;
  /* top=0, bottom=56px (controls) */
  top:0;left:0;right:0;bottom:56px;
  display:none;

  overflow:hidden;
  background:${bg};
}
#book-inner{position:relative}

/* Placeholder หน้าที่ยังไม่ render */
.stf__page{background:${pageBg}}
.ph{
  width:100%;height:100%;
  display:flex;align-items:center;justify-content:center;
  background:${pageBg};
}
.ph-box{
  width:28px;height:36px;
  border:2px solid rgba(128,128,128,.25);
  border-radius:3px;opacity:.35;
}

/* Canvas ซ้อนทับ placeholder */
.pg-canvas{
  position:absolute;top:0;left:0;
  display:none;
  width:100%;height:100%;
}

/* ── Controls ── */
#controls{
  position:fixed;bottom:0;left:0;right:0;height:56px;
  display:none;
  align-items:center;justify-content:space-between;
  padding:0 16px;
  background:${controlsBg};
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  z-index:100;
}
.nav{
  width:40px;height:40px;border:none;
  background:rgba(255,255,255,.14);border-radius:20px;
  color:${textColor};font-size:17px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;
  transition:background .12s;
}
.nav:active{background:rgba(255,255,255,.28)}
.nav:disabled{opacity:.28;cursor:default}
#pg-info{
  color:${textColor};font-size:13px;font-weight:500;
  letter-spacing:.4px;min-width:70px;text-align:center;
}
</style>
</head>
<body>

<div id="loading">
  <div class="spinner"></div>
  <div id="loading-label">ກຳລັງໂຫລດ PDF...</div>
  <div id="prog-wrap"><div id="prog"></div></div>
</div>

<div id="err">
  <div id="err-icon">⚠️</div>
  <div id="err-title">ໂຫລດ PDF ບໍ່ໄດ້</div>
  <div id="err-sub" id="err-detail"></div>
  <button id="err-retry" onclick="init()">ລອງໃໝ່</button>
</div>

<div id="book-wrap">
  <div id="book-inner"></div>
</div>

<div id="controls">
  <button class="nav" id="btn-prev" onclick="flipPrev()" aria-label="ໜ້າກ່ອນ">&#9664;</button>
  <span id="pg-info">— / —</span>
  <button class="nav" id="btn-next" onclick="flipNext()" aria-label="ໜ້າຕໍ່ໄປ">&#9654;</button>
</div>

<!-- ① PDF.js v3 + worker from CDN -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<!-- ② StPageFlip from CDN -->
<script src="https://unpkg.com/page-flip@1.2.0/dist/js/page-flip.browser.js"></script>

<!-- ④ Application logic -->
<script>
'use strict';

// ── Config ──────────────────────────────────────────────
var PDF_URL        = '${safeUrl}';
var RENDER_WINDOW  = 2;   // render จริงเฉพาะ ±2 หน้าจากหน้าปัจจุบัน
var CONTROLS_H     = 56;  // px ของ controls bar

// ── State ────────────────────────────────────────────────
var pdfDoc      = null;
var pageFlip    = null;
var totalPages  = 0;
var currentPage = 1;
var canvases    = [];       // Array<HTMLCanvasElement>
var rendered    = {};       // { [pageIndex]: true }
var rendering   = false;

// ── RN bridge ────────────────────────────────────────────
function rnPost(type, payload) {
  var msg = JSON.stringify({ type: type, payload: payload });
  try {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(msg);
    } else {
      console.log('[rnPost-no-bridge] ' + msg);
    }
  } catch(e) {
    console.error('[rnPost-error] ' + String(e) + ' msg=' + msg);
  }
}

// ── UI helpers ────────────────────────────────────────────
function setProgress(pct) {
  document.getElementById('prog').style.width = pct + '%';
}
function setLabel(txt) {
  document.getElementById('loading-label').textContent = txt;
}
function showError(msg) {
  document.getElementById('loading').style.display = 'none';
  var el = document.getElementById('err');
  el.style.display = 'flex';
  document.getElementById('err-sub').textContent = msg || '';
  rnPost('error', { message: msg });
}
function showViewer() {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('book-wrap').style.display = 'block';
  document.getElementById('controls').style.display = 'flex';
}

// ── Dimensions ───────────────────────────────────────────
function getSize() {
  return {
    w: window.innerWidth,
    h: window.innerHeight - CONTROLS_H
  };
}

// ── Build page DOM elements ───────────────────────────────
function buildPages(count) {
  var sz      = getSize();
  var inner   = document.getElementById('book-inner');
  inner.innerHTML = '';
  inner.style.width  = sz.w + 'px';
  inner.style.height = sz.h + 'px';
  canvases = [];

  for (var i = 0; i < count; i++) {
    var div = document.createElement('div');
    div.style.width  = sz.w + 'px';
    div.style.height = sz.h + 'px';
    div.style.position = 'relative';
    div.style.overflow = 'hidden';
    div.style.background = '${pageBg}';

    // placeholder
    var ph = document.createElement('div');
    ph.className = 'ph';
    var box = document.createElement('div');
    box.className = 'ph-box';
    ph.appendChild(box);
    div.appendChild(ph);

    // canvas (hidden จนกว่าจะ render จริง)
    var canvas = document.createElement('canvas');
    canvas.className = 'pg-canvas';
    div.appendChild(canvas);

    inner.appendChild(div);
    canvases.push(canvas);
  }
  return inner.children; // HTMLCollection สำหรับ loadFromHTML
}

// ── Render single page ────────────────────────────────────
function renderPage(idx) {
  if (rendered[idx]) return Promise.resolve();
  if (!pdfDoc || idx < 0 || idx >= totalPages) return Promise.resolve();

  rendered[idx] = true; // mark ก่อน (กัน concurrent render)

  return pdfDoc.getPage(idx + 1).then(function(page) {
    var sz      = getSize();
    var vp0     = page.getViewport({ scale: 1 });
    var scale   = Math.min(sz.w / vp0.width, sz.h / vp0.height);
    var vp      = page.getViewport({ scale: scale });
    var dpr     = window.devicePixelRatio || 1;

    var canvas  = canvases[idx];
    if (!canvas) return;

    canvas.width  = Math.round(vp.width  * dpr);
    canvas.height = Math.round(vp.height * dpr);
    canvas.style.width  = vp.width  + 'px';
    canvas.style.height = vp.height + 'px';

    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    return page.render({ canvasContext: ctx, viewport: vp }).promise
      .then(function() {
        canvas.style.display = 'block';
        // ซ่อน placeholder เมื่อ render เสร็จ
        var ph = canvas.parentElement && canvas.parentElement.querySelector('.ph');
        if (ph) ph.style.display = 'none';
      });

  }).catch(function(err) {
    // render ล้มเหลว — ลบ flag เพื่อให้ retry ได้
    rendered[idx] = false;
    rnPost('renderError', { idx: idx, error: String(err) });
  });
}

// ── Windowed render (±RENDER_WINDOW) ─────────────────────
function renderAround(center) {
  if (rendering) return;
  rendering = true;

  var start = Math.max(0, center - RENDER_WINDOW);
  var end   = Math.min(totalPages - 1, center + RENDER_WINDOW);
  var chain = Promise.resolve();

  for (var i = start; i <= end; i++) {
    (function(idx) {
      chain = chain.then(function() { return renderPage(idx); });
    })(i);
  }

  chain.then(function() { rendering = false; });
}

// ── Navigation ────────────────────────────────────────────
function flipPrev() {
  if (currentPage <= 1 || !pageFlip) return;
  pageFlip.flipPrev('top');
}
function flipNext() {
  if (currentPage >= totalPages || !pageFlip) return;
  pageFlip.flipNext('top');
}
function updateInfo() {
  document.getElementById('pg-info').textContent = currentPage + ' / ' + totalPages;
  document.getElementById('btn-prev').disabled = (currentPage <= 1);
  document.getElementById('btn-next').disabled = (currentPage >= totalPages);
}

// ── Swipe gesture ─────────────────────────────────────────
var _tx = 0, _ty = 0;
document.addEventListener('touchstart', function(e) {
  _tx = e.touches[0].clientX;
  _ty = e.touches[0].clientY;
}, { passive: true });
document.addEventListener('touchend', function(e) {
  var dx = e.changedTouches[0].clientX - _tx;
  var dy = e.changedTouches[0].clientY - _ty;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 44) {
    if (dx < 0) flipNext();
    else         flipPrev();
  }
}, { passive: true });

// ── Configure PDF.js worker ───────────────────────────────
// v3 UMD: worker source อยู่ใน global pdfjsLib แล้ว
// แต่ต้องชี้ workerSrc ไปที่ Blob URL ของ worker code ที่ inject ไว้
// เพื่อกัน "Setting up fake worker" warning และ cross-origin error

pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── Main init ─────────────────────────────────────────────
function init() {
  // reset state สำหรับ retry
  pdfDoc      = null;
  pageFlip    = null;
  totalPages  = 0;
  currentPage = 1;
  canvases    = [];
  rendered    = {};
  rendering   = false;

  document.getElementById('err').style.display = 'none';
  document.getElementById('book-wrap').style.display = 'none';
  document.getElementById('controls').style.display = 'none';
  document.getElementById('loading').style.display = 'flex';
  setProgress(0);
  setLabel('ກຳລັງໂຫລດ PDF...');

  rnPost('status', { step: 'loadingPdf' });
  setProgress(8);

  var task = pdfjsLib.getDocument({
    url:              PDF_URL,
    enableXfa:        false,
    disableStream:    false,
    disableAutoFetch: false,
  });

  task.onProgress = function(p) {
    if (p.total > 0) {
      setProgress(Math.min(8 + Math.round(p.loaded / p.total * 62), 70));
    }
  };

  task.promise.then(function(doc) {
    pdfDoc     = doc;
    totalPages = doc.numPages;
    rnPost('status', { step: 'pdfLoaded', total: totalPages });

    setProgress(75);
    setLabel('ກຳລັງກຽມ viewer...');

    requestAnimationFrame(function() {
    var sz    = getSize();
    var pages = buildPages(totalPages);
    setProgress(82);

    // Init StPageFlip — single-page portrait mode
    pageFlip = new St.PageFlip(
      document.getElementById('book-inner'),
      {
        width:               sz.w,
        height:              sz.h,
        size:                'fixed',
        autoSize:            false,
        drawShadow:          true,
        flippingTime:        380,
        usePortrait:         true,   // single-page เสมอ
        startPage:           0,
        showCover:           false,
        mobileScrollSupport: false,
        clickEventForward:   false,
        useMouseEvents:      false,  // ปิด — ใช้ swipe ของเราแทน
        swipeDistance:       9999,   // ทำให้ StPageFlip ไม่ trigger swipe เอง
      }
    );

    pageFlip.loadFromHTML(pages);

    pageFlip.on('flip', function(e) {
      currentPage = e.data + 1;
      updateInfo();
      renderAround(e.data);
      rnPost('pageChange', { page: currentPage, total: totalPages });
    });

    setProgress(90);

    // Pre-render หน้าแรก
    renderAround(0);

    setProgress(100);
    currentPage = 1;
    updateInfo();
    showViewer();
    rnPost('ready', { total: totalPages });

    }); // end requestAnimationFrame

  }).catch(function(err) {
    var msg = String(err);
    if (msg.indexOf('InvalidPDF') !== -1 || msg.indexOf('UnexpectedResponseException') !== -1) {
      showError('ໄຟລ໌ PDF ບໍ່ຖືກຕ້ອງ ຫຼື URL ໝົດອາຍຸ\nກົດ "ລອງໃໝ່" ເພື່ອໂຫລດໃໝ່');
    } else if (msg.indexOf('fetch') !== -1 || msg.indexOf('network') !== -1) {
      showError('ເຊື່ອມຕໍ່ບໍ່ໄດ້\nກວດສອບ internet ກ່ອນລອງໃໝ່');
    } else {
      showError('ເກີດຂໍ້ຜິດພາດ:\n' + msg.substring(0, 120));
    }
    rnPost('initError', { error: msg });
  });
}

rnPost('jsStarted', { ts: Date.now() });
// รอ CDN scripts โหลดเสร็จก่อน init
function waitAndInit() {
  if (typeof pdfjsLib !== 'undefined' && typeof St !== 'undefined') {
    init();
  } else {
    setTimeout(waitAndInit, 100);
  }
}
window.addEventListener('DOMContentLoaded', function() {
  setTimeout(waitAndInit, 500);
});
</script>
</body>
</html>`;

  return html;
}
