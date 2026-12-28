# checkers-brilliant 專案知識庫

> 本檔為 `checkers-brilliant`（西洋跳棋妙手大師）專案專屬知識（≤ 150 行）。

## 🎯 願景、憲法與真人原話
- 介面與按鈕與 `checkers` 一致：跟電腦對戰提供 AI 棋風（標準／魔術師／陪練餵球，陪練預設不提示、可開分級提示，玩家打出 `!!` 後自動切回最強防守）；我方 `◎ 評估` 提供 `off`／偏好妙手／主動鋪局／浪漫冒險，搭配多步編號虛影棋子（`②③④`）＋虛線跳吃路徑與被吃格紅圈預覽；擺殘局內建 6 組經典棄子起手；名局打譜提供 `!! 妙手` 分頁與一鍵跳轉。
- 零母版殘留鐵律：統計（GoatCounter）、歷史版本下載檔名、封存隔離前綴、`.webapp-kit`、PWA manifest、sitemap 全數指向 `checkers-brilliant`。

## 💡 給人看的技術真相與決策依據
- **引擎**：純 JS 32-bit Bitboard + Zobrist 置換表 + PVS + 強制吃子靜態搜尋（`ai.js`），100% 離線零依賴。
- **西洋跳棋 `!!` 定義**：核心為「強制吃子棄子打擊（Pitch & Sweep）」——主動送吃一子逼對手依規必吃，無論對手怎麼吃都能反手連跳吃回多子或直奔底線升王；另涵蓋多連跳掃蕩、破底升王與唯一解防守。
- **`#evalSlot` 響應式設計**：桌機採雙欄無縫膠囊，手機（`<= 719px` 或直式）保持底部 6 格完整不截斷，`evalBrilliantSelect` 以懸浮青邊膠囊呈現於底部操作列上方。

## ⭐ 核心決策與踩坑解法
- `brilliant.js` 嚴禁在註解中出現裸字 `localStorage`，僅保留直接 `localStorage.getItem/setItem/removeItem` 呼叫，以通過 `tools/history.mjs` 封存隔離檢查。
- 匯出分享時，虛影與評估層標記 `data-share-omit="1"`，且在猜著模式（`studyGuess`）自動隱藏虛影與評估箭頭。
