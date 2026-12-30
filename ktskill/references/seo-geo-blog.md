# KTskill V3.3 SEO × GEO 四大頁面規範、6 品類異構 PDP、部落格 8 大架構與 AI Mode Schema

本文件全面落實 V3.3 終極標準第二、三、四、五、八、九、十章，對標 **Google 2025–2026 Core/Spam Updates（反 Sitewide Quality Leakage／反 Swap Test）** 與 **Google AI Mode Query Fan-Out 實體化索引**。

---

## 一、Google AI Mode Query Fan-Out 寫作鐵律與 29+ 禁用詞／標題清洗紅線

### 1.1 自包含事實段與五步優勢轉換公式
1. **首屏 GEO 直答膠囊**：PDP `40–60` 字（型號＋領先優勢＋微調 `NT$` 實價＋防買錯邊界）；Blog `60–90` 字（具名台灣主筆＋更新日期＋三條快判結論）；Category `50` 字選購定調。
2. **`130–170` 字自包含 GEO 事實段（Query Fan-Out 核心）**：每個 H2 章節開頭提供獨立成立的 `90–280` 字（最佳 `130–170` 字）事實 `<p>` 段落，用硬數據拆解該品勝過同級款的具體原因（PDP `≥ 2` 段、Blog `≥ 4–5` 段、Category `≥ 1` 段），**不看上下文亦能被 AI 整段擷取**，同時維持行文自然不刻意切碎。
3. **語意 HTML 雙表**：`<table><thead><tbody>`（嚴禁純圖片表格）；PDP 必含「硬體實測表＋同站真實競品橫評表」，Blog 必含「6 款實拍熱銷品表＋路線／成本／相容／甜涼四維橫評矩陣」。
4. **誠實 Pros & Cons ＋ 台灣在地共識**：每頁必寫 `≥ 3` 項具體優點＋`≥ 2` 項誠實限制／勸退邊界，結合台灣手搖無糖標準、高鐵氣壓與海島潮濕實測共識。
5. **100% 單源事實與真鮮度**：對齊內建淨化主庫 [../data/taiwan_145_facts_db.json](../data/taiwan_145_facts_db.json) 與 [./v33-brand-matrix-widgets.md](./v33-brand-matrix-widgets.md)；**嚴禁無實質改動就假刷 `dateModified`**。

### 1.2 禁用詞庫、台灣正字與機器亂碼標題清洗（已寫入 `lint_seo_geo.mjs --v3` & `v33_widgets_and_cleaner.mjs`）
- **AI 模板與洩漏禁詞**：`實體身份檔案`、`實體身份解析`、`型號屬性辨識`、`實體用途核實`、`部件條件解析`、`產品狀態對照`、`停用界線`、`使用界線`、`底座反覆滲液`、`本列未列出額外數`、`頁面設定（發佈時不顯示`、`&lt;!--`。
- **台灣正字替換**：`電子煙博客` → `評測部落格`；`預填一體式電子煙 / 一次性电子烟` → `拋棄式電子煙`；`註油` → `注油`；`哩啞` → `哩亞`；`喜贝` → `喜貝`；`10个` → `10顆`；`HEAT喜貝` → `HEBAT喜貝`。
- **醫療／自誇禁詞**：`絕對無害`、`完全無害`、`有效戒菸`、`幫助戒菸`、`健康替代`、`全網第一`、`全台灣第一`、`唯一正品`、`絕對最強`、`秒殺全網`、`百分之百不漏油`、`零故障`。
- **商品卡機器亂碼標題自動清洗（V3.3 新增）**：
  - 自動去除前綴 `^save NT\$[\d.,]+\s*TWD`。
  - 自動截斷 `｜` 後方殘留機器字樣：`狀態提示`、`部件用途`、`核心功能解析`、`結構責任查驗`、`功能答案核實`、`規格功能`、`狀態回應`、`螢幕狀態`、`需求用途解析`、`電子煙燈號`、`部件作用核實`、`本體用途`、`規格歸屬`。
- **全站法規與電氣安全底線（每頁必含）**：
  - 客觀標註台灣《菸害防制法》規範：「依台灣現行《菸害防制法》全面禁止製造、輸入、販賣、供應、展示、廣告或使用電子煙；本站內容僅供年滿 20 歲成年讀者作硬體規格對照、防偽鑑真與電氣安全科普參考，未滿 20 歲及非吸菸者請勿接觸使用」。
  - 統一充電安全提醒：「限用標準 `5V/1A` 電源頭慢充（30–40 分鐘燈滅即拔），嚴禁手機 `20W+` PD/QC 快充頭」。

---

## 二、深度商品頁（PDP）：10 大模組 × 6 大品類異構骨架（反站內 Swap Test）

### 2.1 10 大高推流 Helpful Content 模組（直寫進 Excel Col 22 原生 SSR HTML）
1. In-Page 快速跳轉條
2. 首屏 40–60 字 GEO 直答膠囊
3. 品牌故事與台灣市場口碑定位
4. 霧化器／網芯／陶瓷芯／氣壓感應與 `5V/1A` 供電工作原理
5. 全口味 1–5 分甜度／涼度感官評分表（適用油／彈／拋棄式）
6. 雙張實測參數表 ＋ 同站真實可點擊競品橫評表
7. 誠實 Pros & Cons（3 優點＋2 誠實勸退邊界）
8. 台灣在地實測場景共識（手搖無糖標準／高鐵氣壓／海島潮濕）
9. 4 步防偽鑑真 ＋ 故障排查表（症狀 → 原因 → 排除步驟）
10. 5–6 題專屬 `<details><summary>` FAQ ＋ **文末 `≥ 3` 欄原生 SSR 實拍商品跳轉圖卡**（必帶 `width="400" height="400"` `alt` `loading="lazy"`、品牌、單行不換行微調 `NT$` 實價、`查看 ↗`）＋ 分類快捷膠囊 ＋ 完整 AI Mode JSON-LD。

### 2.2 強制 6 大品類異構章節骨架（嚴禁同店 100 品共用同一組一到七標題！）

| 品類代碼 | 對應商品類型 | 專屬異構章節骨架（H2 節奏與核心關注點） |
| :--- | :--- | :--- |
| **`oil`** | 30ml 丁鹽煙油 | 配方流動與擊喉摘要 → VG:PG 黏度與適配歐姆表 → 積碳壽命與甜度分級比較 → 靜置潤芯 10 分鐘實測節奏 → 適合／不適合口糧判定 → 防漏與避光保存守則 → 選油 FAQ ＋ SSR 3 欄實拍圖卡 |
| **`disposable`** | 大口數拋棄式 | 實測差旅續航速判 → 標稱口數 vs 台灣日均口數（`0.65` 係數）換算表 → 同口數區間機種電力衰減對比 → 氣壓防滲與尾段味覺穩定紀錄 → 優劣誠實拆解 → `5V/1A` 飯店補電與收納指南 → 差旅 FAQ ＋ SSR 實拍圖卡 |
| **`empty_pod`** | 注油空彈／空倉 | 霧化芯壽命與相容直答 → 阻值（`0.4–1.2Ω`）與注油孔結構表 → 網狀芯 vs 陶瓷芯回油效率對照 → 注油八分滿與防炸油 SOP → 優點與耗材成本邊界 → 焦味換倉判別與滲液處理 → 空倉 FAQ ＋ SSR 實拍圖卡 |
| **`refillable`** | 開放式注油主機 | 瓦數輸出與半年省錢速覽 → 電池 mAh／功率曲線／進氣微調規格表 → 與拋棄式半年花費精算對照 → MTL／RDL 氣閥實戰手感 → 玩家級優缺點評語 → 電極清潔與防過充保養 → 主機 FAQ ＋ SSR 實拍圖卡 |
| **`device`** | 封閉換彈主機 | 接口代數相容結論 → 機身輸出檔位與兼容煙彈紅綠燈矩陣 → 同價位換彈機身實測橫評 → 磁吸手感與多檔功率溫差體驗 → 誠實優劣提醒 → 閃紅燈／感應孔進液快速排障 → 排障 FAQ ＋ SSR 實拍圖卡 |
| **`pod`** | 預注油成品煙彈 | 風味輪廓與擊喉速評 → 甜度／涼度／茶果層次量化表 → 站內同味型熱門煙彈盲測對照 → 台灣手搖無糖標準適口性分析 → 久抽耐膩度與限制 → 防冷凝液咕嚕聲甩油法 → 口味 FAQ ＋ SSR 實拍圖卡 |
| **`hnb_device`** | 加熱菸主機／二回機（IQOS／Ploom／GLO／Fasoul／HiTASTE） | 加熱原理與相容菸彈紅綠燈結論 → 電量 mAh／滿電支數／預熱秒數／一彈兩抽規格表 → 同級原廠機 vs 二回機省錢橫評表 → 連續吸用溫控與清潔維護手感 → 誠實 Pros & Cons（含加熱片／感應片差異） → 異常閃燈與防受潮保養 SOP → 加熱主機 FAQ ＋ SSR 實拍圖卡 |
| **`hnb_stick`** | 加熱菸彈（日韓亞 TEREA／Ploom 七星駱駝／EVO） | 版本產地與涼度／爆珠風味速判 → 濃淡／涼度／爆珠層次對照表 → 日版 vs 韓版 vs 亞版同味型實測橫評 → 適用主機世代防買錯核對（ILUMA 感應片 vs 舊針式 vs Ploom 互不相容） → 誠實適口性與保存防潮建議 → 整條／單包選購 FAQ ＋ SSR 實拍圖卡 |

> **Gate 1 數學驗收紅線**（[../scripts/check_cross_store_dup.mjs](../scripts/check_cross_store_dup.mjs) `--mode intra-pdp`）：**站內同品類 `< 35%`**、**站內跨品類 `< 20%`**、**獨立品類骨架數 `≥ 4`**；**Gate 2 跨站 `< 25%`**（目標平均 `< 15%`）。

---

## 三、旗艦／支柱部落格 8 大架構 ＋ 分類選購中樞（Category Hub）

### 3.1 單篇部落格 8 大高轉換架構
1. **單篇單一搜尋意圖**（緊扣該站垂直定位與 L1–L6 漏斗層級）。
2. **首屏 GEO 直答結論框**：具名台灣評測主筆（職稱／實測地點）＋ 更新日期 ＋ 三條買前快判結論。
3. **快速跳轉條 ＋ `≥ 5–10` 個清晰 H2**（每個 H2 首段為 `130–170` 字自包含事實段）。
4. **雙張原創實測表格**：Table 1（站內 6 款真實可點擊實拍熱銷品＋實價）、Table 2（路線／成本／世代相容／甜涼分級四維橫評矩陣含 Pros & Cons）。
5. **電氣與台灣氣候實戰養護**：`5V/1A` 慢充、海島防冷凝甩油法、開放空倉八分滿注油＆靜置 10 分鐘。
6. **誠實 Pros & Cons**（`≥ 3` 亮點＋`≥ 2` 誠實限制）。
7. **6–8 題高意圖 PAA 問答**（`<details open><summary>`）。
8. **文末 6 欄原生 SSR 實拍商品跳轉圖卡（跨 5 站 `30/30` 零重疊）＋ 分類膠囊 ＋ 完整 JSON-LD ＋ 法規聲明**；後台必用「HTML 原始碼模式」寫入（0 `&lt;h2&gt;` 轉義）、`标签` 留空、路由 `/blog/a/<slug>.html`。

### 3.2 分類選購中樞（Category Hub）
- 每站至少 4–6 個核心分類頁配置 **`350–600` 字**選購指南（含 1 張 3–5 列快篩對照表＋3 題分類 FAQ＋`CollectionPage + ItemList + BreadcrumbList` JSON-LD），並通過 `lint_seo_geo.mjs --v3 --type category ≥ 90`。

---

## 四、Google AI Mode 實體化 JSON-LD 必備欄位清單

| 頁面類型 | 強制 JSON-LD 結構與必備欄位 |
| :--- | :--- |
| **全站共用（`<head>`）** | `OnlineStore`（或 `Organization`：`@id`, `name`, `alternateName`, `url`, `logo ImageObject 128×128`, `knowsAbout`, `hasMerchantReturnPolicy`）＋ `WebSite`（`@id`, `url`, `name`, `inLanguage: "zh-Hant-TW"`, `publisher`） |
| **商品頁（PDP，直寫 Col 22）** | `BreadcrumbList`（3 層）＋ `Product`（必含 `sku`、巢狀 `Brand`、`description ≥ 150 字`、`additionalProperty` 技術參數陣列）＋ `Offer`/`AggregateOffer`（`priceCurrency: "TWD"`, 微調 `price`, `priceValidUntil` ISO-8601 +90 天, `availability: InStock`, `shippingDetails` (`OfferShippingDetails`, TW), `hasMerchantReturnPolicy` (`MerchantReturnPolicy`, TW)）＋ `hasAdultConsideration: "https://schema.org/TobaccoNicotineConsideration"` ＋ `Person`（具名主筆綁定 `review.author`）＋ `FAQPage` ＋ `datePublished`/`dateModified` |
| **部落格（Blog）** | `BreadcrumbList` ＋ `Article`（`headline`, `description`, `datePublished`, `dateModified`, `author Person`, `publisher Organization/OnlineStore`, `mainEntityOfPage`）＋ `FAQPage`（搭配可見問答作 GEO 擷取） |
| **分類中樞（Category）** | `CollectionPage` ＋ `ItemList`（Top 6–10 精選商品名稱／網址／實價）＋ `BreadcrumbList` |
