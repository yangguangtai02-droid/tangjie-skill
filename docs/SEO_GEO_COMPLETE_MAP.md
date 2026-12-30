# 台灣五站 SEO / GEO / 圖片完整資料總索引（開箱即查）

本索引盤點本倉儲內 **全部圖片、SEO/GEO 內容、JSON-LD 結構化資料、互動決策工具與自動驗收腳本** 之確切位置，方便團隊成員直接取用或二次開發。

---

## 1. 全品項高清實拍圖庫與品牌視覺（圖片資產 100% 齊全）

| 資產項目 | 數量 | 倉儲路徑 | 說明 |
| :--- | :---: | :--- | :--- |
| **全部 152 款商品高清實拍圖** | **152 張** | `image-library/all_152_products/*.jpg` | 152/152 款（131 電子煙 ＋ 21 加熱菸）全覆蓋，依 SKU 代碼命名（如 `SP2-01.jpg`、`RLX-01.jpg`、`HNB-01.jpg`、`OIL-01.jpg`） |
| **152 款圖文對照目錄頁** | 1 份 | [image-library/IMAGE_CATALOG.md](../image-library/IMAGE_CATALOG.md) | 直接在 GitHub 網頁預覽全部 152 張商品縮圖 ＋ 價格 ＋ 本地路徑 ＋ 第一方 CDN 網址 |
| **152 款圖片索引 JSON** | 1 份 | `image-library/all_152_images_index.json` | 程式化讀取每款商品之本地檔案路徑與 `https://cdn.shoppaas.com/uploads/...` 網址 |
| **標準化 1024×1024 精修圖** | 83 張 | `image-library/standardized_1024/*.jpg` | 新採集品項經 1024×1024 純白居中標準化處理 |
| **視覺品控總覽拼圖** | 5 張 | `image-library/contact_sheets/*.jpg` | 供快速目視核對圖庫清晰度與白底一致性 |
| **五站 41 個分類封面映射** | 41/41 | `v33-five-stores/category_covers_41.json` | 41 個自訂分類跨 5 站 **100% 互不重複**第一方實拍封面 |
| **五站原創幾何 SVG Logo** | 10 張 | `image-library/brand_logos_svg/*.svg` | 5 站 × 淺色/深色版獨立幾何向量徽章 |
| **五站專屬 Favicon PNG** | 5 張 | `v33-five-stores/favicons/*.png` | 5 站獨立瀏覽器分頁圖示 |

---

## 2. 全站 SEO ＋ GEO 深度內容與 AI Mode JSON-LD 結構化資料

| 內容類型 | 數量 | 實測分數 | 倉儲路徑 | 內含 SEO / GEO 核心元素 |
| :--- | :---: | :---: | :--- | :--- |
| **深度商品頁（PDP）完整資料** | **647 篇** | `100/100` | `v33-five-stores/pdp/store_01..05_pdp.json` | 每篇含 `seoTitle`、`seoKeywords`、`seoDesc`、1,897–1,938 字 `bodyHtml`（首屏 60 字 GEO 直答膠囊＋130–170 字事實段＋雙實測/橫評表＋誠實 Pros & Cons＋5–6 題 FAQ＋3 欄 SSR 實拍跳轉圖卡＋`Product`/`Offer`/`Shipping`/`Return`/`additionalProperty`/`BreadcrumbList`/`Person`/`FAQPage` JSON-LD） |
| **PDP 抽樣獨立 HTML 預覽** | 5 篇 | `100/100` | `v33-five-stores/pdp/*_sample_pdp.html` | 可直接打開檢視單篇完整渲染效果；執行 `npm run unpack:pdps` 可於 0.5 秒內一鍵解包全部 **647 個獨立 `.html` 檔 ＋ 5 份 SEO Meta CSV** |
| **可直接匯入的 Shopify 49 欄 CSV** | 21 份 | 0 失敗 | `v33-five-stores/shopify_csv/*.csv` | 全部 647 篇 PDP 的完整 HTML/JSON-LD、SEO Title/Desc、微調價格、變體與第一方 CDN 圖皆已封裝好，Shoppaas 免費版實測 0 失敗 |
| **Shoppaas 官方 33 欄 Excel** | 20 份 | 已補丁 | `v33-five-stores/xlsx/*.xlsx` | 全部通過 `patch_shoppaas_xlsx.ps1` 清除 `.rels` 前導斜線 |
| **旗艦支柱評測部落格（Pillar Blog）** | **5 篇** | `100/100` | `v33-five-stores/blogs/store_01..05_blog.html` | 每篇 3,901–4,439 字台灣繁中深度評測、具名台灣主筆、雙張實測表、6 題 PAA、文末 6 欄 SSR 實拍圖卡（5 站 30/30 零重圖）、`Article`+`Person`+`BreadcrumbList`+`FAQPage` JSON-LD |
| **分類選購中樞（Category Hub）** | **41 篇** | `100/100` | `v33-five-stores/categories/store_01..05/*.html` | 每篇 350–600 字選購維度與避雷指南、3–5 列快篩表、3 題高商業意圖 FAQ、`CollectionPage`+`ItemList`+`BreadcrumbList` JSON-LD |
| **Shopsiget Bento 主題與頁首/頁尾** | **10 份** | Gate 4 PASS | `v33-five-stores/themes/store_01..05_*.html` | 內建 `OnlineStore`/`Organization`/`WebSite` JSON-LD、140/140 零重圖展位、41/41 分類實拍封面替換、4 處官方 LINE 跳轉、5 套免後端互動試算工具與 V3.3 8 大視覺防線 |

---

## 3. KTskill V3.3 規則、演算法追蹤與自動化驗收腳本

- **完整 12 章標準手冊**：[docs/V33_SEO_GEO_MANUAL.md](./V33_SEO_GEO_MANUAL.md)
- **KTskill V3.3 AI 技能包**：[ktskill/SKILL.md](../ktskill/SKILL.md) ＋ `ktskill/references/`（6 份深度規範）＋ `ktskill/data/`（台灣 145 事實庫、Google 演算法變更記錄、短鏈映射）
- **Google 2025–2026 實時演算法追蹤報告**：[docs/2026-12-28_google-algo-adaptation-report.md](./2026-12-28_google-algo-adaptation-report.md)
- **152 款台灣實庫主檔 ＋ 五站差異化輪推規劃**：`catalog-planning/taiwan_v33_live_master_152.json` · `catalog-planning/five_store_brand_rotation_plan.json`
- **一鍵解包全部 647 篇獨立 PDP HTML 與 SEO Meta 表**：
  ```bash
  npm run unpack:pdps
  ```
  執行後將於 `v33-five-stores/pdp_html_unpacked/` 自動產出全部 **647 個獨立 `.html` 檔** 與 **5 份 SEO Meta 總表 CSV**（含 Slug、SEO Title、SEO Keywords、SEO Description、Lint 得分與字數）。
