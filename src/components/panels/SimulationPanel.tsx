// ============================================================
// components/panels/SimulationPanel.tsx — Test/sandbox panel
// ============================================================

import { useWorkflowStore } from '@/store/workflowStore';
import type { SimulationStep } from '@/types/workflow';
import { X, Play, CheckCircle2, XCircle, Clock, Loader2, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

const STATUS_ICON: Record<SimulationStep['status'], React.ReactNode> = {
  pending:  <Clock      size={14} className="text-slate-400" />,
  running:  <Loader2   size={14} className="text-orange-500 animate-spin" />,
  success:  <CheckCircle2 size={14} className="text-green-500" />,
  failed:   <XCircle   size={14} className="text-red-500" />,
  skipped:  <Clock     size={14} className="text-slate-400" />,
};

const NODE_TYPE_COLOR: Record<string, string> = {
  start:     '#22c55e',
  task:      '#3b82f6',
  approval:  '#a855f7',
  automated: '#f97316',
  end:       '#ef4444',
};

function StepRow({ step, index }: { step: SimulationStep; index: number }) {
  const color = NODE_TYPE_COLOR[step.nodeType] ?? '#6b7280';
  return (
    <div
      className={clsx(
        'flex gap-3 p-3 rounded-lg border transition-all shadow-sm',
        step.status === 'success' ? 'border-slate-200 bg-white' : '',
        step.status === 'failed'  ? 'border-red-200 bg-red-50' : '',
        step.status === 'pending' ? 'border-slate-200 bg-slate-50 opacity-60' : '',
      )}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Step number */}
      <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
        style={{ background: `${color}22`, color }}
      >
        {index + 1}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12px] font-bold text-slate-900 font-display truncate">{step.nodeTitle}</p>
          {STATUS_ICON[step.status]}
        </div>
        <p className="text-[11px] text-slate-600 mt-0.5">{step.message}</p>
        {step.status !== 'pending' && (
          <p className="text-[10px] text-slate-400 mt-1 font-mono font-medium">{step.duration}ms · {new Date(step.timestamp).toLocaleTimeString()}</p>
        )}
      </div>
    </div>
  );
}

export function SimulationPanel() {
  const { showSimPanel, setShowSimPanel, simulationResult, isSimulating, validationErrors, runSimulation } = useWorkflowStore();

  if (!showSimPanel) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-slate-50/95 backdrop-blur-md border-t border-slate-200 flex flex-col z-10 shadow-[0_-8px_30px_rgb(0,0,0,0.04)]" style={{ height: '42%' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <p className="text-[13px] font-bold text-slate-900 font-display">Workflow Simulator</p>
          </div>
          {simulationResult && (
            <span className={clsx(
              'px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider',
              simulationResult.success
                ? 'bg-[#22c55e22] text-[#22c55e] border border-[#22c55e33]'
                : 'bg-[#ef444422] text-[#ef4444] border border-[#ef444433]',
            )}>
              {simulationResult.success ? 'Passed' : 'Failed'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[12px] font-bold transition-all disabled:opacity-50 shadow-sm"
          >
            {isSimulating ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
            {isSimulating ? 'Running…' : 'Run Again'}
          </button>
          <button onClick={() => setShowSimPanel(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden flex">
        {/* Steps */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {/* Validation errors */}
          {validationErrors.length > 0 && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 space-y-1 shadow-sm">
              <div className="flex items-center gap-2 text-yellow-600 mb-2">
                <AlertTriangle size={14} />
                <p className="text-[12px] font-bold">Validation Errors</p>
              </div>
              {validationErrors.map((err, i) => (
                <p key={i} className="text-[11px] text-yellow-700 font-medium">• {err.message}</p>
              ))}
            </div>
          )}

          {/* Loading */}
          {isSimulating && !simulationResult && (
            <div className="flex items-center justify-center py-8 gap-3 text-slate-500 font-medium">
              <Loader2 size={18} className="animate-spin text-orange-500" />
              <span className="text-[13px]">Simulating workflow execution…</span>
            </div>
          )}

          {/* Steps */}
          {simulationResult?.steps.map((step, i) => (
            <StepRow key={step.nodeId} step={step} index={i} />
          ))}
        </div>

        {/* Summary sidebar */}
        {simulationResult && (
          <div className="w-56 bg-white border-l border-slate-200 p-4 space-y-4 flex-shrink-0 z-10">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-2">Summary</p>
              <p className="text-[12px] text-slate-600 font-medium leading-relaxed">{simulationResult.summary}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200">
                <p className="text-[10px] text-slate-500 font-bold">Total</p>
                <p className="text-[20px] font-bold text-slate-900 font-display">{simulationResult.totalSteps}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-2.5 border border-green-200">
                <p className="text-[10px] text-green-700 font-bold">Passed</p>
                <p className="text-[20px] font-bold text-green-600 font-display">{simulationResult.completedSteps}</p>
              </div>
            </div>

            {simulationResult.errors.length > 0 && (
              <div>
                <p className="text-[10px] uppercase tracking-widest text-red-500 font-bold mb-1">Errors</p>
                {simulationResult.errors.map((e, i) => (
                  <p key={i} className="text-[11px] text-red-600 font-medium">• {e}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
