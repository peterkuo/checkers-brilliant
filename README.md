# Checkers Brilliant（西洋跳棋妙手大師）

- **線上正式站**：https://peterkuo.github.io/checkers-brilliant/
- **公開目錄**：https://peterkuo.github.io/webApps/

靜態、離線優先的 8×8 英美標準西洋跳棋妙手大師（English Draughts / American Checkers，MIT 授權），內建 6 級校準純 JS 32-bit Bitboard AI、強制吃子棄子打擊（Pitch & Sweep）與多連跳升王 `!!` 判定、多步編號虛影棋子＋虛線跳吃箭頭預覽、魔術師／陪練餵球 AI、6 組精選棄子起手、名局打譜 `!!` 專區與一鍵跳轉，以及零伺服器 WebRTC P2P 雙人對戰與觀戰。

## 開發與測試
```powershell
node tools/offline.mjs
node --test tools/verify.mjs tests/checkers-brilliant.test.mjs
node tools/preview.mjs 4197
```
