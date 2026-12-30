# Google 實時演算法追蹤與 KTskill 適配基準報告（2026-12-28）

- **報告日期**：2026-12-28（`Asia/Taipei`）
- **任務類型**：首次基準審計（Baseline）＆ `KTskill V2.0 → V2.1` 演算法適配全面升級
- **下次預定同步**：每月 1 日與 16 日 09:00（`Asia/Taipei`，啟用每 15 天定時任務後自動執行）

---

## 一、Google 實時演算法最新動態總結（截至 2026-12-28）

2026 年 Google 搜尋演算法更新頻率顯著加快（全年共計 10 次核心／垃圾／Discover 更新），對台灣電商獨立站與多站矩陣最關鍵的近期變動如下：

1. **December 2026 Core Update（2026-12-02 ～ 2026-12-18，剛結束 10 天）**：
   - **勝出頁型**：具備真實原創圖、具體硬參數、同類差異化對比、清楚價格／配送資訊與結構化資料的**直接商品頁（PDP）**可見度顯著上升（業界追蹤約 +21%）。
   - **降權重災區**：僅換站名／Logo 的同質文章（約 -13%）、缺乏原創體驗的排行榜軟文，以及站內大量共用公版文案骨架的電商商品頁。
2. **December 2026 Spam Update（2026-12-08 ～ 2026-12-09）**：
   - 與 12 月核心更新重疊推進，重拳打擊 **Scaled Content Abuse（規模化公版內容）**、誇大自誇詞，並將「**刻意把內文切碎迎合 AI Overviews（artificial chunking）**」列為次級垃圾信號。
3. **November 2026 Core Update（2026-11-10 ～ 2026-11-24）＆ September 2026 Spam Update（2026-09-24 ～ 2026-10-08）**：
   - 嚴格強化跨頁實體一致性（可見售價、原價、庫存、規格必須與 JSON-LD 完全對齊）與站群程式碼／版型指紋辨識。
4. **提前預告：January 2027 Core Update（鮮度核心更新）**：
   - Google 罕見提前預告 2027 年 1 月核心更新將聚焦「**複雜多條件查詢（longer, more complex queries）的內容鮮度**」，明確獎勵真正更新行情與實測資訊的頁面，同時打擊只改 `dateModified` 卻無實質改動的「假日期刷新（fake date bumps）」。
5. **Structured Data 與 Core Web Vitals 2026 重點**：
   - 一般站點 `FAQPage` SERP 富摘要已停止，但保留搭配可見問答之 `FAQPage` 仍有助 **AI Overviews / GEO** 擷取；停用 7 項過時型別。
   - 電商優先型別：**`OnlineStore`**（`Organization` 子型別）、**`Product` + `ProductGroup`**、`OfferShippingDetails`、`MerchantReturnPolicy`，以及官方支援之成人限齡電商標記 **`hasAdultConsideration: https://schema.org/TobaccoNicotineConsideration`**。
   - **INP（Interaction to Next Paint `<= 200ms`）**全面取代 FID，成為 Core Web Vitals 互動性核心指標。

---

## 二、KTskill V2.0 與 Batch 4 實戰診斷出的五大關鍵缺口

對現行 `KTskill V2.0` 腳本、145 事實主庫與 Batch 4 五站實測產出進行量化稽核，發現五個必須立刻修補的缺口：

| 嚴重度 | 診斷發現 | 實測證據 |
| :---: | :--- | :--- |
| **高** | **同店不同品 PDP 公版重複率高達 70.5%** | 抽測 `voopoosp2_pdp.json` 同店商品兩兩 4-gram Jaccard：**平均 `70.5%`、最高 `82.7%`**（舊版 `check_cross_store_dup.mjs` 只驗跨站 `<25%`，未驗站內重複） |
| **高** | **五站共享 12 個 DOM / CSS 程式碼指紋** | Batch 4 五站全部共有 `tw-kt-v2`、`kt-v2-logo-lockup`、`kt-rec-grid`、`kt-rec-card`、`kt-pill-row`、`kt-mob-drawer`、`vpl-reels-wrap`、`vpl-cat-seo-box`、`vpl-blog-faq-item`、`data-v15-speed`、`data-v20-speed`、`data-kt-v2` |
| **高** | **分類頁執行期 `ReferenceError` 靜默中斷 Schema** | Batch 4 `build_ktv2_boutique_themes.mjs` 的 `fillCatAlts()` 誤宣告於內層 `mergeCatPages()` 內卻在外層呼叫，導致公開分類頁 `hasCollectionPage: false` |
| **中** | **145 事實主庫異常價、錯字與外部路徑耦合** | `sid 33` 售價異常為 `NT$10`、`sid 117` 原價為 `4.99`（共 132 筆原價未高於售價＋50）、20 筆含簡體／錯字（`哩啞`/`喜贝`/`註油`/`10个`/`HEAT喜貝`）、7 款 `specs` 為空，且腳本硬編碼歷史批次目錄 |
| **中** | **缺少獨立 `140/140` 展位分配器、上線硬閘門與 INP 紅線** | 實測 Batch 4 首頁 LCP 落在 `2,296–3,152ms`（超 2,000ms 目標），且尚無獨立 `allocate_140_showcase.mjs` 與 `pre_deploy_gate.mjs` |

---

## 三、本次已落地之 KTskill V2.1 升級清單

1. **內建淨化版 145 事實主庫**（`data/taiwan_145_facts_db.json`）：修補 `sid 33` 售價至 `300 TWD`、正規化 132 筆原價、清洗 20 筆繁中錯字、零捏造補齊 7 款空規格，`select_100_and_price.mjs` 改為優先內建載入。
2. **站內 PDP 去模板化硬門檻**：`check_cross_store_dup.mjs` 新增 `--mode intra-pdp`（預設門檻 `avg < 35%`、`max < 48%`）；`references/seo-geo-blog.md` 定版 **6 大品類差異化 PDP 架構**。
3. **全站命名空間隔離＋`OnlineStore` Schema**：`generate_unique_logo_svg.mjs` 新增 `--prefix <ns>` 與 `renderOnlineStoreJsonLd()`；`verify_ktskill_live.ps1` 升級 `-RequireV21` 支援獨立命名空間檢查與 `og:image`／`OnlineStore` 驗證。
4. **新增 `scripts/pre_deploy_gate.mjs` 上線前硬閘門**：一次攔截 `< 58,000B` UTF-8、JS 語法錯誤、**內層函式作用域外漏呼叫（實測精準抓出 `fillCatAlts` 同款 Bug）**、舊圖殘留、12 項跨站共享指紋及 PDP 雙向重複度。
5. **新增 `scripts/allocate_140_showcase.mjs` 二分圖展位分配器**：Kuhn 最大匹配數學保證單站 `28/28` 與五站 `140/140`（`sid` 與圖片雙重零重疊）。
6. **升級 `scripts/lint_seo_geo.mjs` V2.1**：擴充至 29 條禁詞（新增 2026-12 自誇排行詞與 `註油`）、加入 First-E 真實體驗／評測方法論檢核、支援獨立命名空間圖卡偵測。
7. **建立長期動態適配帳本與每 15 天自動化**：建立 `data/google_algo_changelog.json`、`references/google-algo-tracker.md` 與每 15 天排程任務 `kt-google-algo-15d-sync`。

---

## 四、對現役站群（Batch 4 等既有站點）之 P0 / P1 行動建議

- **P0（立即修復）**：修復 Batch 4 分類頁 `fillCatAlts()` 內層作用域 Bug 並重新發布清快取，讓 5 站 60 個分類頁正常輸出 `BreadcrumbList + CollectionPage` JSON-LD。
- **P1（下次內容迭代或新建批次）**：
  - 新批次（Batch 5 起）一律直接套用 `KTskill V2.1`（6 品類 PDP、`ns` 命名空間隔離、`OnlineStore` Schema、`pre_deploy_gate.mjs --strict-v21`）。
  - 既有 Batch 4 站點可於下次實質更新行情與 2027 新品時，順勢把核心 Top-20 流量商品頁升級為 6 品類去模板架構並補上 `hasAdultConsideration`，切勿無實質更新就改動 `dateModified`。

---

## 五、2026-12-28 排程首次試跑實測補充（台灣前 30 SERP ＋ 現役五站線上巡檢）

### 5.1 Google 官方更新最新複核
- **December 2026 Core Update**：`2026-12-02` ～ `2026-12-18`（歷時 16 天，已結束；Google 建議結束後至少觀察 1 週並依「商品頁／分類頁／部落格」分群判讀 GSC 流量，避免單看全站總數誤判）。
- **December 2026 Spam Update**：`2026-12-08` ～ `2026-12-09`（歷時約 28 小時，SpamBrain 全球部署，已結束）。
- **January 2027 Core Update**：`2026-12-16` 預告，尚待 2027 年 1 月正式釋出（焦點：複雜多條件查詢之內容鮮度）。本期截至 2026-12-28 無額外新釋出更新。

### 5.2 台灣核心關鍵字前 30 SERP 與市場行情快照
- **換彈封閉式（SP2S / RELX 4–7 代通配）**：主打即插即用與涼感茶果口味，市場單盒（3 顆裝）主流參考行情 **`NT$350 – NT$500`**。
- **開放式注油主機雙強**：
  - **OXVA Xlim Pro 2**（1300mAh、0.56 吋彩屏、30W、V3 頂注）：主機約 **`NT$900 – NT$1,300`**，空倉（3 顆）約 **`NT$300 – NT$400`**。
  - **VOOPOO Argus G2**（1000mAh、0.96 吋 TFT、Smart/Super/ECO、iCOSM 頂注）：主機約 **`NT$850 – NT$1,200`**，空倉約 **`NT$280 – NT$380`**。
- **30mL 丁鹽與排障藍海詞**：鹽博士（Dr. Salt）與茶香調（烏龍茶、鐵觀音、茉莉綠茶）維持台灣高搜尋熱度；「閃紅燈（接點清潔／短路／低壓保護）」與「漏油／冷凝液累積（夏季高溫車內熱脹冷縮、注油留 10–20% 空間）」仍是最強高轉換長尾入口。

### 5.3 現役 Batch 4 五站唯讀線上巡檢結果（`verify_ktskill_live.ps1`）
| 站點 Handle | 結果 | HTTP | 首頁 HTML | GSC Meta | `og:image` | V2 Logo / Schema | 舊版共享指紋數 | 廢棄 DIY 模組 | Sitemap 頁數 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `voopoosp2` | PASS | 200 | 349.3 KB | True | True | True | 6（V2.0 舊批） | 0 | 114 |
| `spoilcraft` | PASS | 200 | 349.5 KB | True | True | True | 6（V2.0 舊批） | 0 | 114 |
| `relxteahub` | PASS | 200 | 349.3 KB | True | True | True | 6（V2.0 舊批） | 0 | 114 |
| `iliapodlab` | PASS | 200 | 349.0 KB | True | True | True | 6（V2.0 舊批） | 0 | 114 |
| `lanapufflab` | PASS | 200 | 349.9 KB | True | True | True | 6（V2.0 舊批） | 0 | 114 |

> 彙總：**`5/5 PASS`**（線上運作穩定；註：Batch 4 為升級前所建 V2.0 站點，故含 6 項舊版共享 DOM 標記；後續新建站或大改版一律切至 V3.3 獨立命名空間使 `legacyFpCount = 0`）。

---

## 六、2026-12-28 同日融合升級：`KTskill V2.1 → V3.3` 終極標準定版

已將《台灣獨立站高規格內容要求與全站驗收完整手冊（V3.3 終極標準版）》全數工程化融合進本機 Windows 零依賴工具組（Node.js v22 ＋ PowerShell 5.1，三處目錄共 21 檔 SHA-256 全數一致、0 憑證外洩）：

1. **Google AI Mode Query Fan-Out ＋ 完整實體化 Schema**：
   - `lint_seo_geo.mjs --v3` 升級完整支援 `--type pdp|blog|category`，依 V3.3 第十章 100 分計分檢核 `130–170` 字自包含 GEO 事實段、原生 SSR 實拍商品跳轉圖卡數（PDP `≥3`／Blog `≥6`）、圖片 CWV 屬性、機器亂碼標題清洗與 AI Mode 10 大電商 Schema 欄位（自測 `PDP 100/100`、`Category 100/100`、`Bad Draft 0/100`）。
2. **Gate 1 站內分品類雙軌去重（實測反測精準度）**：
   - `check_cross_store_dup.mjs --mode intra-pdp` 整合內建 145 主庫 6 品類查表與型號剝除 H2 骨架指紋，反測 Batch 4 `voopoosp2_pdp.json` 精準揪出 **`6 cats=[device,disposable,empty_pod,oil,pod,refillable]`、`skeletons=1/4`、`sameCatAvg=74.87% (<35%)`、`crossCatAvg=67.44% (<20%)`**。
3. **新增 V3.3 核心資產與工具**：
   - `references/v33-brand-matrix-widgets.md`：2026-W51 八大品牌最新優勢與台灣行情矩陣＋6 層生態漏斗（L1–L6）。
   - `scripts/v33_widgets_and_cleaner.mjs`：4 套 `< 3.5 KB` 獨立命名空間原生互動決策小工具（`compat` 2,538B、`puff` 2,173B、`ohm` 2,206B、`tea` 2,429B）＋商品標題機器亂碼清洗器。
   - `scripts/pre_deploy_gate.mjs --strict-v33`（Gate 4）：整合目標 `< 38 KB`／絕對 `< 58 KB`、JS 語法／內層作用域與 V3.3 核清除舊模板、`≥ 86px` 頁尾留白、防畸變 `aspect-ratio:1/1` 檢查。
   - `scripts/check_twnic_doh.mjs`（Gate 6）：純 Node.js ＋ Windows 代理感知之台灣 TWNIC RFC-8484 DoH 0% 封鎖原生檢測器。
   - `references/gsc-and-recovery.md`：升級為 20 大排雷與 V3.3 Gate 1–7（含真實瀏覽器雙端從頂捲到底 8 項打勾清單）。


