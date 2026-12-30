# Shoppaas 五站實戰上線手冊（KTskill V3.3 零踩坑 SOP）

本手冊記錄已於 5 個 Shoppaas 免費版 B2C 實戰店鋪 100% 跑通的完整上線順序與避雷鐵律，照步驟操作約 10–15 分鐘即可完成單站上線。

---

## 前置步驟：替換成你自己的 LINE 連結與網域

執行前請先在倉儲根目錄執行一次換鏈指令（Node.js 18+）：

```bash
node scripts/customize_store_links.mjs \
  --line "https://line.me/ti/p/YOUR_LINE_ID" \
  --domains "store1.shoppaas.com,store2.shoppaas.com,store3.shoppaas.com,store4.shoppaas.com,store5.shoppaas.com"

npm run gate4
```

確認輸出 `GATE4 PRE_DEPLOY_GATE OVERALL: PASS (准予上傳發布)` 後再進入 Shoppaas 後台操作。

---

## 單站上線 7 步驟（Shoppaas 免費版 & 付費版通用）

### 步驟 1：建立 8–9 個專屬自訂分類（`/adminx.php/catalog/category`）
1. 打開對應站點的 `v33-five-stores/deploy_packs/store_0X_*_deploy_pack.json`，依 `categories` 清單逐一建立自訂分類（系統保留 `default` 為 ID 2，自訂分類會依序分配為 `ID 3..10` 或 `3..11`）。
2. **重要**：
   - 分類描述欄位請切到編輯器的 **HTML 原始碼模式**，整段貼上對應的 `v33-five-stores/categories/store_0X/*.html`。
   - SEO URL Slug 務必鎖定為純英文（如 `hb21-cat-1` .. `hb21-cat-9`），不可留空讓系統自動轉成中文 URL 編碼。
   - 關閉系統預設 `default`（ID 2）的「是否顯示」開關，避免前台 `/category` 出現多餘的 `default` 卡片。

### 步驟 2：發佈旗艦支柱評測文（`/adminx.php/blog/archives`）
1. 新增文章，填入 `deploy_packs` 內的 `blog.title` 與固定路由 Slug（前台連結必為 `/blog/a/<slug>.html`）。
2. 內文切至 **HTML 原始碼模式**，整段貼上 `v33-five-stores/blogs/store_0X_*_blog.html`。
3. **紅線**：`標籤 (Tags)` 欄位務必留空（避免按 Enter 清空表單），發佈後至前台確認無 `&lt;h2&gt;` 轉義字元。

### 步驟 3：設定首頁 SEO 與本地化（台灣繁中 ＋ 新台幣 TWD）
1. `/adminx.php/general/preferences/index`：填入 `seoTitle` 與 `seoDesc`。
2. `/adminx.php/general/shopconfig`：基礎貨幣設為 **新台幣（TWD）**。
3. `/adminx.php/themes/lang`：新增 **繁體中文**、發佈並設為 **預設語言**。

### 步驟 4：套用 V3.3 Shopsiget Bento 主題（`Arise` 模板）
1. 進入主題自訂編輯器，刪除「模板」下全部預設英文展示區塊（僅保留頁首與頁尾）。
2. 進入 `主題設置 → 自定義代碼`：
   - `Head自定義代碼`：整段貼上 `v33-five-stores/themes/store_0X_*_head.html`。
   - `頁尾自定義代碼`：整段貼上 `v33-five-stores/themes/store_0X_*_footer.html`（若用自動化腳本請一律使用 `.fill()`，嚴禁 `.type()` 逐字輸入以免斷行毀損 CSS/JS）。
3. 點擊儲存並確認 `/api/theme/saveDiyData` 回傳 HTTP 200。

### 步驟 5：設定物流與收款
1. 物流（`/adminx.php/shipping/express/express`）：新增配送區域 `TW-SG-MY`（勾選台灣、新加坡、馬來西亞），設定 `台灣 7-11 超商取貨／免運配送`（0 TWD、支援貨到付款）。
2. 收款（`/adminx.php/payment`）：啟用 **Cash on delivery（貨到付款）** 並填寫繁體中文說明。

### 步驟 6：匯入商品並批次綁定分類（免費版 0 失敗秘訣！）
- **推薦方式（免費版與付費版皆 100% 適用）**：使用 Shoppaas 內建的 **Shopify CSV 遷移工具**（`/adminx.php/migration/shopify/index`），依序上傳該站的 3 個拆包 CSV（每批 ≤ 50 品）：
  - `v33-five-stores/shopify_csv/store_0X_*_shopify_part1_50.csv`
  - `v33-five-stores/shopify_csv/store_0X_*_shopify_part2_50.csv`
  - `v33-five-stores/shopify_csv/store_0X_*_shopify_part3_*.csv`
  > **為什麼必用本包 49 欄無 BOM CSV？** Shoppaas 免費版已開放 200 品額度，但原生 `.xlsx` 入口在免費版易跳轉回首頁，而少於 49 欄（缺 `Variant Image` 欄）或帶 UTF-8 BOM 的 CSV 會報 PHP 錯。本包 21 份 CSV 均已對齊官方 49 欄無 BOM 規格，5 站共 647 品實測 **0 失敗**。
- **付費版另附**：`v33-five-stores/xlsx/` 已內含 20 份通過 `patch_shoppaas_xlsx.ps1` 清除 `.rels` 前導斜線的 Shoppaas 官方 33 欄 Excel。
- **上架與分類指派**：匯入後全選商品批次點擊「上架」，再依 `deploy_packs/store_0X_*_deploy_pack.json` 的 `categoryAssignmentByIdx` 將各批商品指派至分類 `ID 3..10`（或 `3..11`）。

### 步驟 7：上線後必跑 Gate 5–7 驗收
```powershell
# Gate 5: 公網巡檢（替換成你的 5 個 Shoppaas 前綴）
powershell -File ktskill/scripts/verify_ktskill_live.ps1 -Handles "handle1,handle2,handle3,handle4,handle5" -RequireV33

# Gate 6: 台灣 TWNIC DoH 封鎖實測（要求 0% 封鎖）
node ktskill/scripts/check_twnic_doh.mjs handle1.shoppaas.com handle2.shoppaas.com handle3.shoppaas.com handle4.shoppaas.com handle5.shoppaas.com
```
最後於真實瀏覽器檢查 **桌機 `1440×900` + 手機 `390×844`** 覆蓋首頁、`/category`、單一分類頁、商品頁與支柱文：
- 單頁首、單頁尾、0 舊英文殘留、0 破圖、0 灰山峰佔位、橫向 0 溢位。
- 點擊互動決策小工具正常輸出結果；點擊右下角與商品頁綠色 LINE 按鈕可正確開啟你的 LINE 連結且捲到底部不壓住頁尾法規文字。
- **錯峰提交收錄**：同批 5 站提交 `/sitemap.xml` 至 Google Search Console 務必錯開 **24–72 小時**。
