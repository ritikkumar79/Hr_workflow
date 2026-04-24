// ============================================================
// types/workflow.ts — Core type definitions for the workflow engine
// ============================================================

export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end';

export interface KeyValuePair {
  key: string;
  value: string;
}

// ─── Node Data Shapes ───────────────────────────────────────

export interface StartNodeData {
  type: 'start';
  title: string;
  metadata: KeyValuePair[];
}

export interface TaskNodeData {
  type: 'task';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValuePair[];
}

export interface ApprovalNodeData {
  type: 'approval';
  title: string;
  approverRole: 'Manager' | 'HRBP' | 'Director' | 'CEO';
  autoApproveThreshold: number;
}

export interface AutomatedNodeData {
  type: 'automated';
  title: string;
  actionId: string;
  actionParams: Record<string, string>;
}

export interface EndNodeData {
  type: 'end';
  endMessage: string;
  showSummary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

// ─── API Types ───────────────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  nodeId: string;
  nodeTitle: string;
  nodeType: NodeType;
  status: 'pending' | 'running' | 'success' | 'failed' | 'skipped';
  message: string;
  duration: number;
  timestamp: string;
}

export interface SimulationResult {
  success: boolean;
  totalSteps: number;
  completedSteps: number;
  steps: SimulationStep[];
  errors: string[];
  summary: string;
}

export interface WorkflowValidationError {
  type: 'missing_connection' | 'cycle' | 'no_start' | 'no_end' | 'orphan_node';
  message: string;
  nodeId?: string;
}

// ─── Workflow Persistence (SQLite-ready shape) ───────────────

export interface WorkflowRecord {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  nodesJson: string;   // JSON.stringify of nodes array
  edgesJson: string;   // JSON.stringify of edges array
}
