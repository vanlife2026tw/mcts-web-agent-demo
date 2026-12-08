// AgentTreeViewer.tsx - 前端 MCTS 樹狀圖即時視覺化組件
import React, { useMemo } from 'react';

export interface TreeNodeData {
  id: string;
  label: string;
  score: number;
  visits: number;
  children?: TreeNodeData[];
}

interface Props {
  data: TreeNodeData;
  activeNodeId?: string;
  onNodeClick?: (nodeId: string) => void;
}

export const AgentTreeViewer: React.FC<Props> = ({ data, activeNodeId, onNodeClick }) => {
  // 使用 useMemo 計算樹狀節點座標，避免每次 State 更新引發全圖重新計算
  const renderedNodes = useMemo(() => {
    const nodes: React.ReactNode[] = [];
    const lines: React.ReactNode[] = [];

    const traverse = (node: TreeNodeData, x: number, y: number, level: number) => {
      const isSelected = node.id === activeNodeId;
      // 依據勝率/分數決定顏色 (0分紅 ~ 100分鮮綠)
      const nodeColor = node.score > 70 ? '#06d6a0' : node.score > 30 ? '#ffd166' : '#ef476f';

      // 繪製節點圓圈
      nodes.push(
        <g 
          key={node.id} 
          transform={`translate(${x}, ${y})`}
          onClick={() => onNodeClick?.(node.id)}
          className="cursor-pointer transition-all duration-300 hover:scale-110"
        >
          <circle 
            r="20" 
            fill="#118ab2" 
            stroke={isSelected ? '#ffffff' : nodeColor} 
            strokeWidth={isSelected ? '4' : '2'} 
          />
          <text 
            textAnchor="middle" 
            dy=".3em" 
            fill="#ffffff" 
            fontSize="10" 
            className="font-mono select-none"
          >
            {Math.round(node.score)}分
          </text>
          <text 
            y="35" 
            textAnchor="middle" 
            fill="#a0aec0" 
            fontSize="12"
            className="select-none"
          >
            {node.label}
          </text>
        </g>
      );

      // 繪製子節點與連線
      if (node.children && node.children.length > 0) {
        const spacing = 120 / (node.children.length || 1);
        node.children.forEach((child, index) => {
          const childX = x + (index - (node.children!.length - 1) / 2) * spacing;
          const childY = y + 80;

          lines.push(
            <line
              key={`${node.id}-${child.id}`}
              x1={x}
              y1={y + 20}
              x2={childX}
              y2={childY - 20}
              stroke="#4a5568"
              strokeWidth="2"
              strokeDasharray={child.visits === 0 ? "4 4" : "none"}
            />
          );

          traverse(child, childX, childY, level + 1);
        });
      }
    };

    traverse(data, 400, 50, 0);
    return { nodes, lines };
  }, [data, activeNodeId, onNodeClick]);

  return (
    <div className="w-full h-[500px] bg-slate-900 rounded-xl p-4 overflow-auto shadow-2xl border border-slate-700">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-amber-400 text-sm font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          MCTS 搜尋樹即時決策軌跡
        </h3>
        <span className="text-slate-400 text-xs font-mono">點擊節點檢視 DOM 快照</span>
      </div>
      <svg className="w-full h-[420px] min-w-[800px]">
        <g>
          {renderedNodes.lines}
          {renderedNodes.nodes}
        </g>
      </svg>
    </div>
  );
};