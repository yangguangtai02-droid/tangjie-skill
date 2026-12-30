#!/usr/bin/env node
/**
 * KTskill V3.3 五站標準 49 欄官方 Shopify CSV 匯出器（完整包含 Variant Image / Variant Weight Unit / Google Shopping 欄位）
 * 對應 Shoppaas 後台「更多导入选项 -> 导入Shopify商品」（/adminx.php/migration/shopify/index），
 * 100% 消除 Undefined index: Variant Image 並完整寫入 Handle、Title、Body (HTML)+JSON-LD、分類、變體、微調 NT$ 價、第一方 CDN 圖與 SEO。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath as __ftu } from "node:url";
import __path from "node:path";
const __REPO_ROOT = __path.resolve(__path.dirname(__ftu(import.meta.url)), "..").replace(/\\/g, "/");

const PDP_DIR = `${__REPO_ROOT}/v33-five-stores/pdp`;
const OUT_DIR = `${__REPO_ROOT}/v33-five-stores/shopify_csv`;
fs.mkdirSync(OUT_DIR, { recursive: true });

// Complete Official Shopify Product CSV 49-column specification (zero missing keys!)
const HEADERS = [
  "Handle", "Title", "Body (HTML)", "Vendor", "Product Category", "Type", "Tags", "Published",
  "Option1 Name", "Option1 Value", "Option2 Name", "Option2 Value", "Option3 Name", "Option3 Value",
  "Variant SKU", "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Qty",
  "Variant Inventory Policy", "Variant Fulfillment Service", "Variant Price", "Variant Compare At Price",
  "Variant Requires Shipping", "Variant Taxable", "Variant Barcode",
  "Image Src", "Image Position", "Image Alt Text", "Gift Card",
  "SEO Title", "SEO Description",
  "Google Shopping / Google Product Category", "Google Shopping / Gender", "Google Shopping / Age Group",
  "Google Shopping / MPN", "Google Shopping / AdWords Grouping", "Google Shopping / AdWords Labels",
  "Google Shopping / Condition", "Google Shopping / Custom Product",
  "Google Shopping / Custom Label 0", "Google Shopping / Custom Label 1",
  "Google Shopping / Custom Label 2", "Google Shopping / Custom Label 3", "Google Shopping / Custom Label 4",
  "Variant Image", "Variant Weight Unit", "Variant Tax Code", "Cost per item", "Status"
];

function csvCell(val) {
  const s = String(val ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function buildRows(recs) {
  const lines = [HEADERS.map(csvCell).join(",")];
  const emptyGoogle13 = ["", "", "", "", "", "", "", "", "", "", "", "", ""];

  for (const r of recs) {
    const vars = (r.variants || []).map(v => String(v || "").trim().slice(0, 20)).filter(Boolean);
    const isMulti = vars.length >= 2;
    const bodyClean = String(r.bodyHtml || "").replace(/\n+/g, " ");

    if (isMulti) {
      vars.forEach((vName, idx) => {
        const isFirst = idx === 0;
        const row = [
          r.slug,
          isFirst ? r.title : "",
          isFirst ? bodyClean : "",
          isFirst ? r.brand : "",
          isFirst ? r.categoryZhTW : "",
          isFirst ? r.categoryZhTW : "",
          isFirst ? r.tags : "",
          isFirst ? "TRUE" : "",
          isFirst ? "口味規格" : "",
          vName,
          "", "", "", "",
          `${r.sku}-V${idx + 1}`,
          "100",
          "shopify",
          "199",
          "continue",
          "manual",
          String(r.priceTwd),
          String(r.origPriceTwd),
          "TRUE",
          "FALSE",
          "",
          isFirst ? r.mainImage : "",
          isFirst ? "1" : "",
          isFirst ? r.baseName : "",
          isFirst ? "FALSE" : "",
          isFirst ? r.seoTitle : "",
          isFirst ? r.seoDesc : "",
          ...emptyGoogle13,
          r.mainImage,
          "g",
          "",
          "",
          isFirst ? "active" : ""
        ];
        lines.push(row.map(csvCell).join(","));
      });
    } else {
      const row = [
        r.slug,
        r.title,
        bodyClean,
        r.brand,
        r.categoryZhTW,
        r.categoryZhTW,
        r.tags,
        "TRUE",
        "Title",
        "Default Title",
        "", "", "", "",
        r.sku,
        "100",
        "shopify",
        "199",
        "continue",
        "manual",
        String(r.priceTwd),
        String(r.origPriceTwd),
        "TRUE",
        "FALSE",
        "",
        r.mainImage,
        "1",
        r.baseName,
        "FALSE",
        r.seoTitle,
        r.seoDesc,
        ...emptyGoogle13,
        r.mainImage,
        "g",
        "",
        "",
        "active"
      ];
      lines.push(row.map(csvCell).join(","));
    }
  }
  // Write clean UTF-8 without BOM so PHP fgetcsv never prefixes \uFEFF to "Handle"!
  return lines.join("\r\n");
}

for (const f of fs.readdirSync(PDP_DIR).filter(x => /_pdp\.json$/i.test(x)).sort()) {
  const data = JSON.parse(fs.readFileSync(path.join(PDP_DIR, f), "utf8"));
  const id = data.storeMeta.id;
  const recs = Object.values(data.bySid);
  fs.writeFileSync(path.join(OUT_DIR, `${id}_shopify_${recs.length}_full.csv`), buildRows(recs), "utf8");
  for (let off = 0, part = 1; off < recs.length; off += 50, part++) {
    const chunk = recs.slice(off, off + 50);
    fs.writeFileSync(path.join(OUT_DIR, `${id}_shopify_part${part}_${chunk.length}.csv`), buildRows(chunk), "utf8");
  }
  if (id === "store_01_hb21") {
    fs.writeFileSync(path.join(OUT_DIR, `test_2skus_shopify.csv`), buildRows(recs.slice(0, 2)), "utf8");
  }
  console.log(`[SHOPIFY 49-COL CSV] ${id}: ${recs.length} products exported`);
}
