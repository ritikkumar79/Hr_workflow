// ============================================================
// components/Canvas.tsx — Main React Flow canvas
// ============================================================

import { useCallback, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  type Node,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useWorkflowStore } from '@/store/workflowStore';
import { nodeTypes } from '@/components/nodes';
import type { WorkflowNodeData } from '@/types/workflow';

export function Canvas() {
  const {
    nodes, edges, selectedNodeId,
    onNodesChange, onEdgesChange, onConnect,
    setSelectedNodeId, addNode,
  } = useWorkflowStore();
  
  const [isDragOver, setIsDragOver] = useState(false);
  const { screenToFlowPosition } = useReactFlow();

  // ─── Drag-and-drop from sidebar ──────────────────────────

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const rfType = e.dataTransfer.getData('application/reactflow-type');
    const dataStr = e.dataTransfer.getData('application/reactflow-data');
    if (!rfType || !dataStr) return;

    const data: WorkflowNodeData = JSON.parse(dataStr);
    const id = `${data.type}-${Date.now()}`;

    const position = screenToFlowPosition({
      x: e.clientX,
      y: e.clientY,
    });

    const node: Node<WorkflowNodeData> = {
      id,
      type: rfType,
      position,
      data,
    };

    addNode(node);
    
    // Auto-connect to previously selected node if it exists
    if (selectedNodeId) {
      onConnect({ source: selectedNodeId, target: id, sourceHandle: null, targetHandle: null });
    }
    
    setSelectedNodeId(id);
  }, [addNode, setSelectedNodeId, selectedNodeId, onConnect, screenToFlowPosition]);

  // ─── Click on canvas background deselects ───────────────

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  // ─── Node click selects ──────────────────────────────────

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  return (
    <div 
      className={`h-full w-full relative transition-all duration-300 ${isDragOver ? 'ring-4 ring-orange-500 ring-inset bg-orange-50/50' : ''}`}
      onDrop={onDrop} 
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={onPaneClick}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
        style={{ background: 'transparent' }}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#f97316', strokeWidth: 2 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          color="#cbd5e1"
          gap={20}
          size={1.5}
        />
        <Controls
          className="!bg-white !border !border-slate-200 !rounded-xl !overflow-hidden [&_button]:!bg-white [&_button]:!border-b [&_button]:!border-slate-200 [&_button]:!text-slate-500 [&_button:hover]:!bg-slate-50 [&_button:hover]:!text-slate-900 shadow-sm"
        />
        <MiniMap
          nodeColor={(node) => {
            switch ((node.data as WorkflowNodeData).type) {
              case 'start':     return '#22c55e';
              case 'task':      return '#3b82f6';
              case 'approval':  return '#a855f7';
              case 'automated': return '#f97316';
              case 'end':       return '#ef4444';
              default:          return '#6b7280';
            }
          }}
          className="!bg-white !border !border-slate-200 !rounded-xl !overflow-hidden shadow-sm"
          maskColor="rgba(248,250,252,0.7)"
        />
      </ReactFlow>

      {/* Empty state */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mx-auto">
              <span className="text-3xl opacity-30 text-slate-400">⊕</span>
            </div>
            <p className="text-slate-400 text-[13px] font-medium">Drag nodes from the sidebar to get started</p>
          </div>
        </div>
      )}
    </div>
  );
}
