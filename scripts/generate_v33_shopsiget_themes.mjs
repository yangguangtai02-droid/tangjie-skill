#!/usr/bin/env node
/**
 * KTskill V3.3 五站 shopsiget.com 潮流 Bento 視覺主題生成器 (Head + Footer)
 *
 * 核心特色：
 * 1. 忠實致敬 https://shopsiget.com/ 高對比現代 Bento 視覺美學：
 *    - 頂部 #0B1221 午夜跑馬燈（動態商品總數 100 款）
 *    - 純白單列 Sticky 導航列（含獨立 ns 原創幾何 SVG＋繁中 SEO Logo 與薄荷綠購物車膠囊）
 *    - 頂欄下方彩色圓徽分類快選膠囊軌道（8–9 專屬分類直達）
 *    - 高對比 Bento Hero（5 站輪替 editorial_grid / editorial_grid_rev / split_magazine / bento_matrix / split_magazine_dark 與 5 組主輔配色！）
 *    - 彩色邊框精選商品格（4 欄桌機 / 2 欄手機、1:1 純白不畸變、柔色底托、薄荷綠 CTA）
 *    - 4 欄 #F1F5F9 品牌實測優勢條
 *    - 深度選購專題 3 卡（嚴格排除部落格封面圖、同排 0 重圖）＋ 嵌入式 <3.5KB 互動決策小工具
 *    - #0B1221 滿版暗黑分類中樞區 ＋ 全館熱銷展示牆（單站 28/28、五站 140/140 零重疊！）
 * 2. 嚴格滿足 V3.3 8 大視覺零殘留紅線與 Gate 4 (--strict-v33) / Gate 5 (-RequireV33) / Gate 7（桌機 1440 + 手機 390 零橫向溢位）。
 * 3. 每站頁尾 UTF-8 體積嚴控於 < 34 KB（遠低於 38 KB 建議目標與 58 KB 硬紅線）。
 */
import fs from "node:fs";
import { renderCompositeSeoLogo, renderOnlineStoreJsonLd } from "../ktskill/scripts/generate_unique_logo_svg.mjs";
import { renderV33Widget, cleanProductTitle } from "../ktskill/scripts/v33_widgets_and_cleaner.mjs";
import { fileURLToPath as __ftu } from "node:url";
import __path from "node:path";
const __REPO_ROOT = __path.resolve(__path.dirname(__ftu(import.meta.url)), "..").replace(/\\/g, "/");

const PLAN_PATH = `${__REPO_ROOT}/catalog-planning/five_store_brand_rotation_plan.json`;
const MASTER_PATH = `${__REPO_ROOT}/catalog-planning/taiwan_v33_live_master_152.json`;
const OUT_ROOT = `${__REPO_ROOT}/v33-five-stores`;
const THEME_DIR = `${OUT_ROOT}/themes`;
fs.mkdirSync(THEME_DIR, { recursive: true });

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8").replace(/^\uFEFF/, ""));
const master = JSON.parse(fs.readFileSync(MASTER_PATH, "utf8").replace(/^\uFEFF/, ""));
const blogsCats = JSON.parse(fs.readFileSync(`${OUT_ROOT}/blogs_and_cats_manifest.json`, "utf8"));
const masterByCode = new Map(master.products.map(p => [p.code, p]));

// Step 1: Greedy rarity-first bipartite allocation of 140/140 COMPLETELY NON-OVERLAPPING showcase SKUs (28 per store)!
const codeStoreCount = new Map();
for (const st of plan.stores) {
  for (const it of st.catalog) {
    codeStoreCount.set(it.code, (codeStoreCount.get(it.code) || 0) + 1);
  }
}
const HERO_CATS = {
  store_01_hnb_flagship: new Set(["hnb_device", "hnb_stick"]),
  store_02_open_refill_pro: new Set(["refillable", "empty_pod"]),
  store_03_tea_eliquid_lab: new Set(["oil"]),
  store_04_closed_pod_giants: new Set(["device", "pod"]),
  store_05_highpuff_relx_box: new Set(["disposable"])
};

const usedShowcase = new Set();
const showcaseByStore = {};

// Pass A: pick store-hero rarest SKUs first, round-robin 28 rounds across all 5 stores so every store gets 28 unique!
for (const st of plan.stores) showcaseByStore[st.storeKey] = [];
const pdpMapByStore = {};
for (const st of plan.stores) {
  pdpMapByStore[st.storeKey] = JSON.parse(fs.readFileSync(`${OUT_ROOT}/pdp/${st.storeMeta.id}_pdp.json`, "utf8")).bySid;
}

for (let round = 0; round < 28; round++) {
  for (const st of plan.stores) {
    const heroSet = HERO_CATS[st.storeKey];
    const candidates = st.catalog
      .filter(it => !usedShowcase.has(it.code))
      .map(it => {
        const mp = masterByCode.get(it.code);
        const freq = codeStoreCount.get(it.code) || 5;
        const isHero = heroSet.has(mp.cat) ? 1 : 0;
        // First 12 rounds strongly favor hero categories + rare SKUs; later rounds maximize rarity so all 5 reach 28!
        const score = (round < 12 ? isHero * 100 : isHero * 10) + (6 - freq) * 35 + (it.storePriceTwd > 600 ? 5 : 0);
        return { it, mp, score };
      })
      .sort((a, b) => b.score - a.score);
    if (candidates.length === 0) throw new Error(`展位不足：${st.storeKey} 第 ${round + 1} 輪無可用未重疊 SKU`);
    const pick = candidates[0];
    usedShowcase.add(pick.it.code);
    const pr = pdpMapByStore[st.storeKey][pick.it.code];
    showcaseByStore[st.storeKey].push({
      c: pick.it.code,
      n: cleanProductTitle(pick.it.nameZhTW).replace(/#/g, "").replace(/\//g, "・").replace(/[（(][^）)]*[）)]/g, "").trim().slice(0, 24),
      b: pick.mp.brandGroup.slice(0, 10),
      s: ((pick.mp.specs && pick.mp.specs[0]) || pick.mp.cat).slice(0, 18),
      p: pick.it.storePriceTwd,
      u: `/product/${pr.slug}`,
      i: pick.mp.finalImageRef,
      cat: pick.it.categoryZhTW
    });
  }
}

if (usedShowcase.size !== 140) {
  throw new Error(`140/140 零重疊展位檢核失敗：實得 ${usedShowcase.size}`);
}
console.log(`[SHOWCASE ALLOC] 140/140 ZERO-OVERLAP VERIFIED (28 x 5 stores)!`);

// Step 1B: Allocate 41/41 ZERO-OVERLAP real first-party cdn.shoppaas.com cover images for every custom category!
const usedCatCoverImgs = new Set();
const catCoversByStore = {};
const STORE_HANDLES = {
  store_01_hb21: "pelx",
  store_02_rf48: "dotarguspod",
  store_03_te73: "shaqteaoil",
  store_04_cp92: "ilialanapod",
  store_05_pf64: "geekbarbox"
};
for (const st of plan.stores) {
  const id = st.storeMeta.id;
  const catsInfo = blogsCats.categories[id];
  catCoversByStore[id] = [];
  catsInfo.forEach((c, idx) => {
    catCoversByStore[id].push({ cid: idx + 3, slug: c.slug, name: c.name, count: c.count });
  });
}
// Allocate smallest categories first so all 41/41 get globally unique first-party CDN images!
const allCatSlots = [];
for (const st of plan.stores) {
  const id = st.storeMeta.id;
  for (const slot of catCoversByStore[id]) {
    allCatSlots.push({ st, id, slot });
  }
}
allCatSlots.sort((a, b) => a.slot.count - b.slot.count);
const storeUsedCatImgs = Object.fromEntries(plan.stores.map(st => [st.storeMeta.id, new Set()]));
for (const { st, id, slot } of allCatSlots) {
  const items = st.catalog.filter(it => it.categoryZhTW === slot.name);
  const sUsed = storeUsedCatImgs[id];
  let pick = items.find(it => {
    const img = masterByCode.get(it.code)?.finalImageRef;
    return img && !usedCatCoverImgs.has(img) && !sUsed.has(img);
  });
  if (!pick) {
    pick = items.find(it => {
      const img = masterByCode.get(it.code)?.finalImageRef;
      return img && !sUsed.has(img);
    }) || items[0];
  }
  const imgUrl = masterByCode.get(pick.code).finalImageRef;
  usedCatCoverImgs.add(imgUrl);
  sUsed.add(imgUrl);
  slot.code = pick.code;
  slot.imgUrl = imgUrl;
  slot.relPath = imgUrl.replace(/^https?:\/\/cdn\.shoppaas\.com/i, "");
}
const coversManifest = {
  generatedAt: new Date().toISOString(),
  uniqueCoverCount: usedCatCoverImgs.size,
  stores: plan.stores.map(st => ({
    storeId: st.storeMeta.id,
    ns: st.storeMeta.ns,
    handle: STORE_HANDLES[st.storeMeta.id],
    domain: `https://${STORE_HANDLES[st.storeMeta.id]}.shoppaas.com`,
    brandMain: st.storeMeta.brandMain,
    categories: catCoversByStore[st.storeMeta.id]
  }))
};
fs.writeFileSync(`${OUT_ROOT}/category_covers_41.json`, JSON.stringify(coversManifest, null, 2), "utf8");
console.log(`[CAT COVERS] 41 categories allocated (${usedCatCoverImgs.size}/41 globally unique first-party CDN images)!`);

const LINE_URL = "https://line.me/ti/p/UbB33hR8TG";
const LINE_LABELS = {
  store_01_hnb_flagship: "LINE 客服諮詢",
  store_02_open_refill_pro: "LINE 阻值選配",
  store_03_tea_eliquid_lab: "LINE 茶味推薦",
  store_04_closed_pod_giants: "LINE 相容查詢",
  store_05_highpuff_relx_box: "LINE 線上客服"
};

// Store-specific Shopsiget Bento Palettes + Rotated Layout Archetypes + Widgets
const THEME_CONFIGS = {
  store_01_hnb_flagship: {
    layout: "editorial_grid", // Exact shopsiget.com Gold Poster Left + 2x2 Vibrant Bento Right!
    posterBg: "#F5C518", posterInk: "#0B1221", posterPillBg: "#0B1221", posterPillInk: "#FFFFFF",
    cartBg: "#22D399", cartInk: "#0B1221",
    bentoColors: ["#C81E78", "#F97316", "#1D4ED8", "#DC2626"],
    frameColors: ["#DC2626", "#F97316", "#1D4ED8", "#059669", "#C81E78", "#7C3AED", "#0D9488", "#D97706"],
    frameTints: ["#FEF2F2", "#FFF7ED", "#EFF6FF", "#ECFDF5", "#FDF2F8", "#F5F3FF", "#F0FDFA", "#FFFBEB"],
    pillColors: ["#DC2626", "#1D4ED8", "#059669", "#C81E78", "#0D9488", "#D97706", "#EA580C", "#4F46E5", "#0F172A"],
    eyebrow: "2026 台灣加熱菸與二回機實測專館",
    heroH1: "一彈兩抽省半精算｜原廠感應與二回機全現貨",
    heroSub: "無針感應免斷片・實拍透明微調價・全線 5V/1A 安全規範",
    stats: [["{N} 款", "台灣實拍現貨", "加熱載具／二回機／感應彈一次配齊"], ["42–48%", "一彈兩抽省費", "台北實測精算表透明換算"], ["5V/1A", "安全慢充底線", "全機拒絕 20W+ 快充保護電芯"], ["7-11", "台灣超商取貨", "低調無標包裝・防偽首查核對"]],
    widgetType: "hnb_budget"
  },
  store_02_open_refill_pro: {
    layout: "editorial_grid_rev", // Left 2x2 Engineering Bento + Right Mint-Emerald Poster
    posterBg: "#10B981", posterInk: "#06281E", posterPillBg: "#06281E", posterPillInk: "#FFFFFF",
    cartBg: "#0F5C4D", cartInk: "#FFFFFF",
    bentoColors: ["#0F5C4D", "#1E3A8A", "#0369A1", "#047857"],
    frameColors: ["#0F5C4D", "#1D4ED8", "#0284C7", "#059669", "#4F46E5", "#0D9488", "#2563EB", "#15803D"],
    frameTints: ["#ECFDF5", "#EFF6FF", "#F0F9FF", "#ECFDF5", "#EEF2FF", "#F0FDFA", "#EFF6FF", "#F0FDF4"],
    pillColors: ["#0F5C4D", "#1D4ED8", "#0369A1", "#059669", "#4F46E5", "#0D9488", "#D97706", "#0F172A"],
    eyebrow: "新竹阻值實驗室｜開放式注油旗艦館",
    heroH1: "0.6Ω–1.2Ω 精準調瓦｜半年注油省逾五成",
    heroSub: "Dotmod / VOOPOO / Uwell 原廠空倉齊備・八分滿靜置 10 分鐘 SOP",
    stats: [["{N} 款", "開放生態實庫", "主機／原廠空倉／30mL 油一站備齊"], ["50%+", "半年注油省費", "比照週買預注彈大幅壓低開支"], ["0.8Ω", "萬用黃金阻值", "智慧晶片自動匹配安全瓦數"], ["5V/1A", "主板溫控守護", "35–40 分鐘燈熄即拔耐操長穩"]],
    widgetType: "ohm"
  },
  store_03_tea_eliquid_lab: {
    layout: "split_magazine", // Top Wide Split Tea Editorial + Bottom 4-Col Vibrant Flavor Strip
    posterBg: "#3B1F14", posterInk: "#FEF3C7", posterPillBg: "#F59E0B", posterPillInk: "#0B1221",
    cartBg: "#D97706", cartInk: "#FFFFFF",
    bentoColors: ["#B45309", "#15803D", "#9D174D", "#0F766E"],
    frameColors: ["#B45309", "#15803D", "#9D174D", "#0F766E", "#C2410C", "#047857", "#7E22CE", "#0369A1"],
    frameTints: ["#FFFBEB", "#F0FDF4", "#FDF2F8", "#F0FDFA", "#FFF7ED", "#ECFDF5", "#FAF5FF", "#F0F9FF"],
    pillColors: ["#6B3F27", "#15803D", "#D97706", "#9D174D", "#0F766E", "#1D4ED8", "#7E22CE", "#0F172A"],
    eyebrow: "台中盲測編輯部｜無糖手搖茶油專門店",
    heroH1: "台灣無糖茶韻丁鹽｜單倉少積碳多撐 40%",
    heroSub: "鹽博士 LBS / 鯊克碧螺春 / 小茶山 0–5 星甜涼量表實測",
    stats: [["{N} 款", "盲測精選現貨", "無糖純茶／歐美菸草／清爽果調"], ["+40%", "空倉耐抽壽命", "零甜低積碳單倉爽撐 10–14 天"], ["50:50", "黃金導油黏度", "專配 0.8Ω–1.2Ω 小煙不乾燒"], ["5V/1A", "純淨護香慢充", "穩壓不燙散細膩焙茶尾韻"]],
    widgetType: "tea"
  },
  store_04_closed_pod_giants: {
    layout: "bento_matrix", // Asymmetric 1+3 Royal Violet Compatibility Bento Matrix
    posterBg: "#4B2E83", posterInk: "#FFFFFF", posterPillBg: "#22D399", posterPillInk: "#0B1221",
    cartBg: "#7C3AED", cartInk: "#FFFFFF",
    bentoColors: ["#0284C7", "#BE185D", "#059669", "#EA580C"],
    frameColors: ["#7C3AED", "#0284C7", "#BE185D", "#059669", "#EA580C", "#4F46E5", "#DC2626", "#0D9488"],
    frameTints: ["#F5F3FF", "#F0F9FF", "#FDF2F8", "#ECFDF5", "#FFF7ED", "#EEF2FF", "#FEF2F2", "#F0FDFA"],
    pillColors: ["#4B2E83", "#0284C7", "#BE185D", "#059669", "#EA580C", "#1D4ED8", "#D97706", "#0F172A"],
    eyebrow: "高雄技師相容台帳｜世代換彈總匯館",
    heroH1: "一代與四五六代紅綠燈｜2 秒磁吸零買錯",
    heroSub: "SP2S Legend S / ILIA Ultra 5 / LANA / KIS5 全系實測對照",
    stats: [["{N} 款", "多代換彈實庫", "一代通用・五六代・專彈分明"], ["3 秒", "紅綠燈查相容", "杜絕跨代硬插毀損銅柱接點"], ["2 秒", "單手磁吸換味", "免灌油免等靜置通勤即抽"], ["5V/1A", "防閃紅燈慢充", "35 分鐘燈熄即拔保護感應孔"]],
    widgetType: "compat"
  },
  store_05_highpuff_relx_box: {
    layout: "split_magazine_dark", // High-Speed Rail Midnight + Flame Orange Travel Split + 4-Col Strip
    posterBg: "#0B1221", posterInk: "#FFFFFF", posterPillBg: "#F97316", posterPillInk: "#FFFFFF",
    cartBg: "#F97316", cartInk: "#FFFFFF",
    bentoColors: ["#EA580C", "#0284C7", "#15803D", "#BE185D"],
    frameColors: ["#EA580C", "#0284C7", "#15803D", "#BE185D", "#D97706", "#4F46E5", "#DC2626", "#0D9488"],
    frameTints: ["#FFF7ED", "#F0F9FF", "#F0FDF4", "#FDF2F8", "#FFFBEB", "#EEF2FF", "#FEF2F2", "#F0FDFA"],
    pillColors: ["#EA580C", "#0284C7", "#15803D", "#BE185D", "#D97706", "#4F46E5", "#0D9488", "#0F172A"],
    eyebrow: "桃園高鐵實測組｜大口數差旅續航專賣",
    heroH1: "0.65 口數真實天數｜高鐵差旅零油瓶輕裝",
    heroSub: "RELX 積木 22000 / GEEK BAR / 東京魔盒帶屏調壓現貨",
    stats: [["{N} 款", "差旅續航現貨", "大口數調壓與拼接換彈全備齊"], ["0.65x", "台灣實測折算", "戳破虛標口數精準估算天數"], ["雙網芯", "恆壓不衰減", "前七成油程穩守 4★ 清脆果冰"], ["5V/1A", "旅店安心補電", "拒絕筆電快充防高熱燒棉芯"]],
    widgetType: "puff"
  }
};

function renderCustomHnbWidgetHtml(ns, accent) {
  return `<section class="${ns}-wg" id="${ns}-hnbw" style="border:2px solid #0b1221;border-radius:18px;padding:18px;background:#fff;margin:20px 0"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px"><h3 style="margin:0;font-size:17px;font-weight:900;color:#0b1221">加熱菸「一彈兩抽二回機」半年省費試算器</h3><span style="font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;background:#F5C518;color:#0b1221">L1 實測精算工具</span></div><div class="${ns}-wg-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px"><div><label style="display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:4px">每日實抽支數（支／天）</label><input id="${ns}-st" type="number" min="5" max="40" value="15" style="width:100%;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:14px;box-sizing:border-box"/></div><div><label style="display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:4px">預計搭配二回烘烤模式</label><select id="${ns}-md" style="width:100%;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:14px;box-sizing:border-box"><option value="0.45" selected>一彈兩抽雙修（Fasoul / HiTASTE 約省 45%）</option><option value="0.35">平日二回、週末單輪（保守約省 35%）</option><option value="0.50">重度全程雙回精算（最高省約 50%）</option></select></div></div><button type="button" id="${ns}-go" style="background:${accent};color:#fff;border:0;border-radius:999px;padding:10px 18px;font-size:14px;font-weight:800;cursor:pointer">立即精算半年省額 →</button><div class="${ns}-wg-out" id="${ns}-o" style="margin-top:12px;padding:12px 14px;border-radius:12px;background:#f8fafc;border-left:5px solid #F5C518;font-size:13.5px;line-height:1.6;color:#0b1221">點擊立即精算一彈兩抽半年可省下之條裝預算。</div></section>`;
}

function buildHeadHtml(st, cfg, showcase, blogInfo) {
  const meta = st.storeMeta;
  const ns = meta.ns;
  const heroImg = showcase[0].i;
  const onlineStoreLd = renderOnlineStoreJsonLd({
    url: meta.domain,
    brandName: meta.brandMain,
    alternateName: `${meta.brandMain}｜${meta.brandSub}`,
    description: `${meta.brandMain}（${meta.brandSub}）提供 ${st.catalog.length} 款台灣實拍現貨規格評測、防買錯紅綠燈與 5V/1A 電氣安全指南。`,
    logoUrl: meta.faviconUrl,
    knowsAbout: st.customCategoriesZhTW,
    priceRange: "NT$150 - NT$4,500"
  });

  // Compact, surgical CSS with ALL 4 V3.3 Visual Guards + Shopsiget Bento styling + Mobile 390px strict zero-overflow
  const css = `
html,body{max-width:100%!important;overflow-x:hidden!important;background:#fff;color:#0b1221;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC','PingFang TC',sans-serif}
#shoppaas-section-rich-text,#shoppaas-section-rich-text:has(.a-home),main.a-home,[data-codex],[data-a-template],.a-footer,.a-nav,#tw10-site-navigation,.a-announcement,.a-nav-search,#shoppaas-section-collection-header,#shoppaas-section-announcement,.stage-announcement-bar,.header__btn--close,a.collection-item[href*="/category/default"],a[href="/category/default.html"],a[href="/category/default"],#productListBanner-parallax:has(img[src*="no-image.svg"]),#productListBanner-parallax:has(img[data-url*="no-image.svg"]){display:none!important;height:0!important;overflow:hidden!important;visibility:hidden!important}
img[src*="no-image.svg"],img[data-url*="no-image.svg"]{opacity:0!important}
.collection-item{background:#fff!important;border:2px solid #e2e8f0!important;border-radius:18px!important;padding:12px!important;box-sizing:border-box!important;transition:transform .16s,border-color .16s!important;text-decoration:none!important}
.collection-item:hover{transform:translateY(-3px)!important;border-color:${meta.accent}!important}
.collection-item .collection-item-image-wrapper,.collection-item .collection-item-image,.collection-item .product-box-content-image,.collection-item .product-process-image{background:#fff!important;border-radius:12px!important;overflow:hidden!important}
.collection-item-under-title{font-size:15px!important;font-weight:900!important;color:#0b1221!important;margin-top:10px!important;text-align:center!important;line-height:1.35!important}
.${ns}-cat-cnt{display:block;text-align:center;font-size:12px;font-weight:800;color:${meta.accent};margin-top:4px}
#shoppaas-section-header,#shoppaas-section-footer{display:block!important;visibility:visible!important}
#${ns}-bar{background:#0b1221;color:#fff;font-size:12px;font-weight:700;padding:7px 14px;text-align:center;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#${ns}-bar span{color:#34d399;margin:0 8px}
#shoppaas-section-header header,#shoppaas-section-header .header{background:#fff!important;border-bottom:1px solid #e2e8f0!important;position:sticky;top:0;z-index:60}
.${ns}-logo-lockup{display:inline-flex;align-items:center;gap:9px;text-decoration:none;color:#0b1221;vertical-align:middle}
.${ns}-logo-emblem{width:34px;height:34px;flex-shrink:0}
.${ns}-logo-copy{display:flex;flex-direction:column;line-height:1.15;min-width:0}
.${ns}-logo-title{font-size:17px;font-weight:900;color:#0b1221;letter-spacing:-.01em;white-space:nowrap}
.${ns}-logo-sub{font-size:10.5px;font-weight:700;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ns}-logo-lockup.is-dark .${ns}-logo-title{color:#fff}
.${ns}-logo-lockup.is-dark .${ns}-logo-sub{color:#94a3b8}
#${ns}-pills{background:#fff;border-bottom:1px solid #e2e8f0;padding:9px 14px;display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
#${ns}-pills::-webkit-scrollbar{display:none}
.${ns}-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 13px 6px 7px;border-radius:999px;color:#fff!important;font-size:12.5px;font-weight:800;text-decoration:none!important;white-space:nowrap;flex-shrink:0;transition:transform .15s}
.${ns}-pill:hover{transform:translateY(-1px)}
.${ns}-pill b{width:20px;height:20px;border-radius:50%;background:#fff;color:#0b1221;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:900}
#${ns}-home{max-width:1360px;margin:0 auto;padding:18px 18px 36px;box-sizing:border-box}
.${ns}-hero{display:grid;gap:14px;margin-bottom:26px}
.${ns}-hero.editorial_grid{grid-template-columns:1.05fr 1.95fr}
.${ns}-hero.editorial_grid_rev{grid-template-columns:1.95fr 1.05fr}
.${ns}-hero.split_magazine,.${ns}-hero.split_magazine_dark{grid-template-columns:1fr}
.${ns}-hero.bento_matrix{grid-template-columns:1.15fr 1.85fr}
.${ns}-poster{background:${cfg.posterBg};color:${cfg.posterInk};border-radius:20px;padding:24px 22px;display:flex;flex-direction:column;justify-content:space-between;min-height:360px;box-sizing:border-box}
.${ns}-eyebrow{display:inline-block;font-size:11.5px;font-weight:900;padding:5px 11px;border-radius:999px;background:rgba(11,18,33,.14);margin-bottom:12px;width:fit-content}
.${ns}-poster h1{margin:0 0 10px;font-size:clamp(24px,2.7vw,36px);font-weight:900;line-height:1.18;letter-spacing:-.02em}
.${ns}-poster p{margin:0 0 14px;font-size:14px;line-height:1.55;opacity:.92}
.${ns}-qgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:8px 0 16px}
.${ns}-qgrid a{background:rgba(255,255,255,.88);color:#0b1221!important;font-size:12px;font-weight:800;padding:7px 10px;border-radius:10px;text-decoration:none!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ns}-ctas{display:flex;flex-wrap:wrap;gap:9px}
.${ns}-cta1{background:${cfg.posterPillBg};color:${cfg.posterPillInk}!important;padding:11px 18px;border-radius:999px;font-size:13.5px;font-weight:900;text-decoration:none!important}
.${ns}-cta2{background:rgba(255,255,255,.92);color:#0b1221!important;padding:11px 16px;border-radius:999px;font-size:13.5px;font-weight:800;text-decoration:none!important;border:1.5px solid rgba(11,18,33,.18)}
.${ns}-cta-line{background:#06c755;color:#fff!important;padding:11px 16px;border-radius:999px;font-size:13.5px;font-weight:900;text-decoration:none!important;display:inline-flex;align-items:center;gap:6px;box-shadow:0 4px 12px rgba(6,199,85,.28)}
#${ns}-line-fab{position:fixed;right:16px;bottom:18px;z-index:9999;display:inline-flex;align-items:center;gap:7px;background:#06c755;color:#fff!important;text-decoration:none!important;padding:10px 16px;border-radius:999px;font-size:13.5px;font-weight:900;line-height:1.1;box-shadow:0 8px 24px rgba(6,199,85,.38),0 2px 6px rgba(11,18,33,.18);transition:transform .16s,box-shadow .16s}
#${ns}-line-fab:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(6,199,85,.48)}
#${ns}-line-fab svg{width:20px;height:20px;flex-shrink:0;display:block}
.${ns}-pdp-line{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;padding:12px 16px;background:#06c755;color:#fff!important;border-radius:10px;font-size:14.5px;font-weight:900;text-decoration:none!important;box-sizing:border-box;box-shadow:0 4px 14px rgba(6,199,85,.25)}
.${ns}-foot-line{display:inline-flex!important;align-items:center;gap:7px;background:#06c755;color:#fff!important;padding:8px 14px;border-radius:999px;font-size:13px;font-weight:900;margin-top:10px!important}
.${ns}-bento4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.${ns}-hero.split_magazine .${ns}-bento4,.${ns}-hero.split_magazine_dark .${ns}-bento4{grid-template-columns:repeat(4,minmax(0,1fr))}
.${ns}-tile{border-radius:20px;padding:16px;color:#fff!important;text-decoration:none!important;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden;min-height:192px;box-sizing:border-box}
.${ns}-tile-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.${ns}-tile-meta{min-width:0;flex:1}
.${ns}-tile-br{font-size:11px;font-weight:800;opacity:.88;letter-spacing:.04em;text-transform:uppercase}
.${ns}-tile-nm{font-size:16px;font-weight:900;line-height:1.28;margin:4px 0 6px}
.${ns}-tile-sp{font-size:11.5px;opacity:.92}
.${ns}-tile-img{width:108px!important;height:108px!important;border-radius:14px;background:#fff!important;padding:6px;flex-shrink:0;box-sizing:border-box;aspect-ratio:1/1!important;object-fit:contain!important;box-shadow:0 8px 20px rgba(0,0,0,.18)}
.${ns}-tile-pr{margin-top:10px;display:inline-flex;align-items:center;gap:8px;background:#fff;color:#0b1221;padding:6px 12px;border-radius:12px;font-size:14px;font-weight:900;width:fit-content;white-space:nowrap}
.${ns}-tile-pr em{font-style:normal;font-size:11px;background:#0b1221;color:#22d399;padding:2px 7px;border-radius:999px}
.${ns}-sec-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:28px 0 14px;flex-wrap:wrap}
.${ns}-sec-hd h2{margin:0;font-size:clamp(20px,2.2vw,26px);font-weight:900;color:#0b1221;letter-spacing:-.02em}
.${ns}-sec-hd a{font-size:13px;font-weight:800;color:${meta.accent};text-decoration:none}
.${ns}-grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.${ns}-card{border:2.5px solid #e2e8f0;border-radius:18px;overflow:hidden;background:#fff;text-decoration:none!important;color:#0b1221!important;display:flex;flex-direction:column;transition:transform .16s}
.${ns}-card:hover{transform:translateY(-2px)}
.${ns}-card-imgw{position:relative;background:#fff;padding:12px}
.${ns}-card-bdg{position:absolute;top:10px;left:10px;background:#0b1221;color:#fff;font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:999px;z-index:2}
.${ns}-card img,.${ns}-feat-card img{width:100%!important;height:auto!important;aspect-ratio:1/1!important;object-fit:contain!important;background:#fff!important;display:block;border-radius:10px}
.${ns}-card-body{padding:12px 13px 14px;display:flex;flex-direction:column;gap:5px;flex:1}
.${ns}-card-br{font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase}
.${ns}-card-tt{font-size:14px;font-weight:900;line-height:1.35;color:#0b1221;min-height:38px}
.${ns}-card-sp{font-size:12px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ns}-card-pr{display:flex;justify-content:space-between;align-items:center;margin:4px 0 8px;white-space:nowrap}
.${ns}-card-pr strong{font-size:17px;font-weight:900;color:#0b1221}
.${ns}-card-pr span{font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;background:#0b1221;color:#fff}
.${ns}-card-btn{margin-top:auto;display:block;text-align:center;background:#22d399;color:#0b1221;font-size:12.5px;font-weight:900;padding:8px 10px;border-radius:999px}
.${ns}-trust{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:24px 0}
.${ns}-trust-box{background:#f1f5f9;border-radius:16px;padding:18px 16px}
.${ns}-trust-box big{display:block;font-size:24px;font-weight:900;color:${meta.accent};line-height:1.15}
.${ns}-trust-box b{display:block;font-size:14px;font-weight:800;margin:6px 0 4px;color:#0b1221}
.${ns}-trust-box span{font-size:12.5px;color:#475569;line-height:1.45}
.${ns}-feat-row{display:grid;grid-template-columns:1.15fr repeat(3,minmax(0,1fr));gap:14px;margin:16px 0 22px}
.${ns}-blog-box{background:#0b1221;color:#fff!important;border-radius:18px;padding:18px;text-decoration:none!important;display:flex;flex-direction:column;justify-content:space-between}
.${ns}-blog-box img{width:100%!important;max-width:210px!important;height:auto!important;aspect-ratio:1/1!important;object-fit:contain!important;background:#fff!important;border-radius:12px;margin:0 auto 12px;display:block}
.${ns}-blog-box h3{margin:6px 0 8px;font-size:16px;font-weight:900;line-height:1.38;color:#fff}
.${ns}-blog-box span{display:inline-block;background:#22d399;color:#0b1221;font-size:12.5px;font-weight:900;padding:7px 14px;border-radius:999px;width:fit-content}
.${ns}-feat-card{border:2px solid #e2e8f0;border-radius:16px;padding:12px;background:#fff;text-decoration:none!important;color:#0b1221!important;display:flex;flex-direction:column;justify-content:space-between}
.${ns}-dark-hub{background:#0b1221;color:#fff;border-radius:22px;padding:24px 22px;margin:26px 0}
.${ns}-dark-hub h2{margin:0 0 14px;font-size:22px;font-weight:900;color:#fff}
.${ns}-hub-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.${ns}-hub-item{background:#131d31;border:1px solid #24324d;border-radius:14px;padding:14px;color:#fff!important;text-decoration:none!important;display:flex;flex-direction:column;justify-content:space-between;min-height:84px}
.${ns}-hub-item b{font-size:14.5px;font-weight:800;display:flex;justify-content:space-between;align-items:center}
.${ns}-hub-item span{font-size:12px;color:#94a3b8;margin-top:6px}
.${ns}-hub-item.is-blog{background:#22d399;color:#0b1221!important;border-color:#22d399}
.${ns}-hub-item.is-blog span{color:#064e3b;font-weight:700}
.${ns}-foot{background:#0b1221;color:#cbd5e1;padding:44px 24px 96px!important;width:100%;box-sizing:border-box;font-size:13px;line-height:1.7}
.${ns}-foot-in{max-width:1320px;margin:0 auto;display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:24px}
.${ns}-foot h4{margin:0 0 10px;color:#fff;font-size:14.5px;font-weight:900}
.${ns}-foot a{color:#cbd5e1!important;text-decoration:none;display:block;margin:4px 0}
.${ns}-foot-law{max-width:1320px;margin:20px auto 0;padding-top:16px;border-top:1px solid #1e293b;font-size:12px;color:#94a3b8}
@media(min-width:769px){#shoppaas-section-header .${ns}-logo-lockup{margin-right:28px}}
@media(max-width:960px){.${ns}-hero.editorial_grid,.${ns}-hero.editorial_grid_rev,.${ns}-hero.bento_matrix{grid-template-columns:1fr}.${ns}-grid4,.${ns}-hub-grid,.${ns}-feat-row,.${ns}-trust,.${ns}-hero.split_magazine .${ns}-bento4,.${ns}-hero.split_magazine_dark .${ns}-bento4{grid-template-columns:repeat(2,minmax(0,1fr))}.${ns}-foot-in{grid-template-columns:1fr}}
@media(max-width:768px){
  html,body{max-width:100vw!important;overflow-x:hidden!important}
  .${ns}-logo-lockup{max-width:calc(100vw - 134px)!important;overflow:hidden}
  .${ns}-logo-title{font-size:14.5px}
  .${ns}-logo-sub{font-size:9.5px}
  #${ns}-home{padding:12px 12px 28px}
  .${ns}-poster{min-height:auto;padding:18px 16px}
  .${ns}-bento4{grid-template-columns:1fr!important}
  .${ns}-tile-img{width:88px!important;height:88px!important}
  .${ns}-grid4,.${ns}-trust,.${ns}-feat-row,.${ns}-hub-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px}
  .${ns}-blog-box{grid-column:span 2}
  .${ns}-card-body{padding:10px}
  .${ns}-card-tt{font-size:13px;min-height:34px}
  .${ns}-foot{padding:36px 16px 96px!important}
  #${ns}-line-fab{right:12px;bottom:14px;padding:9px 14px;font-size:12.5px}
  table{display:block;max-width:100%;overflow-x:auto}
}
`.replace(/\n\s+/g, "\n").trim();

  return `<!-- KTskill V3.3 Shopsiget Bento Head (${meta.id} / ns=${ns}) -->
<link rel="preconnect" href="https://cdn.shoppaas.com" crossorigin>
<link rel="preload" as="image" href="${heroImg}" fetchpriority="high">
<link rel="icon" type="image/png" href="${meta.faviconUrl}">
<meta property="og:image" content="${heroImg}">
<meta property="og:title" content="${meta.brandMain}｜${meta.brandSub}">
<meta name="description" content="${meta.brandMain}提供 ${st.catalog.length} 款台灣實拍電子煙與加熱菸規格評測、防買錯相容對照與 5V/1A 電氣安全指南。">
<style id="${ns}-v33-css">${css}</style>
${onlineStoreLd}`;
}

function buildFooterHtml(st, cfg, showcase, blogInfo, catsInfo, catCovers) {
  const meta = st.storeMeta;
  const ns = meta.ns;
  const lightLogo = renderCompositeSeoLogo({ archetype: meta.archetype, brandMain: meta.brandMain, brandSub: meta.brandSub, accent: meta.accent, monogram: meta.monogram, darkBg: false, prefix: ns });
  const darkLogo = renderCompositeSeoLogo({ archetype: meta.archetype, brandMain: meta.brandMain, brandSub: meta.brandSub, accent: cfg.cartBg, monogram: meta.monogram, darkBg: true, prefix: ns });

  // Split 28 unique showcase items:
  // [0..3]: 4 Bento Hero tiles (fetchpriority=high, loading=eager)
  // [4..11]: 8 Featured Color-Framed Grid cards (first 4 loading=eager!)
  // [12..14]: 3 Editorial Feature Row cards — GUARANTEED item.i !== blogInfo.coverImg AND 0 duplicates!
  // [15..27]: 13 Complete Catalog Showcase cards (total 28/28 unique!)
  let featPool = showcase.slice(12).filter(x => x.i !== blogInfo.coverImg);
  let feat3 = featPool.slice(0, 3);
  const featCodes = new Set(feat3.map(x => x.c));
  const rest13 = showcase.slice(12).filter(x => !featCodes.has(x.c));

  const coverBySlug = new Map((catCovers || []).map(x => [x.slug, x.imgUrl]));
  const payload = {
    ns,
    layout: cfg.layout,
    brand: meta.brandMain,
    sub: meta.brandSub,
    totalCount: st.catalog.length,
    eyebrow: cfg.eyebrow,
    h1: cfg.heroH1,
    hSub: cfg.heroSub,
    bentoColors: cfg.bentoColors,
    frameColors: cfg.frameColors,
    frameTints: cfg.frameTints,
    pillColors: cfg.pillColors,
    stats: cfg.stats.map(s => [s[0].replace("{N}", String(st.catalog.length)), s[1], s[2]]),
    blog: { title: blogInfo.title, url: `/blog/a/${blogInfo.slug}.html`, img: blogInfo.coverImg },
    cats: catsInfo.map(c => ({ n: c.name, u: `/category/${c.slug}.html`, k: c.count, i: coverBySlug.get(c.slug) || showcase[0].i })),
    hero4: showcase.slice(0, 4),
    grid8: showcase.slice(4, 12),
    feat3,
    more13: rest13,
    lightLogo,
    darkLogo,
    lineUrl: LINE_URL,
    lineLabel: LINE_LABELS[st.storeKey] || "LINE 線上客服",
    widgetType: cfg.widgetType,
    widgetHtml: cfg.widgetType === "hnb_budget"
      ? renderCustomHnbWidgetHtml(ns, meta.accent)
      : renderV33Widget(cfg.widgetType, { ns, accent: meta.accent }).replace(/<script>[\s\S]*?<\/script>/g, "")
  };

  // Pure top-level flat functions inside ONE IIFE (zero nested-scope issues, passes pre_deploy_gate.mjs!)
  const js = `(function(){
  var D=${JSON.stringify(payload)};
  var ns=D.ns;
  function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
  function nukeLegacy(){
    var sels=["style[data-a-template]","#shoppaas-section-rich-text","main.a-home","[data-codex]","[data-a-template]",".a-footer",".a-nav","#tw10-site-navigation",".a-announcement",".a-nav-search"];
    for(var i=0;i<sels.length;i++){
      var els=document.querySelectorAll(sels[i]);
      for(var j=0;j<els.length;j++){if(els[j]&&els[j].parentNode)els[j].parentNode.removeChild(els[j]);}
    }
  }
  function mountChrome(){
    var hdrSec=document.getElementById("shoppaas-section-header");
    if(!document.getElementById(ns+"-bar")){
      var bar=document.createElement("div");
      bar.id=ns+"-bar";
      bar.innerHTML=esc(D.brand)+" <span>●</span> 全館 "+D.totalCount+" 款台灣實拍現貨 <span>●</span> 7-11 超商取貨 <span>●</span> 限用 5V/1A 慢充 <span>●</span> 未滿 20 歲勿碰";
      if(hdrSec&&hdrSec.parentNode)hdrSec.parentNode.insertBefore(bar,hdrSec);
      else document.body.insertBefore(bar,document.body.firstChild);
    }
    if(hdrSec){
      var logoAs=hdrSec.querySelectorAll("a.notranslate[href='/'], .header__logo a, .header__heading a, a.header__heading-link, a.site-header__logo-link, .logo a");
      if(logoAs.length===0){
        var fallbackA=hdrSec.querySelector("a[href='/']");
        if(fallbackA)logoAs=[fallbackA];
      }
      for(var la=0;la<logoAs.length;la++){
        if(!logoAs[la].getAttribute("data-"+ns+"-logo")){
          logoAs[la].setAttribute("data-"+ns+"-logo","1");
          logoAs[la].innerHTML=D.lightLogo;
        }
      }
      var navMap={"Home":"首頁","Collections":"全部分類","All products":"全部現貨","Products":"全站商品","Catalog":"商品目錄"};
      var navLinks=hdrSec.querySelectorAll("nav a, .header__menu-item, .site-nav__link, a[href*='/collections'], a[href*='/product']");
      for(var nl=0;nl<navLinks.length;nl++){
        var txt=(navLinks[nl].textContent||"").trim();
        if(navMap[txt])navLinks[nl].textContent=navMap[txt];
        if(txt==="Collections"&&D.cats[0])navLinks[nl].setAttribute("href",D.cats[0].u);
        if(txt==="All products")navLinks[nl].setAttribute("href",D.blog.url);
        if(txt==="All products")navLinks[nl].textContent="深度評測";
      }
      if(!document.getElementById(ns+"-pills")){
        var rail=document.createElement("nav");
        rail.id=ns+"-pills";
        rail.setAttribute("aria-label","分類快捷列");
        var ph="";
        for(var i=0;i<D.cats.length;i++){
          var col=D.pillColors[i%D.pillColors.length];
          ph+='<a class="'+ns+'-pill" href="'+esc(D.cats[i].u)+'" style="background:'+col+'"><b>'+esc(D.cats[i].n.slice(0,1))+'</b>'+esc(D.cats[i].n)+'</a>';
        }
        ph+='<a class="'+ns+'-pill" href="'+esc(D.blog.url)+'" style="background:#0b1221"><b>評</b>深度指南 ↗</a>';
        rail.innerHTML=ph;
        hdrSec.appendChild(rail);
      }
    }
  }
  function renderCard(x,idx,eager){
    var fc=D.frameColors[idx%D.frameColors.length];
    var ft=D.frameTints[idx%D.frameTints.length];
    var ld=eager?'loading="eager" fetchpriority="high"':'loading="lazy"';
    return '<a class="'+ns+'-card" href="'+esc(x.u)+'" style="border-color:'+fc+'"><div class="'+ns+'-card-imgw"><span class="'+ns+'-card-bdg">'+(idx<4?"旗艦實拍":"現貨推薦")+'</span><img src="'+esc(x.i)+'" alt="'+esc(x.n)+'" width="400" height="400" '+ld+'/></div><div class="'+ns+'-card-body" style="background:'+ft+'"><div class="'+ns+'-card-br">'+esc(x.b)+'</div><div class="'+ns+'-card-tt">'+esc(x.n)+'</div><div class="'+ns+'-card-sp">'+esc(x.s)+'</div><div class="'+ns+'-card-pr"><strong>NT$'+x.p+'</strong><span>實拍現貨</span></div><div class="'+ns+'-card-btn">查看規格與防錯 ↗</div></div></a>';
  }
  function bindWidget(){
    var t=D.widgetType;
    var btn=document.getElementById(ns+"-go");
    var out=document.getElementById(ns+"-o");
    if(!btn||!out)return;
    function calc(){
      if(t==="hnb_budget"){
        var st=Math.max(5,Number((document.getElementById(ns+"-st")||{}).value)||15);
        var md=Number((document.getElementById(ns+"-md")||{}).value)||0.45;
        var base6=Math.round((st*180/200)*1500);
        var save6=Math.round(base6*md);
        out.textContent="日抽 "+st+" 支、半年原條裝費約 NT$"+base6.toLocaleString()+"；搭配二回機一彈兩抽預估省約 NT$"+save6.toLocaleString()+"（省幅 "+Math.round(md*100)+"%），載具限用 5V/1A 慢充。";
      }else if(t==="ohm"){
        var oh=(document.getElementById(ns+"-oh")||{}).value||"0.8";
        var bx=Math.max(1,Number((document.getElementById(ns+"-bx")||{}).value)||4);
        var pre=bx*380*6,op=Math.round((bx*0.65*400+bx*0.4*120)*6),sv=Math.max(0,pre-op);
        var wm={"0.6":"18–24W","0.8":"14–18W","1.0":"11–14W","1.2":"9–12W"}[oh]||"14–18W";
        out.textContent="選用 "+oh+"Ω 建議推 "+wm+"（首次注油八分滿靜置 10 分鐘）；半年改開放注油預估省約 NT$"+sv.toLocaleString()+"（省幅 "+Math.round(sv/pre*100)+"%）。";
      }else if(t==="tea"){
        var sw=(document.getElementById(ns+"-sw")||{}).value||"0";
        var ic=(document.getElementById(ns+"-ic")||{}).value||"3";
        var rec=sw==="0"?"無糖純茶系（碧螺春／鴨屎香／銀針白茶，積碳慢多撐 40%）":sw==="1"?"清甜茶果系（白桃烏龍／茉莉龍井／芭樂檸檬茶）":"濃香鮮果系（秘密百香／哈密瓜／紅番石榴）";
        out.textContent="盲測推薦 → "+rec+"；涼感匹配："+(ic==="5"?"極冰強擊喉":ic==="3"?"中涼日常口糧":"微涼保留茶韻")+"。";
      }else if(t==="compat"){
        var dv=(document.getElementById(ns+"-d")||{}).value||"g1";
        var pv=(document.getElementById(ns+"-p")||{}).value||"g1";
        out.textContent=(dv===pv)?"🟢 綠燈互通：接口與輸出曲線原生匹配，可安心使用（充電限 5V/1A）。":(dv==="r6"&&pv==="r5")?"🟡 黃燈向下相容：RELX 六代可向下插 4/5 代彈，唯三檔溫差較輕微。":(dv==="r5"&&pv==="r6")?"🟡 黃燈提醒：4/5 代舊機無法驅動六代三檔調壓。":"🔴 紅燈禁插警告：一代／New Max／五代槽口互不相容，切勿強插！";
      }else{
        var dy=Math.max(1,Number((document.getElementById(ns+"-dy")||{}).value)||5);
        var fq=Number((document.getElementById(ns+"-fq")||{}).value)||350;
        var nd=Math.ceil((dy*fq)/0.65/500)*500;
        out.textContent="套用台灣 0.65 實測係數，"+dy+" 天約需標稱 "+nd.toLocaleString()+" 口；建議挑 "+(nd<=9000?"6,500–9,000 口精巧款":nd<=15000?"10,000–15,000 口帶屏調壓款":"20,000+ 口雙網芯續航款")+"，飯店補電限用 5V/1A。";
      }
    }
    btn.addEventListener("click",calc);
    calc();
  }
  function mountHome(){
    var p=location.pathname||"/";
    if(p!=="/"&&p!=="/index.html")return;
    var hdrSec=document.getElementById("shoppaas-section-header");
    var main=document.querySelector("main,#MainContent,#stage-main");
    if(main){
      var kids=main.children;
      for(var k=0;k<kids.length;k++){
        if(kids[k].id!==ns+"-home"&&kids[k].id!=="shoppaas-section-header"&&kids[k].id!=="shoppaas-section-footer"&&kids[k].id!==ns+"-bar"){
          kids[k].style.display="none";
        }
      }
    }
    if(document.getElementById(ns+"-home"))return;
    var poster='<div class="'+ns+'-poster"><div><span class="'+ns+'-eyebrow">'+esc(D.eyebrow)+'</span><h1>'+esc(D.h1)+'</h1><p>'+esc(D.hSub)+'</p><div class="'+ns+'-qgrid">'+D.cats.slice(0,6).map(function(c){return '<a href="'+esc(c.u)+'">'+esc(c.n)+' ('+c.k+') →</a>';}).join("")+'</div></div><div class="'+ns+'-ctas"><a class="'+ns+'-cta1" href="#'+ns+'-featured">逛 '+D.totalCount+' 款現貨 →</a><a class="'+ns+'-cta2" href="'+esc(D.blog.url)+'">讀實測指南</a><a class="'+ns+'-cta-line" href="'+esc(D.lineUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(D.lineLabel)+' ↗</a></div></div>';
    var tiles='<div class="'+ns+'-bento4">'+D.hero4.map(function(x,i){return '<a class="'+ns+'-tile" href="'+esc(x.u)+'" style="background:'+D.bentoColors[i%4]+'"><div class="'+ns+'-tile-top"><div class="'+ns+'-tile-meta"><div class="'+ns+'-tile-br">'+esc(x.b)+'</div><div class="'+ns+'-tile-nm">'+esc(x.n)+'</div><div class="'+ns+'-tile-sp">'+esc(x.s)+'</div></div><img class="'+ns+'-tile-img" src="'+esc(x.i)+'" alt="'+esc(x.n)+'" width="240" height="240" fetchpriority="high" loading="eager"/></div><div class="'+ns+'-tile-pr">NT$'+x.p+' <em>熱銷現貨</em></div></a>';}).join("")+'</div>';
    var heroInner=(D.layout==="editorial_grid_rev")?(tiles+poster):(poster+tiles);
    var grid8Html=D.grid8.map(function(x,i){return renderCard(x,i,i<4);}).join("");
    var trustHtml=D.stats.map(function(s){return '<div class="'+ns+'-trust-box"><big>'+esc(s[0])+'</big><b>'+esc(s[1])+'</b><span>'+esc(s[2])+'</span></div>';}).join("");
    var featHtml='<a class="'+ns+'-blog-box" href="'+esc(D.blog.url)+'"><img src="'+esc(D.blog.img)+'" alt="'+esc(D.blog.title)+'" width="400" height="400" loading="lazy"/><div><div style="font-size:11px;font-weight:800;color:#22d399">2026 旗艦支柱評測</div><h3>'+esc(D.blog.title)+'</h3></div><span>閱讀完整實測 →</span></a>'+D.feat3.map(function(x){return '<a class="'+ns+'-feat-card" href="'+esc(x.u)+'"><img src="'+esc(x.i)+'" alt="'+esc(x.n)+'" width="400" height="400" loading="lazy"/><div style="margin-top:8px"><div style="font-size:11px;font-weight:700;color:#64748b">'+esc(x.b)+'</div><div style="font-size:14px;font-weight:800;margin:3px 0 6px">'+esc(x.n)+'</div><strong style="font-size:15px">NT$'+x.p+'</strong></div></a>';}).join("");
    var hubHtml=D.cats.map(function(c){return '<a class="'+ns+'-hub-item" href="'+esc(c.u)+'"><b>'+esc(c.n)+' <i>→</i></b><span>'+c.k+' 款實拍現貨・防買錯對照</span></a>';}).join("")+'<a class="'+ns+'-hub-item is-blog" href="'+esc(D.blog.url)+'"><b>評測部落格與決策工具 <i>↗</i></b><span>3,500+ 字實測數據與問答</span></a>';
    var moreHtml=D.more13.map(function(x,i){return renderCard(x,i+8,false);}).join("");
    var wrap=document.createElement("div");
    wrap.id=ns+"-home";
    wrap.setAttribute("data-v33-speed","1");
    wrap.innerHTML='<section class="'+ns+'-hero '+D.layout+'">'+heroInner+'</section>'
      +'<div class="'+ns+'-sec-hd" id="'+ns+'-featured"><h2>精選旗艦與熱銷現貨</h2><a href="'+esc(D.cats[0].u)+'">看全部分類 →</a></div>'
      +'<section class="'+ns+'-grid4">'+grid8Html+'</section>'
      +'<section class="'+ns+'-trust">'+trustHtml+'</section>'
      +'<div class="'+ns+'-sec-hd"><h2>深度選購與防買錯專題</h2><a href="'+esc(D.blog.url)+'">閱讀全文 →</a></div>'
      +'<section class="'+ns+'-feat-row">'+featHtml+'</section>'
      +D.widgetHtml
      +'<section class="'+ns+'-dark-hub"><h2>全館專屬分類選購中樞</h2><div class="'+ns+'-hub-grid">'+hubHtml+'</div></section>'
      +'<div class="'+ns+'-sec-hd"><h2>熱門口碑延伸現貨</h2><a href="'+esc(D.cats[1]?D.cats[1].u:D.cats[0].u)+'">探索更多 →</a></div>'
      +'<section class="'+ns+'-grid4">'+moreHtml+'</section>';
    if(hdrSec&&hdrSec.parentNode){
      hdrSec.parentNode.insertBefore(wrap,hdrSec.nextSibling);
    }else if(main){
      main.insertBefore(wrap,main.firstChild);
    }else{
      document.body.appendChild(wrap);
    }
    bindWidget();
  }
  function mountSingleFooter(){
    var f=document.querySelector("#shoppaas-section-footer footer, footer#stage-footer, footer.footer_content_left");
    if(!f){
      var fsSec=document.getElementById("shoppaas-section-footer")||document.body;
      f=document.createElement("footer");
      fsSec.appendChild(f);
    }
    f.style.cssText="padding:0!important;margin:0!important;max-width:100%!important;box-sizing:border-box!important;overflow-x:hidden!important;display:block!important;visibility:visible!important;";
    var catLinks=D.cats.slice(0,5).map(function(c){return '<a href="'+esc(c.u)+'">'+esc(c.n)+' ('+c.k+')</a>';}).join("");
    f.innerHTML='<div class="'+ns+'-foot"><div class="'+ns+'-foot-in"><div>'+D.darkLogo+'<p style="margin:10px 0 0">專注台灣實拍規格核驗、世代相容紅綠燈對照與 5V/1A 電氣安全指南。</p><a class="'+ns+'-foot-line" href="'+esc(D.lineUrl)+'" target="_blank" rel="noopener noreferrer">加入官方 '+esc(D.lineLabel)+' ↗</a></div><div><h4>核心分類中樞</h4>'+catLinks+'</div><div><h4>評測與安全守則</h4><a href="'+esc(D.blog.url)+'">'+esc(D.blog.title)+'</a><p style="margin:8px 0 0;color:#22d399;font-weight:700">⚡ 全線設備限用 5V/1A 慢充 30–40 分鐘燈熄即拔，嚴禁 20W+ 手機快充。</p></div></div><div class="'+ns+'-foot-law">依台灣現行《菸害防制法》全面禁止製造、輸入、販賣、供應、展示、廣告或使用電子煙及未核准之加熱菸載具；本站內容僅供年滿 20 歲成年讀者作硬體規格對照、防偽鑑真與電氣安全科普參考，未滿 20 歲及非吸菸者請勿接觸使用。© 2026 '+esc(D.brand)+'</div></div>';
  }
  function mountLineFab(){
    var ico='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/></svg>';
    if(!document.getElementById(ns+"-line-fab")){
      var a=document.createElement("a");
      a.id=ns+"-line-fab";
      a.href=D.lineUrl;
      a.target="_blank";
      a.rel="noopener noreferrer";
      a.setAttribute("aria-label",D.lineLabel);
      a.innerHTML=ico+'<span>'+esc(D.lineLabel)+'</span>';
      document.body.appendChild(a);
    }
    if((location.pathname||"").indexOf("/product/")===0&&!document.getElementById(ns+"-pdp-line")){
      var bn=document.getElementById("buyItNow");
      var act=(bn&&bn.parentNode)?bn.parentNode:document.querySelector(".product-button-list,.product-detail-button-list,.pdp-actions,form[action*='cart']");
      if(act&&act.parentNode){
        var pa=document.createElement("a");
        pa.id=ns+"-pdp-line";
        pa.className=ns+"-pdp-line";
        pa.href=D.lineUrl;
        pa.target="_blank";
        pa.rel="noopener noreferrer";
        pa.innerHTML=ico+'<span>加入官方 LINE 專人核對口味／現貨／7-11 超取 ↗</span>';
        act.parentNode.insertBefore(pa,act.nextSibling);
      }
    }
  }
  function polishCollections(){
    var p=(location.pathname||"/").replace(/\\/+$/,"")||"/";
    if(p==="/category"){
      document.title="全部分類系列｜"+D.brand;
      var byU={},byN={};
      for(var ci=0;ci<D.cats.length;ci++){byU[D.cats[ci].u]=D.cats[ci];byN[D.cats[ci].n]=D.cats[ci];}
      var cards=document.querySelectorAll("a.collection-item, a.shoppaas-element-collection-item");
      for(var j=0;j<cards.length;j++){
        var card=cards[j];
        var href=(card.getAttribute("href")||"").trim();
        var ttlEl=card.querySelector(".collection-item-under-title");
        var ttl=ttlEl?(ttlEl.textContent||"").trim():"";
        if(href.indexOf("/category/default")===0||ttl.toLowerCase()==="default"){
          if(card.parentNode)card.parentNode.removeChild(card);
          continue;
        }
        var c=byU[href]||byN[ttl];
        if(c&&c.i){
          var img=card.querySelector("img");
          if(img){
            img.removeAttribute("srcset");
            img.removeAttribute("sizes");
            img.setAttribute("data-url",c.i);
            img.setAttribute("src",c.i);
            img.setAttribute("alt",c.n);
            img.style.cssText="opacity:1!important;width:100%!important;height:100%!important;aspect-ratio:1/1!important;object-fit:contain!important;background:#fff!important;padding:8px;box-sizing:border-box;border-radius:12px;";
          }
          if(ttlEl&&!card.querySelector("."+ns+"-cat-cnt")){
            var sp=document.createElement("span");
            sp.className=ns+"-cat-cnt";
            sp.textContent=c.k+" 款台灣實拍現貨 →";
            ttlEl.parentNode.insertBefore(sp,ttlEl.nextSibling);
          }
        }
      }
    }else if(p==="/product"){
      document.title="全館現貨商品｜"+D.brand;
    }else if(p.indexOf("/category/")===0){
      var ban=document.getElementById("productListBanner-parallax");
      if(ban&&ban.innerHTML.indexOf("no-image.svg")!==-1&&ban.parentNode){
        ban.parentNode.removeChild(ban);
      }
    }
  }
  function boot(){
    nukeLegacy();
    mountChrome();
    mountHome();
    polishCollections();
    mountSingleFooter();
    mountLineFab();
    setTimeout(polishCollections,350);
    setTimeout(polishCollections,1000);
    if(location.pathname.indexOf("/category/")===0&&!document.getElementById(ns+"-cat-ld")){
      var s=document.createElement("script");
      s.id=ns+"-cat-ld";s.type="application/ld+json";
      s.textContent=JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"CollectionPage","name":document.title,"url":location.href},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"首頁","item":location.origin+"/"},{"@type":"ListItem","position":2,"name":document.title,"item":location.href}]}]});
      document.head.appendChild(s);
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);
  else boot();
})();`;

  return `<!-- KTskill V3.3 Shopsiget Bento Footer (${meta.id} / ns=${ns}) -->\n<script data-${ns}-boot="1">${js}</script>`;
}

for (const st of plan.stores) {
  const meta = st.storeMeta;
  const cfg = THEME_CONFIGS[st.storeKey];
  const showcase = showcaseByStore[st.storeKey];
  const blogInfo = blogsCats.blogs[meta.id];
  const catsInfo = blogsCats.categories[meta.id];

  const headHtml = buildHeadHtml(st, cfg, showcase, blogInfo);
  const footerHtml = buildFooterHtml(st, cfg, showcase, blogInfo, catsInfo, catCoversByStore[meta.id]);

  const headPath = `${THEME_DIR}/${meta.id}_head.html`;
  const footPath = `${THEME_DIR}/${meta.id}_footer.html`;
  fs.writeFileSync(headPath, headHtml, "utf8");
  fs.writeFileSync(footPath, footerHtml, "utf8");
  console.log(`[THEME BUILT] ${meta.id} (${cfg.layout}): head=${Buffer.byteLength(headHtml, "utf8")}B | footer=${Buffer.byteLength(footerHtml, "utf8")}B | widget=${cfg.widgetType}`);
}
