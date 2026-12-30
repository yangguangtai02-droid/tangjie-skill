---
name: ktskill
description: >-
  KTskill V3.3（台灣獨立站高規格內容與全站驗收終極標準 × Google 2025–2027 演算法與 AI Mode 實體化 × VPLALA/Mistfoundry 商業標竿 — 台灣 Shoppaas 五站全閉環建站與改造系統）。
  當使用者提及「KTskill」、「KT skill」、「ktskill」、「V3.3 標準」、「按本次標準搭建台灣五站」或要求執行台灣 Shoppaas 獨立站從零建置／舊站改造升級／全站 QA 驗收／Google 實時演算法適配，
  整合「反 Sitewide Quality Leakage 與反 Swap Test（6 大品類異構 PDP：站內同品類 <35%、跨品類 <20%、獨立骨架 ≥4；跨站 <25%）」、「Google AI Mode Query Fan-Out（130–170 字自包含事實段）與完整實體化 JSON-LD（OnlineStore/Product/sku/Brand/additionalProperty/priceValidUntil/OfferShippingDetails/MerchantReturnPolicy/hasAdultConsideration/Person/CollectionPage+ItemList）」、
  「4 套 <3.5KB 免後端互動決策小工具（compat/puff/ohm/tea）＋3 套首頁版型輪替＋6 層生態漏斗＋2026-W51 八大品牌事實矩陣」、「V3.3 8 大全頁雙端視覺零殘留紅線（核清除舊模板/單一頁尾鎖定/底部留白 ≥86px/防圖片畸變 ≤1.15/標題亂碼清洗/.fill() 禁 .type()/目標 <38KB 絕對 <58KB）」、
  「V3.3 7 道自動化＋雙端實機驗收（含 Windows 原生 lint_seo_geo --v3、check_cross_store_dup、pre_deploy_gate、TWNIC RFC-8484 DoH 0% 封鎖實測、140/140 展位分配、25 支第一方 CDN Reels）」及「每 15 天 Google 實時演算法追蹤與適配閉環」時啟用。
---

# KTskill V3.3：台灣 Shoppaas 獨立站「高規格內容 × AI Mode 實體化 × 全頁視覺零殘留」終極作戰手冊

本 Skill 融合 **`KTskill V2.1`**（VPLALA 商業標竿、Mistfoundry 純白單列導航、25 支第一方 CDN Faststart Reels、內建淨化 145 事實主庫、`140/140` 二分圖展位零重疊、每 15 天演算法自動同步）與 **`台灣獨立站高規格內容與全站驗收手冊（V3.3 終極標準版）`**，並全數實作為 **Windows 零依賴（Node.js v22 ＋ PowerShell 5.1）原生自動化工具組**（無需 Python 或 macOS `jsc`）。

> **四大生死底線與安全紅線**
> 1. **反 Sitewide Quality Leakage**：禁止薄頁或賣場複製套話拖垮整站；每款商品必寫別家抄不走的具體硬體／配方優勢證據塊。
> 2. **反站內＋跨站 Swap Test**：嚴禁同店 100 品套用同一組「一到七」固定標題骨架；強制 6 大品類異構（同品類 `<35%`、跨品類 `<20%`、獨立骨架 `≥4`），跨站從目錄、定價、命名空間 `ns`、首頁版型、分類樹、圖庫到人設全維度解耦。
> 3. **搶攻 Google AI Mode Query Fan-Out 與 Indexed Entities**：正文每節開頭配 `130–170` 字獨立自包含事實段；Schema 必備 `OnlineStore/Organization`、`Product`（`sku`、`Brand`、`description ≥150 字`、`additionalProperty`、`priceValidUntil +90d`、`OfferShippingDetails`、`MerchantReturnPolicy`、`hasAdultConsideration`、`Person`）、`Article`、`CollectionPage + ItemList + BreadcrumbList`；嚴禁假改 `dateModified`。
> 4. **V3.3 雙端全頁視覺零殘留 ＋ 地區本地化與合規底線**：任何雙頁尾、舊模板殘留、漂浮搜尋壓字、手機畸變切邊、LINE 懸浮鈕蓋字、同排重圖、機器亂碼標題皆屬 **P0 致命退稿**；**所搭建之網站一律嚴格依照目標地區使用本地語言**（例如台灣站 100% 台灣繁體中文 `zh-TW`、香港站 `zh-HK`、日本站 `ja-JP`、歐美站 `en-US`）；台灣站每頁必含台灣《菸害防制法》未滿 20 歲客觀警語與 `5V/1A` 慢充規範（30–40 分鐘燈滅即拔、禁 `20W+` PD/QC 快充）；舊站改造一律保留原站官方 LINE 不動；絕不寫入密碼／Cookie／Token。

---

## 一、執行前必讀與 Windows 零依賴工具導覽（漸進揭露）

### 參考手冊（`references/`）
1. **八大品牌 2026-W51 產品優勢矩陣、4 套互動小工具與 6 層生態漏斗（V3.3 新增）**：[references/v33-brand-matrix-widgets.md](./references/v33-brand-matrix-widgets.md)
2. **Google 2025–2027 實時演算法追蹤與每 15 天適配 SOP**：[references/google-algo-tracker.md](./references/google-algo-tracker.md)
3. **反指紋九大支柱、百品配方、3 套首頁版型輪替、8–10 分類動態裁剪與避讓清單**：[references/anti-footprint-v2.md](./references/anti-footprint-v2.md)
4. **V3.3 雙端視覺零殘留 8 大紅線、Mistfoundry 導航、25 支 Reels 與 CWV（LCP/CLS/INP）規格**：[references/architecture-v15.md](./references/architecture-v15.md)
5. **四大頁面高規格指標、6 品類異構 PDP、10 大模組、部落格 8 大架構、分類中樞與 AI Mode Schema**：[references/seo-geo-blog.md](./references/seo-geo-blog.md)
6. **GSC 閉環、Shoppaas 18+ 排雷與 V3.3 Gate 7 雙端全頁打勾驗收手冊**：[references/gsc-and-recovery.md](./references/gsc-and-recovery.md)
7. **標準 V3.3 五站 Manifest 配置範本**：[examples/manifest.example.json](./examples/manifest.example.json)

### 本機 Windows 原生可執行腳本（`scripts/`，共 10 支零依賴工具）
> Node.js 路徑：`node`（v22）＋ 原生 PowerShell 5.1。

1. **百品垂直分層＋`±5/10/15` 零撞車定價引擎（載入內建淨化 145 主庫）**：[scripts/select_100_and_price.mjs](./scripts/select_100_and_price.mjs)
2. **單站 `28/28` 與五站 `140/140` 零重疊展位二分圖分配器**：[scripts/allocate_140_showcase.mjs](./scripts/allocate_140_showcase.mjs)
3. **10 套原創幾何 SVG 徽章＋獨立 `ns` 繁中 SEO Logo＋128×128 Favicon＋`OnlineStore` Schema**：[scripts/generate_unique_logo_svg.mjs](./scripts/generate_unique_logo_svg.mjs)
4. **V3.3 4 套 `<3.5KB` 免後端互動決策小工具（`compat/puff/ohm/tea`）與機器亂碼標題清洗器（V3.3 新增）**：[scripts/v33_widgets_and_cleaner.mjs](./scripts/v33_widgets_and_cleaner.mjs)
5. **V3.3 100 分深度內容檢核器（`--v3 --type pdp|blog|category`，對齊第十章計分）**：[scripts/lint_seo_geo.mjs](./scripts/lint_seo_geo.mjs)
6. **Gate 1＋Gate 2 站內分品類（同品類 `<35%`／跨品類 `<20%`／獨立骨架 `≥4`）＋跨站（PDP `<25%`／Blog `<5%`）去重驗證器**：[scripts/check_cross_store_dup.mjs](./scripts/check_cross_store_dup.mjs)
7. **Gate 4 上線前全自動硬閘門（目標 `<38KB` 絕對 `<58KB`＋JS 語法／內層作用域＋V3.3 8 大視覺／舊模板／`86px` 留白／防畸變＋0 跨站共享指紋）**：[scripts/pre_deploy_gate.mjs](./scripts/pre_deploy_gate.mjs)
8. **Gate 6 台灣 TWNIC RFC-8484 DoH 0% 封鎖原生檢測器（V3.3 新增）**：[scripts/check_twnic_doh.mjs](./scripts/check_twnic_doh.mjs)
9. **Shoppaas Excel `.rels` PHP `open_basedir` 修補與舊圖／10MB 防線（PowerShell）**：[scripts/patch_shoppaas_xlsx.ps1](./scripts/patch_shoppaas_xlsx.ps1)
10. **Gate 5 獨立線上健康度、V3.3 零殘留、Schema、提速與 Sitemap 核驗腳本（PowerShell）**：[scripts/verify_ktskill_live.ps1](./scripts/verify_ktskill_live.ps1)

### 內建核心資料檔（`data/`）
- 淨化版 145 款台灣商品事實主庫：[data/taiwan_145_facts_db.json](./data/taiwan_145_facts_db.json)
- 74 張 ≥204 字元新圖第一方短鏈 CDN 映射表：[data/short_cdn_map_74.json](./data/short_cdn_map_74.json)
- Google 實時演算法更新與適配帳本：[data/google_algo_changelog.json](./data/google_algo_changelog.json)

---

## 二、全站四大頁面「V3.3 高規格硬指標總表」

所有頁面於上稿前皆須通過 `node scripts/lint_seo_geo.mjs <file> --v3 --type <pdp|blog|category>`（及格線 **`≥ 90/100`**，交付目標 **`95–100/100`**）：

| 檢核項目 | 商品詳情頁（PDP） | 支柱／旗艦部落格（Pillar / Flagship） | 週更支援文（Cluster Blog） | 分類選購中樞（Category Hub） |
| :--- | :--- | :--- | :--- | :--- |
| **可見繁中字數** | `1,500–3,200`（硬下限 `≥ 1,500`） | V3 支柱 `≥ 3,000`（KT 旗艦推薦 `≥ 4,700`） | `2,000–3,000`（`--cluster`） | `350–600`（硬下限 `≥ 350`） |
| **H2 結構段數** | `≥ 4–7` 段（必依 6 品類異構） | `≥ 5–10` 段（8 大標準架構） | `≥ 5` 段 | `≥ 2` 段 |
| **首屏 GEO 直答膠囊** | 40–60 字（型號＋優勢＋微調 `NT$`＋防買錯） | 60–90 字（主筆＋日期＋三條快判） | 60 字快判 | 50 字選購定調 |
| **`130–170` 字自包含事實段** | `≥ 2` 段（90–280 字獨立 `<p>`） | `≥ 4–5` 段（90–240 字獨立 `<p>`） | `≥ 4` 段 | `≥ 1` 段 |
| **語意 HTML 表格** | `≥ 2` 張（實測參數表＋競品橫評表） | `≥ 2–3` 張（6 品實拍表＋路線/成本表） | `≥ 2` 張 | `≥ 1` 張（3–5 列快篩表） |
| **GEO 硬數據密度** | `≥ 12` 處（`ml/mAh/W/Ω/mg/%/口/分鐘/天/★/5V/1A`） | `≥ 20` 處 | `≥ 15` 處 | `≥ 6` 處 |
| **客觀正反評比** | 必含（`≥ 3` 優點＋`≥ 2` 誠實限制） | 必含（`≥ 3` 優點＋`≥ 2` 誠實限制） | 必含 | 簡要適合／不適合提醒 |
| **專屬 FAQ 問答數** | `≥ 5–6` 題（`<details><summary>`） | `≥ 6–8` 題 | `≥ 5` 題 | `≥ 3` 題 |
| **原生 SSR 實拍跳轉圖卡** | `≥ 3` 張（直寫進 Excel Col 22 HTML） | `≥ 6` 張（同批 5 站 `30/30` 零重複） | `≥ 3–6` 張 | 分類頁內建商品清單 |
| **站內有效內鏈數** | `≥ 5` 條（0 死鏈、0 404） | `≥ 8–12` 條 | `≥ 6` 條（首段回鏈支柱文） | `≥ 4` 條 |
| **AI Mode JSON-LD** | `Product`（`sku`/`Brand`/`desc≥150`/`additionalProperty`）＋`Offer`（`priceValidUntil`＋`Shipping`＋`Return`）＋`hasAdultConsideration`＋`Person`＋`BreadcrumbList`＋`FAQPage` | `Article`＋`Person`＋`BreadcrumbList`＋`FAQPage`＋`dateModified` | 同支柱文 | `CollectionPage`＋`ItemList`＋`BreadcrumbList` |
| **合規與安全底線** | `5V/1A` 慢充（30–40 分鐘燈滅即拔）＋台灣《菸害防制法》未滿 20 歲警語 | 同左 | 同左 | 同左 |

---

## 三、端到端十階段閉環流程（新建站 & 舊站改造通用）

未通過當前階段門檻前，不得進入下一階段。

### Phase 0｜隔離建檔、反指紋矩陣與錯峰鎖定
1. 建立任務目錄 `./work\<batch_id>\` 與 `manifest.json`（參考 [examples/manifest.example.json](./examples/manifest.example.json)）。
2. 為 5 站指派互異之：**純英文 Handle**、**獨立 3–4 碼命名空間 `ns`**、**3 套首頁版型輪替（`editorial_grid` / `split_magazine` / `bento_matrix`）**、**5 大垂直選品藍圖**、**6 層漏斗層級（L1–L6）**、**4 套互動決策小工具（`compat/puff/ohm/tea`）**、**5 套獨立 Logo 原型**、**獨立 8–10 專屬分類樹（或既有 12 分類）**與**具名台灣主筆人設**；同批發布與 GSC 提交規劃錯開 `24–72` 小時。
3. 若為**舊站改造升級**：100% 綁定該站實時有效現貨（0 404），**保留原站官方 LINE 不動**，並於主題內建 V3.3 核清除舊模板殘留規則。

### Phase 1｜百品垂直選品、跨站微調定價與標準化匯入
1. 執行 [scripts/select_100_and_price.mjs](./scripts/select_100_and_price.mjs) 從內建淨化主庫產出 5 站精確 100 品清冊與微調售價（`0.0%` 同價撞車、底價 `≥ NT$150`、`origPrice ≥ salePrice + 50`）。
2. 執行 [scripts/v33_widgets_and_cleaner.mjs](./scripts/v33_widgets_and_cleaner.mjs) 清洗所有商品標題（去除 `^save NT$... TWD` 與機器亂碼後綴），套用 [data/short_cdn_map_74.json](./data/short_cdn_map_74.json) 壓短所有 `> 195` 字元圖床網址，並跑 [scripts/patch_shoppaas_xlsx.ps1](./scripts/patch_shoppaas_xlsx.ps1) 後以每批 50 筆分批匯入。

### Phase 2｜V3.3 6 品類異構深度 SSR 商品頁（Gate 1 + Gate 2 + Gate 3）
詳見 [references/seo-geo-blog.md](./references/seo-geo-blog.md)。
1. 依 6 大品類異構骨架（`oil` / `disposable` / `empty_pod` / `refillable` / `device` / `pod`）結合 2026-W51 品牌優勢矩陣與 10 大 Helpful Content 模組，直接寫入 Excel Col 22 原生 SSR HTML（必含 `≥ 3` 張原生 SSR 實拍商品跳轉圖卡含 `width="400" height="400"` 與完整 AI Mode JSON-LD）。
2. 強制執行：
   - **Gate 1**：`node scripts/check_cross_store_dup.mjs --mode intra-pdp <store_pdp.json>` → **同品類 `< 35%`、跨品類 `< 20%`、獨立骨架 `≥ 4`**
   - **Gate 2**：`node scripts/check_cross_store_dup.mjs --mode pdp --max-pct 25 <storeA.json> <storeB.json> ...` → **跨站 `< 25%`（目標平均 `< 15%`）**
   - **Gate 3**：`node scripts/lint_seo_geo.mjs <sample_pdp.html> --v3 --type pdp` → **`≥ 90/100`（目標 95–100）**

### Phase 3｜V3.3 視覺裝修、Mistfoundry 導航、互動小工具與 `140/140` 展位分配
詳見 [references/architecture-v15.md](./references/architecture-v15.md)。
1. 用 [scripts/generate_unique_logo_svg.mjs](./scripts/generate_unique_logo_svg.mjs) `--prefix <ns>` 產製獨立命名空間繁中 SEO Logo、128×128 Favicon 與 `OnlineStore + WebSite` JSON-LD。
2. 用 [scripts/allocate_140_showcase.mjs](./scripts/allocate_140_showcase.mjs) 分配單站 `28/28`、跨五站 `140/140` 零重疊首頁展示圖位（確保專題三卡排除部落格封面圖 `item.i !== blog.cover_image`）。
3. 透過 [scripts/v33_widgets_and_cleaner.mjs](./scripts/v33_widgets_and_cleaner.mjs) 嵌入該站專屬 `< 3.5 KB` 互動決策小工具，並嚴格落實 **V3.3 8 大全頁視覺零殘留紅線**（核清除舊模板殘留、單一原生頁尾鎖定、底部留白 `≥ 86px` 防 LINE 鈕壓字、圖片 `aspect-ratio:1/1` 防畸變 `≤ 1.15`、動態跑馬燈總數、雙端不溢位）。

### Phase 4｜分類選購中樞、8 大架構旗艦部落格與 6 層漏斗叢集
1. 為每站至少 4–6 個核心分類頁配置 `350–600` 字分類選購中樞（快篩表＋3 FAQ＋`CollectionPage + ItemList + BreadcrumbList`，通過 `lint_seo_geo.mjs --v3 --type category ≥ 90`），封殺 `no-image.svg`。
2. 依 8 大高轉換架構撰寫支柱／旗艦長文（透過後台編輯器 **HTML 原始碼模式** 寫入，確認前台 `0` `&lt;h2&gt;` 轉義、`标签` 留空、路由 `/blog/a/<slug>.html`、文末 6 欄原生 SSR 實拍跳轉圖卡且同批 5 站 `30/30` 零重疊），通過 `lint_seo_geo.mjs --v3 --type blog ≥ 90` 與跨站 `< 5%`。

### Phase 5｜全影片 5 卡 Reels 展示牆（25/25 第一方 CDN Faststart）
- 單站 5 支、五站 25 支 `-movflags +faststart`（`1.5–2.2 MB`）託管於 `cdn.shoppaas.com/files/uploads/...`；禁 `<video controls>`、配毛玻璃互斥靜音鍵與 `IntersectionObserver` 錯峰延遲掛載。

### Phase 6｜CWV（LCP/CLS/INP）提速、`.fill()` 寫入與 Gate 4 上線硬閘門
1. 全面切換第一方壓縮 CDN、實體刪除 DIY 6 廢棄模組、`<head>` `preconnect` + `preload (fetchpriority="high")` + 前 4 卡 `loading="eager"`、保護 **LCP `≤ 2,000ms` / CLS `≤ 0.05` / INP `≤ 200ms`**。
2. Shoppaas 主題編輯器一律以 **`.fill()`** 一次寫入 `Head自定义代码` 與 `页尾自定义代码`（**嚴禁 `.type()`** 避免斷行毀掉 CSS 屬性），確認 `/api/theme/saveDiyData` HTTP 200。
3. **強制執行 Gate 4**：
   ```powershell
   node scripts/pre_deploy_gate.mjs --themes-dir <outputs/themes> --pdp-dir <outputs/pdp> --strict-v33
   ```
   （頁尾目標 `< 38 KB`、絕對上限 `< 58 KB`、JS 語法與內層作用域 0 錯、V3.3 核清除與 `86px` 留白檢查、0 舊圖、0 跨站共享指紋）。

### Phase 7｜Gate 5 / Gate 6 / Gate 7 全頁雙端實機終驗（缺一不可退回重修）
1. **Gate 5（獨立 Live 巡檢）**：執行 [scripts/verify_ktskill_live.ps1](./scripts/verify_ktskill_live.ps1) `-RequireV33`。
2. **Gate 6（台灣 TWNIC DoH 封鎖檢測）**：執行 [scripts/check_twnic_doh.mjs](./scripts/check_twnic_doh.mjs) 確認所有站點網域台灣 DNS 解析 **0% 封鎖**。
3. **Gate 7（強制真實瀏覽器雙端全頁捲動驗收）**：桌機 `1440×900`（頂／中／底）＋ 手機 `390×844`（頂／底）＋ 商品頁底 ＋ 部落格頁，逐項打勾 [references/gsc-and-recovery.md](./references/gsc-and-recovery.md) 8 項實機硬指標，任一失敗即退回重修！

### Phase 8｜GSC 帳號鎖定、錯峰 Sitemap 提交與部落格主動送審
- 鎖定指定 Google 帳號、防覆寫同步 `<meta>`、錯開 24–72 小時提交 `/sitemap.xml` 並重整讀回綠色 `成功`，對全部部落格文章 URL 手動「要求建立索引」。

### Phase 9｜每 15 天 Google 實時演算法追蹤、台灣前 30 SERP 與真鮮度營運
- 由自動化排程 `kt-google-algo-15d-sync`（每月 1 日與 16 日 09:00 `Asia/Taipei`）驅動：追蹤 Google 官方演算法與台灣前 30 SERP、檢查 TWNIC DoH 與線上站點健康度、更新 [data/google_algo_changelog.json](./data/google_algo_changelog.json) 與三處目錄，並輸出報告至 `./algo-reports\`；僅在有實質更新時同步更新 `dateModified`。
