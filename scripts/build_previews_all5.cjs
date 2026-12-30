#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const repoRoot = path.resolve(__dirname, "..");
const root = path.join(repoRoot, "v33-five-stores");
const outDir = path.join(root, "previews");
fs.mkdirSync(outDir, { recursive: true });
const plan = JSON.parse(fs.readFileSync(path.join(repoRoot, "catalog-planning/five_store_brand_rotation_plan.json"), "utf8"));

for (const st of plan.stores) {
  const m = st.storeMeta;
  const head = fs.readFileSync(path.join(root, "themes", `${m.id}_head.html`), "utf8");
  let foot = fs.readFileSync(path.join(root, "themes", `${m.id}_footer.html`), "utf8");
  foot = foot.replace('if(p!=="/"&&p!=="/index.html")return;', 'if(false)return;');
  const html = `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${m.brandMain}｜${m.brandSub}（本地即時預覽）</title>
<style>body{margin:0}#shoppaas-section-header header{display:flex;align-items:center;justify-content:space-between;padding:12px 24px;max-width:1360px;margin:0 auto}#shoppaas-section-header nav.top-nav{display:flex;gap:22px;font-size:14px;font-weight:700}#shoppaas-section-header nav.top-nav a{color:#0b1221;text-decoration:none}</style>
${head}
</head>
<body>
<div id="shoppaas-section-header">
  <header>
    <a class="notranslate" href="/">${m.brandMain}</a>
    <nav class="top-nav"><a href="/">主頁</a><a href="/category">系列</a><a href="/product">全部商品</a></nav>
    <div style="font-size:13px;font-weight:800;color:#0b1221">繁體中文 ▾ &nbsp; 🛒 (0)</div>
  </header>
</div>
<div id="shoppaas-section-footer"><footer></footer></div>
${foot}
</body>
</html>`;
  const out = path.join(outDir, `${m.id}_preview.html`);
  fs.writeFileSync(out, html, "utf8");
  console.log("PREVIEW READY:", path.relative(repoRoot, out));
}
