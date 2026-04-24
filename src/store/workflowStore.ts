import { create } from 'zustand';
import {
  addEdge, applyEdgeChanges, applyNodeChanges,
  type Connection, type Edge, type EdgeChange, type Node, type NodeChange,
} from 'reactflow';
import type { WorkflowNodeData, SimulationResult, WorkflowValidationError } from '@/types/workflow';
import { simulateWorkflow } from '@/api/mockApi';
import { validateWorkflow } from '@/utils/validation';

interface HistoryEntry { nodes: Node<WorkflowNodeData>[]; edges: Edge[]; }

interface WorkflowState {
  nodes: Node<WorkflowNodeData>[]; edges: Edge[];
  selectedNodeId: string | null;
  isSimulating: boolean; simulationResult: SimulationResult | null; showSimPanel: boolean;
  validationErrors: WorkflowValidationError[];
  history: HistoryEntry[]; historyIndex: number;
  workflowName: string; workflowDescription: string;
  onNodesChange: (c: NodeChange[]) => void;
  onEdgesChange: (c: EdgeChange[]) => void;
  onConnect: (c: Connection) => void;
  setSelectedNodeId: (id: string | null) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  addNode: (node: Node<WorkflowNodeData>) => void;
  deleteNode: (id: string) => void;
  runSimulation: () => Promise<void>;
  setShowSimPanel: (show: boolean) => void;
  undo: () => void; redo: () => void;
  exportWorkflow: () => string;
  importWorkflow: (json: string) => void;
  setWorkflowMeta: (name: string, desc: string) => void;
  saveWorkflowToDb: () => Promise<void>;
  loadWorkflowFromDb: (id: string) => Promise<void>;
}

const push = (h: HistoryEntry[], i: number, n: Node<WorkflowNodeData>[], e: Edge[]) => {
  const nh = h.slice(0, i + 1); nh.push({ nodes: n, edges: e });
  return { history: nh, historyIndex: nh.length - 1 };
};

const IN: Node<WorkflowNodeData>[] = [
  { id:'start-1', type:'startNode', position:{x:350,y:60}, data:{type:'start',title:'Employee Onboarding',metadata:[{key:'department',value:'Engineering'}]} },
  { id:'task-1',  type:'taskNode',  position:{x:270,y:210}, data:{type:'task',title:'Collect Documents',description:'Gather ID, PAN, Aadhar, degree certificates',assignee:'HR Coordinator',dueDate:'',customFields:[]} },
  { id:'approval-1',type:'approvalNode',position:{x:270,y:380},data:{type:'approval',title:'Manager Approval',approverRole:'Manager',autoApproveThreshold:3}},
  { id:'auto-1', type:'automatedNode',position:{x:270,y:550},data:{type:'automated',title:'Send Welcome Email',actionId:'send_email',actionParams:{to:'new.hire@company.com',subject:'Welcome to Tredence!'}}},
  { id:'end-1',  type:'endNode',   position:{x:350,y:710},data:{type:'end',endMessage:'Onboarding complete! Employee is ready.',showSummary:true}},
];
const IE: Edge[] = [
  {id:'e1',source:'start-1',target:'task-1',animated:true,style:{stroke:'#f97316',strokeWidth:2}},
  {id:'e2',source:'task-1',target:'approval-1',animated:true,style:{stroke:'#f97316',strokeWidth:2}},
  {id:'e3',source:'approval-1',target:'auto-1',animated:true,style:{stroke:'#f97316',strokeWidth:2}},
  {id:'e4',source:'auto-1',target:'end-1',animated:true,style:{stroke:'#f97316',strokeWidth:2}},
];

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: IN, edges: IE, selectedNodeId: null,
  isSimulating: false, simulationResult: null, showSimPanel: false, validationErrors: [],
  history: [{nodes:IN,edges:IE}], historyIndex: 0,
  workflowName: 'Employee Onboarding', workflowDescription: 'Standard HR onboarding workflow',

  onNodesChange: (c) => set({ nodes: applyNodeChanges(c, get().nodes) as Node<WorkflowNodeData>[] }),
  onEdgesChange: (c) => set({ edges: applyEdgeChanges(c, get().edges) }),
  onConnect: (c) => {
    const edge: Edge = { ...c, id:`e-${Date.now()}`, animated:true, style:{stroke:'#f97316',strokeWidth:2} } as Edge;
    const edges = addEdge(edge, get().edges);
    const { history, historyIndex, nodes } = get();
    set({ edges, ...push(history, historyIndex, nodes, edges) });
  },
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  updateNodeData: (id, data) => {
    const nodes = get().nodes.map(n => n.id===id ? {...n, data:{...n.data,...data} as WorkflowNodeData} : n);
    const { history, historyIndex, edges } = get();
    set({ nodes, ...push(history, historyIndex, nodes, edges) });
  },
  addNode: (node) => {
    const nodes = [...get().nodes, node];
    const { history, historyIndex, edges } = get();
    set({ nodes, ...push(history, historyIndex, nodes, edges) });
  },
  deleteNode: (id) => {
    const nodes = get().nodes.filter(n => n.id !== id);
    const edges = get().edges.filter(e => e.source!==id && e.target!==id);
    const { history, historyIndex } = get();
    set({ nodes, edges, selectedNodeId: null, ...push(history, historyIndex, nodes, edges) });
  },
  runSimulation: async () => {
    const { nodes, edges } = get();
    const errors = validateWorkflow(nodes, edges);
    if (errors.length > 0) { set({ validationErrors: errors, showSimPanel: true }); return; }
    set({ isSimulating: true, simulationResult: null, showSimPanel: true, validationErrors: [] });
    try { const result = await simulateWorkflow({ nodes, edges }); set({ simulationResult: result }); }
    finally { set({ isSimulating: false }); }
  },
  setShowSimPanel: (show) => set({ showSimPanel: show }),
  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const prev = history[historyIndex - 1];
    set({ nodes: prev.nodes, edges: prev.edges, historyIndex: historyIndex - 1 });
  },
  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const next = history[historyIndex + 1];
    set({ nodes: next.nodes, edges: next.edges, historyIndex: historyIndex + 1 });
  },
  exportWorkflow: () => {
    const { nodes, edges, workflowName, workflowDescription } = get();
    return JSON.stringify({ workflowName, workflowDescription, nodes, edges }, null, 2);
  },
  importWorkflow: (json) => {
    try {
      const p = JSON.parse(json) as { nodes?: Node<WorkflowNodeData>[]; edges?: Edge[]; workflowName?: string; workflowDescription?: string };
      set({ nodes: p.nodes??[], edges: p.edges??[], workflowName: p.workflowName??'Imported', workflowDescription: p.workflowDescription??'' });
    } catch { alert('Invalid workflow JSON'); }
  },
  setWorkflowMeta: (name, desc) => set({ workflowName: name, workflowDescription: desc }),
  saveWorkflowToDb: async () => {
    const { nodes, edges, workflowName, workflowDescription } = get();
    try {
      const response = await fetch('/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: 'default-workflow', // Hardcoded ID for simplicity in assessment
          name: workflowName,
          description: workflowDescription,
          nodes,
          edges,
        }),
      });
      if (!response.ok) throw new Error('Failed to save workflow');
      alert('Workflow saved successfully to database!');
    } catch (error) {
      console.error(error);
      alert('Error saving workflow.');
    }
  },
  loadWorkflowFromDb: async (id: string = 'default-workflow') => {
    try {
      const response = await fetch(`/api/workflows/${id}`);
      if (!response.ok) throw new Error('Workflow not found in database');
      const data = await response.json();
      set({ 
        nodes: data.nodes || [], 
        edges: data.edges || [], 
        workflowName: data.name || 'Imported', 
        workflowDescription: data.description || '' 
      });
      alert('Workflow loaded from database!');
    } catch (error) {
      console.error(error);
      alert('Error loading workflow. Have you saved one yet?');
    }
  },
}));
