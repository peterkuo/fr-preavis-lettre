# fr-preavis-lettre 交接紀錄

## 目標與使用情境
- 地區代碼：`FR`（ISO 3166-1 alpha-2），屬 `(A)` 類硬地區限定 App，公開清單與頁面標記 `data-region="FR"`。
- 核心用途：依據法國 *Loi n° 89-462 du 6 juillet 1989*（Loi Alur / Loi Macron）判定住宅租約退租預告期為 **1 個月**（Meublé、Zone Tendue 或法定事由）或 **3 個月**（一般非帶傢俱長租），即時依 *Code de procédure civile* 第 641 條計算 `de date à date` 到期日與建議 LRAR 寄出日，並產出可直接複製或 A4 列印／存 PDF 的正式法文退租信（*Lettre de congé*）。
- 標記版本：`v001 · Beta`（轉正前須補齊 5 角色黑盒假人驗貨 Persona QA）。

## 使用者已確認的偏好、專案例外及原因
- **語系豁免（(A) 類 Beta）**：產品內文 UI 僅提供目標國母語 `fr` 與英文 `en`，其餘語系回退至 `en`；對外產出之退租信函固定為正式法文，確保法國房東與仲介可直接收受。
- **公開清單 18 語系名稱**：`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並附註 `(FR)`。
- **免責聲明**：結果區與「？」說明頁清楚標示「僅供本機試算參考，非正式法律意見」，並註明所依據法條（Loi 89-462 art. 15, 22, 25-8、Décret 2013-392 & 2023-822、Art. 641 CPC）。

## 檔案分工、資料保存、版本與快取機制
- `index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`version.js`、`manifest.webmanifest`、`icons/app-{180,192,512}.png`、`offline.html`。
- 100% 本機執行，零外部 CDN 依賴；個人草稿以 `localStorage` key `fr-preavis-lettre.state.v1`（`schemaVersion: 1`）與語言鍵 `fr-preavis-lettre.language` 包於 `try/catch` 僅存本機，絕不上傳或放入分享網址。

## 單檔離線版產生與驗收、授權和素材來源
- 以 `node tools/prepare-preview.mjs` 產生 `offline.html`（內嵌完整 MIT `LICENSE`、無網路請求、保留 `#feedback` 白名單連結），並已於 `file://` 無頭瀏覽器實測運作正常。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- Local 清單：`catalog.local` 已登記 `fr-preavis-lettre`（`"Préavis & Lettre de Congé (FR)"`）；因背景目錄服務 `127.0.0.1:4417` 未常駐啟動，`catalog.mjs --refresh` 待開啟 `4417` 服務時自動刷新。
- GitHub 公開目錄：已透過 `publish-app.mjs fr-preavis-lettre --publish --queue` 投遞至公關 `webApps` 佇列（適用地區代碼 `FR`，請公關收錄時加上 `data-region="FR"` 與低調 `Beta` 標記）。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node ..\webapp-kit\tools\stability-lint.mjs fr-preavis-lettre --strict
node ..\webapp-kit\tools\stability-smoke.mjs fr-preavis-lettre
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`peterkuo/fr-preavis-lettre`（`main` 分支根目錄 Pages）
- 正式網址：`https://peterkuo.github.io/fr-preavis-lettre/`
- Pages 部署紀錄：Deployment ID `8855964477`（`state: "success"`, `pages.status: "built"`，初始部署提交 `b5f429af735ffa48e2ec294f4bb917d89eada07d`）。註：本機網路對 `peterkuo.github.io:443` 直連逾時，Pages 狀態係經 GitHub REST API 核實。
- 備註：因目前本機 `gh` OAuth Token 未包含 `workflow` 權限（僅 `gist, read:org, repo`），首版提交略過 `.github/workflows/verify.yml` 以確保順利推送 `main`；若日後需要 GitHub Actions CI，可先執行 `gh auth refresh -s workflow` 再補回工作流程檔。

## 已測項目與結果、實機待測項目
- `node --test tools/verify.mjs`：20/20 PASS（含 `Loi 89-462` 日曆 `de date à date` 跨月與閏年測試、Zone Tendue 速查、18 語系目錄名稱檢查、離線單檔一致性、GoatCounter 隱私隔離、SW 快取隔離、無孤兒控件）。
- `stability-lint.mjs fr-preavis-lettre --strict`：PASS（0 error, 0 warn）。
- `stability-smoke.mjs fr-preavis-lettre`：5/5 gates PASS。
- 無頭瀏覽器 E2E + 雙視窗（`1280×800`、`390×844`）Hit-Test：26/26 可見控件無溢位、無遮擋、手機按鈕 `>= 44×44px`；實測 `3 mois` ↔ `1 mois`、載入範例、`localStorage` 重整還原、Clear + Undo、切換 `fr`/`en` 與 `file://` 離線單檔皆通過且 0 筆錯誤。
- 待實測：iPhone/iPad Safari 與 Android Chrome 實機加入主畫面與 `@media print` 列印 PDF 排版。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
