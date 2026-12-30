# 台灣獨立站「高規格內容要求與全站驗收完整手冊」（V3.3 終極標準版）

> **IMPORTANT**
> **適用範圍**：所有台灣 Shoppaas B2C 獨立站之新建站、舊站改造升級、商品頁（PDP）、部落格（Blog）、分類頁（Category Hub）、首頁裝修與上線前 QA 驗收一律強制遵循本手冊。
> **演算法對標基準**：Google 2025–2026 Core Updates（含 November–December 2026 Core Update / Sitewide Quality Leakage）、SpamBrain 站群指紋與 Doorway Page 查殺、Scaled Content Abuse（Swap Test）、Google AI Mode Query Fan-Out 實體化索引，以及 V3.3 雙端全頁視覺零殘留紅線。

---

## 第一章｜2026 Google 演算法四大生死底線（為何必須執行高規格標準）

1. **反 Sitewide Quality Leakage（防薄頁拖垮整站）**：只放通用參數或複製賣場套話的商品頁會拉低整站權重，連帶拖垮首頁與分類頁排名。每一款商品必須寫出「別家抄不走、同品類也不撞詞的具體硬體／配方優勢證據塊」。
2. **反 Swap Test（站內＋跨站替換測試）**：把站名遮住後，若多站呈現相同目錄、相同 `NT$` 價格、相同頁首結構或單站 100+ 頁商品全套同一個「一到七」標題骨架，就會被判定為規模化垃圾站群。必須達成「站內異構骨架＋跨站目錄／定價／版型／命名空間／分類樹／圖庫／人設全維度解耦」。
3. **搶攻 Google AI Mode Query Fan-Out（查詢扇出）與 Indexed Entities 實體化**：Google 已縮減傳統 SERP 折疊式 FAQ 展示，改為透過 `Product`（必含 `sku`、`Brand`、`description >= 150 字`、`additionalProperty`、`OfferShippingDetails`、`MerchantReturnPolicy`）與 `Organization` / `Article` 建構索引實體；同時 AI Mode 會把用戶單一提問拆解成多個隱藏子查詢，只要正文每節開頭具備 **130–170 字獨立自包含事實段**，就能直接被 AI 整段擷取引用。
4. **雙端體驗與視覺零缺陷（V3.3 血淚硬門檻）**：任何「重複頁尾、舊模板英文殘留、漂浮搜尋框壓字、頁首頁尾消失、手機圖片拉伸切邊、懸浮按鈕蓋住頁尾警語、灰山峰佔位圖、同排重複圖片、機器亂碼標題」皆視為 P0 致命不合格，未修正前嚴禁報完成。

---

## 第二章｜全站四大頁面「高規格內容硬指標總表」

所有頁面於上稿前皆須通過自動化檢核腳本 `node ktskill/scripts/lint_seo_geo.mjs <file> --v3 --type <pdp|blog|category>`（及格線 ≥ 90/100，交付目標 95–100/100）：

| 檢核項目 | 商品詳情頁（PDP） | 支柱部落格（Pillar Blog） | 週更支援文（Cluster Blog） | 分類選購中樞（Category Hub） |
| :--- | :--- | :--- | :--- | :--- |
| **可見繁中字數** | 1,500–3,200 字（硬下限 ≥ 1,500） | 3,000–4,500 字（硬下限 ≥ 3,000） | 2,000–3,000 字 | 350–600 字（硬下限 ≥ 350） |
| **H2 結構段數** | ≥ 4–7 段（必依 6 品類＋加熱菸異構） | ≥ 5–7 段（8 大標準架構） | ≥ 5 段 | ≥ 2 段 |
| **首屏 GEO 直答膠囊** | 40–60 字（型號＋優勢＋微調 NT$＋防買錯） | 60–90 字（主筆＋實測結論＋決策準則） | 60 字精準快判 | 50 字分類選購定調 |
| **130–170 字自包含 GEO 事實段** | ≥ 2 段（90–280 字獨立 `<p>`） | ≥ 4–5 段（90–240 字獨立 `<p>`） | ≥ 4 段 | ≥ 1 段 |
| **語意 HTML 表格 (`<table>`)** | ≥ 2 張（實測參數表＋競品橫評表） | ≥ 2–3 張（6 款實拍表＋路線/成本對照表） | ≥ 2 張 | ≥ 1 張（3–5 列快篩表） |
| **GEO 硬數據密度** | ≥ 12 處（ml/mAh/W/Ω/mg/%/口/分鐘/天/★） | ≥ 20 處 | ≥ 15 處 | ≥ 6 處 |
| **客觀正反評比 (Pros & Cons)** | 必含（≥ 3 優點＋≥ 2 誠實限制） | 必含（≥ 3 優點＋≥ 2 誠實限制） | 必含 | 簡要適合／不適合提醒 |
| **專屬 FAQ 問答數** | ≥ 5–6 題（`<details><summary>`） | ≥ 6–8 題 | ≥ 5 題 | ≥ 3 題 |
| **原生 SSR 實拍商品跳轉圖卡** | ≥ 3 張（直寫進商品描述 HTML / Excel Col 22） | ≥ 6 張（同批 5 站 30/30 零重複） | ≥ 3–6 張 | 分類頁內建商品清單＋41/41 實拍封面 |
| **站內有效內鏈數** | ≥ 5 條（0 死鏈、0 404） | ≥ 8–12 條（串聯商品／分類／政策） | ≥ 6 條（首段必回鏈支柱文） | ≥ 4 條 |
| **JSON-LD 結構化資料** | `Product`＋`Offer`＋`Shipping`＋`Return`＋`additionalProperty`＋`BreadcrumbList`＋`Person`＋`FAQPage` | `Article`＋`Person`＋`BreadcrumbList`＋`FAQPage`＋`dateModified` | 同支柱文 | `CollectionPage`＋`ItemList`＋`BreadcrumbList` |
| **合規與安全底線** | `5V/1A` 慢充提醒 ＋ 台灣《菸害防制法》未滿 20 歲警語 | 同左 | 同左 | 同左 |

---

## 第三章｜深度商品頁（PDP）寫作規範與「6 大品類異構骨架」

### 1. 產品優勢 → SEO × GEO 五步轉換公式

每一款商品不可寫成千篇一律的規格複讀機，必須嵌入以下五層訊號：

1. **首屏 60 字實體直答膠囊**：直接講清「型號＋領先技術優勢＋微調後 `NT$` 實價＋相容／防買錯邊界」（例：Legend S 快插拔 3 次切換 8W/9W，與 New Max 互不相容）。
2. **130–170 字專屬優勢實證段**：用具體數據（mAh / W / Ω / ml / mg / VG:PG / 口數）拆解該品勝過同級款的關鍵原因，杜絕空洞形容詞（如「超好用、絕佳品質」）。
3. **雙表對照（Table 1 硬體實測表 ＋ Table 2 競品橫評／防買錯表）**：一律用原生語意 `<table><thead><tbody>`，嚴禁貼純圖片表格，並附上 2–3 款站內真實可點擊的對照商品連結。
4. **10 大高推流 Helpful Content 模組（依品類自然融入）**：
   - ① In-Page 快速跳轉條
   - ② 首屏 GEO 直答
   - ③ 品牌故事與台灣市場口碑定位
   - ④ 霧化器／網芯／陶瓷芯／氣壓感應與 `5V/1A` 供電工作原理
   - ⑤ 全口味 1–5 分甜度／涼度感官評分表
   - ⑥ 雙張實測參數／競品橫評表
   - ⑦ 誠實 Pros & Cons（3 優點＋2 誠實勸退邊界）
   - ⑧ 台灣在地實測場景共識（手搖無糖標準／高鐵氣壓／海島潮濕）
   - ⑨ 4 步防偽鑑真 ＋ 故障排查表（症狀 → 原因 → 排除步驟）
   - ⑩ 5–6 題專屬 FAQ ＋ 文末 3 欄原生 SSR 實拍跳轉圖卡（含 `width="400" height="400"`、品牌、單行不換行 `NT$` 實價、查看 ↗）＋分類快捷膠囊。
5. **AI Mode 完整實體 JSON-LD**（詳見第八章）。

### 2. 反站內 Swap Test「6 大品類＋加熱菸異構骨架」（強制執行）

嚴禁同一站內百頁商品共用同一組「一到七」固定標題！必須依實質品類切換互不重疊的章節架構：

| 品類代碼 | 對應商品類型 | 專屬異構章節骨架（H2 節奏與核心關注點） |
| :--- | :--- | :--- |
| **`oil`** | 30mL 丁鹽煙油 | 配方流動與擊喉摘要 → VG:PG 黏度與適配歐姆表 → 積碳壽命與甜度分級比較 → 靜置潤芯 10 分鐘實測節奏 → 適合／不適合口糧判定 → 防漏與避光保存守則 → 選油 FAQ ＋ SSR 3 欄實拍圖卡 |
| **`disposable`** | 大口數拋棄式 | 實測差旅續航速判 → 標稱口數 vs 台灣日均口數（0.65 係數）換算表 → 同口數區間機種電力衰減對比 → 氣壓防滲與尾段味覺穩定紀錄 → 優劣誠實拆解 → `5V/1A` 飯店補電與收納指南 → 差旅 FAQ ＋ SSR 實拍圖卡 |
| **`empty_pod`** | 注油空彈／空倉 | 霧化芯壽命與相容直答 → 阻值（0.4–1.2Ω）與注油孔結構表 → 網狀芯 vs 陶瓷芯回油效率對照 → 注油八分滿與防炸油 SOP → 優點與耗材成本邊界 → 焦味換倉判別與滲液處理 → 空倉 FAQ ＋ SSR 實拍圖卡 |
| **`refillable`** | 開放式注油主機 | 瓦數輸出與半年省錢速覽 → 電池 mAh／功率曲線／進氣微調規格表 → 與拋棄式半年花費精算對照 → MTL／RDL 氣閥實戰手感 → 玩家級優缺點評語 → 電極清潔與防過充保養 → 主機 FAQ ＋ SSR 實拍圖卡 |
| **`device`** | 封閉換彈主機 | 接口代數相容結論 → 機身輸出檔位與兼容煙彈紅綠燈矩陣 → 同價位換彈機身實測橫評 → 磁吸手感與多檔功率溫差體驗 → 誠實優劣提醒 → 閃紅燈／感應孔進液快速排障 → 排障 FAQ ＋ SSR 實拍圖卡 |
| **`pod`** | 預注油成品煙彈 | 風味輪廓與擊喉速評 → 甜度／涼度／茶果層次量化表 → 站內同味型熱門煙彈盲測對照 → 台灣手搖無糖標準適口性分析 → 久抽耐膩度與限制 → 防冷凝液咕嚕聲甩油法 → 口味 FAQ ＋ SSR 實拍圖卡 |
| **`hnb_device` / `hnb_stick`** | 加熱菸主機／二回機／感應菸彈 | 無針電磁感應／一彈兩抽烘烤速判 → 續航支數、溫區與相容彈規格表 → 一彈兩抽半年省費精算對比 → 台灣通勤氣味與防斷片實測 → 優缺點與跨系不相容邊界 → 清潔與 `5V/1A` 慢充排障 FAQ ＋ SSR 實拍圖卡 |

---

## 第四章｜旗艦部落格與主題叢集標準（8 大架構 × 6 層漏斗）

### 1. 單篇部落格「8 大高轉換標準架構」
1. **單篇單一搜尋意圖**：切忌把所有品牌大雜燴寫在同一篇，必須緊扣該站垂直定位與當週關鍵字主題。
2. **首屏 GEO 直答結論框**：開頭即標示「具名台灣評測主筆（職稱／實測地點）＋更新日期＋三條買前快判結論」。
3. **快速跳轉導覽條 / 清晰 H2 結構**：至少 5–7 個 H2，每個 H2 第一段控制在 **130–170 繁體字自包含事實段**（不看上下文也能完整成立，專攻 AI Mode 引用）。
4. **雙張原創實測表格**：
   - Table 1：站內 6 款真實可點擊實拍熱銷品對照（型號連結＋品牌＋實測規格摘要＋透明 `NT$` 參考價）。
   - Table 2：路線／成本／世代相容／甜涼分級四維橫評矩陣（必含 Pros & Cons 欄）。
5. **電氣與台灣氣候實戰養護章節**：必涵蓋 `5V/1A` 標準慢充（禁用 20W+ 手機快充）、海島潮濕防冷凝甩油法、開放空倉八分滿注油＆靜置 10 分鐘。
6. **誠實優缺點與勸退清單（Pros & Cons）**：至少 3 條實測亮點＋2 條誠實限制。
7. **6–8 題高意圖 PAA 問答（`<details open><summary>`）**：直接回答台灣用戶最常搜的相容性、閃紅燈、咕嚕聲、焦味、充電與選味痛點。
8. **文末 6 欄原生 SSR 實拍商品跳轉圖卡 ＋ 快捷分類膠囊 ＋ 完整 JSON-LD ＋ 法規聲明**：
   - 嚴禁只列純文字 `<ul><li>`；6 張圖卡必須全部對應站內 HTTP 200 真實商品與實拍圖（同批 5 站 30/30 圖卡零跨站重疊）。
   - **Shoppaas 發佈紅線**：一律透過編輯器「HTML 原始碼模式」寫入（驗證前台零 `&lt;h2&gt;` 轉義）、`標籤 (tags)` 欄位必須留空、路由必為 `/blog/a/<slug>.html`。

### 2. 主題叢集節奏 ＋ 多站「6 層品牌生態漏斗」分工（防站群自相殘殺）
- **單站叢集**：每站配置 1 篇 3,000–4,500 字支柱文（Pillar） ＋ 由每週台灣競品週報驅動之每週 1 篇（累計 4–6 篇起）2,000–3,000 字長尾支援文（Cluster），雙向互鏈支柱文與主力商品頁並刷新 `dateModified`。
- **多站 6 層漏斗分工（各站獨佔一層，零關鍵字蠶食）**：
  - **L1 預算與成本層**：價差／CP 值／一彈兩抽或半年注油省錢換算／囤貨策略。
  - **L2 味覺與甜涼層**：手搖飲無糖標準／茶韻盲測／0–5 星涼感刻度。
  - **L3 硬體與相容層**：阻值瓦數曲線／一代 vs 四五六代 vs MAX 相容紅綠燈。
  - **L4 排障與養護層**：防偽鑑真／閃紅燈與咕嚕聲排障／`5V/1A` 電池保養。
  - **L5 競品橫評層**：雙旗艦正面對決（如 ARGUS G2 vs OXVA XLIM Pro 2）、停產機升級替代。
  - **L6 在地時事與場景層**：高鐵差旅氣壓防漏、梅雨季防潮、台灣當週新品熱點實測。

---

## 第五章｜分類頁「選購中樞」與免後端互動決策小工具

### 1. 分類頁選購中樞（Collection Hub）
每站為全部 8–9 個核心分類頁（`/category/*`）配置選購指南，攻打高商業意圖品類大詞：
- **字數**：350–600 字（拆解該分類選購維度與避雷點）。
- **結構**：1 張 3–5 列快篩對照表 ＋ 3 題分類高商業意圖 FAQ ＋ `CollectionPage` ＋ `ItemList` ＋ `BreadcrumbList` JSON-LD。
- **視覺防雷**：必須徹底封殺 Shoppaas Arise 預設灰色山峰佔位圖（`no-image.svg`）與系統 `default` 卡片，為全部 41 個分類配置互不重複之第一方實拍封面圖。

### 2. 免後端垂直互動小工具（Information Gain 護城河）
每站依垂直主題內嵌 1 套 `< 3.5 KB` 純原生 HTML + JS 小工具（零外部 CDN、命名空間隔離、經語法與實機點擊驗證）：
- **`hnb_budget`**（加熱菸一彈兩抽半年省費試算器）：依每日支數與二回模式精算半年省額。
- **`ohm`**（阻值 Ω × 建議瓦數 × 半年省錢計算機）：試算預注煙彈轉開放式注油（0.6/0.8/1.0Ω＋30mL 丁鹽）半年可省金額。
- **`tea`**（台灣手搖甜度 × 冰涼感口味配對器）：無糖／一分糖／半糖 × 微涼／中涼／極冰 → 即時推薦耐抽命定味型。
- **`compat`**（一代／四五六七代相容紅綠燈查詢器）：選主機＋煙彈 → 3 秒輸出 🟢 綠燈互通 / 🟡 黃燈核對系列 / 🔴 紅燈禁插警告。
- **`puff`**（台灣差旅天數 × 抽吸頻率 → 口數續航試算器）：以 `0.65` 實測換算係數反推建議標稱口數帶與對應現貨機型。

---

## 第六章｜八大主力品牌／品類「產品優勢 × SEO/GEO 調理矩陣」（基準：2026-W51）

撰寫任何相關商品頁、首頁文案或評測文章時，必須直接採用最新市場事實，嚴禁沿用過時舊機或錯誤價格帶：

| 品牌／品類 | 必埋核心技術優勢與熱賣關鍵詞 | 必寫防買錯紅線與街頭基準行情（NT$） |
| :--- | :--- | :--- |
| **1. SP2S 思博瑞** | Legend S 傳奇鈦（電鍍鈦防指紋、380mAh、快插拔煙彈 3 次切換 8W 白燈柔和／9W 綠燈濃郁、4 格電量）；SP2S Pro（陽極噴砂親膚手感）；New Max（2.5–4.0ml 大倉、500mAh、6–20W）；天王星 URANUS（30W/1000mAh 雙面屏開放主機）；熱銷味：礦泉水荔枝、冰凍檸茶、秘密百香、紅番石榴、哈密瓜、茉莉龍井、鐵觀音 | 醒目標註：SP2S 一代通用（Legend S/Pro）與 New Max 專彈互不相容；舊塑料普機已清倉退場。<br>參考行情：一代彈 `NT$300–350`、主機 `NT$520–800` |
| **2. RELX 悅刻** | 六代 Infinity 2（440mAh、Eco 5.5W／Smooth 6.5W／Boost 8W 三檔調壓、迷宮氣道防漏、向下相容 4/5 代彈）；高轉換排障熱詞：閃紅燈不出煙排解、咕嚕聲冷凝甩油法 | 4/5 代舊機無法驅動六代三檔功率；一代／四代舊彈缺貨風險高；台灣無官方直營網購。<br>參考行情：六代機 `NT$1,000–1,300`、五代 `NT$700–900`、彈 3 入 `NT$380–580` |
| **3. ILIA／MEHA／LANA** | ILIA Ultra 5（4/5 代通配、雙向氣流、`NT$500–550` 高 CP）；MEHA GLORY（450mAh、7W/8.5W/10.5W 三檔＋RGB 呼吸燈、一代通配）；LANA（透明發光陶瓷芯 30+ 味、Fizz 12000 13–16W 調壓帶屏） | 明確區分 **一代通配槽口**（SP2S/LANA/ILIA 一代/MEHA） vs **五代專用槽口**（ILIA 五代/KIS5 五代）絕不混插 |
| **4. 30mL 丁鹽與無糖茶韻煙油** | 鹽博士二代 Hi Salt LBS（LBS 黑科技：20mg 做出 30–40mg 擊喉感，推冰綠茶、芭樂檸檬茶）；鯊克 Salt Shaq 40mg（50:50 黃金黏度，熱推碧螺春茶、鴨屎香茶、白桃烏龍、鐵觀音）；小茶山 / 梵茶（銀針白茶）/ 萃茶 Teacream | 主打「零甜純茶油減少積碳、單倉壽命多撐 40%」，必附 0.6–1.2Ω 阻值表＋八分滿注油＆靜置 10 分鐘 SOP |
| **5. OXVA／VOOPOO／UWELL／Dotmod 開放注油** | OXVA Xlim Pro 2（1300mAh、5–30W、相容 V2/V3 頂注；同步對照 DNA 版 Evolv 晶片 Replay 與 Anti-Burn 防乾燒）；VOOPOO Argus G2/G3（G2 0.96 吋彩屏三模式；G3 升 1500mAh＋iCOSM 2.0 30 天防漏）；UWELL Caliburn G3/G4 Pro（Pro-FOCS 茶果還原、G4 Pro 2.51 吋觸控屏）；Dotmod DotPod 系列陽極鋁合金工藝 | UWELL G4 Pro 須於 Cons 誠實提醒大螢幕建議加保護套；全線主推半年省逾四至五成精算＋限用 `5V/1A` 慢充 |
| **6. 大口數調壓拋棄式** | RELX Creator 22000 積木二代（拼接換彈、12–22W 五段調壓）；GEEK BAR Pulse / Pulse X（Dual Mesh 雙網芯＋曲面全屏）；BANG KING / BIA 25000–35000+（超大續航，誠實提醒機身偏重）；SP2S GEM 9000/12000；東京魔盒；KIS5 6500 | 點出 2,000–5,000 口無屏無調壓舊款正在退燒；以 `0.65` 係數換算台灣差旅真實天數＋飯店補電限用 `5V/1A` |
| **7. 加熱菸與二回機生態（HNB）** | IQOS ILUMA i / Prime 無針感應主機、TEREA / SENTIA 感應菸彈、Fasoul / HiTASTE 一彈兩抽二回機、Ploom X / GLO Hyper 專用載具 | 醒目標註 TEREA 內置金屬感應片不可混插舊款有針加熱機；二回機烘烤可省 42–48% 條裝開支；全機限用 `5V/1A` 慢充 |

---

## 第七章｜站群反指紋工程規格與數學去重門檻

| 工程維度 | 強制執行標準 | 硬性驗收紅線 |
| :--- | :--- | :--- |
| **1. 差異化分層目錄** | 依主推品牌系列輪替做差異化：單站控制在 126–133 款，刻意排除 3–5 個完整品牌系列；五站合併 100% 覆蓋全庫 152 款 | 全部自訂分類皆非空、0 過時舊品、0 404 |
| **2. 跨站價格微調** | 依站點序號在 `{-15, -10, +5, +10, +15}` TWD 確定性微調（5 元倍數、底價 ≥ `NT$150`），原價／變體／JSON-LD／圖卡 100% 同步 | 同批 5 站共享品 **0.0% 同價撞車** |
| **3. 高權重繁中 SEO Logo** | 原創幾何 SVG 徽章 ＋ 真實可爬取繁中關鍵字 HTML 雙行字標（`itemprop="name"`）＋ `Organization` ImageObject JSON-LD ＋ 對應 Favicon PNG | 桌機頂欄留白 `gapPx >= 28px`；手機 `max-width: calc(100vw - 134px)` 不擠飛購物車 |
| **4. 隨機 CSS/DOM 命名空間** | 每站獨立 4 碼短前綴（`hb21-` / `rf48-` / `te73-` / `cp92-` / `pf64-`），嚴禁全站群共用 `.ig-*` / `.tw-*` | **0 命名空間衝突** |
| **5. 多套首頁版型輪替** | `editorial_grid`／`editorial_grid_rev`／`split_magazine`／`bento_matrix`／`split_magazine_dark`，錯開區塊順序與主輔色系 | 同批 5 站視覺結構與主色皆不重複 |
| **6. 專屬垂直分類與 Slug** | 每站動態配置 8–9 個專屬分類名與乾淨英文 Slug（如 `hb21-cat-1`），淘汰多站完全同字分類指紋 | 全部前台分類頁 HTTP 200 且 0 灰圖 |
| **7. 展示與分類圖片完全去重** | 採用第一方 `cdn.shoppaas.com` 高畫質實拍圖（URL ≤ 203 字元防 MySQL 1406） | 單站 28/28、五站 **140/140 展位零重複**、**41/41 分類封面零重複**、專題 3 卡零重圖 |
| **8. 數學重複率門檻 (4-gram Jaccard)** | 站內 Gate 1 ＋ 跨站 Gate 2 自動把關 | 站內同品類 `< 35%`、跨品類 `< 20%`（獨立骨架 `>= 4`）；跨站兩兩 `< 25%`（目標平均 `< 15%`）、部落格 `< 5%` |
| **9. 錯峰發布與合規分流** | 同批建站、發文與 GSC 提交 `/sitemap.xml` 錯開 24–72 小時 | 避免同步指紋與 Doorway 連坐 |

---

## 第八章｜Google AI Mode 實體化 JSON-LD 必備欄位清單

- **全站共用（Head）**：
  - `OnlineStore` / `Organization`（`@id`, `name`, `alternateName`, `url`, `logo` `ImageObject`, `knowsAbout`, `priceRange`）
  - `WebSite`（`@id`, `url`, `name`, `inLanguage: "zh-Hant-TW"`, `publisher`）
- **商品頁 PDP（靜態寫入商品描述 HTML）**：
  - `BreadcrumbList`（3 層：首頁 → 專屬分類 → 商品頁）
  - `Product`（必含 `sku`、巢狀 `Brand`、`description >= 150 字` 含核心優勢與防買錯邊界、`additionalProperty` 結構化技術詞／相容陣營／Ω/mAh/ml/VG:PG/5V/1A）
  - `Offer` / `AggregateOffer`（`priceCurrency: "TWD"`, 微調 `price`, `priceValidUntil` ISO-8601 +90 天, `availability: InStock`, `shippingDetails` `OfferShippingDetails` TW, `hasMerchantReturnPolicy` `MerchantReturnPolicy`）
  - `Person` 具名台灣評測主筆（姓名＋職稱＋`knowsAbout`，綁定 `review.author`）
  - `FAQPage` ＋ `datePublished` / `dateModified`
- **部落格頁 Blog**：
  - `BreadcrumbList` ＋ `Article`（`headline`, `description`, `datePublished`, `dateModified`, `author Person`, `publisher Organization`, `mainEntityOfPage`）＋ `FAQPage`
- **分類中樞 Category**：
  - `CollectionPage` ＋ `ItemList`（Top 6–10 精選商品名稱／網址／實價）＋ `BreadcrumbList`

---

## 第九章｜嚴格禁用詞庫（18 條紅線）、標題清洗與合規安全底線

### 1. 嚴禁 AI 模板洩漏詞與機器後綴（發現即扣分退稿）
- 嚴禁正文出現：`實體身份檔案`、`實體身份解析`、`型號屬性辨識`、`實體用途核實`、`部件條件解析`、`產品狀態對照`、`停用界線`、`使用界線`、`底座反覆滲液`、`本列未列出額外數`、`頁面設定（發佈時不顯示`、`&lt;!--`。
- 嚴禁商品卡標題殘留機器抓取字串：自動清洗 `^save NT\$[\d.,]+\s*TWD` 前綴，以及 `｜` 後方任何 `狀態提示` / `部件用途` / `核心功能解析` / `結構責任查驗` / `功能答案核實` / `規格功能` / `狀態回應` / `螢幕狀態` / `需求用途解析` / `電子煙燈號` / `部件作用核實` / `本體用途` / `規格歸屬` 等舊批機器字樣。

### 2. 台灣正字與在地用語強制替換表
- `電子煙博客` → `評測部落格`
- `預填一體式電子煙` / `一次性电子烟` → `拋棄式電子煙`
- `註油` → `注油`
- `哩啞` → `哩亞`
- `喜贝` → `喜貝`
- `10个` → `10顆`
- `HEAT喜貝` → `HEBAT喜貝`

### 3. 法規聲明與電氣安全紅線（全站每頁不可省略）
- **法規警語**：全站首頁頁尾、PDP、分類中樞、部落格與政策頁一律客觀標註：「依台灣現行《菸害防制法》全面禁止製造、輸入、販賣、供應、展示、廣告或使用電子煙及未核准之加熱菸載具；本站內容僅供年滿 20 歲成年讀者作硬體規格對照、防偽鑑真與電氣安全科普參考，未滿 20 歲及非吸菸者請勿接觸使用」。
- **充電安全**：全線設備（換彈主機、注油主機、拋棄式、加熱菸載具）一律統一標註：「限用標準 `5V/1A` 電源頭慢充（30–40 分鐘燈熄即拔），嚴禁手機 20W+ PD/QC 快充頭」。

---

## 第十章｜`lint_seo_geo.mjs --v3` 100 分自動計分扣分細則

滿分 100 分，`--v3` 嚴格模式及格門檻 ≥ 90 分（本倉儲交付標準 **100/100**）：

| 檢核項 | 觸發條件 | 扣分 |
| :--- | :--- | :---: |
| 禁用詞／AI 模板詞／簡體錯字 | 每命中 1 條扣 6 分（最高 -25） | `-6 ~ -25` |
| 洩漏註解或設定字樣 | 出現 `&lt;!--` 或 `頁面設定（發佈時不顯示` | `-15` |
| 分類頁缺 JSON-LD | 缺 `CollectionPage` / `ItemList` / `BreadcrumbList` | `-14` |
| 深度字數不足 | PDP `< 1,500` / Blog `< 3,000` / Category `< 350` | `-12` |
| 缺少表格 / 站內連結為 0 | `tables === 0` 或 `internal_links === 0` | 各 `-12` |
| PDP 缺原生 SSR 實拍圖卡 | PDP `< 3` 張直寫 HTML 實拍商品卡 | `-12` |
| Blog 缺文末實拍圖卡 | Blog `< 6` 張實拍商品卡 | `-10` |
| JSON-LD 語法解析失敗 | 無效 JSON 格式 | `-10` |
| GEO 硬數據密度不足 | PDP `< 12` / Blog `< 20` / Category `< 6` 處 | `-10` |
| AI Mode 電商 Schema 缺欄位 | 缺 `Product`/`BreadcrumbList`/`FAQPage`/`priceValidUntil`/`OfferShippingDetails`/`MerchantReturnPolicy`/`additionalProperty`/`dateModified`/`Person`/`Product.description>=100字`（每缺 1 項 -3，最高 -16） | `-3 ~ -16` |
| 缺少首屏 GEO 直答 / FAQ 不足 | 無直答關鍵詞 或 PDP `< 5` / Blog `< 6` / Category `< 3` 題 | 各 `-8` |
| Blog 缺 E-E-A-T Schema | 缺 `Article` / `Person` / `dateModified` | `-8` |
| H2 偏少 / 僅 1 張表 / 內鏈偏少 / 缺 Pros&Cons / Blog GEO 段 `< 4` | 未達深度下限 | 各 `-6` |
| 圖片缺 CWV 屬性 / 法規警語缺失 / PDP GEO 段 `< 2` / 缺 `5V/1A` | 缺 `alt` 或 `width/height/loading`、缺警語或慢充 | `-3 ~ -4` |

---

## 第十一章｜Shoppaas 實戰排雷 ＋ V3.3 全頁視覺與零殘留驗收鐵律

> **CAUTION**：嚴禁只看手機首屏 (`y=0`) 截圖或 `curl` 原始碼就宣稱過關！任何站點交付前必須同時在真實瀏覽器實測 **桌機 `1440×900` ＋ 手機 `390×844`** 從頁首（`y=0`）捲動到最底部（`scrollHeight`），覆蓋首頁、`/category`、單一分類頁、商品頁與部落格頁！

### 1. V3.3 必過 8 大前端與視覺零缺陷紅線
1. **核清除舊模板殘留（防雙頁尾／搜尋框壓字／英文標題）**：
   - Head CSS 必寫：`#shoppaas-section-rich-text, #shoppaas-section-rich-text:has(.a-home), main.a-home, [data-codex], [data-a-template], .a-footer, .a-nav, #tw10-site-navigation, .a-announcement, .a-nav-search { display:none!important; height:0!important; overflow:hidden!important; visibility:hidden!important }`
   - Footer JS 第 0 步（早於頁尾替換！）對上述全部舊節點與 `style[data-a-template]` 執行 `removeChild` 直接移除。
2. **嚴鎖單一原生頁尾（杜絕雙層重複頁尾與黑塊）**：僅鎖定單一原生頁尾（`#shoppaas-section-footer footer, footer#stage-footer, footer.footer_content_left`），強制設 `padding:0!important; margin:0!important; max-width:100%!important; box-sizing:border-box!important; overflow-x:hidden!important`。
3. **強制還原被原店隱藏之頁首／頁尾**：Head CSS 必加 `#shoppaas-section-header, #shoppaas-section-footer { display:block!important; visibility:visible!important }`。
4. **頁尾底部留白 `>= 86px`（防懸浮 LINE 鈕壓字）**：`.{ns}-foot` 設 `padding: 44px 24px 96px !important`，確保桌機與手機捲到底部時右下角綠色 LINE 懸浮鈕絕不遮擋任何法規文字。
5. **圖片跨端防拉伸切邊 ＋ 首屏即時載入 ＋ 封殺 `no-image.svg`**：所有圖片必配 `aspect-ratio:1/1!important; object-fit:contain!important; background:#fff!important`（實測畸變 `<= 1.05`）；首屏 Hero 與前 4 張產品卡設 `fetchpriority="high" loading="eager"`；`/category` 總覽頁強制隱藏 `default` 並全面替換為 41/41 真實商品實拍封面。
6. **同排零重複圖卡 ＋ 跑馬燈數值一致**：首頁專題三卡排除與部落格封面相同圖片；頂部跑馬燈商品總數動態讀取該站真實商品數（130 / 131 / 126 / 133 / 127）。
7. **頂欄雙端防溢位**：桌機留白寫入 `@media(min-width:769px)`；手機 `@media(max-width:768px)` 強制 `scrollWidth <= 390`、表格強制 `display:block; overflow-x:auto`。
8. **嚴禁使用 `.type()` 貼程式碼**：Shoppaas 主題編輯器一律用 `.fill()` 一次寫入 `Head自定義代碼` 與 `頁尾自定義代碼`，確認 `/api/theme/saveDiyData` 回傳 HTTP 200 且頁尾體積 `< 38 KB`（絕對紅線 `< 58 KB`）。

### 2. Shoppaas 平台高頻排雷速查
- **免費版 200 品零失敗導入**：優先使用內建 **Shopify CSV 遷移工具** 導入官方 **49 欄（必含 `Variant Image` 欄）無 UTF-8 BOM** CSV（每批 ≤ 50 品）。
- **官方 33 欄 Excel**：必跑 `ktskill/scripts/patch_shoppaas_xlsx.ps1` 清除 `.rels` 前導斜線避開 PHP `open_basedir` 錯誤；Row 1–3 不可刪；單圖商品 Col 7 不可留空；變體值 Col 18 ≤ 20 字元；標題不可含 `#` 或 `/`；圖床 URL ≤ 203 字元。
- **部落格發佈**：`標籤` 留空防按 Enter 清空表單；前台路由固定 `/blog/a/<slug>.html`。

---

## 第十二章｜上線前「7 道自動化＋雙端實機驗收檢核單」

每批站點上線或修復後，必須全部 7 項皆為 PASS 才允許交付：

```bash
# Gate 1: 站內反 Swap Test 去重（同品類 <35%、跨品類 <20%、獨立骨架 >=4）
npm run gate1

# Gate 2: 跨站 4-gram Jaccard 去重（全對比 <25%）
npm run gate2

# Gate 3: V3 100 分深度內容 + SSR 圖卡 + AI Mode Schema 檢核（>=90 分，目標 100/100）
node ktskill/scripts/lint_seo_geo.mjs <draft.html> --v3 --type pdp|blog|category

# Gate 4: 頁尾 JS 語法與作用域零報錯 ＋ UTF-8 體積 < 38 KB ＋ 0 跨站共享指紋
npm run gate4

# Gate 5: 公網 Live 巡檢（首頁 200 / SEO Title / OG Image / 0 舊模板殘留 / 0 無效區塊）
powershell -File ktskill/scripts/verify_ktskill_live.ps1 -Handles "pelx,dotarguspod,shaqteaoil,ilialanapod,geekbarbox" -RequireV33

# Gate 6: 台灣 TWNIC RFC-8484 DoH 實測 0% 封鎖
npm run gate6

# Gate 7: 【強制】真實瀏覽器雙端全頁驗收（桌機 1440×900 頂/中/底 + 手機 390×844 頂/底 + 分類頁 + 商品頁 + 部落格頁）
```

### Gate 7 雙端全頁實機打勾清單（任一項失敗即退回重修）
- [x] `visibleHeaderCount === 1`（桌機與手機皆可見、Logo 清楚、搜尋／購物車在視窗內不溢位）
- [x] `visibleFooterCount === 1`（絕對只有 1 個頁尾，0 重複頁尾、0 黑塊斷層、商品頁頁尾右側零切邊）
- [x] `visibleLegacyCount === 0`（0 舊模板英文殘留、0 浮動搜尋壓字、0 `a-home`/`a-nav`/`a-footer`）
- [x] `fabOverlapsFooterText === false`（桌機與手機捲到底部，綠色 LINE 懸浮鈕完全不壓住任何文字）
- [x] `horizontalOverflow === 0`（桌機 `scrollWidth <= 1440`、手機 `scrollWidth <= 390`）
- [x] `brokenImgs === 0` 且 `maxImgDistortion <= 1.15`（0 破圖、0 灰山峰 `no-image.svg`、0 拉伸）
- [x] `duplicateCardImgsInSameRow === 0`（專題三卡與同排圖卡無重複圖片、標題無 `save NT$` 或機器亂碼後綴）
- [x] 官方 LINE 連結可點擊正確開啟、互動決策小工具實測可點擊產出結果、支柱文 `<h2>` 與雙 `<table>` 正常渲染。
