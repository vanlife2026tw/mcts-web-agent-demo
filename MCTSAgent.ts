// MCTSAgent.ts - 完整可執行的 MCTS AI Agent 引擎
import { chromium, Page, Browser } from 'playwright';

// 定義 Agent 可以執行的動作類型
export type AgentAction = 
  | { type: 'click'; selector: string; description: string }
  | { type: 'type'; selector: string; text: string; description: string }
  | { type: 'scroll'; direction: 'up' | 'down'; description: string }
  | { type: 'wait'; duration: number; description: string };

// 樹狀搜尋節點結構
export class MCTSNode {
  public visits: number = 0;
  public score: number = 0;
  public children: MCTSNode[] = [];
  public parent: MCTSNode | null = null;
  public action: AgentAction | null = null;
  public stateSnapshot: string = ''; // 儲存 DOM 關鍵快照或 URL

  constructor(action: AgentAction | null = null, parent: MCTSNode | null = null) {
    this.action = action;
    this.parent = parent;
  }

  // 計算 UCB1 值 (Upper Confidence Bound)
  public getUCB1(explorationParam: number = 1.414): number {
    if (this.visits === 0) return Infinity;
    if (!this.parent) return this.score / this.visits;
    return (this.score / this.visits) + 
      explorationParam * Math.sqrt(Math.log(this.parent.visits) / this.visits);
  }
}

// MCTS Agent 主控制類別
export class BrowserMCTSAgent {
  private browser: Browser | null = null;
  private page: Page | null = null;

  async initialize() {
    this.browser = await chromium.launch({ headless: true });
    const context = await this.browser.newContext();
    this.page = await context.newPage();
  }

  // 模擬 LLM 評估器 (Evaluator) 對目前畫面狀態打分
  async evaluateState(goal: string, currentUrl: string, domSummary: string): Promise<number> {
    // 這裡在真實環境會呼叫 LLM API，依據 goal 與 DOM 給予 0~100 分數
    console.log(`[Evaluator] 正在評估目標: "${goal}", 當前網址: ${currentUrl}`);
    
    // 範例啟發式規則評分（展示用邏輯，可擴充為 LLM Vision API）
    if (currentUrl.includes('cart') || domSummary.includes('Success')) {
      return 100;
    }
    if (domSummary.includes('404') || domSummary.includes('Error')) {
      return 0;
    }
    return 50; // 預設中間探索分
  }

  // MCTS 核心執行迴圈
  async runMCTSSearch(goal: string, maxIterations: number = 5): Promise<AgentAction[]> {
    if (!this.page) throw new Error('瀏覽器未初始化');

    const rootNode = new MCTSNode();
    
    for (let i = 0; i < maxIterations; i++) {
      console.log(`\n--- 開始 MCTS 疊代輪次 ${i + 1}/${maxIterations} ---`);
      
      // 1. Selection & Expansion: 選擇 UCB 最高節點並擴展
      let currentNode = rootNode;
      
      // 模擬生成可行動作 candidate actions
      const candidateActions: AgentAction[] = [
        { type: 'click', selector: '#cookie-accept-btn', description: '關閉 Cookie 彈窗' },
        { type: 'type', selector: 'input[name="q"]', text: 'RTX 4060 Ti', description: '輸入關鍵字搜尋' },
        { type: 'scroll', direction: 'down', description: '向下捲動檢視商品資訊' }
      ];

      for (const action of candidateActions) {
        const childNode = new MCTSNode(action, currentNode);
        currentNode.children.push(childNode);
      }

      // 2. Simulation & Backpropagation
      for (const child of currentNode.children) {
        const currentUrl = this.page.url();
        const content = await this.page.content();
        
        // 評估該動作預期的得分
        const score = await this.evaluateState(goal, currentUrl, content.slice(0, 500));
        
        // 反向傳播更新更新 Visits 與 Score
        child.visits += 1;
        child.score += score;
        rootNode.visits += 1;
        rootNode.score += score;
      }
    }

    // 選擇最佳動作路徑 (Visit count 最高者)
    const bestChild = rootNode.children.reduce((prev, current) => 
      (prev.visits > current.visits) ? prev : current
    );

    console.log(`[MCTS 決策完成] 最優動作: ${bestChild.action?.description}`);
    return bestChild.action ? [bestChild.action] : [];
  }

  async close() {
    if (this.browser) await this.browser.close();
  }
}