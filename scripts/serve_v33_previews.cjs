#!/usr/bin/env node
const __path = require("path");
const __REPO_ROOT = __path.resolve(__dirname, "..").replace(/\\/g, "/");
/**
 * KTskill V3.3 站 2–5 本地可视化完整网站预览服务器 (http://localhost:8765)
 * 支持首页 (/store2../store5)、所有 517 款商品页 (/product/<slug>)、32 个分类页 (/category/<slug>.html)
 * 及 4 篇支柱博客 (/blog/a/<slug>.html) 真实网页渲染，不再显示源码！
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 8765;
const ROOT = `${__REPO_ROOT}/v33-five-stores`;
const PLAN = JSON.parse(fs.readFileSync(`${__REPO_ROOT}/catalog-planning/five_store_brand_rotation_plan.json`, "utf8"));
const BC = JSON.parse(fs.readFileSync(`${ROOT}/blogs_and_cats_manifest.json`, "utf8"));

const STORE_BY_KEY = {};
const STORE_BY_NS = {};
const PDP_BY_SLUG = {};
const CAT_BY_SLUG = {};
const BLOG_BY_SLUG = {};

for (const st of PLAN.stores) {
  const m = st.storeMeta;
  if (m.id === "store_01_hb21") continue;
  const num = m.storeIdx; // 2..5
  const head = fs.readFileSync(path.join(ROOT, "themes", `${m.id}_head.html`), "utf8");
  const foot = fs.readFileSync(path.join(ROOT, "themes", `${m.id}_footer.html`), "utf8");
  const pdp = JSON.parse(fs.readFileSync(path.join(ROOT, "pdp", `${m.id}_pdp.json`), "utf8"));
  const blogHtml = fs.readFileSync(path.join(ROOT, "blogs", `${m.id}_blog.html`), "utf8");
  const entry = { num, id: m.id, ns: m.ns, meta: m, head, foot, pdpList: Object.values(pdp.bySid), blog: BC.blogs[m.id], blogHtml, cats: BC.categories[m.id], excluded: st.excludedBrandSeries };
  STORE_BY_KEY[`store${num}`] = entry;
  STORE_BY_NS[m.ns] = entry;
  for (const r of entry.pdpList) PDP_BY_SLUG[r.slug] = { store: entry, rec: r };
  for (const c of entry.cats) CAT_BY_SLUG[c.slug] = { store: entry, cat: c, html: fs.readFileSync(c.htmlFile, "utf8") };
  BLOG_BY_SLUG[entry.blog.slug] = { store: entry, blog: entry.blog, html: blogHtml };
}

function wrapPage(store, title, bodyInner, isHome) {
  let foot = store.foot;
  if (isHome) foot = foot.replace('if(p!=="/"&&p!=="/index.html")return;', 'if(false)return;');
  else foot = foot.replace('if(p!=="/"&&p!=="/index.html")return;', 'if(true)return;');
  // Add a compact top preview switcher bar so user can jump between all 5 stores in 1 click!
  const switcher = `<div style="background:#111827;color:#e5e7eb;font-size:12px;padding:6px 14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;border-bottom:1px solid #374151">
    <strong style="color:#34d399">五站預覽切換：</strong>
    <a href="https://pelx.shoppaas.com/" target="_blank" style="color:#fbbf24;text-decoration:none;font-weight:800">站1 霧域加熱所 (線上實站 ↗)</a>
    <a href="/store2" style="color:${store.num === 2 ? "#34d399" : "#fff"};text-decoration:none;font-weight:800">站2 芯研注油倉 (131款)</a>
    <a href="/store3" style="color:${store.num === 3 ? "#34d399" : "#fff"};text-decoration:none;font-weight:800">站3 茶韻霧化誌 (126款)</a>
    <a href="/store4" style="color:${store.num === 4 ? "#34d399" : "#fff"};text-decoration:none;font-weight:800">站4 潮彈通配站 (133款)</a>
    <a href="/store5" style="color:${store.num === 5 ? "#34d399" : "#fff"};text-decoration:none;font-weight:800">站5 續航行旅社 (127款)</a>
  </div>`;
  return `<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{margin:0}#shoppaas-section-header header{display:flex;align-items:center;justify-content:space-between;padding:12px 24px;max-width:1360px;margin:0 auto}#shoppaas-section-header nav.top-nav{display:flex;gap:22px;font-size:14px;font-weight:700}#shoppaas-section-header nav.top-nav a{color:#0b1221;text-decoration:none}</style>
${store.head}</head><body>${switcher}
<div id="shoppaas-section-header"><header><a class="notranslate" href="/store${store.num}">${store.meta.brandMain}</a><nav class="top-nav"><a href="/store${store.num}">Home</a><a href="/category/${store.cats[0].slug}.html">Collections</a><a href="/blog/a/${store.blog.slug}.html">All products</a></nav><div style="font-size:13px;font-weight:800;color:#0b1221">繁體中文 ▾ &nbsp; 🛒 (0)</div></header></div>
${bodyInner}
<div id="shoppaas-section-footer"><footer></footer></div>${foot}</body></html>`;
}

function renderPortal() {
  const cards = [
    { name: "站 1｜霧域加熱所 (hb21)", count: "130 款（已上线实机站）", url: "https://pelx.shoppaas.com/", bg: "#F5C518", ink: "#0B1221", desc: "主推：加熱菸＋二回機全系 21/21｜剔除 Dotmod / 東京魔盒 / SPUMY" },
    { name: "站 2｜芯研注油倉 (rf48)", count: "131 款（本地完整预览）", url: "/store2", bg: "#10B981", ink: "#06281E", desc: "主推：Dotmod / VOOPOO / Uwell / 小蠻牛開放注油｜剔除全部 21 款加熱菸" },
    { name: "站 3｜茶韻霧化誌 (te73)", count: "126 款（本地完整预览）", url: "/store3", bg: "#3B1F14", ink: "#FEF3C7", desc: "主推：30mL 無糖茶韻丁鹽 22/22｜剔除大口數拋棄式 / 東京魔盒 / HiTASTE" },
    { name: "站 4｜潮彈通配站 (cp92)", count: "133 款（本地完整预览）", url: "/store4", bg: "#4B2E83", ink: "#FFFFFF", desc: "主推：SP2S / ILIA / LANA / KIS5 / RELX 多代換彈｜剔除 Dotmod / Fasoul / Ploom-GLO" },
    { name: "站 5｜續航行旅社 (pf64)", count: "127 款（本地完整预览）", url: "/store5", bg: "#EA580C", ink: "#FFFFFF", desc: "主推：大口數調壓拋棄式 / RELX 積木 / 東京魔盒｜剔除 VOOPOO-Uwell-Aspire / KIS5 / HiTASTE" }
  ];
  return `<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>台灣五站實景預覽總控台</title>
<style>body{margin:0;background:#0b1221;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC',sans-serif;padding:32px 20px}.wrap{max-width:1180px;margin:0 auto}h1{margin:0 0 8px;font-size:28px}.sub{color:#94a3b8;margin:0 0 26px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:18px}.card{border-radius:20px;padding:24px;text-decoration:none;display:flex;flex-direction:column;justify-content:space-between;min-height:175px;transition:transform .16s}.card:hover{transform:translateY(-3px)}.tag{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.18);font-size:12px;font-weight:800;width:fit-content}.card h2{margin:10px 0 8px;font-size:21px}.card p{margin:0 0 16px;font-size:13.5px;line-height:1.55;opacity:.92}.btn{display:inline-block;background:#0b1221;color:#34d399;padding:9px 16px;border-radius:999px;font-size:13px;font-weight:900;width:fit-content}</style></head><body><div class="wrap"><h1>台灣 KTskill V3.3 五站實景預覽總控台</h1><p class="sub">點擊任一卡片即可開啟該站完整視覺網頁（含全站首頁 Bento、互動工具、分類頁、商品詳情頁與支柱部落格）。</p><div class="grid">${cards.map(c => `<a class="card" href="${c.url}" style="background:${c.bg};color:${c.ink}"><div><span class="tag">${c.count}</span><h2>${c.name}</h2><p>${c.desc}</p></div><span class="btn">開啟完整網站預覽 →</span></a>`).join("")}</div></div></body></html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  res.setHeader("Content-Type", "text/html; charset=utf-8");

  if (urlPath === "/" || urlPath === "/index.html") {
    return res.end(renderPortal());
  }
  const mStore = urlPath.match(/^\/(store[2-5])\/?$/i);
  if (mStore && STORE_BY_KEY[mStore[1].toLowerCase()]) {
    const st = STORE_BY_KEY[mStore[1].toLowerCase()];
    return res.end(wrapPage(st, `${st.meta.brandMain}｜${st.meta.brandSub}`, "", true));
  }
  const mProd = urlPath.match(/^\/product\/([^/]+?)(?:\.html)?$/i);
  if (mProd && PDP_BY_SLUG[mProd[1]]) {
    const { store, rec } = PDP_BY_SLUG[mProd[1]];
    const hero = `<div style="max-width:960px;margin:24px auto;padding:0 16px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:26px;align-items:center;margin-bottom:26px;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:22px"><img src="${rec.mainImage}" alt="${rec.title}" style="width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;border-radius:12px"/><div><div style="font-size:12px;color:#64748b;font-weight:700">${rec.categoryZhTW} · ${rec.brand}</div><h1 style="margin:8px 0 12px;font-size:24px;line-height:1.3">${rec.title}</h1><div style="display:flex;align-items:baseline;gap:12px;margin-bottom:14px"><strong style="font-size:26px;color:#dc2626">NT$${rec.priceTwd}</strong><del style="color:#94a3b8">NT$${rec.origPriceTwd}</del><span style="background:#fef2f2;color:#dc2626;font-size:12px;font-weight:800;padding:3px 9px;border-radius:999px">節省 NT$${rec.origPriceTwd - rec.priceTwd}</span></div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">${(rec.variants || []).map(v => `<span style="border:1.5px solid #0b1221;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:700">${v}</span>`).join("")}</div><div style="display:flex;gap:10px"><button style="flex:1;background:#ea580c;color:#fff;border:0;border-radius:999px;padding:12px;font-weight:900;font-size:14px">添加購物車 · NT$${rec.priceTwd}</button><button style="flex:1;background:#fff;color:#ea580c;border:2px solid #ea580c;border-radius:999px;padding:12px;font-weight:900;font-size:14px">立即購買</button></div></div></div>${rec.bodyHtml}</div>`;
    return res.end(wrapPage(store, `${rec.title}｜${store.meta.brandMain}`, hero, false));
  }
  const mCat = urlPath.match(/^\/category\/([^/]+?)(?:\.html)?$/i);
  if (mCat && CAT_BY_SLUG[mCat[1]]) {
    const { store, cat, html } = CAT_BY_SLUG[mCat[1]];
    const items = store.pdpList.filter(r => r.categorySlug === cat.slug);
    const grid = `<div style="max-width:1280px;margin:20px auto;padding:0 18px"><h1 style="font-size:26px;font-weight:900;margin:0 0 12px">${cat.name}（${items.length} 款現貨）</h1>${html}<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin:22px 0">${items.map(r => `<a href="/product/${r.slug}" style="border:2px solid #e2e8f0;border-radius:16px;padding:12px;background:#fff;text-decoration:none;color:#0b1221;display:block"><img src="${r.mainImage}" alt="${r.title}" style="width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;border-radius:10px"/><div style="font-size:11px;color:#64748b;margin-top:8px">${r.brand}</div><div style="font-size:14px;font-weight:800;margin:4px 0 8px;line-height:1.35">${r.baseName}</div><strong style="font-size:16px;color:#dc2626">NT$${r.priceTwd}</strong></a>`).join("")}</div></div>`;
    return res.end(wrapPage(store, `${cat.name}｜${store.meta.brandMain}`, grid, false));
  }
  const mBlog = urlPath.match(/^\/blog\/a\/([^/]+?)(?:\.html)?$/i);
  if (mBlog && BLOG_BY_SLUG[mBlog[1]]) {
    const { store, blog, html } = BLOG_BY_SLUG[mBlog[1]];
    return res.end(wrapPage(store, `${blog.title}｜${store.meta.brandMain}`, `<div style="padding:20px 16px">${html}</div>`, false));
  }

  res.statusCode = 404;
  res.end(renderPortal());
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`V3.3 Five-Store Live Preview Server listening at http://localhost:${PORT}/`);
});
