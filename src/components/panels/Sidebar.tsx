// ============================================================
// components/panels/Sidebar.tsx — Draggable node palette + meta
// ============================================================

import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import type { NodeType, WorkflowNodeData } from '@/types/workflow';
import type { Node } from 'reactflow';
import {
  Play, CheckSquare, ShieldCheck, Zap, Square,
  Undo2, Redo2, Download, Upload, ChevronDown, ChevronUp,
} from 'lucide-react';

// ─── Node palette items ──────────────────────────────────────

interface PaletteItem {
  type: NodeType;
  rfType: string;
  label: string;
  description: string;
  color: string;
  icon: React.ReactNode;
  defaultData: WorkflowNodeData;
}

const PALETTE_ITEMS: PaletteItem[] = [
  {
    type: 'start',
    rfType: 'startNode',
    label: 'Start',
    description: 'Entry point',
    color: '#22c55e',
    icon: <Play size={13} />,
    defaultData: { type: 'start', title: 'Workflow Start', metadata: [] },
  },
  {
    type: 'task',
    rfType: 'taskNode',
    label: 'Task',
    description: 'Human action',
    color: '#3b82f6',
    icon: <CheckSquare size={13} />,
    defaultData: { type: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
  },
  {
    type: 'approval',
    rfType: 'approvalNode',
    label: 'Approval',
    description: 'Requires sign-off',
    color: '#a855f7',
    icon: <ShieldCheck size={13} />,
    defaultData: { type: 'approval', title: 'Approval Step', approverRole: 'Manager', autoApproveThreshold: 3 },
  },
  {
    type: 'automated',
    rfType: 'automatedNode',
    label: 'Automated',
    description: 'System action',
    color: '#f97316',
    icon: <Zap size={13} />,
    defaultData: { type: 'automated', title: 'Automated Step', actionId: '', actionParams: {} },
  },
  {
    type: 'end',
    rfType: 'endNode',
    label: 'End',
    description: 'Completion',
    color: '#ef4444',
    icon: <Square size={13} />,
    defaultData: { type: 'end', endMessage: 'Workflow complete!', showSummary: true },
  },
];

// ─── Draggable palette card ──────────────────────────────────

function PaletteCard({ item }: { item: PaletteItem }) {
  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/reactflow-type', item.rfType);
    e.dataTransfer.setData('application/reactflow-data', JSON.stringify(item.defaultData));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="group flex items-center gap-3 px-3 py-2.5 rounded-lg border border-slate-200 bg-white cursor-grab active:cursor-grabbing hover:border-slate-300 hover:shadow-sm transition-all select-none"
      style={{ '--accent': item.color } as React.CSSProperties}
    >
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all group-hover:scale-110"
        style={{ background: `${item.color}22`, color: item.color, border: `1px solid ${item.color}44` }}
      >
        {item.icon}
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-slate-800 font-display leading-tight">{item.label}</p>
        <p className="text-[10px] text-slate-500">{item.description}</p>
      </div>
      <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-slate-400">
        <span className="text-[10px]">drag</span>
      </div>
    </div>
  );
}

// ─── Collapsible section ─────────────────────────────────────

function CollapsibleSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        className="flex items-center justify-between w-full py-2 text-[10px] uppercase tracking-widest text-slate-500 font-bold hover:text-slate-800 transition-colors"
        onClick={() => setOpen(v => !v)}
      >
        {title}
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      {open && <div className="space-y-2">{children}</div>}
    </div>
  );
}

// ─── Main Sidebar ────────────────────────────────────────────

export function Sidebar() {
  const {
    addNode, undo, redo, historyIndex, history,
    exportWorkflow, importWorkflow,
    workflowName, workflowDescription, setWorkflowMeta,
    selectedNodeId, nodes, onConnect, setSelectedNodeId
  } = useWorkflowStore();

  const addNodeDefault = (item: PaletteItem) => {
    const id = `${item.type}-${Date.now()}`;
    let x = 300;
    let y = 100;

    // If a node is selected, position the new node directly below it
    if (selectedNodeId) {
      const selectedNode = nodes.find(n => n.id === selectedNodeId);
      if (selectedNode) {
        x = selectedNode.position.x;
        y = selectedNode.position.y + 160; // Space below
      }
    } else if (nodes.length > 0) {
      // If no node selected, place it below the very last node
      const lastNode = nodes[nodes.length - 1];
      x = lastNode.position.x;
      y = lastNode.position.y + 160;
    }

    const node: Node<WorkflowNodeData> = {
      id,
      type: item.rfType,
      position: { x, y },
      data: { ...item.defaultData },
    };

    addNode(node);

    // Auto-connect if there was a previously selected node
    if (selectedNodeId) {
      onConnect({ source: selectedNodeId, target: id, sourceHandle: null, targetHandle: null });
    } else if (nodes.length > 0) {
      // Or auto connect to the last node if none selected (super easy workflow building)
      const lastNode = nodes[nodes.length - 1];
      onConnect({ source: lastNode.id, target: id, sourceHandle: null, targetHandle: null });
    }

    setSelectedNodeId(id);
  };

  const handleExport = () => {
    const json = exportWorkflow();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflowName.replace(/\s+/g, '_')}.json`;
    a.click();
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => importWorkflow(ev.target?.result as string);
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="w-60 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col overflow-hidden z-10 shadow-sm relative">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-slate-200 bg-slate-50/50">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-sm">
            <span className="text-white text-[11px] font-bold">T</span>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Tredence Studio</p>
            <p className="text-[12px] font-bold text-slate-900 font-display">Workflow Designer</p>
          </div>
        </div>

        {/* Workflow meta */}
        <input
          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 mb-1.5 shadow-sm transition-all font-medium"
          value={workflowName}
          onChange={e => setWorkflowMeta(e.target.value, workflowDescription)}
          placeholder="Workflow name"
        />
        <input
          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-600 placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 shadow-sm transition-all"
          value={workflowDescription}
          onChange={e => setWorkflowMeta(workflowName, e.target.value)}
          placeholder="Description…"
        />
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {/* Node palette */}
        <CollapsibleSection title="Node Types">
          {PALETTE_ITEMS.map(item => (
            <div key={item.type}>
              <PaletteCard item={item} />
            </div>
          ))}
          <p className="text-[10px] text-slate-400 font-medium text-center pt-1">Drag onto canvas to add</p>
        </CollapsibleSection>

        {/* History */}
        <CollapsibleSection title="History" defaultOpen={false}>
          <div className="flex gap-2">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-slate-200 text-[12px] text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed font-medium shadow-sm"
            >
              <Undo2 size={12} /> Undo
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-slate-200 text-[12px] text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed font-medium shadow-sm"
            >
              Redo <Redo2 size={12} />
            </button>
          </div>
        </CollapsibleSection>

        {/* Export/Import */}
        <CollapsibleSection title="File" defaultOpen={false}>
          <button
            onClick={handleExport}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-[12px] text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all font-medium shadow-sm"
          >
            <Download size={12} /> Export JSON
          </button>
          <button
            onClick={handleImport}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-[12px] text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all font-medium shadow-sm"
          >
            <Upload size={12} /> Import JSON
          </button>
        </CollapsibleSection>
      </div>
    </div>
  );
}
