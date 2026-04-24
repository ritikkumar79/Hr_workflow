// ============================================================
// api/mockApi.ts — Mock API layer (MSW-compatible signatures)
// ============================================================

import type {
  AutomationAction,
  SimulationResult,
  SimulationStep,
  WorkflowNodeData,
  NodeType,
} from '@/types/workflow';
import type { Node, Edge } from 'reactflow';

// ─── Mock Data ───────────────────────────────────────────────

export const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email',       label: 'Send Email',            params: ['to', 'subject', 'body'] },
  { id: 'generate_doc',     label: 'Generate Document',     params: ['template', 'recipient'] },
  { id: 'send_slack',       label: 'Send Slack Message',    params: ['channel', 'message'] },
  { id: 'create_ticket',    label: 'Create JIRA Ticket',    params: ['project', 'summary'] },
  { id: 'update_hris',      label: 'Update HRIS Record',    params: ['employeeId', 'field', 'value'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting',      params: ['attendees', 'duration', 'title'] },
];

// ─── Simulated delay helper ──────────────────────────────────

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

// ─── GET /automations ────────────────────────────────────────

export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return MOCK_AUTOMATIONS;
}

// ─── POST /simulate ──────────────────────────────────────────

interface WorkflowPayload {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

function buildExecutionOrder(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): Node<WorkflowNodeData>[] {
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  nodes.forEach(n => {
    adjacency.set(n.id, []);
    inDegree.set(n.id, 0);
  });

  edges.forEach(e => {
    adjacency.get(e.source)?.push(e.target);
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
  });

  const queue: string[] = [];
  inDegree.forEach((deg, id) => { if (deg === 0) queue.push(id); });

  const ordered: Node<WorkflowNodeData>[] = [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    const node = nodes.find(n => n.id === curr);
    if (node) ordered.push(node);
    adjacency.get(curr)?.forEach(next => {
      const deg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, deg);
      if (deg === 0) queue.push(next);
    });
  }

  return ordered;
}

function getNodeTitle(data: WorkflowNodeData): string {
  if ('title' in data) return data.title as string;
  if ('endMessage' in data) return 'End';
  return 'Unknown';
}

function stepMessage(type: NodeType, data: WorkflowNodeData): string {
  switch (type) {
    case 'start':    return `Workflow initiated: "${(data as { title: string }).title}"`;
    case 'task':     return `Task assigned to "${(data as { assignee: string }).assignee || 'unassigned'}"`;
    case 'approval': return `Awaiting approval from "${(data as { approverRole: string }).approverRole}"`;
    case 'automated': {
      const d = data as { actionId: string };
      return `Executing automation: "${d.actionId}"`;
    }
    case 'end':      return (data as { endMessage: string }).endMessage || 'Workflow complete.';
    default:         return 'Processing…';
  }
}

export async function simulateWorkflow(payload: WorkflowPayload): Promise<SimulationResult> {
  await delay(800);

  const { nodes, edges } = payload;
  const ordered = buildExecutionOrder(nodes, edges);

  const steps: SimulationStep[] = ordered.map((node, idx) => {
    const failChance = node.data.type === 'automated' ? 0.1 : 0;
    const failed = Math.random() < failChance;
    return {
      nodeId:    node.id,
      nodeTitle: getNodeTitle(node.data),
      nodeType:  node.data.type,
      status:    failed ? 'failed' : 'success',
      message:   stepMessage(node.data.type, node.data),
      duration:  Math.floor(Math.random() * 800) + 100,
      timestamp: new Date(Date.now() + idx * 1200).toISOString(),
    };
  });

  const errors = steps.filter(s => s.status === 'failed').map(s => `Step "${s.nodeTitle}" failed.`);
  const success = errors.length === 0;

  return {
    success,
    totalSteps:     steps.length,
    completedSteps: steps.filter(s => s.status === 'success').length,
    steps,
    errors,
    summary: success
      ? `Workflow completed successfully in ${steps.length} steps.`
      : `Workflow encountered ${errors.length} error(s).`,
  };
}
