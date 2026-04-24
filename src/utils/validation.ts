// ============================================================
// utils/validation.ts — Workflow graph validation
// ============================================================

import type { Node, Edge } from 'reactflow';
import type { WorkflowNodeData, WorkflowValidationError } from '@/types/workflow';

export function validateWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): WorkflowValidationError[] {
  const errors: WorkflowValidationError[] = [];

  // 1. Must have exactly one start node
  const startNodes = nodes.filter(n => n.data.type === 'start');
  if (startNodes.length === 0) {
    errors.push({ type: 'no_start', message: 'Workflow must have a Start node.' });
  }

  // 2. Must have at least one end node
  const endNodes = nodes.filter(n => n.data.type === 'end');
  if (endNodes.length === 0) {
    errors.push({ type: 'no_end', message: 'Workflow must have an End node.' });
  }

  // 3. Orphan nodes (no connections)
  const connectedIds = new Set<string>();
  edges.forEach(e => { connectedIds.add(e.source); connectedIds.add(e.target); });
  nodes.forEach(n => {
    if (!connectedIds.has(n.id) && nodes.length > 1) {
      errors.push({
        type: 'orphan_node',
        message: `Node "${('title' in n.data ? n.data.title : 'End') as string}" is not connected.`,
        nodeId: n.id,
      });
    }
  });

  // 4. Cycle detection (topological sort)
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();
  nodes.forEach(n => { inDegree.set(n.id, 0); adjacency.set(n.id, []); });
  edges.forEach(e => {
    adjacency.get(e.source)?.push(e.target);
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
  });

  const queue: string[] = [];
  inDegree.forEach((deg, id) => { if (deg === 0) queue.push(id); });
  let visited = 0;
  while (queue.length > 0) {
    const curr = queue.shift()!;
    visited++;
    adjacency.get(curr)?.forEach(next => {
      const deg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, deg);
      if (deg === 0) queue.push(next);
    });
  }
  if (visited < nodes.length) {
    errors.push({ type: 'cycle', message: 'Workflow contains a cycle. Cycles are not allowed.' });
  }

  return errors;
}

export function getNodeColor(type: string): string {
  switch (type) {
    case 'start':     return '#22c55e';
    case 'task':      return '#3b82f6';
    case 'approval':  return '#a855f7';
    case 'automated': return '#f97316';
    case 'end':       return '#ef4444';
    default:          return '#6b7280';
  }
}

export function getNodeIcon(type: string): string {
  switch (type) {
    case 'start':     return '▶';
    case 'task':      return '✓';
    case 'approval':  return '◈';
    case 'automated': return '⚡';
    case 'end':       return '■';
    default:          return '○';
  }
}
