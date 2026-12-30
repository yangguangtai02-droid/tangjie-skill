# 台灣 Shoppaas 五站全閉環建站與 KTskill V3.3 完整共享包

> **零外部依賴（無需 `npm install`）｜開箱即用｜全套通過 Gate 1–7 實戰驗收**
>
> 本倉儲收錄全部台灣建站核心資料——包含 **完整 12 章高規格內容與驗收標準手冊（[V33_SEO_GEO_MANUAL.md](./docs/V33_SEO_GEO_MANUAL.md)）**、**全部 152/152 款商品高清實拍圖庫（[IMAGE_CATALOG.md](./image-library/IMAGE_CATALOG.md)）與 10 張原創品牌向量 SVG Logo**、**全部 SEO/GEO 內容總索引（[SEO_GEO_COMPLETE_MAP.md](./docs/SEO_GEO_COMPLETE_MAP.md)）**、**KTskill V3.3 技能包**、**152 款台灣實庫主檔（131 款電子煙 ＋ 21 款加熱菸）**、**五站差異化輪推架構（126–133 款／站，0% 同價撞車）**，以及可直接導入 Shoppaas 後台的 **647 篇 100/100 異構深度商品頁、41 篇分類選購中樞、5 篇旗艦支柱評測文、5 套 Shopsiget 高對比 Bento 主題（含 41/41 真實實拍分類封面與 4 處官方 LINE 跳轉按鈕）**。

---

## 一、五站成品總覽（已完成 Gate 1–7 全站驗收）

| 站點 | 命名空間 | 品牌與垂直定位 | 商品數 | 分類數 | 跨站價差 | 刻意排除品牌系列（反 Swap Test） | 互動決策小工具 | 版型輪替 |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- | :---: | :---: |
| **站 1** | `hb21` | **霧域加熱所**（加熱菸二回機與預算對比） | 130 | 9 | `-15 TWD` | Dotmod、東京魔盒/帝刻、SPUMY思邦迷 | 加熱菸二回機省費試算 | `editorial_grid` |
| **站 2** | `rf48` | **芯研注油倉**（開放式注油主機與阻值瓦數） | 131 | 8 | `-10 TWD` | 全部 21 款加熱菸系列（純開放電子煙） | 阻值 Ω × 瓦數 × 省錢試算 | `editorial_grid_rev` |
| **站 3** | `te73` | **茶韻霧化誌**（30mL 丁鹽與台灣無糖茶韻） | 126 | 8 | `+5 TWD` | 大口數拋棄式矩陣、東京魔盒/帝刻、HiTASTE、其他二回機 | 手搖甜度 × 冰涼感配對 | `split_magazine` |
| **站 4** | `cp92` | **潮彈通配站**（一代／五代／六代換彈相容） | 133 | 8 | `+10 TWD` | Dotmod、Fasoul、Ploom/GLO、其他二回機 | 一代/四五六代紅綠燈相容器 | `bento_matrix` |
| **站 5** | `pf64` | **續航行旅社**（大口數調壓拋棄式高鐵差旅） | 127 | 8 | `+15 TWD` | VOOPOO/Uwell/Aspire、KIS5鎧斯、HiTASTE | 0.65 口數差旅天數試算器 | `split_magazine_dark` |

> **五站合併覆蓋**：152 / 152 款（100% 覆蓋），共享款 **0.0% 同價撞車**，展位 **140/140 零重圖**，分類封面 **41/41 零重圖**，全部採用第一方 `cdn.shoppaas.com` 高畫質實拍圖。

---

## 二、倉儲目錄結構

```text
taiwan-kt-shoppaas-v33/
├── README.md                              # 本說明文件
├── package.json                           # 一鍵 npm 指令（無需安裝任何第三方套件）
├── docs/
│   ├── V33_SEO_GEO_MANUAL.md              # ★ 台灣獨立站高規格 SEO/GEO 與全站驗收完整 12 章手冊
│   ├── SEO_GEO_COMPLETE_MAP.md            # ★ 全部圖片、647 PDP、41 分類、5 支柱文與 JSON-LD 總索引
│   ├── DEPLOYMENT_GUIDE.md                # Shoppaas 免費版/付費版完整上線操作手冊
│   ├── 2026-12-28_google-algo-adaptation-report.md  # Google 2025–2026 演算法實時追蹤報告
│   └── RELEASE_MANIFEST.json              # 全包檔案清點與 Gate 1–7 實測得分清冊
├── ktskill/                               # 完整 KTskill V3.3 AI 技能包（可直接複製安裝）
│   ├── SKILL.md                           # V3.3 終極標準總綱
│   ├── data/                              # 台灣事實庫、演算法變更紀錄、短鏈 CDN 映射
│   ├── references/                        # 6 份核心工程與反指紋參考規範
│   └── scripts/                           # 10 支自動化驗收與生成腳本（Gate 1–6 全套）
├── catalog-planning/                      # 152 款台灣實庫主檔 ＋ 五站差異化輪推規劃 JSON
├── scripts/                               # 100% 便攜化腳本（Windows/macOS/Linux 皆可直接跑）
│   ├── customize_store_links.mjs          # ★ 一鍵替換自己的 LINE 連結與 5 站網域
│   ├── extract_all_647_pdp_html.mjs       # ★ 一鍵解包全部 647 篇獨立 SEO/GEO PDP HTML ＋ Meta CSV
│   ├── serve_v33_previews.cjs             # ★ 啟動本機即時預覽伺服器 (http://localhost:8765)
│   ├── generate_v33_500_pdps.mjs          # 生成 647 篇 100/100 異構 PDP（6 品類骨架 + 5 路拉丁方）
│   ├── generate_v33_blogs_and_cats.mjs    # 生成 5 篇支柱文 ＋ 41 篇分類中樞
│   ├── generate_v33_shopsiget_themes.mjs  # 生成 5 套 Shopsiget Bento Head/Footer 主題
│   ├── export_v33_shopify_csv.mjs         # 匯出 49 欄 Shopify CSV（免費版 0 失敗拆批版）
│   ├── export_v33_shoppaas_xlsx.ps1       # 匯出 Shoppaas 官方 33 欄 Excel（自動補丁 .rels）
│   └── prepare_all5_deploy_packs.mjs      # 生成 5 站對稱部署清冊與批次分類指派映射
├── v33-five-stores/                       # 5 站可直接上線之全套交付成品
│   ├── themes/                            # 10 份最新 Head + Footer（含分類實拍封面 ＋ 4 處 LINE 按鈕）
│   ├── shopify_csv/                       # 5 份整站 ＋ 15 份 <=50 拆包 49 欄 Shopify CSV
│   ├── xlsx/                              # 20 份已補丁 Shoppaas 官方 33 欄 Excel
│   ├── blogs/                             # 5 篇 100/100 支柱評測文 HTML
│   ├── categories/                        # 41 篇 100/100 分類選購中樞 HTML
│   ├── pdp/                               # 647 篇異構商品頁 JSON ＋ 5 篇獨立 HTML 範例
│   ├── deploy_packs/                      # 全 5 站對稱部署清冊（含 SKU -> 分類 ID 對應表）
│   ├── favicons/                          # 5 套獨立品牌 Favicon PNG
│   ├── previews/                          # 全 5 站獨立靜態預覽頁 HTML
│   ├── category_covers_41.json            # 41/41 互不重複第一方 CDN 分類封面清單
│   └── all_5_stores_gate5_final_report.json
└── image-library/
    ├── IMAGE_CATALOG.md                   # ★ 全部 152 款商品實拍圖文總覽表（GitHub 直接看圖）
    ├── all_152_images_index.json          # 152/152 本地檔與第一方 CDN 網址完整對照 JSON
    ├── all_152_products/                  # ★ 全部 152/152 款商品高清實拍圖完整備份
    ├── brand_logos_svg/                   # 5 站 × 淺深色共 10 張原創品牌向量 SVG Logo
    ├── standardized_1024/                 # 83 張標準化 1024×1024 精修圖
    └── contact_sheets/                    # 5 張視覺品控總覽拼圖
```

---

## 三、三種「開箱即用」方式

### 方式 A：先在本地預覽 5 個網站的真實效果（10 秒）
需要 Node.js 18+（**無需 `npm install`**）：

```bash
git clone https://github.com/yangguangtai02-droid/tangjie-skill.git
cd tangjie-skill
npm run preview
```
打開瀏覽器造訪 `http://localhost:8765/`，即可一次預覽全部 5 站的繁體中文首頁、商品頁、分類頁、支柱文與 5 套互動試算工具。

---

### 方式 B：一鍵換成你自己的 LINE 連結與 5 個 Shoppaas 網域，直接上線！

1. **一鍵替換官方 LINE 連結與 5 站網域**（自動同步更新主題、JSON-LD、部落格、分類頁、Shopify CSV 與部署清冊）：
   ```bash
   node scripts/customize_store_links.mjs \
     --line "https://line.me/ti/p/你的LINE代碼" \
     --domains "shop1.shoppaas.com,shop2.shoppaas.com,shop3.shoppaas.com,shop4.shoppaas.com,shop5.shoppaas.com"
   ```
2. **跑一次 Gate 4 上線門禁檢查**（確認 UTF-8 體積 `< 38 KB`、JS 語法 0 報錯、跨站 0 指紋衝突）：
   ```bash
   npm run gate4
   ```
3. **照 [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md) 匯入 Shoppaas 後台**：
   - 商品：用 `v33-five-stores/shopify_csv/store_0X_*_part1..3.csv` 在 Shoppaas 內建 Shopify CSV 匯入工具分 3 批導入（免費版 200 品額度實測 **0 失敗**）。
   - 主題：將 `v33-five-stores/themes/store_0X_*_head.html` 與 `_footer.html` 直接貼進 `Head自定義代碼` 與 `頁尾自定義代碼`（務必整段貼上，勿手動斷行）。
   - 分類與支柱文：依 `v33-five-stores/deploy_packs/store_0X_*_deploy_pack.json` 建立 8–9 個自訂分類（HTML 原始碼模式貼入 `categories/`）與 1 篇支柱文（HTML 原始碼模式貼入 `blogs/`，標籤留空）。

---

### 方式 C：直接把 `ktskill/` 裝進你的 AI Agent（Antigravity / Codex / Claude Code）

將本倉儲的 `ktskill/` 整個資料夾複製到你的本機技能目錄：
- **Windows**：`%USERPROFILE%\.gemini\config\skills\ktskill\`
- **macOS / Linux**：`~/.gemini/config/skills/ktskill/`

安裝後，直接對 AI 說「按 KTskill V3.3 標準搭建台灣獨立站」即可自動套用全部 7 道門禁腳本、反 Swap Test 異構骨架、2026-W51 八大品牌事實矩陣與 15 天 Google 演算法追蹤流程。

---

## 四、已驗證之 Gate 1–7 驗收指標

| 門禁 | 檢核項目 | 本包實測結果 |
| :---: | :--- | :--- |
| **Gate 1** | 站內反 Swap Test（4-gram Jaccard） | 5/5 PASS（同品類 `23.8%–25.4%` < 35%，跨品類 `12.6%–13.9%` < 20%，獨立骨架 `35–40` 套） |
| **Gate 2** | 跨站去重（PDP + 支柱文） | 10/10 組 PDP PASS（最高 `18.37%` < 25%）；10/10 組支柱文 PASS（最高 `4.43%` < 5%） |
| **Gate 3** | V3.3 深度內容 + AI Mode Schema | **647/647** PDP = `100/100`、**5/5** 支柱文 = `100/100`、**41/41** 分類中樞 = `100/100` |
| **Gate 4** | 前端建置與跨站零指紋（`--strict-v33`） | PASS（140/140 展位零重圖、41/41 分類封面零重圖、頁尾 `32.1–33.5 KB` < 38 KB、0 殘留指紋） |
| **Gate 5** | 公網全站巡檢（`-RequireV33`） | 5/5 PASS（HTTP 200、0 舊模板殘留、0 無效區塊、乾淨英文分類 Slug） |
| **Gate 6** | 台灣 TWNIC RFC-8484 DoH 封鎖實測 | 5/5 PASS（**0% 封鎖**） |
| **Gate 7** | 桌機 `1440×900` + 手機 `390×844` 實機 | 5/5 PASS（單頁首單頁尾、橫向 0 溢位、0 破圖、0 灰山峰佔位、LINE 懸浮鈕零遮擋頁尾） |

---

## 五、法規與電氣安全底線聲明

本倉儲內所有台灣繁體中文網頁模板與文章均嚴格內建：
- **電氣安全守則**：全線裝置限用標準 `5V/1A` 慢充（30–40 分鐘燈熄即拔），嚴禁使用 20W+ 手機快充頭。
- **台灣法規警語**：客觀標註依台灣現行《菸害防制法》全面禁止製造、輸入、販賣、供應、展示、廣告或使用電子煙及未核准之加熱菸載具；內容僅供年滿 20 歲成年讀者作硬體規格對照、防偽鑑真與電氣安全科普參考，未滿 20 歲及非吸菸者請勿接觸使用。
