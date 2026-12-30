# KTskill V3.3 Google 實時演算法追蹤與每 15 天適配作戰手冊

本文件為 `KTskill V3.3` 因應 **Google 2025–2027 實時搜尋演算法**（Core Updates、Sitewide Quality Leakage、SpamBrain、AI Mode Query Fan-Out 實體化索引與 Core Web Vitals INP）建立的長期動態適配基準，配合 [google_algo_changelog.json](../data/google_algo_changelog.json)、[v33-brand-matrix-widgets.md](./v33-brand-matrix-widgets.md) 與 **每 15 天定時追蹤任務** 持續演進。

---

## 一、2026–2027 Google 實時演算法核心變局（基準日：2026-12-28）

2026 年 Google 搜尋更新頻率大幅加密（全年達 10 次核心／垃圾／Discover 更新），對台灣跨境電商與垂直站群產生五大決定性影響：

| 更新節點 | 官方焦點與實測勝敗規律 | KTskill V2.1 強制工程適配 |
| :--- | :--- | :--- |
| **2026 年 11–12 月 Core Updates**（11/10–24、12/2–18） | **真實商品頁（PDP）可見度大幅上升（實測 ~+21%）**，前提是具備原創實拍、具體硬數據、實測觀點與結構化資料；**「只換 Logo／只換站名」的同質部落格與套版商品頁平均下滑 ~13%** | ① 全面導入 **6 大品類差異化 PDP 架構**＋**站內 PDP 去重硬門檻**（`check_cross_store_dup.mjs --mode intra-pdp`，平均 `<35%`、單對最高 `<48%`）<br>② 徹底清除跨站共享 DOM/CSS 指紋 |
| **2026 年 9 月／12 月 Spam Updates**（9/24–10/8、12/8–9） | 重拳打擊 **Scaled Content Abuse（規模化公版生成）**、自誇排名軟文（如「全網第一／絕對最強」），並將**刻意切碎文章迎合 AI 摘要（artificial chunking）**列為次級垃圾訊號 | ① `lint_seo_geo.mjs` V2.1 新增自誇禁詞扣分與真實體驗／評測方法（First-E）檢核<br>② 保持自然流暢的 220–320 字完整繁中語意段落，杜絕碎片化拼湊 |
| **2027 年 1 月 Core Update（已提前預告）** | 聚焦 **複雜多條件長查詢（multi-condition queries）的內容鮮度**，獎勵實質更新實測與行情之頁面；**嚴打僅改 `dateModified` 假更新（fake date bumps）** | ① 嚴禁無實質改動即刷新 `dateModified`<br>② 部落格與核心 PDP 僅在補入新實測數據、新口味或真實價格帶變動時同步更新日期與修訂紀錄 |
| **Structured Data 2025–2026 重整** | 停用 7 項舊型別；一般站點停發 `FAQPage` SERP 富摘要，但 **`OnlineStore`、`ProductGroup`（多口味／多色變體）、`OfferShippingDetails`、`MerchantReturnPolicy`、`hasAdultConsideration`（`TobaccoNicotineConsideration`）**成為電商核心信號 | ① `<head>` 升級 `OnlineStore`（128×128 `ImageObject` + `knowsAbout` + 退換貨政策）<br>② 商品頁補齊 `Product` + `hasAdultConsideration`（成人口味／霧化品官方合規標記）與台灣配送／退貨政策<br>③ `FAQPage` 僅保留於有真實可見問答之頁面作為 **GEO / AI Overviews** 擷取信號 |
| **Core Web Vitals 2026（INP 全面生效）** | **INP（Interaction to Next Paint `<= 200ms`）**正式取代 FID 評估所有點擊與輸入延遲；**LCP `<= 2.5s`**、**CLS `< 0.1`** | ① KTskill V2.1 紅線：**桌面 LCP `<= 2,000ms`、CLS `<= 0.05`、INP `<= 200ms`**<br>② 首屏 Hero 採「非阻塞先行掛載」＋抽屜／分類「展開更多」避免長同步 DOM 阻塞 |

---

## 二、KTskill V2.1 針對 2026–2027 演算法的六大關鍵升級

1. **站內 PDP 去模板化（根治 70%+ 同店套版風險）**：
   - 過去僅檢查「跨站同品 `<25%`」，忽略同店 100 筆 PDP 共用同一個大段文案骨架（歷史 Batch 4 實測同店不同品 4-gram Jaccard 高達 **70.5% avg / 82.7% max**）。
   - V2.1 強制依 **6 大商品品類原形**（① 換彈主機、② 成品煙彈、③ 大口數拋棄式、④ 開放式注油主機、⑤ 空煙彈／霧化芯、⑥ 30mL 丁鹽煙油）建立截然不同的段序、評測維度、表格欄位與真實故障情境，並以 `node scripts/check_cross_store_dup.mjs --mode intra-pdp` 強制驗收 **同店平均 `<35%`、最高 `<48%`**。
2. **全站 DOM／CSS／Data 屬性命名空間隔離（0 共享程式碼指紋）**：
   - 徹底廢棄五站共用 `.tw-kt-v2`、`.kt-v2-logo-lockup`、`.kt-rec-grid`、`.kt-pill-row`、`.kt-mob-drawer`、`.vpl-reels-wrap`、`.vpl-cat-seo-box`、`.vpl-blog-faq-item`、`data-v15-speed`、`data-v20-speed`、`data-kt-v2` 等固定前綴。
   - 每站於 `manifest.json` 指派專屬短前綴 `ns`（如 `vp4`、`sc9`、`rt2`、`ip7`、`lp5`），透過 `generate_unique_logo_svg.mjs --prefix <ns>` 與主題建置器全面替換，並由 `pre_deploy_gate.mjs --strict-v21` 於上線前強制阻斷任何跨站共享識別詞。
3. **上線前硬閘門（`pre_deploy_gate.mjs`）消除靜默執行期 Bug**：
   - 歷史 Batch 4 曾因分類頁 `fillCatAlts()` 誤宣告於內層函數 `mergeCatPages()` 內，導致公開頁拋出 `ReferenceError` 而中斷 `BreadcrumbList + CollectionPage` JSON-LD 注入。
   - V2.1 強制於上傳 Shoppaas 前執行 `pre_deploy_gate.mjs`，自動掃描 `<58KB` UTF-8、JS 語法與跨作用域未宣告函式呼叫、`0 github.io`、`0` 舊 CDN、`0` 跨站指紋與雙向去重門檻。
4. **2026–2027 電商 Schema 合規與 SSR 優先**：
   - `<head>` 採用 **`OnlineStore`**（`Organization` 子型別）＋ `WebSite`，保留首頁與分類頁之關鍵結構化資料零錯誤輸出；商品頁補齊 `Product`、`OfferShippingDetails`、`MerchantReturnPolicy` 與 `hasAdultConsideration: "https://schema.org/TobaccoNicotineConsideration"`。
   - 關鍵商品描述、規格雙表、分類 SEO Title/Meta 與主圖 `alt` 必須採 **SSR 後台直出**（Googlebot Wave 1 立即索引），不可仰賴延後 JS 補字。
5. **內建淨化版 145 事實主庫與獨立 `140/140` 展位分配器**：
   - `data/taiwan_145_facts_db.json` 內建於 Skill 內，已清洗 `sid 33` 10 元異常價、修正 114 筆 `origPrice <= price` 與 `4.99` 殘值、統一 20 筆簡體／錯字（`哩亞`、`喜貝`、`注油`、`HEBAT喜貝`、`10顆`），並以零捏造方式補齊 7 款空規格品。
   - 新增獨立工具 `scripts/allocate_140_showcase.mjs`，以 MRV 二分圖演算法數學保證單站 `28/28` 與五站 `140/140` 展位零重疊。
6. **真鮮度營運與每 15 天演算法自動同步閉環**：
   - 配合 2027 年 1 月鮮度核心更新，嚴格落實「**有實質更新才改日期**」，並透過每 15 天（每月 1 日與 16 日 09:00 台北時間）自動排程持續追蹤 Google 官方更新動態與台灣前 30 SERP 變化。

---

## 三、每 15 天自動追蹤與適配作業 SOP（Phase 9 升級版）

每 15 天（每月 1 日、16 日 09:00 `Asia/Taipei`）執行以下五步閉環：

1. **即時檢索 Google 官方動態（過去 15–30 天）**：
   - 查詢 Google Search Status Dashboard（`status.search.google.com`）、Google Search Central Blog 與主要 SEO 權威媒體，確認是否有新的 Core Update、Spam Update、Discover Update、Structured Data 新增／廢棄或 Core Web Vitals 門檻異動。
2. **掃描台灣核心品類前 30 SERP 與 AI Overviews 呈現**：
   - 抽檢台灣核心字群（`SP2S 煙彈／主機`、`RELX 通用煙彈排障`、`OXVA Xlim / VOOPOO Argus 注油主機`、`30ml 茶香丁鹽煙油`、`大口數拋棄式`），觀察前排勝出頁型（PDP vs. 部落格）、AI Overviews 引用段落特徵、熱門新品／口味與街頭價格區間變化。
3. **比對並更新知識帳本與 Skill 規範**：
   - 讀取並比對 `~/.gemini/config/skills/ktskill\data\google_algo_changelog.json` 與本文件；
   - 若偵測到**實質官方演算法或 Schema 變更**，立即更新 `google_algo_changelog.json`、`references/google-algo-tracker.md` 與受影響的 `SKILL.md`／檢核腳本規則，並**同步鏡像至三處 Skill 目錄**（`.gemini\config\skills\ktskill`、`Documents\GPT skill\KTskill`、`.codex\skills\ktskill`）。
4. **抽檢線上現役站點健康度**：
   - 呼叫 `scripts/verify_ktskill_live.ps1` 對現役清單站點執行唯讀線上巡檢（HTTP 200、HTML 體積、Schema、Sitemap、死區殘留），及早發現線上異常。
5. **產出繁體中文半月適配報告**：
   - 輸出固定格式報告至 `./algo-reports\YYYY-MM-DD_google-algo-adaptation-report.md`，清楚列明：
     - 本期 Google 官方演算法與政策異動（含「無新更新」明確標示）
     - 台灣前 30 SERP 與 AI Overviews 趨勢變化
     - `KTskill` 規則／腳本實質更新清單（若有）
     - 現役站點健康度與 P0／P1／P2 內容真鮮度修訂建議（**明確禁止假改日期戳**）
