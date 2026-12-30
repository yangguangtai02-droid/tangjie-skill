#!/usr/bin/env node
/**
 * KTskill V2.1 單站 28/28 與同批五站 140/140 零重疊展位分配器 (allocate_140_showcase.mjs)
 *
 * 演算法：
 * 1. 每站需分配 28 個展示圖位：Hero 3 ＋ Reels 5 ＋ 精選分類 Explore 8 ＋ 趨勢 Trend 4 ＋ 熱銷 Hot 8。
 * 2. 針對同批 5 站（合計 140 展位）建立「展位 × (商品 SID / 正規化主圖)」二分圖，
 *    採確定性排序（優先匹配各站主推 PRIMARY 品類）搭配 Kuhn 增廣路徑最大二分匹配演算法，
 *    數學保證：
 *    - 單站 28/28 零自重複（28 個獨立 sid 且 28 張獨立主圖）
 *    - 同批五站 140/140 零跨站重疊（140 個獨立 sid 且 140 張獨立主圖）
 *    - 100% 綁定各站自身百品庫存與微調後實價（salePrice / origPrice）
 *
 * 用法：
 *   node allocate_140_showcase.mjs --demo [--db <facts_db.json>]
 *   node allocate_140_showcase.mjs --catalogs storeA.json,storeB.json,storeC.json,storeD.json,storeE.json [--out <alloc.json>]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { loadMaster145, select100ForStore } from "./select_100_and_price.mjs";

export const SLOT_LAYOUT = [
  { key: "hero", count: 3, preferCats: ["devices", "refillable", "disposable", "pods"] },
  { key: "reels", count: 5, preferCats: ["disposable", "pods", "eliquid", "devices", "refillable"] },
  { key: "explore", count: 8, preferCats: ["pods", "devices", "disposable", "eliquid", "refillable", "empty_pods"] },
  { key: "trend", count: 4, preferCats: ["disposable", "eliquid", "devices", "pods"] },
  { key: "hot", count: 8, preferCats: ["pods", "eliquid", "disposable", "refillable", "devices", "empty_pods"] },
];

export const SLOTS_PER_STORE = SLOT_LAYOUT.reduce((s, x) => s + x.count, 0); // 28

function normalizeImgKey(url = "", fallbackSid = "") {
  const s = String(url || "").trim();
  if (!s) return `noimg::${fallbackSid}`;
  return s.replace(/^https?:\/\//i, "").replace(/\?.*$/, "").toLowerCase();
}

function hashHex(str) {
  return crypto.createHash("sha256").update(str, "utf8").digest("hex");
}

/**
 * 執行五站 140/140 零重疊最大二分匹配
 * @param {Array<{storeCode: string, items: Array<object>}>} stores
 */
export function allocate140Showcase(stores, { salt = "KT-V21-ALLOC" } = {}) {
  if (!Array.isArray(stores) || stores.length === 0) {
    throw new Error("至少需提供 1 個站點目錄");
  }

  // 建立每站 28 個左節點（展位），右節點為唯一圖片鍵（每張圖鍵對應唯一商品，避免同圖不同 SID 撞圖）
  const leftNodes = [];
  const storeItemByImg = new Map(); // key: `${storeIdx}::${imgKey}` -> item

  stores.forEach((st, sIdx) => {
    const uniqueImgs = new Map();
    for (const item of st.items) {
      const imgKey = normalizeImgKey(item.mainImage, item.sid);
      if (!uniqueImgs.has(imgKey)) {
        uniqueImgs.set(imgKey, item);
        storeItemByImg.set(`${sIdx}::${imgKey}`, item);
      }
    }
    const allItems = [...uniqueImgs.entries()];

    let localIdx = 0;
    for (const group of SLOT_LAYOUT) {
      for (let k = 0; k < group.count; k++) {
        // 優先排入主推品與對應區塊偏好品類，再回退全站百品確保最大匹配率
        const ranked = [...allItems].sort((a, b) => {
          const itemA = a[1];
          const itemB = b[1];
          const scoreA =
            (itemA.tier === "PRIMARY" ? 30 : itemA.tier === "SP2S_CORE" ? 20 : 10) +
            (group.preferCats.includes(itemA.catKey) ? 15 : 0);
          const scoreB =
            (itemB.tier === "PRIMARY" ? 30 : itemB.tier === "SP2S_CORE" ? 20 : 10) +
            (group.preferCats.includes(itemB.catKey) ? 15 : 0);
          if (scoreA !== scoreB) return scoreB - scoreA;
          return hashHex(`${salt}::${st.storeCode}::${group.key}::${k}::${itemA.sid}`).localeCompare(
            hashHex(`${salt}::${st.storeCode}::${group.key}::${k}::${itemB.sid}`)
          );
        });

        leftNodes.push({
          id: leftNodes.length,
          storeIdx: sIdx,
          storeCode: st.storeCode,
          section: group.key,
          slotIndex: k,
          localIdx: localIdx++,
          candidates: ranked.map(([imgKey]) => imgKey),
        });
      }
    }
  });

  // 交錯排序左節點（依站輪詢），讓 5 站公平優先取得各自最契合的主推商品
  const order = [];
  for (let local = 0; local < SLOTS_PER_STORE; local++) {
    for (let sIdx = 0; sIdx < stores.length; sIdx++) {
      order.push(sIdx * SLOTS_PER_STORE + local);
    }
  }

  // Kuhn 增廣路徑最大二分匹配（同時確保 sid 與 imgKey 全域唯一）
  const matchRight = new Map(); // imgKey -> leftNodeId
  const sidUsedByLeft = new Map(); // sid -> leftNodeId

  function tryAugment(uId, visitedRight) {
    const node = leftNodes[uId];
    for (const imgKey of node.candidates) {
      if (visitedRight.has(imgKey)) continue;
      visitedRight.add(imgKey);

      const candItem = storeItemByImg.get(`${node.storeIdx}::${imgKey}`);
      const prevOwnerByImg = matchRight.get(imgKey);
      const prevOwnerBySid = sidUsedByLeft.get(candItem.sid);

      // 若同一 sid 被不同 imgKey 佔用則跳過避免 sid 重複
      if (prevOwnerBySid !== undefined && prevOwnerBySid !== prevOwnerByImg) {
        continue;
      }

      if (prevOwnerByImg === undefined || tryAugment(prevOwnerByImg, visitedRight)) {
        if (prevOwnerByImg !== undefined) {
          const oldNode = leftNodes[prevOwnerByImg];
          const oldItem = storeItemByImg.get(`${oldNode.storeIdx}::${imgKey}`);
          if (oldItem && sidUsedByLeft.get(oldItem.sid) === prevOwnerByImg) {
            sidUsedByLeft.delete(oldItem.sid);
          }
        }
        matchRight.set(imgKey, uId);
        sidUsedByLeft.set(candItem.sid, uId);
        return true;
      }
    }
    return false;
  }

  let matchedCount = 0;
  for (const uId of order) {
    if (tryAugment(uId, new Set())) {
      matchedCount++;
    }
  }

  const expectedTotal = stores.length * SLOTS_PER_STORE;
  if (matchedCount !== expectedTotal) {
    throw new Error(`展位匹配不足：預期 ${expectedTotal} 個不重複展位，實得 ${matchedCount} 個（請檢查商品母版去重圖數是否足夠）`);
  }

  // 反組回每站結構
  const leftToImg = new Map();
  for (const [imgKey, uId] of matchRight.entries()) {
    leftToImg.set(uId, imgKey);
  }

  const globalSids = new Set();
  const globalImgs = new Set();
  const perStore = stores.map((st, sIdx) => {
    const sections = { hero: [], reels: [], explore: [], trend: [], hot: [] };
    const localSids = new Set();
    const localImgs = new Set();

    for (let local = 0; local < SLOTS_PER_STORE; local++) {
      const uId = sIdx * SLOTS_PER_STORE + local;
      const node = leftNodes[uId];
      const imgKey = leftToImg.get(uId);
      const item = storeItemByImg.get(`${sIdx}::${imgKey}`);
      localSids.add(item.sid);
      localImgs.add(imgKey);
      globalSids.add(item.sid);
      globalImgs.add(imgKey);
      sections[node.section].push({
        sid: item.sid,
        title: item.title,
        brand: item.brand,
        category: item.category,
        catKey: item.catKey,
        tier: item.tier,
        salePrice: item.salePrice,
        origPrice: item.origPrice,
        mainImage: item.mainImage,
      });
    }

    return {
      storeCode: st.storeCode,
      uniqueSids: localSids.size,
      uniqueImages: localImgs.size,
      sections,
    };
  });

  const summary = {
    storeCount: stores.length,
    slotsPerStore: SLOTS_PER_STORE,
    expectedTotal,
    crossStoreUniqueSids: globalSids.size,
    crossStoreUniqueImages: globalImgs.size,
    allPass:
      globalSids.size === expectedTotal &&
      globalImgs.size === expectedTotal &&
      perStore.every((x) => x.uniqueSids === SLOTS_PER_STORE && x.uniqueImages === SLOTS_PER_STORE),
  };

  if (!summary.allPass) {
    throw new Error(`展位去重驗證未通過：${JSON.stringify(summary)}`);
  }
  return { summary, stores: perStore };
}

function runDemo(dbPath) {
  const { items, sourcePath } = loadMaster145(dbPath);
  const demoSpecs = [
    { code: "ktstorea", vertical: "e_liquid_and_refill", bias: 0 },
    { code: "ktstoreb", vertical: "high_puff_disposable", bias: 1 },
    { code: "ktstorec", vertical: "pod_compat_and_device", bias: 2 },
    { code: "ktstored", vertical: "tea_and_flavor_tasting", bias: 3 },
    { code: "ktstoree", vertical: "coil_and_budget_lab", bias: 4 },
  ];
  const stores = demoSpecs.map((s) => ({
    storeCode: s.code,
    items: select100ForStore({
      storeCode: s.code,
      verticalKey: s.vertical,
      storeBiasIdx: s.bias,
      batchSalt: "KT-V21-DEMO",
      items,
    }),
  }));

  const res = allocate140Showcase(stores);
  console.log(`資料來源：${sourcePath}`);
  for (const st of res.stores) {
    const counts = Object.entries(st.sections)
      .map(([k, arr]) => `${k}=${arr.length}`)
      .join(" ");
    console.log(`  ${st.storeCode.padEnd(10)} uniqueSids=${st.uniqueSids}/28 uniqueImgs=${st.uniqueImages}/28 | ${counts}`);
  }
  console.log(
    `\nSUMMARY: crossStoreUniqueSids=${res.summary.crossStoreUniqueSids}/${res.summary.expectedTotal} | crossStoreUniqueImages=${res.summary.crossStoreUniqueImages}/${res.summary.expectedTotal} | STATUS=${res.summary.allPass ? "PASS" : "FAIL"}`
  );
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--demo") out.demo = true;
    else if (a === "--db") out.db = argv[++i];
    else if (a === "--catalogs") out.catalogs = argv[++i];
    else if (a === "--out") out.out = argv[++i];
    else if (a === "--salt") out.salt = argv[++i];
  }
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("allocate_140_showcase.mjs")) {
  const args = parseArgs(process.argv.slice(2));
  if (args.demo) {
    runDemo(args.db);
  } else if (args.catalogs) {
    const paths = args.catalogs.split(",").map((x) => x.trim()).filter(Boolean);
    const stores = paths.map((p) => {
      const arr = JSON.parse(fs.readFileSync(p, "utf8"));
      return {
        storeCode: path.basename(p, path.extname(p)),
        items: Array.isArray(arr) ? arr : Object.values(arr.items || arr.bySid || {}),
      };
    });
    const res = allocate140Showcase(stores, { salt: args.salt || "KT-V21-ALLOC" });
    if (args.out) {
      fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
      fs.writeFileSync(args.out, JSON.stringify(res, null, 2), "utf8");
      console.log(`OK: 已輸出 ${res.summary.crossStoreUniqueSids}/${res.summary.expectedTotal} 零重疊展位配置至 ${args.out}`);
    } else {
      console.log(JSON.stringify(res.summary, null, 2));
    }
  } else {
    console.log("用法：");
    console.log("  node allocate_140_showcase.mjs --demo [--db <facts_db.json>]");
    console.log("  node allocate_140_showcase.mjs --catalogs a.json,b.json,c.json,d.json,e.json [--out <alloc.json>]");
  }
}
