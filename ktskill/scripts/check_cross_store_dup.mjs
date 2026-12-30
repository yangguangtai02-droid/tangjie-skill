#!/usr/bin/env node
/**
 * KTskill V3.3 站內分品類（Gate 1）＋跨站（Gate 2）4-gram Jaccard 重複率數學驗證器
 * (check_cross_store_dup.mjs — Windows Node.js v22 零依賴原生版)
 *
 * 支援三種檢核模式：
 * 1. Gate 1 站內反 Swap Test 去模板化（--mode intra-pdp）：
 *    優先對照內建淨化主庫 ../data/taiwan_145_facts_db.json 取得每品真實品類（oil / disposable / empty_pod / refillable / device / pod）
 *    與商品品牌／型號詞，扣除商品專屬型號詞後抽取真實 H2 結構骨架簽章，嚴格驗證 V3.3 雙軌紅線：
 *    - 站內同品類平均 4-gram Jaccard < 35.0%（--max-same-cat 35）
 *    - 站內跨品類平均 4-gram Jaccard < 20.0%（--max-cross-cat 20）
 *    - 獨立 H2 結構骨架數 >= 4（--min-skeletons 4）
 * 2. Gate 2 跨站同品商品頁模式（--mode pdp，預設門檻 max < 25.0%，同時顯示平均是否 < 15.0%）。
 * 3. Gate 2 跨站部落格長文模式（--mode blog，預設門檻 < 5.0%）。
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let MASTER_BY_SID = null;
function loadBundledMasterLookup() {
  if (MASTER_BY_SID !== null) return MASTER_BY_SID;
  MASTER_BY_SID = new Map();
  try {
    const dbPath = path.resolve(__dirname, "../data/taiwan_145_facts_db.json");
    if (fs.existsSync(dbPath)) {
      const raw = JSON.parse(fs.readFileSync(dbPath, "utf8"));
      if (raw && raw.bySid) {
        for (const [k, v] of Object.entries(raw.bySid)) {
          MASTER_BY_SID.set(String(k), v);
        }
      }
    }
  } catch {
    // 備援降級至 HTML 推斷
  }
  return MASTER_BY_SID;
}

export function stripToPlain(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, "");
}

export function ngrams4(str) {
  const s = new Set();
  for (let i = 0; i <= str.length - 4; i++) {
    s.add(str.slice(i, i + 4));
  }
  return s;
}

export function jaccardPct(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 0;
  let inter = 0;
  const [small, big] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  for (const g of small) {
    if (big.has(g)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : (inter / union) * 100;
}

function mapCatStringToV33(raw = "") {
  const s = String(raw || "").toLowerCase();
  if (/hnb_stick|terea|ploom七星|ploom駱駝|加熱菸彈|加熱煙彈|爆珠.*條/.test(s)) return "hnb_stick";
  if (/hnb_device|iqos|iluma|fasoul|hitaste|sixhills|irave|二回機|ploom\s*aura|glo\s*hyper|加熱主機/.test(s)) return "hnb_device";
  if (/oil|eliquid|煙油|30ml|40ml|丁鹽/.test(s)) return "oil";
  if (/empty_pod|empty_pods|空彈|空煙彈|空倉/.test(s)) return "empty_pod";
  if (/disposable|拋棄|一次性|\d{4,5}口/.test(s)) return "disposable";
  if (/refillable|注油|註油/.test(s)) return "refillable";
  if (/pod|煙彈|霧化彈/.test(s) && !/主機/.test(s)) return "pod";
  if (/device|主機/.test(s)) return "device";
  return "";
}

function inferV33Cat(key, item = {}, plainHtml = "") {
  // 1. 優先讀取輸入物件自身分類欄位
  const fromItem = mapCatStringToV33(`${item.catKey || ""} ${item.cat || ""} ${item.category || ""}`);
  if (fromItem) return fromItem;
  // 2. 查表內建 145 淨化事實主庫取得真實品類
  const master = loadBundledMasterLookup().get(String(key));
  if (master) {
    const fromMaster = mapCatStringToV33(`${master.cat || ""} ${master.baseName || ""}`);
    if (fromMaster) return fromMaster;
  }
  // 3. 退回僅檢視頁首前 240 字（避免受文末商品推薦卡干擾）
  const fromHead = mapCatStringToV33(`${item.baseName || ""} ${item.title || ""} ${plainHtml.slice(0, 240)}`);
  return fromHead || "other";
}

function extractH2Skeleton(html, key, item = {}) {
  const master = loadBundledMasterLookup().get(String(key));
  const rawName = String(item.baseName || item.title || master?.baseName || "");
  const rawBrand = String(item.brand || master?.brand || "");
  // 蒐集商品專屬名稱碎片，從 H2 移除後即可真實暴露是否套用相同公版標題骨架
  const tokensToStrip = [...new Set([rawName, rawBrand, ...rawName.split(/[\s\-_/（）()【】]+/)])]
    .map((x) => x.trim())
    .filter((x) => x.length >= 2)
    .sort((a, b) => b.length - a.length);

  const h2s = [...String(html || "").matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map((m) => {
      let t = m[1].replace(/<[^>]+>/g, "");
      for (const tok of tokensToStrip) {
        t = t.split(tok).join("");
      }
      t = t.replace(/[A-Za-z0-9\s\-+×/()（）【】\[\]「」『』《》：:、，。,.!?？]+/g, "");
      return t.slice(-8); // 取結構尾段（如「規格參數」「競品橫評」「常見問題」）
    })
    .filter(Boolean);
  return h2s.join("|");
}

export function loadPdpRecords(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const records = new Map();
  const pushEntry = (k, item) => {
    const html = typeof item === "string" ? item : item.bodyHtml || item.html || item.description || "";
    const plain = stripToPlain(html);
    const obj = typeof item === "object" && item !== null ? item : {};
    records.set(String(k), {
      key: String(k),
      html,
      plain,
      cat: inferV33Cat(k, obj, plain),
      skeleton: extractH2Skeleton(html, k, obj),
    });
  };

  if (Array.isArray(raw)) {
    raw.forEach((item, idx) => pushEntry(item.sid ?? item.sourceId ?? item.baseHandle ?? idx, item));
  } else if (raw && typeof raw === "object") {
    const obj = raw.bySid || raw.items || raw;
    for (const [k, v] of Object.entries(obj)) pushEntry(k, v);
  }
  return records;
}

export function loadPdpMap(filePath) {
  const recs = loadPdpRecords(filePath);
  const map = new Map();
  for (const [k, r] of recs.entries()) map.set(k, r.plain);
  return map;
}

export function evaluateIntraStorePdp(
  filePath,
  { maxSameCatPct = 35.0, maxCrossCatPct = 20.0, minSkeletons = 4, sample = 60 } = {}
) {
  const recs = loadPdpRecords(filePath);
  const keys = [...recs.keys()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  let pickedKeys = keys;
  if (sample > 0 && keys.length > sample) {
    const step = keys.length / sample;
    pickedKeys = [];
    for (let i = 0; i < sample; i++) pickedKeys.push(keys[Math.floor(i * step)]);
  }

  const list = pickedKeys.map((k) => {
    const r = recs.get(k);
    return { ...r, grams: ngrams4(r.plain) };
  });

  const skeletons = new Set(list.map((x) => x.skeleton).filter(Boolean));
  const distinctCats = new Set(list.map((x) => x.cat));

  let sameSum = 0;
  let sameCnt = 0;
  let sameMax = 0;
  let crossSum = 0;
  let crossCnt = 0;
  let crossMax = 0;
  let overallSum = 0;
  let overallCnt = 0;
  let overallMax = 0;
  let worstPair = ["", ""];

  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const pct = jaccardPct(list[i].grams, list[j].grams);
      overallSum += pct;
      overallCnt++;
      if (pct > overallMax) {
        overallMax = pct;
        worstPair = [list[i].key, list[j].key];
      }
      if (list[i].cat === list[j].cat) {
        sameSum += pct;
        sameCnt++;
        if (pct > sameMax) sameMax = pct;
      } else {
        crossSum += pct;
        crossCnt++;
        if (pct > crossMax) crossMax = pct;
      }
    }
  }

  const avgPct = overallCnt ? overallSum / overallCnt : 0;
  const sameCatAvg = sameCnt ? sameSum / sameCnt : 0;
  const crossCatAvg = crossCnt ? crossSum / crossCnt : 0;

  const multiCat = distinctCats.size >= 2;
  const sameOk = sameCatAvg < maxSameCatPct;
  const crossOk = !multiCat || crossCatAvg < maxCrossCatPct;
  const skelOk = !multiCat || skeletons.size >= Math.min(minSkeletons, distinctCats.size);
  const pass = sameOk && crossOk && skelOk;

  return {
    file: path.basename(filePath),
    totalSkus: keys.length,
    sampledSkus: list.length,
    pairsChecked: overallCnt,
    distinctCats: distinctCats.size,
    catBreakdown: [...distinctCats].sort(),
    distinctSkeletons: skeletons.size,
    avgPct: Number(avgPct.toFixed(2)),
    maxPct: Number(overallMax.toFixed(2)),
    sameCatAvgPct: Number(sameCatAvg.toFixed(2)),
    sameCatMaxPct: Number(sameMax.toFixed(2)),
    crossCatAvgPct: Number(crossCatAvg.toFixed(2)),
    crossCatMaxPct: Number(crossMax.toFixed(2)),
    worstPair,
    limits: { maxSameCatPct, maxCrossCatPct, minSkeletons },
    pass,
  };
}

function parseArgs(argv) {
  const out = {
    mode: "blog",
    maxPct: null,
    maxSameCat: 35.0,
    maxCrossCat: 20.0,
    minSkeletons: 4,
    sample: 60,
    files: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--mode") out.mode = argv[++i];
    else if (a === "--max-pct") out.maxPct = Number(argv[++i]);
    else if (a === "--max-same-cat" || a === "--max-avg-pct") out.maxSameCat = Number(argv[++i]);
    else if (a === "--max-cross-cat") out.maxCrossCat = Number(argv[++i]);
    else if (a === "--min-skeletons") out.minSkeletons = Number(argv[++i]);
    else if (a === "--sample") out.sample = Number(argv[++i]);
    else if (!a.startsWith("-")) out.files.push(a);
  }
  if (out.maxPct === null || Number.isNaN(out.maxPct)) {
    out.maxPct = out.mode === "blog" ? 5.0 : 25.0;
  }
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("check_cross_store_dup.mjs")) {
  const args = parseArgs(process.argv.slice(2));
  const minFiles = args.mode === "intra-pdp" ? 1 : 2;
  if (args.files.length < minFiles) {
    console.log("用法：");
    console.log("  node check_cross_store_dup.mjs --mode intra-pdp [--max-same-cat 35] [--max-cross-cat 20] [--min-skeletons 4] <storeA_pdp.json> [...]");
    console.log("  node check_cross_store_dup.mjs --mode pdp|blog [--max-pct <N>] <fileA> <fileB> [...]");
    process.exit(1);
  }

  let overallMax = 0;
  let failed = false;

  if (args.mode === "intra-pdp") {
    for (const fp of args.files) {
      const r = evaluateIntraStorePdp(fp, {
        maxSameCatPct: args.maxSameCat,
        maxCrossCatPct: args.maxCrossCat,
        minSkeletons: args.minSkeletons,
        sample: args.sample,
      });
      overallMax = Math.max(overallMax, r.maxPct);
      if (!r.pass) failed = true;
      console.log(
        `[GATE1 INTRA-PDP] ${r.file} (${r.sampledSkus}/${r.totalSkus} SKUs, ${r.distinctCats} cats=[${r.catBreakdown.join(",")}], skeletons=${r.distinctSkeletons}/${args.minSkeletons}): sameCatAvg=${r.sameCatAvgPct}% (<${args.maxSameCat}%) | crossCatAvg=${r.crossCatAvgPct}% (<${args.maxCrossCat}%) | overallMax=${r.maxPct}% (worst=${r.worstPair.join(" vs ")}) | ${r.pass ? "PASS" : "FAIL"}`
      );
    }
    console.log(`GATE1 OVERALL: ${failed ? "FAIL" : "PASS"}`);
    process.exit(failed ? 1 : 0);
  } else if (args.mode === "blog") {
    const docs = args.files.map((fp) => ({
      name: path.basename(fp),
      grams: ngrams4(stripToPlain(fs.readFileSync(fp, "utf8"))),
    }));
    for (let i = 0; i < docs.length; i++) {
      for (let j = i + 1; j < docs.length; j++) {
        const pct = jaccardPct(docs[i].grams, docs[j].grams);
        overallMax = Math.max(overallMax, pct);
        const ok = pct < args.maxPct;
        if (!ok) failed = true;
        console.log(`${docs[i].name} vs ${docs[j].name}: 4-gram Jaccard = ${pct.toFixed(2)}% | ${ok ? `PASS (<${args.maxPct}%)` : `FAIL (>=${args.maxPct}%)`}`);
      }
    }
  } else {
    const stores = args.files.map((fp) => ({ name: path.basename(fp), map: loadPdpMap(fp) }));
    for (let i = 0; i < stores.length; i++) {
      for (let j = i + 1; j < stores.length; j++) {
        const a = stores[i];
        const b = stores[j];
        const sharedKeys = [...a.map.keys()].filter((k) => b.map.has(k));
        const vals = sharedKeys.map((k) => jaccardPct(ngrams4(a.map.get(k)), ngrams4(b.map.get(k))));
        const avg = vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0;
        const max = vals.length ? Math.max(...vals) : 0;
        overallMax = Math.max(overallMax, max);
        const ok = max < args.maxPct;
        if (!ok) failed = true;
        console.log(
          `${a.name} vs ${b.name} (shared ${sharedKeys.length} SKUs): avg=${avg.toFixed(2)}% (目標<15%) | max=${max.toFixed(2)}% | ${ok ? `PASS (<${args.maxPct}%)` : `FAIL (>=${args.maxPct}%)`}`
        );
      }
    }
  }

  console.log(`GATE2 OVERALL MAX PAIRWISE 4-GRAM DUPLICATION: ${overallMax.toFixed(2)}% (limit < ${args.maxPct}%) | ${failed ? "FAIL" : "PASS"}`);
  process.exit(failed ? 1 : 0);
}
