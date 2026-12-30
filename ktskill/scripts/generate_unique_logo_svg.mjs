#!/usr/bin/env node
/**
 * KTskill V2.1 原創幾何 SVG 徽章＋繁中 SEO 複合型 Logo、128×128 Favicon PNG 與 OnlineStore Schema 產生器
 * (generate_unique_logo_svg.mjs — 純 Node.js 零外部依賴)
 *
 * V2.1 升級重點：
 * 1. 支援獨立命名空間參數 --prefix <ns>（輸出 <ns>-logo-lockup / <ns>-logo-emblem / <ns>-logo-title / <ns>-logo-sub），
 *    徹底消除跨 5 站共用 kt-v2-logo-lockup 的 DOM 指紋。
 * 2. 新增 renderOnlineStoreJsonLd()，對齊 2026 Google 電商優先結構化資料（OnlineStore + 128×128 ImageObject + knowsAbout + hasMerchantReturnPolicy）。
 * 3. 保留 10 套截然不同的幾何 SVG 徽章原型與純 Node.js zlib 128×128 RGBA Favicon PNG 輸出。
 *
 * 用法：
 *   node generate_unique_logo_svg.mjs --list
 *   node generate_unique_logo_svg.mjs --self-test [--out-dir <dir>]
 *   node generate_unique_logo_svg.mjs --archetype <name> --main "<繁中品牌>" --sub "<繁中定位>" --accent "#1E3A5F" --monogram "OX" [--prefix "ox4"] [--favicon <out.png>]
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";

export const ARCHETYPES = [
  "crest_shield",     // 01 典藏盾徽
  "lab_hex",          // 02 實驗室六角章
  "dual_ring_seal",   // 03 雙環編輯印章
  "arch_editorial",   // 04 極簡建築拱門
  "diamond_facet",    // 05 切面菱鑽徽
  "split_pill_badge", // 06 雙色對切膠囊
  "vapor_wave_mark",  // 07 三層極簡霧波
  "monogram_bracket", // 08 報刊括弧字標
  "diagonal_ribbon",  // 09 斜角絲帶標章
  "minimal_dot_grid", // 10 極簡星矩陣點標
];

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sanitizePrefix(prefix) {
  const clean = String(prefix || "kt-v2").toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return clean || "kt-v2";
}

function iconSvgPaths(archetype, fg, accent, monogram) {
  const m = escHtml((monogram || "TW").slice(0, 2).toUpperCase());
  switch (archetype) {
    case "crest_shield":
      return (
        `<path d="M18 3 L31 8 V19 C31 26.5 25.2 31.8 18 34 C10.8 31.8 5 26.5 5 19 V8 Z" fill="none" stroke="${fg}" stroke-width="2.2"/>` +
        `<path d="M18 7 L27 10.5 V18.5 C27 23.6 22.9 27.6 18 29.4 C13.1 27.6 9 23.6 9 18.5 V10.5 Z" fill="${accent}"/>` +
        `<text x="18" y="21.5" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="10.5" fill="#FFFFFF" letter-spacing="0.04em">${m}</text>`
      );
    case "lab_hex":
      return (
        `<polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="none" stroke="${fg}" stroke-width="2.2"/>` +
        `<polygon points="18,8 26.5,13 26.5,23 18,28 9.5,23 9.5,13" fill="${accent}"/>` +
        `<circle cx="18" cy="18" r="3.4" fill="#FFFFFF"/>`
      );
    case "dual_ring_seal":
      return (
        `<circle cx="18" cy="18" r="15" fill="none" stroke="${fg}" stroke-width="2"/>` +
        `<circle cx="18" cy="18" r="11.2" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="3 2"/>` +
        `<text x="18" y="21.5" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="10" fill="${fg}" letter-spacing="0.06em">${m}</text>`
      );
    case "arch_editorial":
      return (
        `<path d="M6 32 V16 A12 12 0 0 1 30 16 V32 Z" fill="${fg}"/>` +
        `<path d="M11 32 V17 A7 7 0 0 1 25 17 V32 Z" fill="${accent}"/>` +
        `<circle cx="18" cy="16" r="2.6" fill="#FFFFFF"/>`
      );
    case "diamond_facet":
      return (
        `<polygon points="18,2 34,18 18,34 2,18" fill="${fg}"/>` +
        `<polygon points="18,7 29,18 18,29 7,18" fill="none" stroke="${accent}" stroke-width="2"/>` +
        `<text x="18" y="21.5" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="9.5" fill="#FFFFFF">${m}</text>`
      );
    case "split_pill_badge":
      return (
        `<rect x="2" y="7" width="32" height="22" rx="11" fill="${fg}"/>` +
        `<path d="M18 7 H23 A11 11 0 0 1 23 29 H18 Z" fill="${accent}"/>` +
        `<circle cx="11" cy="18" r="3.2" fill="#FFFFFF"/>` +
        `<rect x="21" y="15.2" width="7" height="5.6" rx="2.8" fill="#FFFFFF"/>`
      );
    case "vapor_wave_mark":
      return (
        `<rect x="3" y="3" width="30" height="30" rx="15" fill="none" stroke="${fg}" stroke-width="2"/>` +
        `<path d="M9 14 Q13.5 9 18 14 T27 14" fill="none" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M9 20 Q13.5 15 18 20 T27 20" fill="none" stroke="${fg}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M12 25.5 Q15 23 18 25.5 T24 25.5" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>`
      );
    case "monogram_bracket":
      return (
        `<path d="M11 5 H5 V31 H11" fill="none" stroke="${accent}" stroke-width="2.8" stroke-linecap="square"/>` +
        `<path d="M25 5 H31 V31 H25" fill="none" stroke="${accent}" stroke-width="2.8" stroke-linecap="square"/>` +
        `<text x="18" y="22" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="12" fill="${fg}">${m}</text>`
      );
    case "diagonal_ribbon":
      return (
        `<polygon points="4,26 14,6 22,6 12,26" fill="${fg}"/>` +
        `<polygon points="15,30 25,10 33,10 23,30" fill="${accent}"/>` +
        `<circle cx="29" cy="26" r="3" fill="${fg}"/>`
      );
    case "minimal_dot_grid":
    default:
      return (
        `<circle cx="10" cy="10" r="3.4" fill="${fg}"/>` +
        `<circle cx="20" cy="10" r="3.4" fill="${accent}"/>` +
        `<circle cx="30" cy="10" r="2.2" fill="${fg}" opacity="0.4"/>` +
        `<circle cx="10" cy="20" r="3.4" fill="${accent}"/>` +
        `<circle cx="20" cy="20" r="4.2" fill="${fg}"/>` +
        `<circle cx="30" cy="20" r="3.4" fill="${accent}"/>` +
        `<circle cx="10" cy="30" r="2.2" fill="${fg}" opacity="0.4"/>` +
        `<circle cx="20" cy="30" r="3.4" fill="${accent}"/>` +
        `<circle cx="30" cy="30" r="3.4" fill="${fg}"/>`
      );
  }
}

/**
 * 渲染 V2.1 高權重繁中 SEO 複合型 Logo HTML（支援獨立命名空間 prefix 防跨站指紋）
 */
export function renderCompositeSeoLogo({
  archetype,
  brandMain,
  brandSub,
  accent,
  monogram,
  darkBg = false,
  seoDesc = "",
  prefix = "kt-v2",
}) {
  const pfx = sanitizePrefix(prefix);
  const fg = darkBg ? "#FFFFFF" : "#141414";
  const icon = iconSvgPaths(archetype, fg, accent, monogram);
  const fullLabel = `${brandMain}｜${brandSub}`;
  const desc = seoDesc || `${brandMain}官方品牌標誌，專研${brandSub}規格實測與台灣在地選品。`;
  const modeCls = darkBg ? " is-dark" : "";
  return (
    `<span class="${pfx}-logo-lockup${modeCls}" itemscope itemtype="https://schema.org/OnlineStore">` +
    `<svg class="${pfx}-logo-emblem" viewBox="0 0 36 36" width="34" height="34" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escHtml(fullLabel)}">` +
    `<title>${escHtml(fullLabel)}</title><desc>${escHtml(desc)}</desc>${icon}</svg>` +
    `<span class="${pfx}-logo-copy">` +
    `<strong class="${pfx}-logo-title" itemprop="name">${escHtml(brandMain)}</strong>` +
    `<span class="${pfx}-logo-sub">${escHtml(brandSub)}</span>` +
    `</span></span>`
  );
}

/**
 * 產出 2026 Google 優先電商 OnlineStore + WebSite JSON-LD（含 128×128 ImageObject、knowsAbout 與台灣退貨政策）
 */
export function renderOnlineStoreJsonLd({
  url,
  brandName,
  alternateName,
  description,
  logoUrl,
  knowsAbout = [],
  priceRange = "NT$260 - NT$1,600",
}) {
  const base = String(url || "").replace(/\/+$/, "");
  const payload = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": `${base}/#store`,
        name: brandName,
        alternateName: alternateName || brandName,
        url: `${base}/`,
        description,
        priceRange,
        areaServed: { "@type": "Country", name: "TW" },
        logo: {
          "@type": "ImageObject",
          url: logoUrl,
          width: 128,
          height: 128,
        },
        knowsAbout,
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "TW",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 7,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees: "https://schema.org/FreeReturn",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: `${base}/`,
        name: brandName,
        inLanguage: "zh-Hant-TW",
        publisher: { "@id": `${base}/#store` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${base}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(payload)}</script>`;
}

// --- 純 Node.js CRC32 + PNG 寫出器（零外部套件） ---
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(tagStr, dataBuf) {
  const tag = Buffer.from(tagStr, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(dataBuf.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([tag, dataBuf])), 0);
  return Buffer.concat([len, tag, dataBuf, crcBuf]);
}

function writeRgbaPng(width, height, pixels, outPath) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, png);
}

function hexToRgba(hex) {
  const clean = String(hex || "#1E3A5F").replace(/^#/, "");
  return [
    Number.parseInt(clean.slice(0, 2), 16) || 30,
    Number.parseInt(clean.slice(2, 4), 16) || 58,
    Number.parseInt(clean.slice(4, 6), 16) || 95,
    255,
  ];
}

function inRRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  if (x < x0 + r && y < y0 + r) return (x - (x0 + r)) ** 2 + (y - (y0 + r)) ** 2 <= r * r;
  if (x > x1 - r && y < y0 + r) return (x - (x1 - r)) ** 2 + (y - (y0 + r)) ** 2 <= r * r;
  if (x < x0 + r && y > y1 - r) return (x - (x0 + r)) ** 2 + (y - (y1 - r)) ** 2 <= r * r;
  if (x > x1 - r && y > y1 - r) return (x - (x1 - r)) ** 2 + (y - (y1 - r)) ** 2 <= r * r;
  return true;
}

export function generateFaviconPng(archetype, accentHex, outPath) {
  const W = 128;
  const H = 128;
  const buf = Buffer.alloc(W * H * 4);
  const acc = hexToRgba(accentHex);
  const ink = [20, 20, 20, 255];
  const wht = [255, 255, 255, 255];

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let col = [0, 0, 0, 0];
      const dx = x - 64;
      const dy = y - 64;
      const dist = Math.hypot(dx, dy);

      if (archetype === "crest_shield") {
        if (inRRect(x, y, 6, 6, 122, 122, 28)) col = ink;
        if (x >= 24 && x <= 104 && y >= 24 && y <= 106 && (y <= 70 || Math.abs(dx) <= (106 - y) * 1.12)) col = acc;
        if (dist <= 13) col = wht;
      } else if (archetype === "lab_hex") {
        if (inRRect(x, y, 6, 6, 122, 122, 28)) col = acc;
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        if (Math.max(ax * 0.866025 + ay * 0.5, ay) <= 38) col = ink;
        if (dist <= 14) col = wht;
      } else if (archetype === "dual_ring_seal") {
        if (dist <= 58) col = ink;
        if (dist >= 34 && dist <= 46) col = acc;
        if (dist <= 18) col = wht;
      } else if (archetype === "arch_editorial") {
        if (inRRect(x, y, 6, 6, 122, 122, 24)) col = ink;
        if (inRRect(x, y, 14, 14, 114, 114, 18)) col = wht;
        if ((x >= 28 && x <= 100 && y >= 62 && y <= 108) || (y <= 62 && Math.hypot(x - 64, y - 62) <= 36)) col = acc;
        if (Math.hypot(x - 64, y - 58) <= 11) col = wht;
      } else if (archetype === "diamond_facet") {
        if (inRRect(x, y, 6, 6, 122, 122, 26)) col = ink;
        if (Math.abs(dx) + Math.abs(dy) <= 46) col = acc;
        if (Math.abs(dx) + Math.abs(dy) <= 20) col = wht;
      } else if (archetype === "split_pill_badge") {
        if (inRRect(x, y, 6, 24, 122, 104, 40)) col = x >= 64 ? acc : ink;
        if (Math.hypot(x - 38, y - 64) <= 13) col = wht;
        if (inRRect(x, y, 76, 54, 104, 74, 10)) col = wht;
      } else if (archetype === "vapor_wave_mark") {
        if (dist <= 58) col = acc;
        const w1 = 48 + 10 * Math.sin((x - 24) / 14.0);
        const w2 = 76 + 10 * Math.sin((x - 24) / 14.0);
        if (x >= 24 && x <= 104 && Math.abs(y - w1) <= 5.5) col = wht;
        if (x >= 24 && x <= 104 && Math.abs(y - w2) <= 5.5) col = ink;
      } else if (archetype === "monogram_bracket") {
        if (inRRect(x, y, 6, 6, 122, 122, 24)) col = ink;
        if ((x >= 24 && x <= 38 && y >= 24 && y <= 104) || (x >= 24 && x <= 54 && ((y >= 24 && y <= 36) || (y >= 92 && y <= 104)))) col = acc;
        if ((x >= 90 && x <= 104 && y >= 24 && y <= 104) || (x >= 74 && x <= 104 && ((y >= 24 && y <= 36) || (y >= 92 && y <= 104)))) col = acc;
        if (dist <= 13) col = wht;
      } else if (archetype === "diagonal_ribbon") {
        if (inRRect(x, y, 6, 6, 122, 122, 28)) col = ink;
        if (inRRect(x, y, 13, 13, 115, 115, 22)) col = wht;
        const s1 = x + 0.42 * y;
        if (y >= 24 && y <= 100 && s1 >= 58 && s1 <= 80) col = ink;
        if (y >= 28 && y <= 104 && s1 >= 90 && s1 <= 112) col = acc;
      } else {
        if (inRRect(x, y, 6, 6, 122, 122, 28)) col = ink;
        const coords = [36, 64, 92];
        for (let ri = 0; ri < 3; ri++) {
          for (let ci = 0; ci < 3; ci++) {
            const rad = ri === 1 && ci === 1 ? 12 : 9;
            if (Math.hypot(x - coords[ci], y - coords[ri]) <= rad) {
              col = (ri + ci) % 2 === 1 ? acc : wht;
            }
          }
        }
      }

      const off = (y * W + x) * 4;
      buf[off] = col[0];
      buf[off + 1] = col[1];
      buf[off + 2] = col[2];
      buf[off + 3] = col[3];
    }
  }
  writeRgbaPng(W, H, buf, outPath);
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--list") out.list = true;
    else if (a === "--self-test") out.selfTest = true;
    else if (a === "--out-dir") out.outDir = argv[++i];
    else if (a === "--archetype") out.archetype = argv[++i];
    else if (a === "--main") out.main = argv[++i];
    else if (a === "--sub") out.sub = argv[++i];
    else if (a === "--accent") out.accent = argv[++i];
    else if (a === "--monogram") out.monogram = argv[++i];
    else if (a === "--prefix") out.prefix = argv[++i];
    else if (a === "--dark") out.dark = true;
    else if (a === "--favicon") out.favicon = argv[++i];
  }
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("generate_unique_logo_svg.mjs")) {
  const args = parseArgs(process.argv.slice(2));
  if (args.list) {
    ARCHETYPES.forEach((a, i) => console.log(`${String(i + 1).padStart(2, "0")}. ${a}`));
  } else if (args.selfTest) {
    const outDir = args.outDir || path.join(os.tmpdir(), "kt_v21_logo_selftest");
    fs.mkdirSync(outDir, { recursive: true });
    for (let i = 0; i < ARCHETYPES.length; i++) {
      const a = ARCHETYPES[i];
      const pfx = `ns${i + 1}`;
      const light = renderCompositeSeoLogo({
        archetype: a,
        brandMain: `品牌示範 ${i + 1}`,
        brandSub: "台灣霧化規格選品館",
        accent: "#1E3A5F",
        monogram: `K${i + 1}`,
        darkBg: false,
        prefix: pfx,
      });
      const dark = renderCompositeSeoLogo({
        archetype: a,
        brandMain: `品牌示範 ${i + 1}`,
        brandSub: "台灣霧化規格選品館",
        accent: "#1E3A5F",
        monogram: `K${i + 1}`,
        darkBg: true,
        prefix: pfx,
      });
      if (
        !light.includes("<svg ") ||
        !light.includes(`${pfx}-logo-lockup`) ||
        light.includes("kt-v2-logo-lockup") ||
        !dark.includes("is-dark") ||
        !light.includes('itemprop="name"')
      ) {
        throw new Error(`Logo 渲染驗收失敗：${a}`);
      }
      const pngPath = path.join(outDir, `${a}.png`);
      generateFaviconPng(a, "#1E3A5F", pngPath);
      const sz = fs.statSync(pngPath).size;
      if (sz < 200) throw new Error(`Favicon PNG 異常過小：${pngPath} (${sz} bytes)`);
    }
    const ld = renderOnlineStoreJsonLd({
      url: "https://example.shoppaas.com/",
      brandName: "示範選物館",
      alternateName: "示範霧化規格館",
      description: "台灣霧化設備與 30mL 煙油規格實測選品",
      logoUrl: "https://cdn.shoppaas.com/uploads/demo-favicon.png",
      knowsAbout: ["SP2S 煙彈規格", "開放式注油阻值實測"],
    });
    if (!ld.includes('"@type":"OnlineStore"') || !ld.includes('"ImageObject"') || !ld.includes('"knowsAbout"')) {
      throw new Error("OnlineStore JSON-LD 驗收失敗");
    }
    console.log(`ALL ${ARCHETYPES.length} KTskill V2.1 DE-FINGERPRINTED SEO LOGOS, 128x128 FAVICONS & ONLINESTORE JSON-LD PASSED! (out: ${outDir})`);
  } else if (args.archetype) {
    const html = renderCompositeSeoLogo({
      archetype: args.archetype,
      brandMain: args.main || "台灣霧化選物館",
      brandSub: args.sub || "規格實測與現貨選購",
      accent: args.accent || "#1E3A5F",
      monogram: args.monogram || "KT",
      darkBg: Boolean(args.dark),
      prefix: args.prefix || "kt-v2",
    });
    console.log(html);
    if (args.favicon) {
      generateFaviconPng(args.archetype, args.accent || "#1E3A5F", args.favicon);
      console.error(`OK: 已輸出 128x128 Favicon -> ${args.favicon}`);
    }
  } else {
    console.log("用法：node generate_unique_logo_svg.mjs --list | --self-test | --archetype <name> --main <主標> --sub <副標> --accent <#HEX> --monogram <2碼> [--prefix <ns>] [--favicon <out.png>]");
  }
}
