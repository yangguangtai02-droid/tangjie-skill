#!/usr/bin/env node
/**
 * KTskill V3.3 SEO × GEO 100 分深度內容與 AI Mode Schema 自動檢核器 (lint_seo_geo.mjs)
 *
 * 完整對齊 V3.3 終極標準第二、八、九、十章計分細則（Windows Node.js v22 零依賴原生版）：
 * - 支援三種頁型：--type pdp | blog | category
 * - 支援等級旗標：--v3（預設，滿分 100、及格 >= 90）、--v2、--v1、--flagship（Blog >= 4,700）、--cluster（Blog >= 2,000）
 * - 檢核項目涵蓋：禁用詞／AI 模板／簡體錯字／自誇詞／機器亂碼標題、HTML 轉義洩漏、字數、H2、表格、內鏈、
 *   130–170 字自包含 GEO 事實段、硬數據密度、直答膠囊、Pros & Cons、FAQ、原生 SSR 實拍商品跳轉圖卡數、
 *   AI Mode JSON-LD 語法與 10 大電商實體欄位、Blog E-E-A-T Schema、Category Hub Schema、圖片 CWV 屬性、
 *   台灣《菸害防制法》警語與 5V/1A 慢充安全提示。
 *
 * 用法：
 *   node lint_seo_geo.mjs --self-test
 *   node lint_seo_geo.mjs <draft.html|draft.md> [--v3|--v2|--v1] --type pdp|blog|category [--flagship|--cluster] [--min-chars <N>]
 */

import fs from "node:fs";

export const BANNED_RULES = [
  ["實體身份檔案", "規格評測／商品介紹"],
  ["實體身份解析", "規格與特色解析"],
  ["型號屬性辨識", "核心規格參數"],
  ["實體用途核實", "適用族群與相容說明"],
  ["部件條件解析", "結構與防漏設計"],
  ["產品狀態對照", "版本與口味對照表"],
  ["本列未列出額外數", "（刪除並填寫真實規格）"],
  ["預填一體式電子煙", "拋棄式電子煙"],
  ["一次性电子烟", "拋棄式電子煙"],
  ["電子煙博客", "評測部落格"],
  ["停用界線", "糊芯焦味處理與更換時機"],
  ["使用界線", "使用注意事項與保養方式"],
  ["底座反覆滲液", "底部漏油／冷凝液積水"],
  ["註油", "注油"],
  ["喜贝", "喜貝"],
  ["哩啞", "哩亞"],
  ["10个", "10顆"],
  ["HEAT喜貝", "HEBAT喜貝"],
  ["絕對無害", "（嚴禁健康／無害保證詞）"],
  ["完全無害", "（嚴禁健康／無害保證詞）"],
  ["有效戒菸", "（嚴禁醫療／戒菸療效宣稱）"],
  ["幫助戒菸", "（嚴禁醫療／戒菸療效宣稱）"],
  ["健康替代", "（嚴禁醫療健康保證詞）"],
  ["全網第一", "（嚴禁無佐證自誇排名詞）"],
  ["全台灣第一", "（嚴禁無佐證自誇排名詞）"],
  ["唯一正品", "（改為客觀防偽核對說明）"],
  ["絕對最強", "（改為具體規格實測數據）"],
  ["秒殺全網", "（嚴禁軟文誇張口號）"],
  ["百分之百不漏油", "（改為客觀防漏結構說明）"],
  ["零故障", "（改為客觀保養與排障指引）"],
];

const MACHINE_TITLE_GARBAGE_RE =
  /save\s+NT\$[\d.,]+\s*TWD|｜[^<\n]{0,40}(?:狀態提示|部件用途|核心功能解析|結構責任查驗|功能答案核實|規格功能|狀態回應|螢幕狀態|需求用途解析|電子煙燈號|部件作用核實|本體用途|規格歸屬)/i;

function cleanVisibleChars(text) {
  return String(text || "")
    .replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, "").length;
}

function extractJsonLdObjects(text) {
  const blocks = [...String(text || "").matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const nodes = [];
  let syntaxErrors = 0;

  function collect(obj) {
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {
      obj.forEach(collect);
      return;
    }
    nodes.push(obj);
    if (Array.isArray(obj["@graph"])) obj["@graph"].forEach(collect);
    for (const v of Object.values(obj)) {
      if (v && typeof v === "object") collect(v);
    }
  }

  for (const m of blocks) {
    try {
      const parsed = JSON.parse(m[1].trim());
      collect(parsed);
    } catch {
      syntaxErrors++;
    }
  }
  return { blockCount: blocks.length, syntaxErrors, nodes };
}

function hasSchemaType(nodes, typeName) {
  return nodes.some((n) => {
    const t = n["@type"];
    if (typeof t === "string") return t.toLowerCase() === typeName.toLowerCase();
    if (Array.isArray(t)) return t.some((x) => String(x).toLowerCase() === typeName.toLowerCase());
    return false;
  });
}

function countGeoSelfContainedParagraphs(text, type) {
  const minLen = 90;
  const maxLen = type === "blog" ? 240 : 280;
  const pMatches = [...String(text || "").matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)];
  let count = 0;
  for (const m of pMatches) {
    const plain = m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, "");
    if (plain.length >= minLen && plain.length <= maxLen) count++;
  }
  // Markdown 段落備援
  if (pMatches.length === 0) {
    for (const para of String(text || "").split(/\r?\n\s*\r?\n/)) {
      if (/^(?:#|\||```|<)/.test(para.trim())) continue;
      const plain = para.replace(/[*_`>#\[\]()]/g, "").replace(/\s+/g, "");
      if (plain.length >= minLen && plain.length <= maxLen) count++;
    }
  }
  return count;
}

function countSsrProductRecCards(text) {
  // 統計連向 /product/ 且內含 <img> 的實拍跳轉商品卡（支援原生 SSR <a><img/></a> 與 div/article 卡片包裝）
  const anchorsWithImg = [...String(text || "").matchAll(/<a\b[^>]*href=["']\/product\/[^"']+["'][^>]*>[\s\S]*?<img\b[^>]*>[\s\S]*?<\/a>/gi)];
  if (anchorsWithImg.length > 0) return anchorsWithImg.length;
  const cardBlocks = [...String(text || "").matchAll(/class=["'][^"']*(?:rec-card|prod-card)[^"']*["']/gi)];
  return cardBlocks.length;
}

export function lintText(
  text,
  { file = "<memory>", version = "v3", type = "pdp", flagship = false, cluster = false, minCharsOverride = 0 } = {}
) {
  const isV3 = version === "v3";
  const isV2Plus = version === "v3" || version === "v2";
  let score = 100;
  const findings = [];
  const charCount = cleanVisibleChars(text);

  // 1. 禁用詞／AI 模板詞／異地簡體／醫療保證／自誇詞（每項 -6，最高 -25）
  const hits = BANNED_RULES.filter(([bad]) => text.includes(bad)).map(([b, r]) => `「${b}」→「${r}」`);
  if (MACHINE_TITLE_GARBAGE_RE.test(text)) {
    hits.push("偵測到商品卡機器亂碼前／後綴（save NT$ 或 ｜狀態提示／核心功能解析等）");
  }
  if (hits.length > 0) {
    const d = Math.min(25, hits.length * 6);
    score -= d;
    findings.push({ severity: "ERROR", deduct: -d, msg: "命中禁用詞／AI模板詞／異地簡體／自誇詞或機器亂碼", details: hits });
  }

  // 2. 洩漏註解、設定字樣或編輯器 HTML 原始碼轉義（-15）
  if (text.includes("&lt;!--") || text.includes("頁面設定（發佈時不顯示") || /&lt;h2\b/i.test(text)) {
    score -= 15;
    findings.push({ severity: "ERROR", deduct: -15, msg: "偵測到洩漏註解、原始設定字樣或未切換 HTML 原始碼模式造成之 &lt;h2&gt; 轉義" });
  }

  // 3. 深度字數門檻（-12）
  let defaultMinChars = 1500;
  if (type === "category") defaultMinChars = 350;
  else if (type === "blog") {
    if (flagship) defaultMinChars = 4700;
    else if (cluster) defaultMinChars = 2000;
    else defaultMinChars = isV3 ? 3000 : isV2Plus ? 4700 : 3000;
  } else {
    defaultMinChars = isV2Plus ? 1500 : 850;
  }
  const minChars = minCharsOverride > 0 ? minCharsOverride : defaultMinChars;
  if (charCount < minChars) {
    score -= 12;
    findings.push({ severity: "ERROR", deduct: -12, msg: `深度字數不足（目前 ${charCount} 字，${type.toUpperCase()} 標準需 ≥ ${minChars} 字）` });
  }

  // 4. H2 結構段數（-6）
  const h2Matches = text.match(/^##\s+.+|<h2[^>]*>[\s\S]*?<\/h2>/gim) || [];
  const minH2 = type === "category" ? 2 : type === "blog" ? (isV3 ? 5 : 8) : 4;
  if (h2Matches.length < minH2) {
    score -= 6;
    findings.push({ severity: "WARN", deduct: -6, msg: `H2 結構段偏少（${h2Matches.length} 段，標準 ≥ ${minH2} 段）` });
  }

  // 5. 語意 HTML/Markdown 表格（0 張 -12；PDP/Blog 僅 1 張 -6）
  const htmlTables = (text.match(/<table\b/gi) || []).length;
  const mdTables = (text.match(/\n\|[\s:\-]+\|/g) || []).length;
  const tableCount = htmlTables + mdTables;
  const minTables = type === "category" ? 1 : isV2Plus ? 2 : 1;
  if (tableCount === 0) {
    score -= 12;
    findings.push({ severity: "ERROR", deduct: -12, msg: "缺少語意 HTML/Markdown 表格" });
  } else if (tableCount < minTables) {
    score -= 6;
    findings.push({ severity: "WARN", deduct: -6, msg: `深度雙表標準需至少 ${minTables} 張表格（目前 ${tableCount} 張）` });
  }

  // 6. 站內語意內鏈（0 條 -12；偏少 -6）
  const linkSet = new Set();
  for (const m of text.matchAll(/href=["'](\/(?:product|category|blog|policies)\/[^"']+)["']/gi)) linkSet.add(m[1]);
  for (const m of text.matchAll(/\]\((\/(?:product|category|blog|policies)\/[^)]+)\)/gi)) linkSet.add(m[1]);
  const minLinks = type === "category" ? 4 : type === "blog" ? (cluster ? 6 : 8) : 5;
  if (linkSet.size === 0) {
    score -= 12;
    findings.push({ severity: "ERROR", deduct: -12, msg: `站內連結數為 0（標準需 ≥ ${minLinks} 條）` });
  } else if (linkSet.size < minLinks) {
    score -= 6;
    findings.push({ severity: "WARN", deduct: -6, msg: `站內連結偏少（${linkSet.size} 條，標準 ≥ ${minLinks} 條）` });
  }

  // 7. GEO 硬數據密度（-10）
  const units = text.match(/\d+(?:\.\d+)?\s*(?:ml|mAh|W|Ω|歐姆|mg|%|口|Puffs|分鐘|天|顆|★|V\/1A)/gi) || [];
  const minUnits = type === "category" ? 6 : type === "blog" ? (cluster ? 15 : 20) : 12;
  if (units.length < minUnits) {
    score -= 10;
    findings.push({ severity: "WARN", deduct: -10, msg: `GEO 硬數據密度不足（${units.length} 處，標準 ≥ ${minUnits} 處）` });
  }

  // 8. 首屏 GEO 直答膠囊（-8）
  if (!/快速結論|核心結論|速答|短評|快評|摘要|總結|速判|速覽|快判|直答|TL;DR|Verdict|Summary/i.test(text)) {
    score -= 8;
    findings.push({ severity: "WARN", deduct: -8, msg: "缺少首屏 GEO 直答膠囊" });
  }

  // 9. FAQ 密度（-8）
  const faqHits = (text.match(/Q\d+[:：]|問[：:]|data-pdp-faq-q|data-faq-q|blog-faq-item|<summary\b/gi) || []).length;
  const minFaq = type === "category" ? 3 : type === "blog" ? (cluster ? 5 : 6) : 5;
  if (faqHits < minFaq) {
    score -= 8;
    findings.push({ severity: "WARN", deduct: -8, msg: `FAQ 問答密度不足（${faqHits} 題，標準 ≥ ${minFaq} 題）` });
  }

  // 10. Pros & Cons（-6）
  if (isV2Plus && type !== "category" && !/優點|缺點|限制|適合|不適合|勸退|避坑|Pros|Cons/i.test(text)) {
    score -= 6;
    findings.push({ severity: "WARN", deduct: -6, msg: "缺少客觀正反優缺點評比（Pros & Cons）" });
  }

  // 11. V3 130–170 字自包含 GEO 事實段數
  const geoParaCount = countGeoSelfContainedParagraphs(text, type);
  if (isV3) {
    if (type === "blog" && geoParaCount < 4) {
      score -= 6;
      findings.push({ severity: "WARN", deduct: -6, msg: `Blog 自包含 GEO 事實段（90–240 字獨立 <p>）不足（目前 ${geoParaCount} 段，標準 ≥ 4 段）` });
    } else if (type === "pdp" && geoParaCount < 2) {
      score -= 4;
      findings.push({ severity: "WARN", deduct: -4, msg: `PDP 自包含 GEO 事實段（90–280 字獨立 <p>）不足（目前 ${geoParaCount} 段，標準 ≥ 2 段）` });
    } else if (type === "category" && geoParaCount < 1) {
      score -= 3;
      findings.push({ severity: "INFO", deduct: -3, msg: "Category 缺少至少 1 段 90–280 字自包含選購定調事實段" });
    }
  }

  // 12. 原生 SSR 實拍商品跳轉圖卡數（PDP <3 扣 12；Blog <6 扣 10；Cluster <3 扣 10）
  const ssrRecCards = countSsrProductRecCards(text);
  const hasVisualRecClass = /(?:[a-z0-9_-]+-rec-(?:grid|card)|data-rec-grid|data-rec-card)/i.test(text);
  if (isV3 && type === "pdp" && ssrRecCards < 3) {
    score -= 12;
    findings.push({ severity: "ERROR", deduct: -12, msg: `PDP 缺少足夠原生 SSR 實拍商品跳轉圖卡（實得 ${ssrRecCards} 張，V3 標準需 ≥ 3 張直寫 HTML）` });
  } else if (isV3 && type === "blog") {
    const needCards = cluster ? 3 : 6;
    if (ssrRecCards < needCards) {
      score -= 10;
      findings.push({ severity: "ERROR", deduct: -10, msg: `Blog 文末實拍商品跳轉圖卡不足（實得 ${ssrRecCards} 張，V3 標準需 ≥ ${needCards} 張）` });
    }
  } else if (!isV3 && isV2Plus && type !== "category" && !hasVisualRecClass && ssrRecCards < 3) {
    score -= 4;
    findings.push({ severity: "INFO", deduct: -4, msg: "建議於文末配置獨立命名空間實拍商品跳轉圖卡區" });
  }

  // 13. JSON-LD 語法與 Google AI Mode 實體化欄位檢核（V3 核心）
  const ld = extractJsonLdObjects(text);
  if (ld.syntaxErrors > 0) {
    score -= 10;
    findings.push({ severity: "ERROR", deduct: -10, msg: `JSON-LD 語法解析失敗（${ld.syntaxErrors} 區塊無效 JSON）` });
  }

  if (isV3) {
    if (type === "category") {
      const missingCatLd = [];
      if (!hasSchemaType(ld.nodes, "CollectionPage")) missingCatLd.push("CollectionPage");
      if (!hasSchemaType(ld.nodes, "ItemList")) missingCatLd.push("ItemList");
      if (!hasSchemaType(ld.nodes, "BreadcrumbList")) missingCatLd.push("BreadcrumbList");
      if (missingCatLd.length > 0) {
        score -= 14;
        findings.push({ severity: "ERROR", deduct: -14, msg: `分類頁缺 AI Mode JSON-LD：${missingCatLd.join(", ")}` });
      }
    } else if (type === "pdp") {
      const prodNode = ld.nodes.find((n) => String(n["@type"] || "").toLowerCase() === "product") || null;
      const missing = [];
      if (!prodNode) missing.push("Product");
      if (!hasSchemaType(ld.nodes, "BreadcrumbList")) missing.push("BreadcrumbList");
      if (!hasSchemaType(ld.nodes, "FAQPage")) missing.push("FAQPage");
      const rawLdStr = JSON.stringify(ld.nodes);
      if (!rawLdStr.includes("priceValidUntil")) missing.push("priceValidUntil");
      if (!hasSchemaType(ld.nodes, "OfferShippingDetails") && !rawLdStr.includes("shippingDetails")) missing.push("OfferShippingDetails");
      if (!hasSchemaType(ld.nodes, "MerchantReturnPolicy") && !rawLdStr.includes("hasMerchantReturnPolicy")) missing.push("MerchantReturnPolicy");
      if (!rawLdStr.includes("additionalProperty")) missing.push("additionalProperty");
      if (!rawLdStr.includes("dateModified")) missing.push("dateModified");
      if (!hasSchemaType(ld.nodes, "Person")) missing.push("Person");
      if (!prodNode || String(prodNode.description || "").replace(/\s+/g, "").length < 100) missing.push("Product.description>=100字");
      if (missing.length > 0) {
        const d = Math.min(16, missing.length * 3);
        score -= d;
        findings.push({ severity: "WARN", deduct: -d, msg: `PDP 缺 AI Mode 電商 Schema 欄位（缺 ${missing.length} 項）`, details: missing });
      }
    } else if (type === "blog") {
      const rawLdStr = JSON.stringify(ld.nodes);
      const missingBlog = [];
      if (!hasSchemaType(ld.nodes, "Article") && !hasSchemaType(ld.nodes, "BlogPosting")) missingBlog.push("Article");
      if (!hasSchemaType(ld.nodes, "Person")) missingBlog.push("Person");
      if (!rawLdStr.includes("dateModified")) missingBlog.push("dateModified");
      if (missingBlog.length > 0) {
        score -= 8;
        findings.push({ severity: "WARN", deduct: -8, msg: `Blog 缺 E-E-A-T Schema 欄位：${missingBlog.join(", ")}` });
      }
    }
  }

  // 14. 圖片 CWV 屬性檢查（alt + width/height/loading，-3）
  const imgTags = [...String(text || "").matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  if (isV3 && imgTags.length > 0) {
    const badImgs = imgTags.filter(
      (tag) => !/\balt\s*=\s*["'][^"']+["']/i.test(tag) || (!/\bwidth\s*=/i.test(tag) && !/\bloading\s*=/i.test(tag))
    );
    if (badImgs.length > 0) {
      score -= 3;
      findings.push({ severity: "INFO", deduct: -3, msg: `${badImgs.length}/${imgTags.length} 張圖片缺少 alt 或 width/height/loading CWV 屬性` });
    }
  }

  // 15. 台灣《菸害防制法》警語（-4）與 5V/1A 慢充安全提示（-3）
  if (!/菸害防制法|未滿\s*20\s*歲/.test(text)) {
    score -= 4;
    findings.push({ severity: "WARN", deduct: -4, msg: "缺少台灣《菸害防制法》與未滿 20 歲客觀提醒" });
  }
  if (!/5V\/1A|慢充/i.test(text)) {
    score -= 3;
    findings.push({ severity: "INFO", deduct: -3, msg: "缺少 5V/1A 標準慢充安全規範（禁用 20W+ PD/QC 快充頭）" });
  }

  score = Math.max(0, score);
  const passBar = isV2Plus ? 90 : 85;
  return {
    file,
    skillVersion: "KTskill V3.3",
    mode: `${version.toUpperCase()}-${type}${flagship ? "-flagship" : cluster ? "-cluster" : ""}`,
    score,
    passBar,
    status: score >= passBar ? "PASS" : "FAIL",
    visibleChars: charCount,
    minChars,
    h2Count: h2Matches.length,
    tables: tableCount,
    internalLinks: linkSet.size,
    units: units.length,
    faqHits,
    geoSelfContainedParagraphs: geoParaCount,
    ssrProductRecCards: ssrRecCards,
    jsonLdBlocks: ld.blockCount,
    findings,
  };
}

function runSelfTest() {
  const samplePdp = `
    <div class="oc61-capsule"><strong>快速結論：</strong>SP2S Legend S 傳奇鈦 380mAh 電鍍鈦防指紋主機，微調實價 NT$645，支援快插拔煙彈 3 次切換 8W/9W，採一代通用接口且與 New Max 專彈互不相容。</div>
    <h2>一、Legend S 接口代數相容結論與優勢實證</h2>
    <p>SP2S Legend S 傳奇鈦採用電鍍鈦鋁合金外殼與 380mAh 內建電池，支援快插拔煙彈 3 次於 8W 白燈柔和與 9W 綠燈濃郁間切換，並配 4 格電量指示燈。實測於台灣通勤場景滿電可使用約 1.5 天，充電限用標準 5V/1A 電源頭約 35 分鐘燈滅即拔。該機型嚴格對應 SP2S、LANA、ILIA 一代通用煙彈（單顆 2.0ml、1.0Ω 陶瓷芯），與 SP2S New Max（2.5ml–4.0ml）互不相容，買前務必核對接點與卡槽形狀。</p>
    <h2>二、機身輸出檔位與兼容煙彈紅綠燈矩陣</h2>
    <table><thead><tr><th>規格</th><th>數值</th></tr></thead><tbody><tr><td>電池容量</td><td>380mAh（5V/1A 慢充 35 分鐘）</td></tr><tr><td>功率檔位</td><td>8W 白燈／9W 綠燈（1.0Ω / 1.2Ω）</td></tr></tbody></table>
    <h2>三、同價位換彈機身實測橫評</h2>
    <table><thead><tr><th>型號</th><th>特色</th><th>參考價</th></tr></thead><tbody><tr><td><a href="/product/sp2s-pro">SP2S Pro</a></td><td>陽極噴砂 380mAh</td><td>NT$595</td></tr><tr><td><a href="/product/meha-glory">MEHA GLORY</a></td><td>450mAh 三檔 7W/8.5W/10.5W</td><td>NT$620</td></tr></tbody></table>
    <h2>四、台灣在地實測手感與優缺點 Pros & Cons</h2>
    <p>在台北潮濕與高鐵氣壓實測中，Legend S 磁吸阻力穩定且 9W 綠燈推茶香 30mg 煙彈（3% 濃度）擊喉感清楚；優點包含防指紋塗層、雙功率切換與 1 代高通配性，缺點與限制則是 380mAh 電量對重度玩家需每日一充，且無法使用 20W+ 手機快充頭或 New Max 專彈。更多配件可參考 <a href="/category/sp2s">SP2S 分類</a>、<a href="/category/pods">一代煙彈</a> 與 <a href="/blog/a/sp2s-guide.html">排障評測</a>。</p>
    <h2>五、閃紅燈排障與 5 題常見問題 FAQ</h2>
    <details><summary>Q1：Legend S 閃紅燈不出煙怎麼辦？</summary><p>用棉棒沾酒精清潔主機金屬接點與氣壓感應孔。</p></details>
    <details><summary>Q2：可以使用 New Max 煙彈嗎？</summary><p>不行，Legend S 屬一代通用接口，與 New Max 專彈互不相容。</p></details>
    <details><summary>Q3：怎麼切換 8W 與 9W？</summary><p>2 秒內快插拔煙彈 3 次即可於白燈 8W 與綠燈 9W 間切換。</p></details>
    <details><summary>Q4：充電頭該怎麼選？</summary><p>限用 5V/1A 慢充 30–40 分鐘燈滅即拔，禁用 20W+ PD/QC 快充頭。</p></details>
    <details><summary>Q5：台灣 7-11 怎麼取貨？</summary><p>提供 7-11 超商取貨付款與低調無標外箱配送。</p></details>
    <div class="oc61-rec-grid">
      <a href="/product/sp2s-lychee"><img src="https://cdn.shoppaas.com/uploads/a.jpg" alt="SP2S 礦泉水荔枝 2ml 3顆裝" width="400" height="400" loading="lazy"/>SP2S 礦泉水荔枝 NT$325</a>
      <a href="/product/sp2s-oolong"><img src="https://cdn.shoppaas.com/uploads/b.jpg" alt="SP2S 鐵觀音 2ml 3顆裝" width="400" height="400" loading="lazy"/>SP2S 鐵觀音 NT$330</a>
      <a href="/product/sp2s-pro"><img src="https://cdn.shoppaas.com/uploads/c.jpg" alt="SP2S Pro 陽極噴砂主機" width="400" height="400" loading="lazy"/>SP2S Pro 主機 NT$595</a>
    </div>
    <p>${"本機型於台灣實測中以 1.0Ω 網芯、2.0ml 倉容、380mAh 電量、8W/9W 功率、5V/1A 慢充 35 分鐘及 3 顆裝盒規表現穩定，適合注重茶香與冰涼口感的成年玩家日常備機與防偽核對參考。".repeat(16)}</p>
    <p>依台灣現行《菸害防制法》規定，未滿 20 歲及非吸菸者請勿接觸使用；全線設備限用 5V/1A 慢充。</p>
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "首頁" }] },
        {
          "@type": "Product",
          sku: "SP2S-LEGENDS-01",
          name: "SP2S Legend S 傳奇鈦主機",
          brand: { "@type": "Brand", name: "SP2S" },
          description: "SP2S Legend S 傳奇鈦採用電鍍鈦防指紋機身與 380mAh 電池，支援快插拔煙彈 3 次切換 8W 白燈柔和與 9W 綠燈濃郁輸出，完整相容一代通用煙彈且與 New Max 專彈互不相容，充電限用 5V/1A 標準慢充並提供台灣 7-11 超取配送與 7 天鑑賞退換說明。",
          additionalProperty: [{ "@type": "PropertyValue", name: "電池容量", value: "380mAh" }],
          offers: {
            "@type": "Offer",
            priceCurrency: "TWD",
            price: "645",
            priceValidUntil: "2027-03-28",
            availability: "https://schema.org/InStock",
            shippingDetails: { "@type": "OfferShippingDetails", shippingDestination: { "@type": "DefinedRegion", addressCountry: "TW" } },
            hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "TW" },
          },
          review: { "@type": "Review", author: { "@type": "Person", name: "林柏翰" }, datePublished: "2026-12-28" },
          dateModified: "2026-12-28",
        },
        { "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Q1" }] },
      ],
    })}</script>
  `;

  const sampleCategory = `
    <div><strong>分類選購定調（快速結論）：</strong>本區精選 30ml 丁鹽與無糖茶韻煙油，主打 50:50 VG:PG 與 0.8Ω–1.2Ω 黃金阻值配對，實測單倉壽命多撐 40%，全系列附 5V/1A 養護與防偽核對。</div>
    <h2>一、無糖茶油與果味丁鹽快篩表</h2>
    <p>挑選台灣小煙專用 30ml 丁鹽煙油時，應優先確認濃度（20mg–40mg）、VG:PG 比例（50:50 最利於 0.8Ω–1.2Ω 空倉導油）與甜度積碳節奏。像鹽博士二代 Hi Salt LBS 以 20mg 做出接近 35mg 擊喉感，鯊克 40mg 碧螺春與鴨屎香茶則以零甜清爽著稱，首次注油八分滿並靜置 10 分鐘能明顯降低焦味風險，搭配 5V/1A 慢充保護主機輸出。</p>
    <table><thead><tr><th>系列</th><th>容量</th><th>建議阻值</th><th>參考價</th></tr></thead><tbody><tr><td><a href="/product/lbs-tea">鹽博士 Hi Salt LBS</a></td><td>30ml / 20mg</td><td>0.8Ω–1.0Ω</td><td>NT$395</td></tr><tr><td><a href="/product/shaq-tea">鯊克 Salt Shaq</a></td><td>30ml / 40mg</td><td>1.0Ω–1.2Ω</td><td>NT$410</td></tr></tbody></table>
    <h2>二、選購避雷與 3 題常見問答 FAQ</h2>
    <p>不適合大煙霧 0.2Ω 肺吸機，請搭配開放式注油小煙使用；延伸可看 <a href="/category/refillable">注油主機</a>、<a href="/category/empty-pods">空煙彈</a> 與 <a href="/blog/a/tea-oil.html">茶韻盲測</a>。依《菸害防制法》未滿 20 歲及非吸菸者請勿接觸使用，充電限用 5V/1A。</p>
    <details><summary>Q1：30ml 煙油能注幾倉？</summary><p>以 2ml 空倉計算約可注 14–15 倉。</p></details>
    <details><summary>Q2：茶香煙油適合幾歐姆？</summary><p>建議 0.8Ω–1.2Ω（12W–16W）最能還原尾韻。</p></details>
    <details><summary>Q3：怎麼避免焦芯？</summary><p>首次注油八分滿並靜置 10 分鐘讓棉芯完全浸透。</p></details>
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "CollectionPage", name: "30ml 丁鹽與茶韻煙油" },
        { "@type": "ItemList", itemListElement: [{ "@type": "ListItem", position: 1, name: "鹽博士 Hi Salt LBS" }] },
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "首頁" }] },
      ],
    })}</script>
  `;

  const r1 = lintText(samplePdp, { file: "<selftest-pdp>", version: "v3", type: "pdp" });
  const r2 = lintText(sampleCategory, { file: "<selftest-cat>", version: "v3", type: "category" });
  const rBad = lintText("<h2>全網第一｜狀態提示</h2><p>&lt;h2&gt;註油</p>", { file: "<selftest-bad>", version: "v3", type: "pdp" });

  if (r1.score < 95 || r2.score < 95 || rBad.status !== "FAIL") {
    throw new Error(`LINT SELF-TEST FAILED: pdp=${r1.score} cat=${r2.score} bad=${rBad.score} | pdpFindings=${JSON.stringify(r1.findings)} | catFindings=${JSON.stringify(r2.findings)}`);
  }
  console.log(`LINT_SEO_GEO V3.3 SELF-TEST PASSED: PDP=${r1.score}/100 | CATEGORY=${r2.score}/100 | BAD_DRAFT=${rBad.score}/100 (FAIL as expected)`);
}

function parseArgs(argv) {
  const out = { version: "v3", type: "pdp", flagship: false, cluster: false, minChars: 0, selfTest: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--self-test") out.selfTest = true;
    else if (a === "--v1") out.version = "v1";
    else if (a === "--v2" || a === "--v21") out.version = "v2";
    else if (a === "--v3" || a === "--v33") out.version = "v3";
    else if (a === "--flagship") out.flagship = true;
    else if (a === "--cluster") out.cluster = true;
    else if (a === "--type") out.type = argv[++i];
    else if (a === "--min-chars") out.minChars = Number(argv[++i]);
    else if (!a.startsWith("-")) out.file = a;
  }
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("lint_seo_geo.mjs")) {
  const args = parseArgs(process.argv.slice(2));
  if (args.selfTest) {
    runSelfTest();
    process.exit(0);
  }
  if (!args.file) {
    console.log("用法：node lint_seo_geo.mjs <draft.html|draft.md> [--v3|--v2|--v1] --type pdp|blog|category [--flagship|--cluster] [--min-chars <N>] | --self-test");
    process.exit(1);
  }
  const text = fs.readFileSync(args.file, "utf8");
  const res = lintText(text, {
    file: args.file,
    version: args.version,
    type: args.type,
    flagship: args.flagship,
    cluster: args.cluster,
    minCharsOverride: args.minChars,
  });
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.status === "PASS" ? 0 : 2);
}
