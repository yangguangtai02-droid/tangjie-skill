#!/usr/bin/env node
/**
 * 一鍵自訂 LINE 連結與五站網域腳本 (customize_store_links.mjs)
 *
 * 用法範例：
 *   node scripts/customize_store_links.mjs --line "https://line.me/ti/p/YOUR_LINE_ID"
 *   node scripts/customize_store_links.mjs --line "https://line.me/ti/p/YOUR_LINE_ID" --domains "a.shoppaas.com,b.shoppaas.com,c.shoppaas.com,d.shoppaas.com,e.shoppaas.com"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
function getArg(flag) {
  const i = args.indexOf(flag);
  return (i !== -1 && args[i + 1]) ? args[i + 1].trim() : "";
}

const newLine = getArg("--line");
const newDomainsRaw = getArg("--domains");
if (!newLine && !newDomainsRaw) {
  console.log("用法：");
  console.log('  node scripts/customize_store_links.mjs --line "https://line.me/ti/p/YOUR_LINE_ID" [--domains "s1.shoppaas.com,s2.shoppaas.com,s3.shoppaas.com,s4.shoppaas.com,s5.shoppaas.com"]');
  process.exit(0);
}

const STORE_IDS = ["store_01_hb21", "store_02_rf48", "store_03_te73", "store_04_cp92", "store_05_pf64"];

function replaceRegexInFile(fp, re, replacement) {
  if (!fs.existsSync(fp)) return false;
  const before = fs.readFileSync(fp, "utf8");
  const after = before.replace(re, replacement);
  if (after !== before) {
    fs.writeFileSync(fp, after, "utf8");
    return true;
  }
  return false;
}

if (newLine) {
  const lineRe = /https:\/\/line\.me\/ti\/p\/[A-Za-z0-9_~-]+/g;
  let changed = 0;
  for (const fp of [
    path.join(REPO_ROOT, "scripts/generate_v33_shopsiget_themes.mjs"),
    ...STORE_IDS.flatMap(id => [
      path.join(REPO_ROOT, `v33-five-stores/themes/${id}_head.html`),
      path.join(REPO_ROOT, `v33-five-stores/themes/${id}_footer.html`),
      path.join(REPO_ROOT, `v33-five-stores/previews/${id}_preview.html`)
    ])
  ]) {
    if (replaceRegexInFile(fp, lineRe, newLine)) changed++;
  }
  console.log(`[LINE UPDATED] 已替換 ${changed} 個檔案之官方 LINE 連結為：${newLine}`);
}

if (newDomainsRaw) {
  const domains = newDomainsRaw.split(",").map(s => s.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "")).filter(Boolean);
  if (domains.length !== 5) {
    console.error(`錯誤：--domains 需提供 5 個以逗號分隔的網域（實得 ${domains.length} 個）`);
    process.exit(1);
  }
  const planPath = path.join(REPO_ROOT, "catalog-planning/five_store_brand_rotation_plan.json");
  const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
  for (let i = 0; i < 5; i++) {
    const id = STORE_IDS[i];
    const pdpPath = path.join(REPO_ROOT, `v33-five-stores/pdp/${id}_pdp.json`);
    const pdp = JSON.parse(fs.readFileSync(pdpPath, "utf8"));
    const oldDomain = pdp.storeMeta.domain.replace(/\/+$/, "");
    const nextDomain = `https://${domains[i]}`;
    if (oldDomain === nextDomain) continue;
    const filesToSync = [
      planPath,
      pdpPath,
      path.join(REPO_ROOT, `v33-five-stores/blogs/${id}_blog.html`),
      path.join(REPO_ROOT, `v33-five-stores/themes/${id}_head.html`),
      path.join(REPO_ROOT, `v33-five-stores/themes/${id}_footer.html`),
      path.join(REPO_ROOT, `v33-five-stores/previews/${id}_preview.html`),
      path.join(REPO_ROOT, `v33-five-stores/deploy_packs/${id}_deploy_pack.json`),
      path.join(REPO_ROOT, "v33-five-stores/category_covers_41.json")
    ];
    const cDir = path.join(REPO_ROOT, `v33-five-stores/categories/${id}`);
    if (fs.existsSync(cDir)) for (const f of fs.readdirSync(cDir)) filesToSync.push(path.join(cDir, f));
    const csvDir = path.join(REPO_ROOT, "v33-five-stores/shopify_csv");
    if (fs.existsSync(csvDir)) for (const f of fs.readdirSync(csvDir)) if (f.startsWith(`${id}_`)) filesToSync.push(path.join(csvDir, f));
    for (const fp of filesToSync) {
      if (!fs.existsSync(fp)) continue;
      const raw = fs.readFileSync(fp, "utf8");
      if (raw.includes(oldDomain)) fs.writeFileSync(fp, raw.split(oldDomain).join(nextDomain), "utf8");
    }
    console.log(`[DOMAIN UPDATED] ${id}: ${oldDomain} -> ${nextDomain}`);
  }
}
