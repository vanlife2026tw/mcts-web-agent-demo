# MCTS Web Automation Agent（Test-Time Compute + MCTS 網頁自動化 Agent）

Node.js 的 MCTSAgent.ts 與 React 的 AgentTreeViewer.tsx：用蒙地卡羅樹狀搜尋（MCTS）讓網頁自動化 Agent 先試算多條路、走錯再回溯的實作骨架。

這是 AI Agent 影片系列 Ep12「Test-Time Compute 加 MCTS 網頁自動化 Agent」（2026-12-08 製作）的示範程式碼。Ep5 講 Test-Time Compute 的通用原理與動態樹狀推理；本集角度是 MCTS + Vision-Action 網頁自動化 + React 視覺化面板。

## 它在做什麼

`MCTSAgent.ts` 是 MCTS Agent 引擎骨架：為每個候選動作建立節點、用評分規則打分、再把分數往上回傳，最後挑一條路。`AgentTreeViewer.tsx` 是 React 樹狀圖元件，把搜尋樹即時畫出來。

MCTS 四步驟對照程式碼：

1. **Selection（選擇）**：`MCTSNode.getUCB1()` 提供 UCB1 值
2. **Expansion（擴展）**：`runMCTSSearch()` 為每個候選動作建立子節點
3. **Simulation（模擬與評估）**：`evaluateState()` 對目前畫面狀態打分
4. **Backpropagation（回傳）**：子節點與根節點的 visits / score 累加

## 執行方式

```bash
npm install
npx tsc --noEmit
```

只做型別檢查。Playwright 真瀏覽器操作需另外安裝瀏覽器（`npx playwright install chromium`）。

## 注意事項（先講清楚，這是示意骨架）

- **不是開箱即用的完整專案**：`runMCTSSearch()` 只建節點和評分，沒有真的對頁面執行點擊或輸入；完整版要再把動作執行接上去。
- **評分是寫死的啟發式規則，不是 Vision LLM**：`evaluateState()` 看到網址含 cart 給 100 分、看到 404／Error 給 0 分、其餘 50 分，沒有呼叫任何 LLM。真正的 Vision LLM 評分要另外接。
- **分數目前沒有參與最後選擇**：最終是挑 visits 最高的子節點，而每個子節點每輪都各得 1 次 visit，所以實際上會選到第一個候選動作；`getUCB1()` 已經寫好，但在 `runMCTSSearch()` 裡沒有被呼叫到。
- **真瀏覽器行為未驗證**：本機 Chromium 下載失敗，`initialize()` 與真實頁面操作沒跑過；迴圈邏輯用假頁面物件實測通過，兩支程式都通過 `tsc` 檢查。
- **AgentTreeViewer 只是展示元件**：沒有接 WebSocket 或 SSE，即時推播要另外接；它用 Tailwind className 做樣式，需自行接 Tailwind 才能看到完整效果。
- **套件說明**：影片字卡的安裝指令列了 `@langchain/core`、`zod`、`dotenv`，但程式碼實際只 import `playwright`，那三個套件未在程式碼中使用；本 repo 的 `package.json` 只列實際用到的依賴。
- **React 版本**：元件未用到 React 19 專屬 API，本機以 React 18.3.1 驗證通過。
- **數字來源**：影片口播提到的「成功率從 30% 衝到 85%」等數字查不到來源，僅為原文說法，本 repo 不背書。

## 授權

MIT License，自由使用、修改與分享。
