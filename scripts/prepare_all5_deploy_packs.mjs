#!/usr/bin/env node
/**
 * KTskill V3.3 全 5 站部署清冊與網域綁定腳本 (prepare_all5_deploy_packs.mjs)
 * - 為全部 5 站（hb21 / rf48 / te73 / cp92 / pf64）生成對稱部署清冊與「SKU -> 分類序號」對應表。
 * - 支援 --bind <store_id> <https://actual.shoppaas.com> 一鍵同步該站所有 JSON-LD、部落格、主題與 CSV 網域。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..").replace(/\\/g, "/");
const ROOT = `${REPO_ROOT}/v33-five-stores`;
const PLAN = JSON.parse(fs.readFileSync(`${REPO_ROOT}/catalog-planning/five_store_brand_rotation_plan.json`, "utf8"));
const BC = JSON.parse(fs.readFileSync(`${ROOT}/blogs_and_cats_manifest.json`, "utf8"));
const PACK_DIR = `${ROOT}/deploy_packs`;
fs.mkdirSync(PACK_DIR, { recursive: true });

const bindIdx = process.argv.indexOf("--bind");
if (bindIdx !== -1 && process.argv[bindIdx + 1] && process.argv[bindIdx + 2]) {
  const targetId = process.argv[bindIdx + 1];
  const newDomain = process.argv[bindIdx + 2].replace(/\/+$/, "");
  const pdpPath = `${ROOT}/pdp/${targetId}_pdp.json`;
  const pdp = JSON.parse(fs.readFileSync(pdpPath, "utf8"));
  const oldDomain = pdp.storeMeta.domain.replace(/\/+$/, "");
  if (oldDomain !== newDomain) {
    const replaceInFile = (fp) => {
      if (!fs.existsSync(fp)) return;
      const raw = fs.readFileSync(fp, "utf8");
      fs.writeFileSync(fp, raw.split(oldDomain).join(newDomain), "utf8");
    };
    replaceInFile(pdpPath);
    replaceInFile(`${ROOT}/blogs/${targetId}_blog.html`);
    replaceInFile(`${ROOT}/themes/${targetId}_head.html`);
    replaceInFile(`${ROOT}/themes/${targetId}_footer.html`);
    const cDir = `${ROOT}/categories/${targetId}`;
    if (fs.existsSync(cDir)) {
      for (const f of fs.readdirSync(cDir)) replaceInFile(path.join(cDir, f));
    }
    const csvDir = `${ROOT}/shopify_csv`;
    for (const f of fs.readdirSync(csvDir)) {
      if (f.startsWith(`${targetId}_`)) replaceInFile(path.join(csvDir, f));
    }
    console.log(`[DOMAIN BOUND] ${targetId}: ${oldDomain} -> ${newDomain}`);
  }
}

const summary = [];
for (const st of PLAN.stores) {
  const meta = st.storeMeta;
  const pdp = JSON.parse(fs.readFileSync(`${ROOT}/pdp/${meta.id}_pdp.json`, "utf8"));
  const cats = BC.categories[meta.id];
  const blog = BC.blogs[meta.id];
  const byCatIdx = {};
  const bySlug = {};

  for (const r of Object.values(pdp.bySid)) {
    const num = Number(r.categorySlug.replace(/^[^-]+-cat-/, ""));
    if (!byCatIdx[num]) byCatIdx[num] = { catIdx: num, catSlug: r.categorySlug, catName: r.categoryZhTW, slugs: [] };
    byCatIdx[num].slugs.push(r.slug);
    bySlug[r.slug] = { catIdx: num, catSlug: r.categorySlug, catName: r.categoryZhTW, title: r.title };
  }

  const csvDir = `${ROOT}/shopify_csv`;
  const csvParts = fs.readdirSync(csvDir)
    .filter(f => f.startsWith(`${meta.id}_shopify_part`))
    .sort()
    .map(f => `v33-five-stores/shopify_csv/${f}`);

  const pack = {
    storeId: meta.id,
    ns: meta.ns,
    domain: pdp.storeMeta.domain,
    brandMain: meta.brandMain,
    brandSub: meta.brandSub,
    seoTitle: `${meta.brandMain}｜${meta.brandSub}`,
    seoDesc: `${meta.brandMain}提供 ${st.catalog.length} 款台灣實拍規格評測、防買錯相容對照與 5V/1A 電氣安全指南。`,
    totalSkus: st.catalog.length,
    excludedBrandSeries: st.excludedBrandSeries,
    currency: "TWD",
    defaultLang: "繁體中文",
    shippingZone: "TW-SG-MY",
    codEnabled: true,
    blog: {
      title: blog.title,
      slug: blog.slug,
      htmlFile: `v33-five-stores/blogs/${meta.id}_blog.html`
    },
    theme: {
      headFile: `v33-five-stores/themes/${meta.id}_head.html`,
      footerFile: `v33-five-stores/themes/${meta.id}_footer.html`
    },
    shopifyCsvBatches: csvParts,
    categories: cats.map(c => ({
      idx: c.idx,
      name: c.name,
      slug: c.slug,
      expectedCount: (byCatIdx[c.idx]?.slugs || []).length,
      htmlFile: `v33-five-stores/categories/${meta.id}/${c.slug}.html`
    })),
    categoryAssignmentByIdx: byCatIdx,
    categoryAssignmentBySlug: bySlug
  };

  fs.writeFileSync(`${PACK_DIR}/${meta.id}_deploy_pack.json`, JSON.stringify(pack, null, 2), "utf8");
  summary.push({
    storeId: meta.id,
    brand: meta.brandMain,
    skus: st.catalog.length,
    csvBatches: csvParts.length,
    cats: cats.length,
    catCounts: pack.categories.map(c => c.expectedCount).join("/")
  });
}
console.table(summary);
