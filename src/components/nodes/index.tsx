// ============================================================
// components/nodes/index.tsx — All custom React Flow node types
// ============================================================

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { Play, CheckSquare, ShieldCheck, Zap, Square } from 'lucide-react';
import type {
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
} from '@/types/workflow';
import { useWorkflowStore } from '@/store/workflowStore';
import { clsx } from 'clsx';

// ─── Shared Node Shell ───────────────────────────────────────

interface NodeShellProps {
  data: any;
  typeLabel: string;
  icon: React.ReactNode;
  accent: string;
  selected?: boolean;
  children?: React.ReactNode;
  isStart?: boolean;
  isEnd?: boolean;
}

const NodeShell = memo(({ data, typeLabel, icon, accent, selected, children, isStart = false, isEnd = false }: NodeShellProps) => {
  return (
    <div className={`relative min-w-[240px] bg-white/90 backdrop-blur-xl border border-slate-200 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 ${
        selected ? `ring-2 ring-[${accent}] ring-offset-2 ring-offset-slate-50` : 'hover:shadow-[0_8px_30px_rgb(0,0,0,0.1)] hover:-translate-y-0.5'
      }`}>
      {/* Top decorative bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-xl opacity-90" style={{ background: accent }} />

      <div className="p-4 pt-5">
        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
            style={{ background: `linear-gradient(135deg, ${accent}, ${accent}dd)`, color: 'white' }}
          >
            {icon}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold leading-tight mb-0.5">
              {typeLabel}
            </p>
            <p className="text-[14px] font-bold text-slate-900 font-display leading-tight">
              {data.title}
            </p>
          </div>
        </div>

        {/* Content area */}
        {children && (
          <div className="space-y-2 mt-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
            {children}
          </div>
        )}
      </div>

      {/* Handles */}
      {!isStart && (
        <Handle
          type="target"
          position={Position.Top}
          className="w-4 h-4 !bg-slate-100 border-2 !border-slate-300 rounded-full hover:scale-125 transition-transform hover:!border-orange-500 hover:!bg-white"
        />
      )}
      {!isEnd && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-4 h-4 !bg-orange-500 border-2 !border-white rounded-full hover:scale-125 transition-transform hover:shadow-[0_0_10px_rgba(249,115,22,0.5)]"
        />
      )}
    </div>
  );
});
NodeShell.displayName = 'NodeShell';

// ─── Start Node ──────────────────────────────────────────────

export const StartNode = memo(({ data, selected }: NodeProps<StartNodeData>) => (
  <NodeShell data={data} typeLabel="Start" icon={<span>▶</span>} accent="#22c55e" selected={selected} isStart>
    {data.metadata.length > 0 && (
      <div className="flex flex-wrap gap-1">
        {data.metadata.slice(0, 3).map((kv, i) => (
          <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-green-50 text-green-700 border border-green-100">
            {kv.key}: {kv.value}
          </span>
        ))}
      </div>
    )}
  </NodeShell>
));
StartNode.displayName = 'StartNode';

// ─── Task Node ───────────────────────────────────────────────

export const TaskNode = memo(({ data, selected }: NodeProps<TaskNodeData>) => (
  <NodeShell data={data} typeLabel="Task" icon={<CheckSquare size={16} strokeWidth={2.5} />} accent="#3b82f6" selected={selected}>
    {data.assignee && (
      <div className="flex items-center gap-2 text-[11px] text-slate-600">
        <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[9px]">
          {data.assignee.charAt(0).toUpperCase()}
        </div>
        <span className="font-medium truncate">{data.assignee}</span>
      </div>
    )}
    {data.description && (
      <p className="truncate text-[10px] text-slate-400 mt-0.5">{data.description}</p>
    )}
  </NodeShell>
));
TaskNode.displayName = 'TaskNode';

// ─── Approval Node ───────────────────────────────────────────

export const ApprovalNode = memo(({ data, selected }: NodeProps<ApprovalNodeData>) => (
  <NodeShell data={data} typeLabel="Approval" icon={<ShieldCheck size={16} strokeWidth={2.5} />} accent="#a855f7" selected={selected}>
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-slate-500 font-medium">Role:</span>
      <span className="text-purple-600 font-bold bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">{data.approverRole}</span>
    </div>
    <div className="text-[10px] text-slate-400">
      Auto @ {data.autoApproveThreshold}d
    </div>
  </NodeShell>
));
ApprovalNode.displayName = 'ApprovalNode';

// ─── Automated Step Node ─────────────────────────────────────

export const AutomatedNode = memo(({ data, selected }: NodeProps<AutomatedNodeData>) => (
  <NodeShell data={data} typeLabel="Automated" icon={<Zap size={16} strokeWidth={2.5} />} accent="#f97316" selected={selected}>
    <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
      <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
      {data.actionId ? 'Action configured' : <span className="text-orange-500">Needs configuration</span>}
    </div>
  </NodeShell>
));
AutomatedNode.displayName = 'AutomatedNode';

// ─── End Node ────────────────────────────────────────────────

export const EndNode = memo(({ data, selected }: NodeProps<EndNodeData>) => (
  <NodeShell data={data} typeLabel="End" icon={<Square size={16} strokeWidth={2.5} />} accent="#ef4444" selected={selected} isEnd>
    {data.endMessage && (
      <p className="truncate mt-1 text-[11px] text-slate-600 font-medium">{data.endMessage}</p>
    )}
    {data.showSummary && (
      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-100 mt-1">
        Summary enabled
      </span>
    )}
  </NodeShell>
));
EndNode.displayName = 'EndNode';

// ─── Node Type Map ───────────────────────────────────────────

export const nodeTypes = {
  startNode:     StartNode,
  taskNode:      TaskNode,
  approvalNode:  ApprovalNode,
  automatedNode: AutomatedNode,
  endNode:       EndNode,
};
