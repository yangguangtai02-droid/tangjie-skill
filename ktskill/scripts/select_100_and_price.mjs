#!/usr/bin/env node
/**
 * KTskill V2.1 百品垂直選品與 ±5/10/15 跨站微調定價引擎 (select_100_and_price.mjs)
 *
 * V2.1 升級重點：
 * 1. 優先讀取 Skill 內建淨化版事實主庫（../data/taiwan_145_facts_db.json），解除對歷史批次目錄的外部耦合。
 * 2. 每站精確 100 款商品 ＝ SP2S 全系列 19 款（100% 必保留）＋ 81 款垂直定向選品（主推 47–57 款＋附帶 24–34 款）。
 * 3. 跨站 ±5 / ±10 / ±15 TWD 確定性價格微調（{-15, -10, -5, +5, +10, +15}，5 元整數倍、底價 ≥ NT$150），
 *    確保同批 5 站針對同一共享商品 0.0% 同價撞車，且強制驗證每品 origPrice >= salePrice + 50。
 *
 * 用法：
 *   node select_100_and_price.mjs --demo-batch5 [--db <facts_or_image_json>]
 *   node select_100_and_price.mjs --store <handle> --vertical <blueprint> --bias <0..5> [--batch-salt <batchId>] [--db <json>] [--out <out.json>]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DB_CANDIDATES = [
  path.resolve(__dirname, "../data/taiwan_145_facts_db.json"),
  "./catalog-planning/taiwan_v33_live_master_152.json",
  "./catalog-planning/taiwan_v33_live_master_152.json",
];

const PRICE_DELTAS = [-15, -10, -5, 5, 10, 15];

// 統一分類正規化映射（相容 KTskill V2.1 淨化主庫、舊版主庫與台灣算法2 12 分類命名）
const CANONICAL_CAT_MAP = {
  "電子煙煙彈": "pods",
  "煙彈口味推薦": "pods",
  "成品煙彈": "pods",
  "電子煙主機": "devices",
  "主機 / 電子煙主機": "devices",
  "拋棄式電子煙": "disposable",
  "注油式電子煙": "refillable",
  "註油式電子煙": "refillable",
  "注油主機": "refillable",
  "空煙彈現貨": "empty_pods",
  "空煙彈 / 注油空彈": "empty_pods",
  "電子煙煙油": "eliquid",
  "30ML 煙油選擇推薦": "eliquid",
  "30ML 煙油": "eliquid",
};

// 五大垂直選品藍圖（SP2S 19 款 + 81 款非 SP2S ＝ 100 款）
export const VERTICAL_BLUEPRINTS = {
  e_liquid_and_refill: {
    label: "丁鹽煙油＋開放注油專精站",
    primary: { eliquid: 32, refillable: 14, empty_pods: 4 },             // 50 主推
    secondary: { pods: 10, devices: 10, disposable: 11 },                // 31 附帶
  },
  high_puff_disposable: {
    label: "大口數拋棄式＋續航評測站",
    primary: { disposable: 38, devices: 12 },                            // 50 主推
    secondary: { pods: 11, eliquid: 12, refillable: 5, empty_pods: 3 },  // 31 附帶
  },
  pod_compat_and_device: {
    label: "換彈主機＋跨代通配專精站",
    primary: { devices: 17, pods: 13, refillable: 13, empty_pods: 4 },   // 47 主推
    secondary: { disposable: 18, eliquid: 16 },                          // 34 附帶
  },
  tea_and_flavor_tasting: {
    label: "茶香風味＋盲測品鑑選物站",
    primary: { eliquid: 28, pods: 13, disposable: 16 },                  // 57 主推
    secondary: { devices: 12, refillable: 8, empty_pods: 4 },            // 24 附帶
  },
  coil_and_budget_lab: {
    label: "霧化芯工藝＋高 CP 耗材站",
    primary: { refillable: 15, empty_pods: 4, eliquid: 22, devices: 10 }, // 51 主推
    secondary: { disposable: 20, pods: 10 },                              // 30 附帶
  },
};

function normalizeCatKey(rawCat = "") {
  const s = String(rawCat).trim();
  if (CANONICAL_CAT_MAP[s]) return CANONICAL_CAT_MAP[s];
  if (s.includes("煙油") || s.includes("30ML")) return "eliquid";
  if (s.includes("空彈") || s.includes("空煙彈")) return "empty_pods";
  if (s.includes("注油") || s.includes("註油")) return "refillable";
  if (s.includes("拋棄")) return "disposable";
  if (s.includes("煙彈")) return "pods";
  if (s.includes("主機")) return "devices";
  return "other";
}

function sha256Hex(str) {
  return crypto.createHash("sha256").update(str, "utf8").digest("hex");
}

function resolveDefaultDbPath(customPath) {
  if (customPath) {
    if (!fs.existsSync(customPath)) {
      throw new Error(`找不到指定資料庫檔案：${customPath}`);
    }
    return customPath;
  }
  for (const p of DEFAULT_DB_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("找不到預設 145 款產品資料庫，請透過 --db 指定 JSON 路徑。");
}

export function loadMaster145(dbPath) {
  const resolved = resolveDefaultDbPath(dbPath);
  const raw = JSON.parse(fs.readFileSync(resolved, "utf8"));
  const items = [];

  if (raw && raw.bySid && typeof raw.bySid === "object") {
    const sortedEntries = Object.values(raw.bySid).sort((a, b) => Number(a.sid) - Number(b.sid));
    for (const p of sortedEntries) {
      const title = String(p.baseName || p.title || "").trim();
      const cat = String(p.cat || p.category || "").trim();
      const isSp2s = Boolean(p.isSp2s) || title.toUpperCase().includes("SP2") || cat.toUpperCase().includes("SP2");
      const baseSale = Math.max(150, Number(p.price || 350));
      const baseOrig = Math.max(baseSale + 50, Number(p.origPrice || baseSale + 50));
      items.push({
        sid: Number(p.sid),
        key: `sid-${p.sid}`,
        title,
        brand: String(p.brand || title.split(/\s+/)[0]).trim(),
        category: cat,
        catKey: normalizeCatKey(cat),
        salePriceBase: baseSale,
        origPriceBase: baseOrig,
        specs: Array.isArray(p.specs) ? p.specs : [],
        mainImage: p.mainImage || "",
        galleryImages: Array.isArray(p.galleryImages) ? p.galleryImages : [],
        isSp2sCore: isSp2s,
      });
    }
  } else if (raw && Array.isArray(raw.products)) {
    for (const p of raw.products) {
      const sid = Number(p.sourceId ?? p.productIdx);
      const title = String(p.productName || "").trim();
      const cat = String(p.category || "").trim();
      const isSp2s = title.toUpperCase().includes("SP2") || cat.toUpperCase().includes("SP2");
      const baseSale = Math.max(150, Number(p.price || 400));
      const baseOrig = Math.max(baseSale + 50, Number(p.origPrice || baseSale + 60));
      items.push({
        sid,
        key: `sid-${sid}`,
        title,
        brand: title.split(/\s+/)[0] || "TW",
        category: cat,
        catKey: normalizeCatKey(cat),
        salePriceBase: baseSale,
        origPriceBase: baseOrig,
        specs: [],
        mainImage: p.mainImage || "",
        galleryImages: Array.isArray(p.galleryImages) ? p.galleryImages : [],
        isSp2sCore: isSp2s,
      });
    }
  } else {
    throw new Error(`不支援的資料庫 JSON 結構：${resolved}`);
  }

  if (items.length !== 145) {
    throw new Error(`預期載入 145 款商品，實得 ${items.length} 款（來源：${resolved}）`);
  }
  return { items, sourcePath: resolved };
}

/**
 * 跨站 ±5 / ±10 / ±15 TWD 確定性價格微調：
 * - 同批 5 站（storeBiasIdx = 0..4）對同一商品必定落在 5 個完全不同價位（0.0% 同價撞車）
 * - 跨批可帶入 batchSalt 避免與前批同商品撞價
 * - 售價必為 5 元整數倍且底價 ≥ NT$150，原價同步平移且維持 ≥ 售價 + 50
 */
export function adjustPriceTwd(itemKey, baseSale, baseOrig, storeBiasIdx = 0, batchSalt = "B2026") {
  const hashHex = sha256Hex(`PRICE::${batchSalt}::${itemKey}`).slice(0, 8);
  const h = Number.parseInt(hashHex, 16);

  let candidates = [...new Set(
    PRICE_DELTAS.map((d) => Math.round((baseSale + d) / 5) * 5).filter((v) => v >= 150 && v !== baseSale)
  )];
  let nextUp = Math.max(150, Math.round(baseSale / 5) * 5);
  while (candidates.length < 6) {
    if (nextUp >= 150 && nextUp !== baseSale && !candidates.includes(nextUp)) {
      candidates.push(nextUp);
    }
    nextUp += 5;
  }
  candidates.sort((a, b) => a - b);

  const newSale = candidates[(h + storeBiasIdx) % candidates.length];
  const actualDelta = newSale - baseSale;
  const rawOrig = Math.max(newSale + 50, baseOrig + actualDelta);
  const newOrig = Math.round(rawOrig / 5) * 5;
  return { salePrice: newSale, origPrice: newOrig, priceDelta: actualDelta };
}

export function select100ForStore({
  storeCode,
  verticalKey,
  storeBiasIdx = 0,
  batchSalt = "B2026",
  items,
}) {
  const bp = VERTICAL_BLUEPRINTS[verticalKey];
  if (!bp) {
    throw new Error(`未知垂直藍圖：${verticalKey}（可選：${Object.keys(VERTICAL_BLUEPRINTS).join(", ")}）`);
  }

  const sp2Items = items.filter((x) => x.isSp2sCore);
  if (sp2Items.length !== 19) {
    throw new Error(`預期 SP2S 核心 19 款，實得 ${sp2Items.length} 款`);
  }

  const nonSp2ByCat = new Map();
  for (const x of items) {
    if (!x.isSp2sCore) {
      if (!nonSp2ByCat.has(x.catKey)) nonSp2ByCat.set(x.catKey, []);
      nonSp2ByCat.get(x.catKey).push(x);
    }
  }

  const selected = [];
  const pickedSids = new Set();

  for (const x of sp2Items) {
    const priced = adjustPriceTwd(x.key, x.salePriceBase, x.origPriceBase, storeBiasIdx, batchSalt);
    selected.push({ ...x, tier: "SP2S_CORE", ...priced });
    pickedSids.add(x.sid);
  }

  const orderedQuotas = [
    ...Object.entries(bp.primary).map(([catKey, quota]) => ({ catKey, quota, tier: "PRIMARY" })),
    ...Object.entries(bp.secondary).map(([catKey, quota]) => ({ catKey, quota, tier: "SECONDARY" })),
  ];

  const leftovers = [];
  let deficit = 0;

  for (const { catKey, quota, tier } of orderedQuotas) {
    const pool = [...(nonSp2ByCat.get(catKey) || [])];
    pool.sort((a, b) =>
      sha256Hex(`${storeCode}::${batchSalt}::${a.key}`).localeCompare(
        sha256Hex(`${storeCode}::${batchSalt}::${b.key}`)
      )
    );
    const takeCount = Math.min(quota, pool.length);
    if (takeCount < quota) {
      deficit += quota - takeCount;
    }
    const chosen = pool.slice(0, takeCount);
    for (const x of chosen) {
      const priced = adjustPriceTwd(x.key, x.salePriceBase, x.origPriceBase, storeBiasIdx, batchSalt);
      selected.push({ ...x, tier, ...priced });
      pickedSids.add(x.sid);
    }
    for (const x of pool.slice(takeCount)) {
      leftovers.push({ item: x, tier });
    }
  }

  if (deficit > 0) {
    leftovers.sort((a, b) =>
      sha256Hex(`${storeCode}::REBAL::${a.item.key}`).localeCompare(
        sha256Hex(`${storeCode}::REBAL::${b.item.key}`)
      )
    );
    for (const entry of leftovers) {
      if (selected.length >= 100) break;
      if (pickedSids.has(entry.item.sid)) continue;
      const priced = adjustPriceTwd(
        entry.item.key,
        entry.item.salePriceBase,
        entry.item.origPriceBase,
        storeBiasIdx,
        batchSalt
      );
      selected.push({ ...entry.item, tier: entry.tier, ...priced });
      pickedSids.add(entry.item.sid);
    }
  }

  if (selected.length !== 100) {
    throw new Error(`預期選出 100 款商品，實得 ${selected.length} 款`);
  }

  // V2.1 價格底線與原價一致性自我斷言
  for (const x of selected) {
    if (x.salePrice < 150 || x.origPrice < x.salePrice + 50) {
      throw new Error(`價格異常 sid=${x.sid}: sale=${x.salePrice}, orig=${x.origPrice}`);
    }
  }

  return selected;
}

function runDemoBatch5(dbPath, batchSalt) {
  const { items, sourcePath } = loadMaster145(dbPath);
  console.log(`資料來源：${sourcePath}（共 ${items.length} 款）\n`);

  const demoStores = [
    { code: "ktstorea", vertical: "e_liquid_and_refill", bias: 0 },
    { code: "ktstoreb", vertical: "high_puff_disposable", bias: 1 },
    { code: "ktstorec", vertical: "pod_compat_and_device", bias: 2 },
    { code: "ktstored", vertical: "tea_and_flavor_tasting", bias: 3 },
    { code: "ktstoree", vertical: "coil_and_budget_lab", bias: 4 },
  ];

  const results = {};
  let minPriceGlobal = Infinity;
  let invalidOrigCount = 0;

  for (const st of demoStores) {
    const sel = select100ForStore({
      storeCode: st.code,
      verticalKey: st.vertical,
      storeBiasIdx: st.bias,
      batchSalt,
      items,
    });
    results[st.code] = sel;
    for (const x of sel) {
      if (x.salePrice < minPriceGlobal) minPriceGlobal = x.salePrice;
      if (x.origPrice <= x.salePrice) invalidOrigCount++;
    }
    const tiers = sel.reduce((acc, x) => ((acc[x.tier] = (acc[x.tier] || 0) + 1), acc), {});
    const sp2Sample = sel.find((x) => x.sid === 1) || sel[0];
    console.log(
      `${st.code.padEnd(10)} [${st.vertical.padEnd(22)}] total=${sel.length} tiers=${JSON.stringify(tiers)} | SP2S樣品=NT$${sp2Sample.salePrice}(${sp2Sample.priceDelta >= 0 ? "+" : ""}${sp2Sample.priceDelta})`
    );
  }

  console.log("\n--- 跨站目錄差異度（100 SKU 兩兩重疊）與共享品同價撞車率 ---");
  let totalSamePrice = 0;
  let maxOverlap = 0;
  for (let i = 0; i < demoStores.length; i++) {
    for (let j = i + 1; j < demoStores.length; j++) {
      const a = demoStores[i].code;
      const b = demoStores[j].code;
      const mapA = new Map(results[a].map((x) => [x.sid, x.salePrice]));
      const mapB = new Map(results[b].map((x) => [x.sid, x.salePrice]));
      const shared = [...mapA.keys()].filter((k) => mapB.has(k));
      const unionSize = new Set([...mapA.keys(), ...mapB.keys()]).size;
      const jac = (shared.length / unionSize) * 100;
      const samePrice = shared.filter((k) => mapA.get(k) === mapB.get(k)).length;
      totalSamePrice += samePrice;
      maxOverlap = Math.max(maxOverlap, shared.length);
      console.log(
        `  ${a} vs ${b}: 共享 ${shared.length}/100 品 (Jaccard ${jac.toFixed(1)}%)｜共享品同價 ${samePrice}/${shared.length} (${((samePrice / shared.length) * 100).toFixed(1)}%)`
      );
    }
  }
  const ok = totalSamePrice === 0 && minPriceGlobal >= 150 && invalidOrigCount === 0;
  console.log(
    `\nSUMMARY: maxShared=${maxOverlap}/100 | minSalePrice=NT$${minPriceGlobal} | invalidOrig=${invalidOrigCount} | totalSamePriceCollisions=${totalSamePrice} | STATUS=${ok ? "PASS" : "FAIL"}`
  );
  if (!ok) process.exit(1);
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--demo-batch5") out.demoBatch5 = true;
    else if (a === "--store") out.store = argv[++i];
    else if (a === "--vertical") out.vertical = argv[++i];
    else if (a === "--bias") out.bias = Number(argv[++i]);
    else if (a === "--batch-salt") out.batchSalt = argv[++i];
    else if (a === "--db") out.db = argv[++i];
    else if (a === "--out") out.out = argv[++i];
    else if (a === "--help" || a === "-h") out.help = true;
  }
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("select_100_and_price.mjs")) {
  const args = parseArgs(process.argv.slice(2));
  const batchSalt = args.batchSalt || "KT-V21-2026";
  if (args.demoBatch5) {
    runDemoBatch5(args.db, batchSalt);
  } else if (args.store && args.vertical) {
    const { items } = loadMaster145(args.db);
    const sel = select100ForStore({
      storeCode: args.store,
      verticalKey: args.vertical,
      storeBiasIdx: Number.isFinite(args.bias) ? args.bias : 0,
      batchSalt,
      items,
    });
    if (args.out) {
      fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
      fs.writeFileSync(args.out, JSON.stringify(sel, null, 2), "utf8");
      console.log(`OK: 已輸出 100 款垂直分層與微調定價商品至 ${args.out}`);
    } else {
      console.log(JSON.stringify(sel.slice(0, 5), null, 2));
    }
  } else {
    console.log("用法：");
    console.log("  node select_100_and_price.mjs --demo-batch5 [--db <facts_db.json>]");
    console.log("  node select_100_and_price.mjs --store <handle> --vertical <blueprint> --bias <0..5> [--batch-salt <id>] [--db <json>] [--out <out.json>]");
    console.log(`可用垂直藍圖：${Object.keys(VERTICAL_BLUEPRINTS).join(", ")}`);
  }
}
