// ============================================================
// components/forms/NodeForms.tsx — Per-node editing forms
// ============================================================

import { useEffect, useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { getAutomations } from '@/api/mockApi';
import type {
  AutomationAction,
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
  KeyValuePair,
  WorkflowNodeData,
} from '@/types/workflow';
import { X, Plus, Trash2 } from 'lucide-react';

// ─── Shared UI atoms ─────────────────────────────────────────

const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
    {children}
  </label>
);

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    {...props}
    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[13px] text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all shadow-sm font-medium"
  />
);

const TextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    {...props}
    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[13px] text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all resize-none shadow-sm font-medium"
  />
);

const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    {...props}
    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[13px] text-slate-900 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all shadow-sm font-medium"
  />
);

const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
  <div className="flex items-center justify-between">
    <span className="text-[13px] text-slate-600 font-medium">{label}</span>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full transition-all duration-200 ${checked ? 'bg-orange-500' : 'bg-slate-200'}`}
    >
      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${checked ? 'left-5' : 'left-0.5'}`} />
    </button>
  </div>
);

const KVEditor = ({ pairs, onChange }: { pairs: KeyValuePair[]; onChange: (pairs: KeyValuePair[]) => void }) => {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i));
  const update = (i: number, field: 'key' | 'value', val: string) => {
    const next = [...pairs];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {pairs.map((pair, i) => (
        <div key={i} className="flex gap-2 items-center">
          <Input
            placeholder="Key"
            value={pair.key}
            onChange={e => update(i, 'key', e.target.value)}
          />
          <Input
            placeholder="Value"
            value={pair.value}
            onChange={e => update(i, 'value', e.target.value)}
          />
          <button onClick={() => remove(i)} className="text-slate-400 hover:text-red-500 transition-colors flex-shrink-0">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="flex items-center gap-1.5 text-[12px] text-orange-500 hover:text-orange-600 font-bold transition-colors"
      >
        <Plus size={12} /> Add field
      </button>
    </div>
  );
};

// ─── Section wrapper ─────────────────────────────────────────

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-slate-200 pb-1">{title}</p>
    {children}
  </div>
);

// ─── Per-node forms ──────────────────────────────────────────

function StartForm({ data, id }: { data: StartNodeData; id: string }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (field: string, val: unknown) => updateNodeData(id, { [field]: val } as Partial<WorkflowNodeData>);

  return (
    <div className="space-y-4">
      <Section title="Basic">
        <Label>Workflow Title</Label>
        <Input value={data.title} onChange={e => u('title', e.target.value)} placeholder="e.g. Employee Onboarding" />
      </Section>
      <Section title="Metadata">
        <KVEditor pairs={data.metadata} onChange={v => u('metadata', v)} />
      </Section>
    </div>
  );
}

function TaskForm({ data, id }: { data: TaskNodeData; id: string }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (field: string, val: unknown) => updateNodeData(id, { [field]: val } as Partial<WorkflowNodeData>);

  return (
    <div className="space-y-4">
      <Section title="Task Details">
        <Label>Title *</Label>
        <Input value={data.title} onChange={e => u('title', e.target.value)} placeholder="Task title" />
        <Label>Description</Label>
        <TextArea rows={3} value={data.description} onChange={e => u('description', e.target.value)} placeholder="What needs to be done?" />
      </Section>
      <Section title="Assignment">
        <Label>Assignee</Label>
        <Input value={data.assignee} onChange={e => u('assignee', e.target.value)} placeholder="Person or team" />
        <Label>Due Date</Label>
        <Input type="date" value={data.dueDate} onChange={e => u('dueDate', e.target.value)} />
      </Section>
      <Section title="Custom Fields">
        <KVEditor pairs={data.customFields} onChange={v => u('customFields', v)} />
      </Section>
    </div>
  );
}

function ApprovalForm({ data, id }: { data: ApprovalNodeData; id: string }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (field: string, val: unknown) => updateNodeData(id, { [field]: val } as Partial<WorkflowNodeData>);

  return (
    <div className="space-y-4">
      <Section title="Approval Details">
        <Label>Title</Label>
        <Input value={data.title} onChange={e => u('title', e.target.value)} placeholder="Approval step name" />
        <Label>Approver Role</Label>
        <Select value={data.approverRole} onChange={e => u('approverRole', e.target.value)}>
          {['Manager', 'HRBP', 'Director', 'CEO'].map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
      </Section>
      <Section title="Auto-Approve">
        <Label>Auto-approve threshold (days)</Label>
        <Input
          type="number"
          min={0}
          value={data.autoApproveThreshold}
          onChange={e => u('autoApproveThreshold', Number(e.target.value))}
        />
        <p className="text-[11px] text-[#3d4555]">
          Automatically approved if no response after this many days.
        </p>
      </Section>
    </div>
  );
}

function AutomatedForm({ data, id }: { data: AutomatedNodeData; id: string }) {
  const { updateNodeData } = useWorkflowStore();
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const u = (field: string, val: unknown) => updateNodeData(id, { [field]: val } as Partial<WorkflowNodeData>);

  useEffect(() => {
    getAutomations().then(setAutomations);
  }, []);

  const selectedAction = automations.find(a => a.id === data.actionId);

  const handleActionChange = (actionId: string) => {
    u('actionId', actionId);
    u('actionParams', {});
  };

  return (
    <div className="space-y-4">
      <Section title="Step Details">
        <Label>Title</Label>
        <Input value={data.title} onChange={e => u('title', e.target.value)} placeholder="Step name" />
      </Section>
      <Section title="Automation">
        <Label>Action</Label>
        <Select value={data.actionId} onChange={e => handleActionChange(e.target.value)}>
          <option value="">— Select an action —</option>
          {automations.map(a => (
            <option key={a.id} value={a.id}>{a.label}</option>
          ))}
        </Select>
      </Section>
      {selectedAction && selectedAction.params.length > 0 && (
        <Section title="Action Parameters">
          {selectedAction.params.map(param => (
            <div key={param}>
              <Label>{param}</Label>
              <Input
                value={data.actionParams[param] ?? ''}
                onChange={e => u('actionParams', { ...data.actionParams, [param]: e.target.value })}
                placeholder={param}
              />
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

function EndForm({ data, id }: { data: EndNodeData; id: string }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (field: string, val: unknown) => updateNodeData(id, { [field]: val } as Partial<WorkflowNodeData>);

  return (
    <div className="space-y-4">
      <Section title="Completion">
        <Label>End Message</Label>
        <TextArea rows={3} value={data.endMessage} onChange={e => u('endMessage', e.target.value)} placeholder="Workflow completion message…" />
        <Toggle checked={data.showSummary} onChange={v => u('showSummary', v)} label="Show execution summary" />
      </Section>
    </div>
  );
}

// ─── Main Panel ──────────────────────────────────────────────

const ACCENT: Record<string, string> = {
  start:     '#22c55e',
  task:      '#3b82f6',
  approval:  '#a855f7',
  automated: '#f97316',
  end:       '#ef4444',
};

const LABEL: Record<string, string> = {
  start:     'Start Node',
  task:      'Task Node',
  approval:  'Approval Node',
  automated: 'Automated Step',
  end:       'End Node',
};

export function NodeFormPanel() {
  const { nodes, selectedNodeId, setSelectedNodeId, deleteNode } = useWorkflowStore();
  const node = nodes.find(n => n.id === selectedNodeId);
  if (!node) return null;

  const data = node.data;
  const accent = ACCENT[data.type] ?? '#6b7280';

  return (
    <div className="w-72 flex-shrink-0 bg-slate-50 border-l border-slate-200 flex flex-col overflow-hidden shadow-sm z-10">
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
        <div>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: accent }}>
            {LABEL[data.type]}
          </p>
          <p className="text-[13px] font-bold text-slate-900 font-display">Configure Node</p>
        </div>
        <button
          onClick={() => setSelectedNodeId(null)}
          className="text-slate-400 hover:text-slate-800 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {data.type === 'start'     && <StartForm     data={data as StartNodeData}     id={node.id} />}
        {data.type === 'task'      && <TaskForm      data={data as TaskNodeData}      id={node.id} />}
        {data.type === 'approval'  && <ApprovalForm  data={data as ApprovalNodeData}  id={node.id} />}
        {data.type === 'automated' && <AutomatedForm data={data as AutomatedNodeData} id={node.id} />}
        {data.type === 'end'       && <EndForm       data={data as EndNodeData}       id={node.id} />}
      </div>

      {/* Delete */}
      <div className="px-4 py-3 border-t border-slate-200 bg-white">
        <button
          onClick={() => deleteNode(node.id)}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-[12px] text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300 font-bold transition-all shadow-sm"
        >
          <Trash2 size={13} /> Delete Node
        </button>
      </div>
    </div>
  );
}
