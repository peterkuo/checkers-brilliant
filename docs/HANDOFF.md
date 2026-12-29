# Handoff — `checkers-brilliant` (西洋跳棋妙手大師)

- **狀態**：`v001` 首發本機開發與硬防線驗收完成，**待 GH 發布員單線建倉、推送、啟用 GitHub Pages 並投遞 `directory-queue`**。
- **核心技術**：純 JS 32-bit Bitboard 跳棋引擎（MIT 授權，支援單檔離線 `offline.html`）＋ `CheckersBrilliant`（強制吃子棄子打擊、多連跳掃蕩、破底升王、唯一解 `!!` 判定、多步編號虛影棋子＋虛線跳吃路徑預覽、魔術師／陪練 AI、6 組精選棄子起手、名局 `!!` 專區與跳轉）。
- **驗證紀錄**：
  - `node tools/offline.mjs`：已重建單檔 `offline.html`
  - `node --test tools/verify.mjs tests/checkers-brilliant.test.mjs`：全數 PASS（含零母版殘留回歸測試）
  - `node ../webapp-kit/tools/test-profile.mjs . --require-confirmed`：PASS
  - `node ../webapp-kit/tools/stability-lint.mjs . --strict`：0 error(s), 0 warn(s)
  - `node ../webapp-kit/tools/stability-smoke.mjs .`：8/8 gates PASS
  - 獨立唯讀評審團 2.1（Round 2 實看桌機／手機 5 張截圖與零殘留稽核）：**96 / 100 PASS**（0 P0、0 P1、0 P2）
- **下一步（交 GH 發布員）**：
  1. 建立公開倉 `peterkuo/checkers-brilliant` 並推送 `main`
  2. 啟用 GitHub Pages（`https://peterkuo.github.io/checkers-brilliant/`）
  3. 投遞 `directory-queue` 登記至 `webApps` 總目錄

## 2026-12-29 多語增量（v002）

同步進站語言與選單，保留原偏好，補黑白回合和評估選項。依 R234 r2 核對 18 語入口、德語與阿語切換及已存偏好，已重建 offline.html。verify、嚴格 lint、smoke 通過。由 v001 升至 v002。僅複驗此變動及直接影響，未重評整款。

## v003 回歸檢查

進入連線房時撤銷舊 AI 計時器。R252 再核對棋局與控制權，避免延遲動作干擾新局。
