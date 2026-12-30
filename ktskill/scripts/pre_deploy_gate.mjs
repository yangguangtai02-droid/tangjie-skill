#!/usr/bin/env node
/**
 * KTskill V3.3 Gate 4 上線前全自動硬閘門驗證器 (pre_deploy_gate.mjs)
 *
 * 在任何主題程式碼上傳至 Shoppaas 後台前強制執行（取代 macOS jsc 與人工漏檢）：
 * 1. UTF-8 體積把關：頁尾建議目標 < 38,000 Bytes，絕對紅線 < 58,000 Bytes（防止 MySQL TEXT 64KB HTTP 500 回彈）。
 * 2. JS 語法（new Function）＋ 內層區塊作用域外漏呼叫偵測（根治 fillCatAlts ReferenceError 中斷 JSON-LD 事故）。
 * 3. 舊圖床與違規外連防線（0 github.io、0 c158e9eac1c26149、0 02_unique_originals、0 __TW_IMG_DB__、0 舊英文模板殘留字樣）。
 * 4. 跨站 DOM / CSS / Data 屬性指紋洩漏掃描（--strict-v21 / --strict-v33 阻斷共享標記跨 2+ 站出現）。
 * 5. 【V3.3 新增】--strict-v33 雙端視覺零殘留靜態把關：
 *    - 核清除舊模板殘留（Head 隱藏 .a-home / [data-a-template] / #shoppaas-section-rich-text ＋ Footer JS 移除殘留節點）
 *    - 強制還原頁首頁尾（#shoppaas-section-header & #shoppaas-section-footer）
 *    - 頁尾底部留白 >= 86px（防右下角懸浮 LINE 鈕壓字）
 *    - 圖片防畸變（aspect-ratio + object-fit）
 * 6. 可選整合 PDP Gate 1 + Gate 2 雙向去重（--pdp-dir）。
 *
 * 用法：
 *   node pre_deploy_gate.mjs --self-test
 *   node pre_deploy_gate.mjs --themes-dir <dir> [--strict-v33|--strict-v21] [--max-bytes 58000] [--target-footer-bytes 38000] [--pdp-dir <dir>]
 */

import fs from "node:fs";
import path from "node:path";
import { evaluateIntraStorePdp, jaccardPct, loadPdpMap, ngrams4 } from "./check_cross_store_dup.mjs";

export const LEGACY_SHARED_FINGERPRINTS = [
  "tw-kt-v2",
  "kt-v2-logo-lockup",
  "kt-rec-grid",
  "kt-rec-card",
  "kt-pill-row",
  "kt-mob-drawer",
  "vpl-reels-wrap",
  "vpl-cat-seo-box",
  "vpl-blog-faq-item",
  "data-v15-speed",
  "data-v20-speed",
  "data-kt-v2",
];

const FORBIDDEN_PATTERNS = [
  { name: "github.io 前端圖片外連", re: /github\.io\/taiwan-project-images/i },
  { name: "舊版失效 CDN (c158e9eac1c26149)", re: /c158e9eac1c26149/i },
  { name: "舊圖庫目錄 (02_unique_originals)", re: /02_unique_originals/i },
  { name: "已淘汰全域圖片覆寫 (__TW_IMG_DB__)", re: /__TW_IMG_DB__/ },
  { name: "舊模板英文殘留 (The most advanced design)", re: /The most advanced design to create fashion/i },
];

function stripJsStringsAndComments(code) {
  let out = "";
  let i = 0;
  const n = code.length;
  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === "/" && next === "/") {
      out += "  ";
      i += 2;
      while (i < n && code[i] !== "\n") {
        out += " ";
        i++;
      }
      continue;
    }
    if (ch === "/" && next === "*") {
      out += "  ";
      i += 2;
      while (i < n && !(code[i] === "*" && code[i + 1] === "/")) {
        out += code[i] === "\n" ? "\n" : " ";
        i++;
      }
      if (i < n) {
        out += "  ";
        i += 2;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      out += " ";
      i++;
      while (i < n) {
        if (code[i] === "\\") {
          out += "  ";
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          out += " ";
          i++;
          break;
        }
        out += code[i] === "\n" ? "\n" : " ";
        i++;
      }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

export function detectNestedScopeCalls(jsCode) {
  const clean = stripJsStringsAndComments(jsCode);
  const blockStack = [0];
  let nextBlockId = 1;
  const declarations = new Map();
  const calls = [];

  let line = 1;
  let i = 0;
  const n = clean.length;
  let prevWord = "";
  let prevNonSpaceChar = "";

  const JS_KEYWORDS = new Set([
    "if", "for", "while", "switch", "catch", "function", "return", "typeof", "delete", "void",
    "new", "else", "try", "finally", "with", "case", "throw", "in", "of", "var", "let", "const",
    "async", "await", "class", "super", "import", "export",
  ]);

  while (i < n) {
    const ch = clean[i];
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch === "{") {
      blockStack.push(nextBlockId++);
      prevWord = "";
      prevNonSpaceChar = "{";
      i++;
      continue;
    }
    if (ch === "}") {
      if (blockStack.length > 1) blockStack.pop();
      prevWord = "";
      prevNonSpaceChar = "}";
      i++;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_$]/.test(clean[j])) j++;
      const word = clean.slice(i, j);

      let k = j;
      while (k < n && /\s/.test(clean[k])) k++;
      const followedByParen = clean[k] === "(";

      if (prevWord === "function" && followedByParen) {
        const declBlock = blockStack[blockStack.length - 1];
        if (!declarations.has(word)) declarations.set(word, []);
        declarations.get(word).push({ declBlock, depth: blockStack.length - 1, line });
      } else if (followedByParen && !JS_KEYWORDS.has(word) && prevNonSpaceChar !== ".") {
        let isMethodDecl = false;
        let p = k + 1;
        let pDepth = 1;
        while (p < n && pDepth > 0) {
          if (clean[p] === "(") pDepth++;
          else if (clean[p] === ")") pDepth--;
          p++;
        }
        while (p < n && /\s/.test(clean[p])) p++;
        if (clean[p] === "{") isMethodDecl = true;

        if (!isMethodDecl) {
          calls.push({ name: word, stack: [...blockStack], line });
        }
      }

      prevWord = word;
      prevNonSpaceChar = word[word.length - 1];
      i = j;
      continue;
    }
    if (!/\s/.test(ch)) {
      prevNonSpaceChar = ch;
      if (ch !== "*") prevWord = "";
    }
    i++;
  }

  const issues = [];
  for (const call of calls) {
    const decls = declarations.get(call.name);
    if (!decls || decls.length === 0) continue;
    const visible = decls.some((d) => call.stack.includes(d.declBlock));
    if (!visible) {
      issues.push(
        `第 ${call.line} 行呼叫 "${call.name}()"，但該函式僅宣告於更內層／不同區塊（第 ${decls.map((d) => d.line).join(",")} 行），執行期將拋出 ReferenceError`
      );
    }
  }
  return issues;
}

export function checkV33VisualGuards(combinedHeadAndFooter) {
  const missing = [];
  if (!/data-a-template|a-home|#shoppaas-section-rich-text/.test(combinedHeadAndFooter)) {
    missing.push("缺少 V3.3 舊模板殘留核清除規則（#shoppaas-section-rich-text / .a-home / [data-a-template]）");
  }
  if (!/#shoppaas-section-header[\s\S]{0,80}#shoppaas-section-footer/.test(combinedHeadAndFooter)) {
    missing.push("缺少 V3.3 強制還原頁首頁尾規則（#shoppaas-section-header, #shoppaas-section-footer { display:block!important }）");
  }
  if (!/(?:padding(?:-bottom)?\s*:\s*(?:[^;]*\s)?(?:8[6-9]|9\d|1\d\d)px)/i.test(combinedHeadAndFooter)) {
    missing.push("缺少 V3.3 頁尾底部留白 >= 86px（防止右下角懸浮 LINE 鈕遮擋法規警語）");
  }
  if (!/aspect-ratio\s*:\s*1\s*\/\s*1/i.test(combinedHeadAndFooter) || !/object-fit\s*:\s*(?:contain|cover)/i.test(combinedHeadAndFooter)) {
    missing.push("缺少 V3.3 圖片防畸變規則（aspect-ratio:1/1 ＋ object-fit）");
  }
  return missing;
}

export function validateThemeFile(filePath, { maxBytes = 58000, targetFooterBytes = 38000 } = {}) {
  const content = fs.readFileSync(filePath, "utf8");
  const bytes = Buffer.byteLength(content, "utf8");
  const errors = [];
  const warnings = [];
  const isFooter = /_footer\.html$/i.test(filePath);

  if (bytes >= maxBytes) {
    errors.push(`UTF-8 位元組超標：${bytes} Bytes >= 硬紅線 ${maxBytes} Bytes（易觸發 Shoppaas MySQL TEXT 64KB HTTP 500 回彈）`);
  } else if (isFooter && bytes >= targetFooterBytes) {
    warnings.push(`頁尾體積 ${bytes} Bytes 超出 V3.3 建議目標 ${targetFooterBytes} Bytes（仍低於 ${maxBytes}B 硬紅線，建議精簡）`);
  }

  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.re.test(content)) {
      errors.push(`命中違規殘留：${pat.name}`);
    }
  }

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  let scriptCount = 0;
  while ((m = scriptRe.exec(content)) !== null) {
    const attrs = m[1] || "";
    const body = m[2] || "";
    if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) {
      try {
        JSON.parse(body.trim());
      } catch (e) {
        errors.push(`JSON-LD 語法錯誤：${e.message}`);
      }
      continue;
    }
    if (/\bsrc\s*=/i.test(attrs) || !body.trim()) continue;
    scriptCount++;
    try {
      new Function(body);
    } catch (e) {
      errors.push(`Inline <script> #${scriptCount} 語法錯誤：${e.message}`);
    }
    const scopeIssues = detectNestedScopeCalls(body);
    for (const iss of scopeIssues) {
      errors.push(`Inline <script> #${scriptCount} 作用域錯誤：${iss}`);
    }
  }

  const fingerprintHits = LEGACY_SHARED_FINGERPRINTS.filter((tok) => content.includes(tok));

  return {
    file: path.basename(filePath),
    content,
    bytes,
    scriptCount,
    fingerprintHits,
    errors,
    warnings,
    pass: errors.length === 0,
  };
}

function runSelfTest() {
  const buggyJs = `
    (function(){
      function mountCategory(){
        function mergeCatPages(){
          function fillCatAlts(){ return 1; }
          fillCatAlts();
        }
        mergeCatPages();
        fillCatAlts();
      }
      mountCategory();
    })();
  `;
  const caught = detectNestedScopeCalls(buggyJs);
  if (caught.length !== 1 || !caught[0].includes("fillCatAlts")) {
    throw new Error(`自測失敗：未能揪出內層作用域外漏呼叫 Bug，實得：${JSON.stringify(caught)}`);
  }

  const cleanV33 = `
    <style>
      #shoppaas-section-rich-text,main.a-home,[data-a-template]{display:none!important}
      #shoppaas-section-header,#shoppaas-section-footer{display:block!important;visibility:visible!important}
      .oc61-foot{padding:44px 24px 86px!important}
      .oc61-card img{width:100%!important;height:auto!important;aspect-ratio:1/1!important;object-fit:contain!important}
    </style>
  `;
  const v33Good = checkV33VisualGuards(cleanV33);
  const v33Bad = checkV33VisualGuards("<style>.foo{color:red}</style>");
  if (v33Good.length !== 0 || v33Bad.length !== 4) {
    throw new Error(`V3.3 視覺紅線自測失敗：good=${JSON.stringify(v33Good)} badCount=${v33Bad.length}`);
  }
  console.log("PRE_DEPLOY_GATE V3.3 SELF-TEST PASSED: 精準攔截內層作用域 ReferenceError 與 4 項 V3.3 視覺零殘留紅線！");
}

function parseArgs(argv) {
  const out = { maxBytes: 58000, targetFooterBytes: 38000, strictV21: false, strictV33: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--self-test") out.selfTest = true;
    else if (a === "--themes-dir") out.themesDir = argv[++i];
    else if (a === "--pdp-dir") out.pdpDir = argv[++i];
    else if (a === "--max-bytes") out.maxBytes = Number(argv[++i]);
    else if (a === "--target-footer-bytes") out.targetFooterBytes = Number(argv[++i]);
    else if (a === "--strict-v21") out.strictV21 = true;
    else if (a === "--strict-v33") {
      out.strictV21 = true;
      out.strictV33 = true;
    }
  }
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("pre_deploy_gate.mjs")) {
  const args = parseArgs(process.argv.slice(2));
  if (args.selfTest) {
    runSelfTest();
    process.exit(0);
  }
  if (!args.themesDir && !args.pdpDir) {
    console.log("用法：");
    console.log("  node pre_deploy_gate.mjs --self-test");
    console.log("  node pre_deploy_gate.mjs --themes-dir <themes_dir> [--strict-v33|--strict-v21] [--max-bytes 58000] [--pdp-dir <pdp_dir>]");
    process.exit(1);
  }

  let failed = false;

  if (args.themesDir) {
    const files = fs
      .readdirSync(args.themesDir)
      .filter((f) => /_(head|footer)\.html$/i.test(f))
      .sort()
      .map((f) => path.join(args.themesDir, f));

    const storeTokens = new Map();
    const storeCombined = new Map();

    for (const fp of files) {
      const r = validateThemeFile(fp, { maxBytes: args.maxBytes, targetFooterBytes: args.targetFooterBytes });
      const storeKey = r.file.replace(/_(head|footer)\.html$/i, "");
      if (!storeTokens.has(storeKey)) storeTokens.set(storeKey, new Set());
      r.fingerprintHits.forEach((t) => storeTokens.get(storeKey).add(t));
      storeCombined.set(storeKey, (storeCombined.get(storeKey) || "") + "\n" + r.content);

      if (!r.pass) failed = true;
      console.log(
        `[THEME] ${r.file.padEnd(28)} ${String(r.bytes).padStart(6)}B | scripts=${r.scriptCount} | legacyFP=${r.fingerprintHits.length} | ${r.pass ? "PASS" : "FAIL"}`
      );
      r.warnings.forEach((w) => console.log(`   WARN: ${w}`));
      r.errors.forEach((e) => console.log(`   ERROR: ${e}`));
    }

    if (args.strictV33) {
      for (const [storeKey, combined] of storeCombined.entries()) {
        const missingV33 = checkV33VisualGuards(combined);
        if (missingV33.length > 0) {
          failed = true;
          console.log(`[V3.3 VISUAL GUARD FAIL] ${storeKey}:`);
          missingV33.forEach((m) => console.log(`   ERROR: ${m}`));
        }
      }
    }

    if (storeTokens.size >= 2) {
      const sharedAcrossStores = [];
      for (const tok of LEGACY_SHARED_FINGERPRINTS) {
        const owners = [...storeTokens.entries()].filter(([, set]) => set.has(tok)).map(([k]) => k);
        if (owners.length >= 2) {
          sharedAcrossStores.push({ token: tok, count: owners.length, total: storeTokens.size });
        }
      }
      if (sharedAcrossStores.length > 0) {
        const level = args.strictV21 ? "ERROR" : "WARN";
        if (args.strictV21) failed = true;
        console.log(
          `\n[FINGERPRINT ${level}] 偵測到 ${sharedAcrossStores.length} 個跨站共享 DOM/CSS 指紋標記：${sharedAcrossStores.map((x) => `${x.token}(${x.count}/${x.total})`).join(", ")}`
        );
      } else {
        console.log(`\n[FINGERPRINT PASS] 跨 ${storeTokens.size} 站零共享傳統 DOM/CSS 指紋標記！`);
      }
    }
  }

  if (args.pdpDir) {
    const pdpFiles = fs
      .readdirSync(args.pdpDir)
      .filter((f) => /_pdp\.json$/i.test(f))
      .sort()
      .map((f) => path.join(args.pdpDir, f));

    console.log(`\n--- PDP Gate 1 + Gate 2 雙向去重硬閘門（${pdpFiles.length} 站）---`);
    for (const pf of pdpFiles) {
      const intra = evaluateIntraStorePdp(pf, { maxSameCatPct: 35.0, maxCrossCatPct: 20.0, minSkeletons: 4, sample: 60 });
      if (!intra.pass) failed = true;
      console.log(
        `[GATE1 INTRA] ${intra.file}: sameCatAvg=${intra.sameCatAvgPct}% (<35%) | crossCatAvg=${intra.crossCatAvgPct}% (<20%) | skeletons=${intra.distinctSkeletons} | ${intra.pass ? "PASS" : "FAIL"}`
      );
    }
    const maps = pdpFiles.map((pf) => ({ name: path.basename(pf), map: loadPdpMap(pf) }));
    for (let i = 0; i < maps.length; i++) {
      for (let j = i + 1; j < maps.length; j++) {
        const shared = [...maps[i].map.keys()].filter((k) => maps[j].map.has(k));
        const vals = shared.map((k) => jaccardPct(ngrams4(maps[i].map.get(k)), ngrams4(maps[j].map.get(k))));
        const max = vals.length ? Math.max(...vals) : 0;
        const ok = max < 25.0;
        if (!ok) failed = true;
        console.log(`[GATE2 CROSS] ${maps[i].name} vs ${maps[j].name} (${shared.length} shared): max=${max.toFixed(2)}% (<25%) | ${ok ? "PASS" : "FAIL"}`);
      }
    }
  }

  console.log(`\nGATE4 PRE_DEPLOY_GATE OVERALL: ${failed ? "FAIL (請修復後再部署)" : "PASS (准予上傳發布)"}`);
  process.exit(failed ? 1 : 0);
}
