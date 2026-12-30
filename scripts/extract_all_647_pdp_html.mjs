#!/usr/bin/env node
/**
 * 一鍵解包全部 647 篇 V3.3 深度商品頁（PDP）獨立 HTML 與 SEO Meta 總表 CSV
 *
 * 用法：
 *   npm run unpack:pdps
 *   # 或：node scripts/extract_all_647_pdp_html.mjs
 *
 * 產出位置：v33-five-stores/pdp_html_unpacked/<storeId>/<slug>.html ＋ <storeId>_seo_meta.csv
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PDP_DIR = path.join(REPO_ROOT, "v33-five-stores/pdp");
const OUT_DIR = path.join(REPO_ROOT, "v33-five-stores/pdp_html_unpacked");
fs.mkdirSync(OUT_DIR, { recursive: true });

function csvEsc(v) {
  const s = String(v ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const files = fs.readdirSync(PDP_DIR).filter(f => f.endsWith("_pdp.json")).sort();
let total = 0;

for (const file of files) {
  const data = JSON.parse(fs.readFileSync(path.join(PDP_DIR, file), "utf8"));
  const storeId = data.storeMeta.id;
  const storeDir = path.join(OUT_DIR, storeId);
  fs.mkdirSync(storeDir, { recursive: true });

  const csvRows = [
    ["code", "sku", "slug", "cat", "categoryZhTW", "priceTwd", "lintScore", "visibleChars", "seoTitle", "seoKeywords", "seoDesc", "mainImage"].join(",")
  ];

  for (const r of Object.values(data.bySid)) {
    const htmlDoc = `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${r.seoTitle || r.title}</title>
<meta name="keywords" content="${(r.seoKeywords || "").replace(/"/g, "&quot;")}">
<meta name="description" content="${(r.seoDesc || "").replace(/"/g, "&quot;")}">
</head>
<body style="max-width:960px;margin:24px auto;padding:0 16px;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC',sans-serif;line-height:1.75;color:#0b1221">
${r.bodyHtml}
</body>
</html>`;
    fs.writeFileSync(path.join(storeDir, `${r.slug}.html`), htmlDoc, "utf8");
    csvRows.push([
      r.code, r.sku, r.slug, r.cat, r.categoryZhTW, r.priceTwd,
      r.lintScore, r.visibleChars, r.seoTitle, r.seoKeywords, r.seoDesc, r.mainImage
    ].map(csvEsc).join(","));
    total++;
  }

  fs.writeFileSync(path.join(OUT_DIR, `${storeId}_seo_meta.csv`), "\uFEFF" + csvRows.join("\r\n"), "utf8");
  console.log(`[UNPACKED] ${storeId}: ${Object.keys(data.bySid).length} HTML files + SEO Meta CSV`);
}

console.log(`=== DONE: ${total} standalone PDP HTML files + 5 SEO Meta CSVs written to v33-five-stores/pdp_html_unpacked/ ===`);
