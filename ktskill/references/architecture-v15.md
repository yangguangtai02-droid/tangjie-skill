# KTskill V3.3 全頁雙端視覺零殘留 8 大紅線、Mistfoundry 導航、25 支 Reels 與 CWV 提速規格

本文件融合 VPLALA 商業標竿、Mistfoundry 純白單列導航與 **V3.3 全頁雙端視覺零殘留 8 大硬紅線**（2026-12-27 血淚升級），適用於新建五站與所有既有舊站改造升級。

---

## 一、V3.3 必過 8 大前端與視覺零缺陷紅線（任一違反屬 P0 致命不合格）

1. **核清除舊模板殘留（防雙頁尾／搜尋框壓字／英文標題）**：
   - `Head自定义代码` CSS 必寫：
     ```css
     #shoppaas-section-rich-text,#shoppaas-section-rich-text:has(.a-home),main.a-home,[data-codex],[data-a-template],.a-footer,.a-nav,#tw10-site-navigation,.a-announcement,.a-nav-search{display:none!important;height:0!important;overflow:hidden!important;visibility:hidden!important}
     ```
   - `页尾自定义代码` JS **第 0 步（早於頁尾替換！）** 必對上述所有舊節點與 `style[data-a-template]` 執行 `remove()` / `parentNode.removeChild()` 直接自 DOM 清除，徹底根絕舊 CSS 污染、`The most advanced design to create fashion`、`30-day/HANDBAGS/New In/SALE` 與白色「搜尋商品」浮動壓字。
2. **嚴鎖單一原生頁尾（杜絕雙層重複頁尾與 132px 黑塊／商品頁切邊）**：
   - 嚴禁對全頁 `footer` 做無差別迴圈替換（會誤傷購物車抽屜內隱藏 `<footer>` 或產生雙頁尾）！
   - 僅鎖定單一原生頁尾（`#shoppaas-section-footer footer, footer#stage-footer, footer.footer_content_left`），強制套用 `padding:0!important;margin:0!important;max-width:100%!important;box-sizing:border-box!important;overflow-x:hidden!important`。
3. **強制還原被原店隱藏之頁首／頁尾**：
   - Head CSS 必加 `#shoppaas-section-header,#shoppaas-section-footer{display:block!important;visibility:visible!important}`；若舊站連 footer 區塊都被刪掉，JS 須安全補掛單一 `<footer>`。
4. **頁尾底部留白 `≥ 86px`（防右下角懸浮 LINE 鈕壓字）**：
   - 頁尾主容器 `.<ns>-foot` 必設 **`padding:44px 24px 86px!important`**（或 `padding-bottom >= 86px`），確保桌機與手機捲至最底（`scrollHeight`）時，右下角懸浮 LINE 客服鈕完全不遮擋任何一行法規警語或連結。
5. **圖片跨端防拉伸切邊（畸變 `≤ 1.15`）＋ 首屏即時載入**：
   - 所有帶 `width`/`height` 屬性之商品圖必配：`width:100%!important;height:auto!important;aspect-ratio:1/1!important;object-fit:contain!important;background:#fff!important`。
   - 首屏 Hero 設 `fetchpriority="high" loading="eager"`，首屏前 4 張產品卡設 `loading="eager"`，消除首屏白框閃爍。
6. **同排零重複圖卡 ＋ 跑馬燈動態真實總數 ＋ 標題零機器亂碼**：
   - 首頁「深度選購與防買錯專題」三卡必須排除與部落格封面相同之商品圖（`item.i !== blog.cover_image`）。
   - 頂部跑馬燈商品總數必須動態讀取該站真實商品數（如 `100` / `142` / `145`），絕不硬寫死數字；所有卡片標題必經 [../scripts/v33_widgets_and_cleaner.mjs](../scripts/v33_widgets_and_cleaner.mjs) 清洗機器前／後綴。
7. **頂欄雙端防溢位 ＋ 表格行動端橫滑**：
   - 桌機留白（`gap >= 28px`）僅寫入 `@media(min-width:769px)` CSS（嚴禁 JS 寫內聯 `!important` 覆蓋手機端）。
   - 手機端 `@media(max-width:768px)` Logo 限寬 `max-width:calc(100vw - 134px)`、全頁強制 `scrollWidth <= 390`、搜尋／購物車圖示皆在 390px 內、內容表格強制 `display:block;overflow-x:auto` 防價格折行。
8. **嚴禁 `.type()` 貼程式碼 ＋ 頁尾體積紅線**：
   - Shoppaas 主題編輯器一律以 **`.fill()`** 一次寫入 Head／Footer 代碼（避免自動斷行毀掉 `grid-template-columns` 等屬性），確認 `/api/theme/saveDiyData` 回傳 HTTP 200。
   - **頁尾體積目標 `< 38 KB`（絕對紅線 `< 58,000` UTF-8 Bytes**，避開 MySQL `TEXT` `65,535` Bytes HTTP 500 回彈）。

---

## 二、全站 DOM / CSS 命名空間隔離 ＋ 3 套首頁版型輪替

- **獨立命名空間 `ns`**：每站於 `manifest.json` 分配唯一 3–4 碼短前綴（如 `sp61`、`lk86`、`oc7`），禁止跨站共享 `tw-kt-v2`、`kt-v2-logo-lockup`、`kt-rec-grid`、`kt-mob-drawer`、`vpl-reels-wrap`、`vpl-cat-seo-box`、`.ig-*`、`.tw-*` 等任何固定前綴。
- **3 套首頁版型輪替（同帳號 5 站錯開版型與主色）**：
  1. `editorial_grid`（左文右圖社論）
  2. `split_magazine`（雜誌四卡對開）
  3. `bento_matrix`（不對稱便當格）
- **Mistfoundry 單列白底導航 ＋ V3.3 複合型繁中 SEO Logo**：
  - 由 [../scripts/generate_unique_logo_svg.mjs](../scripts/generate_unique_logo_svg.mjs) `--prefix <ns>` 產製 10 套獨立幾何 SVG 徽章＋繁中雙行字標＋128×128 Favicon＋`OnlineStore + WebSite` JSON-LD。
  - 桌機 `74px` 單列純白 Header（5 項差異化主選單、保留原生 `#stage-header-cart` 且隱藏 `.header__btn--close`）；行動端 `60px` 三欄白底＋全高左滑手風琴抽屜 `#<ns>-mob-drawer`。
- **互動決策小工具嵌槽**：每站首頁／核心分類頁內嵌 1 套 `< 3.5 KB` 原生免後端決策小工具（`compat` / `puff` / `ohm` / `tea`，詳見 [./v33-brand-matrix-widgets.md](./v33-brand-matrix-widgets.md)）。
- **展示圖去重**：由 [../scripts/allocate_140_showcase.mjs](../scripts/allocate_140_showcase.mjs) 保證單站 `28/28`、五站 `140/140` 零重疊（`sid` 與圖片雙重去重）。

---

## 三、全影片 5 卡 Reels 牆（25/25 第一方 CDN Faststart）與 CWV 2026（LCP / CLS / INP）

- **Reels 短影片牆**：單站 5 支、五站 25 支 `-movflags +faststart`（`1.5–2.2 MB`）託管於 `cdn.shoppaas.com/files/uploads/...`；強制 `controls=false`、移除原生控制條、配置毛玻璃互斥靜音鈕與 `IntersectionObserver` 錯峰延遲掛載（移除死箭頭區域 `deadArrowCount === 0`）。
- **Core Web Vitals 2026 紅線**：
  - **桌面 LCP `≤ 2,000ms`**（`<head>` `preconnect` + `preload fetchpriority="high"`＋非阻塞首屏 Hero 先行繪製＋實體刪盡 6 個 DIY 廢棄模組）
  - **CLS `≤ 0.05`**（圖片固定 `aspect-ratio:1/1` 與 `width/height`）
  - **INP `≤ 200ms`**（抽屜切換、互動小工具試算、分類「展開更多」避免長同步 DOM 重排阻塞主執行緒）
  - **零外部慢圖**：`ghReqs === 0`、`noTwImgDb === true`、`rawHomeKB < 400`。
