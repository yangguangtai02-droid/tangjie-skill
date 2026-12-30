# KTskill V3.3 反指紋九大工程支柱、百品配方、避讓矩陣與雙軌鮮度循環

本文件將 **V3.3 站群反指紋九大工程規格** 與 **Google 2025–2027 實時演算法（Swap Test / Sitewide Quality Leakage / SpamBrain）** 整合為可直接執行的硬性標準。

---

## 一、反指紋九大工程支柱總覽

| 工程維度 | KTskill V3.3 強制執行標準 | 硬性驗收紅線與 Windows 原生工具 |
| :--- | :--- | :--- |
| **1. 百品垂直分層（新建站）** | 預設 `100` 款＝**`SP2S` 全系 `19` 款必保**＋**`81` 款定向選品**（主推 45–57＋附帶 24–36），載入內建淨化主庫 `data/taiwan_145_facts_db.json`；舊站改造則 100% 綁定實時有效現貨（0 404） | [select_100_and_price.mjs](../scripts/select_100_and_price.mjs)（目錄重疊 `44%–65%`、最低價 `≥ NT$150`） |
| **2. 跨站 `±5/10/15` 微調定價** | 依站序於 `{-15, -10, -5, +5, +10, +15}` TWD 確定性微調（5 元倍數、`origPrice ≥ salePrice + 50`），原價／變體／JSON-LD／圖卡 100% 單源同步 | 同批 5 站共享品 **`0.0%` 同價撞車** |
| **3. 高權重繁中 SEO Logo＋`OnlineStore`** | 10 套原創幾何 SVG 徽章＋獨立命名空間 `--prefix <ns>` 繁中雙行字標＋128×128 Favicon PNG＋`OnlineStore` JSON-LD | [generate_unique_logo_svg.mjs](../scripts/generate_unique_logo_svg.mjs)（桌機 `gap ≥ 28px`、手機 `max-width:calc(100vw-134px)`） |
| **4. 隨機 CSS/DOM 命名空間 `ns`** | 每站獨立 3–4 碼短前綴（如 `sp61-`、`lk86-`），徹底禁用全站群共用 `tw-kt-v2`、`kt-*`、`vpl-*`、`.ig-*`、`.tw-*` | [pre_deploy_gate.mjs](../scripts/pre_deploy_gate.mjs) `--strict-v33`（跨站共享指紋 `= 0`） |
| **5. 3 套首頁版型輪替 ＋ 4 套互動小工具** | 同批 5 站輪替 `editorial_grid` / `split_magazine` / `bento_matrix`，錯開區塊順序、主輔色系與 4 套 `<3.5KB` 互動小工具（`compat/puff/ohm/tea`） | [v33_widgets_and_cleaner.mjs](../scripts/v33_widgets_and_cleaner.mjs)（同帳號 5 站視覺結構與主色零撞車） |
| **6. 專屬垂直分類樹與 Slug** | 新建站動態裁剪為 **8–10 個專屬垂直分類名與英文 Slug**（或依需求維持 12 分類＋60 組 SSR 唯一 Title/Meta），淘汰 20 站完全同字分類指紋 | 全部前台分類頁 HTTP 200 且 `0` 灰山峰 |
| **7. 展示圖片 `140/140` 完全去重** | 1024×1024 第一方壓縮圖（長網址經 `short_cdn_map_74.json` 壓至 `≤ 203` 字元防 MySQL 1406） | [allocate_140_showcase.mjs](../scripts/allocate_140_showcase.mjs)（單站 `28/28`、五站 `140/140`、同排 `0` 重圖） |
| **8. 站內＋跨站雙軌 4-gram 數學去重** | PDP 強制採 **6 大品類異構骨架**，自動檢核同品類／跨品類站內重複與跨站重複 | [check_cross_store_dup.mjs](../scripts/check_cross_store_dup.mjs)（**站內同品類 `<35%`、跨品類 `<20%`、獨立骨架 `≥4`；跨站 `<25%` 目標 `<15%`；部落格 `<5%`**） |
| **9. 錯峰發布、合規分流與 DoH 驗證** | 同批建站、發文與 GSC 提交 `/sitemap.xml` **錯開 `24–72` 小時**；舊站改造保留原官方 LINE；上線前必過 **TWNIC RFC-8484 DoH 0% 封鎖檢測** | [check_twnic_doh.mjs](../scripts/check_twnic_doh.mjs)（0% 封鎖）＋ [google-algo-tracker.md](./google-algo-tracker.md) |

---

## 二、百品垂直分層配方（`19 SP2S + 81 垂直 = 100 品`）

1. **`e_liquid_and_refill`（丁鹽煙油＋開放注油專精站）**：19 SP2S ＋ 主推 50（30ml 煙油 32＋注油主機 14＋空煙彈 4）＋ 附帶 31（煙彈 10＋主機 10＋拋棄式 11）。
2. **`high_puff_disposable`（大口數拋棄式＋續航評測站）**：19 SP2S ＋ 主推 50（拋棄式 38＋主機 12）＋ 附帶 31（煙彈 11＋30ml 煙油 12＋注油主機 5＋空彈 3）。
3. **`pod_compat_and_device`（換彈主機＋跨代通配專精站）**：19 SP2S ＋ 主推 47（主機 17＋煙彈 13＋注油主機 13＋空彈 4）＋ 附帶 34（拋棄式 18＋30ml 煙油 16）。
4. **`tea_and_flavor_tasting`（茶香風味＋盲測品鑑選物站）**：19 SP2S ＋ 主推 57（30ml 煙油 28＋煙彈 13＋拋棄式 16）＋ 附帶 24（主機 12＋注油主機 8＋空彈 4）。
5. **`coil_and_budget_lab`（霧化芯工藝＋高 CP 耗材站）**：19 SP2S ＋ 主推 51（注油主機 15＋空彈 4＋30ml 煙油 22＋主機 10）＋ 附帶 30（拋棄式 20＋煙彈 10）。

---

## 三、10 套原創幾何 SVG Logo 原型與已佔位矩陣避讓表

| 序號 | 原型鍵名 | 視覺特徵 | 已使用參考批次 |
| :---: | :--- | :--- | :--- |
| 01 | `crest_shield` | 典藏盾徽 | 台灣算法2 S18（**新批輪換優先**） |
| 02 | `lab_hex` | 實驗室六角章 | 台灣算法2 S16（**新批輪換優先**） |
| 03 | `dual_ring_seal` | 雙環編輯印章 | KT Batch 4 (`voopoosp2`) |
| 04 | `arch_editorial` | 極簡建築拱門 | 台灣算法2 S17（**新批輪換優先**） |
| 05 | `diamond_facet` | 切面菱鑽徽 | 台灣算法2 S20（**新批輪換優先**） |
| 06 | `split_pill_badge` | 雙色對切膠囊 | 台灣算法2 S19（**新批輪換優先**） |
| 07 | `vapor_wave_mark` | 三層極簡霧波 | KT Batch 4 (`spoilcraft`) |
| 08 | `monogram_bracket` | 報刊括弧字標 | KT Batch 4 (`relxteahub`) |
| 09 | `diagonal_ribbon` | 斜角絲帶標章 | KT Batch 4 (`iliapodlab`) |
| 10 | `minimal_dot_grid` | 極簡星矩陣點標 | KT Batch 4 (`lanapufflab`) |

### 已佔位站點避讓清單（新建站須避開同名、同 `ns`、同人設與同 Slug 後綴）
- **KTskill 既有批次**：
  - Batch 2：`relxtokyoshop`、`spilialab`、`lanamehashop`、`oxvauwellshop`、`voopookissvape`
  - Batch 3：`oxvailiashop`、`uwellrelxlab`、`voopoospshop`、`tokyolanavape`、`mehakisslab`
  - Batch 4：`voopoosp2`、`spoilcraft`、`relxteahub`、`iliapodlab`、`lanapufflab`
- **台灣算法2 既有站群（S1–S20）**：
  - S1–S10：`mehasp2sshop`、`iliasp2stw`、`lanarelxtw`、`oxvatwlab`、`twpuffpro`、`shopmeelsp2`、`sp2srelxlab`、`kiss5iliasp2`、`diyamehatw`、`marbooxvatw`
  - S11–S20：`sp2meelstore`、`sp2meellab`、`relxsp2edit`、`iliameelhub`、`oxvameelpro`、`sp2oil`、`sp2teaedit`、`relxpodhub`、`mehapufftw`、`oxvacoiltw`

---

## 四、每 15 天演算法同步 × 週更支援文真鮮度營運（Phase 9）

請結合 [./google-algo-tracker.md](./google-algo-tracker.md) 與排程任務 `kt-google-algo-15d-sync`：
1. 每 15 天（每月 1 日與 16 日 09:00 `Asia/Taipei`）自動追蹤 Google 實時演算法更新、台灣前 30 SERP 行情、2026-W51 品牌矩陣變動與 TWNIC DoH 狀態。
2. 依各站獨佔之 **6 層漏斗（L1–L6）** 產出 `2,000–3,000` 字週更／半月支援文（首段回鏈支柱文＋實拍商品卡），僅在有實質更新時刷新 `dateModified`，全數通過 `lint_seo_geo.mjs --v3 ≥ 90`。
