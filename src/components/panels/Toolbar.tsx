// ============================================================
// components/panels/Toolbar.tsx — Top action bar
// ============================================================

import { useWorkflowStore } from '@/store/workflowStore';
import { Play, Loader2, GitBranch, AlertCircle } from 'lucide-react';
import { validateWorkflow } from '@/utils/validation';

export function Toolbar() {
  const { nodes, edges, runSimulation, isSimulating, showSimPanel, setShowSimPanel, workflowName, saveWorkflowToDb, loadWorkflowFromDb } = useWorkflowStore();
  const errors = validateWorkflow(nodes, edges);
  const hasErrors = errors.length > 0;

  return (
    <header className="h-12 bg-white border-b border-slate-200 flex items-center justify-between px-5 flex-shrink-0 z-20 shadow-sm">
      {/* Left: breadcrumb */}
      <div className="flex items-center gap-2 text-[12px]">
        <GitBranch size={13} className="text-[#f97316]" />
        <span className="text-slate-500">Workflows</span>
        <span className="text-slate-300">/</span>
        <span className="text-slate-900 font-bold font-display">{workflowName}</span>
        {hasErrors && (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-950/40 border border-yellow-800/40 text-yellow-400 text-[10px]">
            <AlertCircle size={10} /> {errors.length} issue{errors.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Center: node count */}
      <div className="flex items-center gap-4 text-[11px] text-slate-500 font-medium">
        <span>{nodes.length} nodes · {edges.length} edges</span>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => loadWorkflowFromDb()}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-[12px] text-blue-600 hover:bg-blue-50 transition-all font-medium flex items-center gap-1.5 shadow-sm"
        >
          <GitBranch size={13} /> Load DB
        </button>
        <button
          onClick={saveWorkflowToDb}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-[12px] text-green-600 hover:bg-green-50 transition-all font-medium flex items-center gap-1.5 shadow-sm"
        >
          <GitBranch size={13} /> Save DB
        </button>
        <div className="w-[1px] h-4 bg-slate-200 mx-1"></div>
        <button
          onClick={() => setShowSimPanel(!showSimPanel)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-[12px] text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-sm font-medium"
        >
          {showSimPanel ? 'Hide' : 'Show'} Simulator
        </button>
        <button
          onClick={runSimulation}
          disabled={isSimulating}
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#f97316] hover:bg-[#ea6c0a] text-white text-[12px] font-semibold transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSimulating
            ? <><Loader2 size={13} className="animate-spin" /> Simulating…</>
            : <><Play size={13} /> Run Simulation</>
          }
        </button>
      </div>
    </header>
  );
}
