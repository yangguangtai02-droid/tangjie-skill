#!/usr/bin/env node
/**
 * 重構五站「約 130 品 × 品牌系列差異化剔除矩陣」（130 / 131 / 126 / 133 / 127 款）
 * 嚴格落實使用者指令：不是 152 品全上，每站刻意剔除 3–5 個完整品牌系列（0 款），達成真正站群目錄差異化，
 * 同時保留 SP2S 9/9 核心、全網聯集涵蓋 152/152 款、跨站同品 0.0% 撞價（-15/-10/+5/+10/+15 TWD）！
 */
import fs from "node:fs";
import { fileURLToPath as __ftu } from "node:url";
import __path from "node:path";
const __REPO_ROOT = __path.resolve(__path.dirname(__ftu(import.meta.url)), "..").replace(/\\/g, "/");

const MASTER_PATH = `${__REPO_ROOT}/catalog-planning/taiwan_v33_live_master_152.json`;
const PLAN_PATH = `${__REPO_ROOT}/catalog-planning/five_store_brand_rotation_plan.json`;

const master = JSON.parse(fs.readFileSync(MASTER_PATH, "utf8").replace(/^\uFEFF/, ""));
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8").replace(/^\uFEFF/, ""));

const SERIES_RULES = {
  store_01_hnb_flagship: {
    priceDeltaTwd: -15,
    excludeBrands: new Set(["Dotmod", "東京魔盒/帝刻", "SPUMY思邦迷"]),
    customCategoriesZhTW: [
      "IQOS感應主機專區",
      "TEREA感應菸彈專區",
      "二回機一彈兩抽專區",
      "Ploom與GLO加熱專區",
      "SP2S思博瑞全系",
      "RELX悅刻旗艦專區",
      "開放式注油與空倉",
      "大口數差旅拋棄式",
      "人氣換彈與30mL丁鹽"
    ]
  },
  store_02_open_refill_pro: {
    priceDeltaTwd: -10,
    excludeBrands: new Set(["IQOS/TEREA", "HiTASTE二回機", "Fasoul二回機", "Ploom/GLO", "其他二回機"]),
    customCategoriesZhTW: [
      "Dotmod金屬開放旗艦",
      "VOOPOO與Uwell注油機",
      "小蠻牛與斯萊克生態",
      "原廠替換注油空倉",
      "SP2S思博瑞核心系",
      "30mL精品丁鹽煙油",
      "封閉換彈與通配專區",
      "大口數與魔盒拋棄式"
    ]
  },
  store_03_tea_eliquid_lab: {
    priceDeltaTwd: 5,
    excludeBrands: new Set(["大口數拋棄式矩陣", "東京魔盒/帝刻", "HiTASTE二回機", "其他二回機"]),
    customCategoriesZhTW: [
      "台灣無糖純茶丁鹽油",
      "歐美熟成菸草與精品油",
      "清爽鮮果與冰感煙油",
      "高還原開放注油主機",
      "低積碳原廠注油空倉",
      "SP2S思博瑞人氣系",
      "封閉式茶果換彈專區",
      "原廠感應加熱與輕旅"
    ]
  },
  store_04_closed_pod_giants: {
    priceDeltaTwd: 10,
    excludeBrands: new Set(["Dotmod", "Fasoul二回機", "Ploom/GLO", "其他二回機"]),
    customCategoriesZhTW: [
      "SP2S一代與New Max",
      "ILIA哩亞全代通配",
      "LANA拉娜發光系列",
      "KIS5鎧斯一代與五代",
      "MEHA與多代換彈主機",
      "RELX與SPUMY思邦迷",
      "大口數與魔盒拋棄式",
      "開放注油煙油與感應菸"
    ]
  },
  store_05_highpuff_relx_box: {
    priceDeltaTwd: 15,
    excludeBrands: new Set(["VOOPOO/Uwell/Aspire", "KIS5鎧斯", "HiTASTE二回機"]),
    customCategoriesZhTW: [
      "萬口以上調壓拋棄式",
      "輕巧口袋型拋棄式",
      "RELX悅刻積木與六代",
      "東京魔盒與帝刻專區",
      "SPUMY思邦迷全系列",
      "SP2S思博瑞精選核心",
      "高鐵輕旅加熱菸專區",
      "換彈通配與隨行丁鹽"
    ]
  }
};

const coveredCodes = new Set();
const priceSeenByCode = new Map();
let collisionCount = 0;

for (const st of plan.stores) {
  const rule = SERIES_RULES[st.storeKey];
  if (!rule) throw new Error(`Missing rule for ${st.storeKey}`);
  st.priceDeltaTwd = rule.priceDeltaTwd;
  st.excludedBrandSeries = [...rule.excludeBrands];
  st.customCategoriesZhTW = rule.customCategoriesZhTW;

  const selected = master.products
    .filter(p => !rule.excludeBrands.has(p.brandGroup))
    .map(p => {
      const base = Math.max(150, Number(p.basePriceTwd || 350));
      const adjusted = Math.max(150, Math.round((base + rule.priceDeltaTwd) / 5) * 5);
      coveredCodes.add(p.code);
      if (!priceSeenByCode.has(p.code)) priceSeenByCode.set(p.code, new Set());
      if (priceSeenByCode.get(p.code).has(adjusted)) collisionCount++;
      priceSeenByCode.get(p.code).add(adjusted);
      return {
        code: p.code,
        nameZhTW: p.nameZhTW,
        brandGroup: p.brandGroup,
        cat: p.cat,
        basePriceTwd: base,
        storePriceTwd: adjusted,
        finalImageRef: p.finalImageRef,
        imageStatus: p.imageStatus
      };
    });

  st.catalog = selected;
  st.totalSkus = selected.length;
  st.includedBrandSeries = [...new Set(selected.map(x => x.brandGroup))];
  console.log(`[PLAN 130] ${st.storeKey}: ${selected.length} SKUs (delta ${rule.priceDeltaTwd > 0 ? "+" : ""}${rule.priceDeltaTwd} TWD) | EXCLUDED (${rule.excludeBrands.size}): ${[...rule.excludeBrands].join(", ")}`);
}

plan.generatedAt = new Date().toISOString();
plan.strategyNote = "每站控制在 126–133 款（約 130 品），刻意剔除 3–5 個完整品牌系列（0 款）實現真正跨站產品線差異化，五站聯集覆蓋全庫 152/152 款，同品跨站 0.0% 撞價。";
plan.networkCoverage = `${coveredCodes.size}/${master.products.length}`;
plan.crossStorePriceCollisions = collisionCount;

if (coveredCodes.size !== master.products.length) {
  throw new Error(`全網覆蓋不完整：${coveredCodes.size}/${master.products.length}`);
}
if (collisionCount > 0) {
  throw new Error(`偵測到跨站同品撞價：${collisionCount}`);
}

fs.writeFileSync(PLAN_PATH, JSON.stringify(plan, null, 2), "utf8");
console.log(`\n[PLAN VERIFIED] Network Coverage=${coveredCodes.size}/${master.products.length} (100%) | Cross-Store Price Collisions=${collisionCount} (0.0%)`);
