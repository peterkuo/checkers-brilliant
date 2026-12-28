# checkers-brilliant 專案規則

- 語言：使用繁體中文（台灣）。
- 授權：**MIT License**（純 JS 32-bit Bitboard 跳棋引擎＋`CheckersBrilliant` 妙手分類器，無外部執行期依賴）。
- 獨立專案：派生自 `checkers`，**嚴禁殘留母版 URL／slug**（含 `config.js`、`site.js` GoatCounter `/checkers-brilliant/`、`versions.js` 歷史檔名、`sw.js`、`manifest.webmanifest`、`sitemap.xml`、`.webapp-kit`、`tools/history.mjs`、`tools/directory-names.mjs`、`tools/verify.mjs`），由 `tests/checkers-brilliant.test.mjs` 鎖死回歸測試。
- 主列介面與 `checkers` 一致（無額外堆疊按鈕），妙手評估選單收於 `#evalSlot` 內且僅在開啟評估時顯示；桌機採無縫雙欄膠囊，手機採底部完整 `◎ 評估`＋上方懸浮青邊膠囊；AI 棋風／虛影步數／陪練提示收於設定與開新局；6 組精選棄子起手收於擺殘局；名局 `!!` 專區與跳轉收於名局打譜。
- 每次修改程式碼後必須重建單檔 `node tools/offline.mjs`，並通過 `node --test tools/verify.mjs tests/checkers-brilliant.test.mjs`、`stability-lint --strict` 與 `stability-smoke`。
