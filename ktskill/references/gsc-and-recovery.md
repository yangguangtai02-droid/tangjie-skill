# KTskill V3.3 GSC 閉環、Shoppaas 20 大實戰排雷與 7 道終驗手冊

本文件整合 GSC 帳號鎖定與錯峰提交 SOP、Shoppaas 實戰排雷（升級至 20 大坑）以及 **V3.3 上線前 7 道自動化＋雙端全頁實機驗收檢核單**。

---

## 一、GSC 帳號鎖定、錯峰提交與部落格補送審 SOP

> **授權邊界**：僅在使用者明確要求或於當批 Manifest 授權時執行。

1. **帳號嚴格鎖定**：核對網址列 `/u/<idx>/` 與右上角個人頭像 Email，絕不靜默切換帳號；一律建立網址前置字元 `https://<handle>.shoppaas.com/`。
2. **HTML 驗證標籤前置合併與防覆寫**：於 `Head自定义代码` 最頂端插入 `<meta name="google-site-verification" ... />` 並立即同步回本地建置腳本（絕不寫死成全域 Skill 預設值）。
3. **錯峰提交與重整讀回**：同批 5 站建議錯開 **`24–72` 小時** 分批提交 `/sitemap.xml`（降低同步站群訊號），提交後必重整頁面確認綠色 **`成功`** 與頁數吻合（百品 `114` 頁／全量 `159` 頁／8–10 分類依實數對應）。
4. **補齊 Sitemap 漏列部落格**：發布文章後逐站於 GSC「網址審查」對全部 `/blog/a/<slug>.html` 手動點「要求建立索引」。

---

## 二、上線前「V3.3 7 道自動化＋雙端實機驗收檢核單」（Windows 原生指令）

每批站點上線或舊站改造後，**必須全部 7 項皆為 PASS** 才允許回報完成：

```powershell
$node = "node"
$sk   = "~/.gemini/config/skills/ktskill\scripts"

# Gate 1: 站內反 Swap Test 去重（同品類 <35%、跨品類 <20%、獨立骨架 >=4）
& $node "$sk\check_cross_store_dup.mjs" --mode intra-pdp <store_pdp.json>

# Gate 2: 跨站 4-gram Jaccard 去重（PDP <25% 目標 <15%、Blog <5%）
& $node "$sk\check_cross_store_dup.mjs" --mode pdp --max-pct 25 <storeA_pdp.json> <storeB_pdp.json>

# Gate 3: V3.3 100 分深度內容 + SSR 圖卡 + AI Mode Schema 檢核（>=90 分，目標 95-100）
& $node "$sk\lint_seo_geo.mjs" <draft.html> --v3 --type pdp|blog|category

# Gate 4: 上線前硬閘門（目標 <38KB 絕對 <58KB ＋ JS 語法與內層作用域 ＋ V3.3 核清除/86px留白/防畸變 ＋ 0 跨站指紋）
& $node "$sk\pre_deploy_gate.mjs" --themes-dir <themes_dir> --strict-v33

# Gate 5: 獨立 Live HTTP 驗收（首頁 200 / SEO Title / OnlineStore / og:image / 0 舊模板殘留 / Sitemap）
& "$sk\verify_ktskill_live.ps1" -Handles "storea,storeb,..." -ExpectedSitemapLoc 114 -RequireV33

# Gate 6: 台灣 TWNIC RFC-8484 DoH 實測 0% 封鎖
& $node "$sk\check_twnic_doh.mjs" storea.shoppaas.com storeb.shoppaas.com
```

### Gate 7【強制】真實瀏覽器雙端全頁實機打勾清單（任一失敗即退回重修）
> **V3.3 血淚鐵律**：嚴禁只看手機首屏 (`y=0`) 或 `curl` 原始碼就宣稱過關！必須同時在真實瀏覽器實測 **桌機 `1440×900`（頂／中／底）＋ 手機 `390×844`（頂／底）＋ 商品頁底 ＋ 部落格頁**：

- [ ] **`visibleHeaderCount === 1`**：桌機與手機皆可見、Logo 清楚、搜尋／購物車在視窗內不溢位（手機 `max-width: calc(100vw - 134px)`）。
- [ ] **`visibleFooterCount === 1`**：絕對只有 1 個頁尾，0 重複頁尾、0 黑塊斷層、商品頁頁尾右側零切邊。
- [ ] **`visibleLegacyCount === 0`**：0 `The most advanced design`、0 白色 `搜尋商品` 浮動壓字、0 `a-home/a-nav/a-footer`、`style[data-a-template]` 數為 0、0 `30-day/HANDBAGS/New In/SALE`。
- [ ] **`fabOverlapsFooterText === false`**：桌機與手機捲到底部（`scrollHeight`），右下角綠色 LINE 懸浮鈕完全不壓住任何一行法規文字或頁尾連結（`padding-bottom >= 86px`）。
- [ ] **`horizontalOverflow === 0`**：桌機 `scrollWidth <= 1440`、手機 `scrollWidth <= 390`、商品與文章表格手機可橫滑不擠破版面。
- [ ] **`brokenImgs === 0` 且 `maxImgDistortion <= 1.15`**：0 破圖、0 `no-image.svg` 灰山峰、0 拉伸變形、首屏 Hero 與前 4 卡無白框閃爍。
- [ ] **`duplicateCardImgsInSameRow === 0`**：專題三卡與同排圖卡無重複圖片、標題無 `save NT$` 或機器亂碼後綴、頂部跑馬燈商品數吻合該站實數。
- [ ] **互動與正文渲染實測**：原官方 LINE 連結可點擊正確開啟、`< 3.5 KB` 互動決策小工具實測可點擊產出結果、支柱文 `<h2>` 與雙 `<table>` 正常渲染（`0` `&lt;h2&gt;` 原始碼轉義）。

---

## 三、Shoppaas 與演算法實戰 20 大核心排雷速查

1. **坑 1（`.rels` PHP `open_basedir`）**：匯入 `.xlsx` 前必跑 `patch_shoppaas_xlsx.ps1`。
2. **坑 2（MySQL 1406 圖床 URL > 203 字元）**：建置期套用 `data/short_cdn_map_74.json`。
3. **坑 3（單圖商品 `Col 7` 留空失敗）**：`Col 7` 永不留空，單圖必複製 `Col 6`。
4. **坑 4（Excel 33 欄格式紅線）**：Row 1–3 不刪、`Col 18` 變體 `<= 20` 字元、標題不含 `#`/`/`、Handle 唯一。
5. **坑 5（大檔匯入逾時）**：帶深度 SSR HTML 商品表一律每批 50 筆分批匯入。
6. **坑 6（MySQL `TEXT` 64 KB HTTP 500 回彈）**：頁尾目標 `< 38 KB`、絕對上限 `< 58,000` UTF-8 Bytes（Gate 4 攔截）。
7. **坑 7（Arise 固定頂欄遮擋／雙頁尾）**：首頁插在 `#shoppaas-section-header` 之後；僅鎖單一原生頁尾（V3.3 紅線 #2）。
8. **坑 8（原生 `#stage-header-cart` 露 `CLOSE ×`）**：CSS 強制隱藏 `.header__btn--close`。
9. **坑 9（Arise 分類頁 420px 灰橫幅與 `no-image.svg`）**：`<head>` 零閃爍隱藏 `#shoppaas-section-collection-header` 並 `ch.remove()` 清除重複 `<h1>`。
10. **坑 10（部落格路由與 `标签` 重載清空）**：路由必 `/blog/a/<slug>.html`、`标签` 留空、HTML 原始碼模式貼入防 `&lt;h2&gt;` 轉義。
11. **坑 11（Reels 黑屏／原生播放條）**：100% 第一方 CDN `-movflags +faststart`、`controls=false`、錯峰延遲掛載。
12. **坑 12（LCP 飆高與幽靈圖請求）**：全面切換第一方壓縮 CDN、刪盡 6 個 DIY 廢棄模組、非阻塞首屏 Hero＋前 4 卡 `eager`。
13. **坑 13（跨網域清空暫存與分類 Slug 錯欄）**：同網域兩段式接力、核對 `自定义链接` 非中文編碼；手機驗證／Turnstile 交由使用者手動完成。
14. **坑 14（Windows 環境零 Python／PS 雙引號剝除）**：全套改寫為零依賴 Node.js v22（`.mjs`）＋ PowerShell 5.1（`.ps1`），禁止 `node -e "..."`。
15. **坑 15（富文本淨化器＋`.sl-richtext a` 黑字灰底線）**：`<head>` 高權重 CSS＋`!important` 覆蓋並清除 `::after/::before`。
16. **坑 16（Arise 購物車內隱藏 `<footer>` 與 5 欄零碎分頁）**：分類 SEO 盒插在 `#shoppaas-section-collection-page` 正下方、桌面改 4 欄對齊並合併頁次。
17. **坑 17（內層函式作用域外漏 ReferenceError 中斷 JSON-LD）**：由 `pre_deploy_gate.mjs` 靜態作用域掃描直接阻斷。
18. **坑 18（站內 PDP 70%+ 同店套版）**：採 6 品類異構骨架＋`check_cross_store_dup.mjs --mode intra-pdp` 嚴控同品類 `<35%`、跨品類 `<20%`、獨立骨架 `≥4`。
19. **坑 19（V3.3 新增：編輯器 `.type()` 斷行毀掉 CSS 屬性）**：Shoppaas `Head/Footer` 代碼框一律用 **`.fill()`** 一次寫入，嚴禁 `.type()`（避免將 `grid-template-columns` 斷成兩行導致排版全毀）。
20. **坑 20（V3.3 新增：舊模板 `a-home`/`style[data-a-template]` 殘留導致雙頁尾與懸浮壓字）**：Head CSS 隱藏＋Footer JS 第 0 步 `remove()` 核清除＋頁尾底部 `padding-bottom >= 86px` 避讓右下角懸浮 LINE 鈕。
