# 日常預算規劃器

繁體中文個人預算工具。金額採新台幣整數，資料存於此瀏覽器的 `localStorage`，不需登入。不同瀏覽器或網址不會同步，清除網站資料也會清空紀錄。

## 本機使用

使用 Node.js 22 與 pnpm 10。執行 `pnpm install --frozen-lockfile`，再執行 `pnpm dev`。型別檢查與建置可執行 `pnpm exec tsc --noEmit && pnpm build`。

- 每月預算僅填入尚未記帳的收支；同月份的紀錄會另外加總。未記帳的固定和日常支出歸為「其他」。
- 存錢目標用剩餘金額除以本月至完成月份的月數（含首尾月份），無條件進位至元。

## 部署到 GitHub Pages

1. 將 [`docs/deploy-pages.yml`](docs/deploy-pages.yml) 複製到 `.github/workflows/deploy-pages.yml`。使用有權限更新 GitHub Actions 工作流程的帳號，將專案推到儲存庫的預設分支。
2. 在儲存庫 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
3. 到 **Actions → Deploy to GitHub Pages**，在預設分支執行工作流程。之後推送到預設分支會自動部署。部署網址顯示於工作流程的 `github-pages` 環境。

工作流程會依 Pages 的網站路徑設定 Vite base，並發布編譯後的 `dist`，不會直接發布分支根目錄。手動建置時，亦可設定 `PAGES_BASE_PATH=/儲存庫名稱/`；未設定時會使用相對資源路徑。

## 選用：啟用 GA4

預設不載入 GA4。若要啟用，在 **Settings → Secrets and variables → Actions → Variables** 新增 `VITE_GA_MEASUREMENT_ID`，填入自己的 `G-` 測量 ID 後重新部署。本機可在 `.env.local` 設同名變數。

在 GA4 的網站資料串流中關閉「加強型評估」，只使用本站明確送出的 `page_view` 與 `feature_click`。不要另外透過其他網站設定注入 Google 標籤。本站的功能事件只送預先定義的功能名稱；頁面網址不含查詢字串或錨點，不傳送金額、項目名稱、紀錄日期、目標或聯絡資料。
