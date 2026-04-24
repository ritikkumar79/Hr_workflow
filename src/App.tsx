// ============================================================
// App.tsx — Root component
// ============================================================

import { ReactFlowProvider } from 'reactflow';
import { Toolbar } from '@/components/panels/Toolbar';
import { Sidebar } from '@/components/panels/Sidebar';
import { Canvas } from '@/components/Canvas';
import { NodeFormPanel } from '@/components/forms/NodeForms';
import { SimulationPanel } from '@/components/panels/SimulationPanel';
import { useWorkflowStore } from '@/store/workflowStore';
import './styles/globals.css';

function WorkflowDesigner() {
  const { showSimPanel } = useWorkflowStore();

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--bg-primary)] font-body overflow-hidden">
      <Toolbar />

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar />

        {/* Canvas + sim panel stacked */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div
            className="flex-1 overflow-hidden"
            style={{ height: showSimPanel ? '58%' : '100%' }}
          >
            <Canvas />
          </div>
          <SimulationPanel />
        </div>

        <NodeFormPanel />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <WorkflowDesigner />
    </ReactFlowProvider>
  );
}
