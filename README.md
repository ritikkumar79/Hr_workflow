# HR Workflow Designer — Tredence Studio

A production-quality visual workflow designer for HR processes, built with React, TypeScript, React Flow, and Zustand.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🏗️ Architecture

```
src/
├── api/
│   └── mockApi.ts          # Mock API layer (GET /automations, POST /simulate)
├── components/
│   ├── Canvas.tsx           # React Flow canvas with drag-and-drop
│   ├── nodes/
│   │   └── index.tsx        # 5 custom node types (Start, Task, Approval, Automated, End)
│   ├── forms/
│   │   └── NodeForms.tsx    # Per-node configuration panels with dynamic forms
│   └── panels/
│       ├── Sidebar.tsx      # Node palette + undo/redo + export/import
│       ├── Toolbar.tsx      # Top action bar with run simulation button
│       └── SimulationPanel.tsx  # Sandbox test panel with step-by-step results
├── hooks/                   # (Reserved for custom hooks)
├── store/
│   └── workflowStore.ts     # Zustand store — single source of truth
├── types/
│   └── workflow.ts          # TypeScript interfaces for all domain types
├── utils/
│   └── validation.ts        # Graph validation (cycles, orphans, start/end check)
└── styles/
    └── globals.css          # Tailwind base + custom design tokens
```

### Key Architectural Decisions

| Concern | Choice | Rationale |
|---|---|---|
| State management | Zustand | Minimal boilerplate, easy debugging, no context hell |
| Canvas | React Flow 11 | Best-in-class drag/drop graph library for React |
| Forms | Controlled components | Fine-grained validation and reactivity per field |
| Mock API | Local async functions | Zero-dep, matches MSW signature, easily swappable |
| Styling | Tailwind CSS | Utility-first, consistent, fast iteration |
| Type safety | TypeScript strict mode | Discriminated unions per node type |

---

## ✅ Features Implemented

### Workflow Canvas
- [x] Drag nodes from sidebar onto canvas
- [x] Drag-to-connect nodes with animated edges
- [x] Click node to open configuration panel
- [x] Delete nodes/edges (`Delete` key or panel button)
- [x] MiniMap for navigation
- [x] Zoom controls
- [x] Fit-to-view on load

### Node Types (5)
| Node | Color | Purpose |
|---|---|---|
| **Start** | 🟢 Green | Entry point; workflow title + metadata KV pairs |
| **Task** | 🔵 Blue | Human task; assignee, due date, custom fields |
| **Approval** | 🟣 Purple | Sign-off step; approver role, auto-approve threshold |
| **Automated** | 🟠 Orange | System action; dynamic params per action type |
| **End** | 🔴 Red | Completion; message + summary toggle |

### Node Configuration Forms
- [x] Start Node — title, metadata key-value pairs
- [x] Task Node — title, description, assignee, due date, custom fields
- [x] Approval Node — title, approver role dropdown, auto-approve days
- [x] Automated Node — title, action selector, dynamic parameter fields
- [x] End Node — message, summary toggle

### Mock API Layer
- [x] `GET /automations` — returns 6 automation action types
- [x] `POST /simulate` — topological sort → step-by-step execution result

### Simulation / Sandbox Panel
- [x] Validates workflow before running (cycles, orphans, missing start/end)
- [x] Displays step-by-step execution log with status icons
- [x] Shows duration, timestamp per step
- [x] Summary statistics (total steps, passed, errors)
- [x] Re-run capability

### Additional Features
- [x] **Undo/Redo** — full history stack
- [x] **Export JSON** — download workflow as `.json`
- [x] **Import JSON** — load a previously saved workflow
- [x] **Workflow metadata** — editable name and description in sidebar
- [x] **Validation badge** — toolbar shows issue count before simulation

---

## 🔌 Mock API Reference

### `GET /automations`
```json
[
  { "id": "send_email",       "label": "Send Email",         "params": ["to", "subject", "body"] },
  { "id": "generate_doc",     "label": "Generate Document",  "params": ["template", "recipient"] },
  { "id": "send_slack",       "label": "Send Slack Message", "params": ["channel", "message"] },
  { "id": "create_ticket",    "label": "Create JIRA Ticket", "params": ["project", "summary"] },
  { "id": "update_hris",      "label": "Update HRIS Record", "params": ["employeeId", "field", "value"] },
  { "id": "schedule_meeting", "label": "Schedule Meeting",   "params": ["attendees", "duration", "title"] }
]
```

### `POST /simulate`
**Request:**
```json
{
  "nodes": [...ReactFlow node objects...],
  "edges": [...ReactFlow edge objects...]
}
```

**Response:**
```json
{
  "success": true,
  "totalSteps": 5,
  "completedSteps": 5,
  "steps": [
    {
      "nodeId": "start-1",
      "nodeTitle": "Employee Onboarding",
      "nodeType": "start",
      "status": "success",
      "message": "Workflow initiated",
      "duration": 243,
      "timestamp": "2024-01-15T10:00:00.000Z"
    }
  ],
  "errors": [],
  "summary": "Workflow completed successfully in 5 steps."
}
```

---

## 🗄️ SQLite Database Schema (Production-ready)

Although this prototype uses in-memory state, the data shapes are designed for direct persistence:

```sql
CREATE TABLE workflows (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  nodes_json  TEXT NOT NULL,  -- JSON array of nodes
  edges_json  TEXT NOT NULL,  -- JSON array of edges
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE node_executions (
  id          TEXT PRIMARY KEY,
  workflow_id TEXT REFERENCES workflows(id),
  node_id     TEXT NOT NULL,
  status      TEXT CHECK(status IN ('pending','running','success','failed')),
  started_at  TEXT,
  completed_at TEXT,
  metadata    TEXT  -- JSON blob for action params, results
);
```

---

## 🧩 Extending to New Node Types

1. Add data shape to `src/types/workflow.ts`
2. Create a node component in `src/components/nodes/index.tsx` and add to `nodeTypes` map
3. Create a form component in `src/components/forms/NodeForms.tsx`
4. Add a palette item in `src/components/panels/Sidebar.tsx`
5. Update `stepMessage()` in `src/api/mockApi.ts`

---

## 🎨 Design Decisions

- **Dark theme** with warm orange accent (`#f97316`) matching Tredence's brand
- **Syne** (display) + **DM Sans** (body) typography pairing for a modern, distinctive feel
- **Discriminated union types** (`type: 'start' | 'task' | ...`) for full TypeScript safety across all node forms
- **Simulation panel** is a sliding drawer rather than a modal to keep the graph visible
- **Zustand** chosen over Redux for conciseness while maintaining devtools compatibility

---

## 🔮 What I'd Add With More Time

- [ ] Real SQLite/PostgreSQL persistence via a FastAPI backend
- [ ] Drag-to-reorder metadata fields in forms
- [ ] Conditional branching edges (if/else on approval outcome)
- [ ] Node version history
- [ ] Auto-layout (ELK.js)
- [ ] Visual error highlights directly on invalid nodes
- [ ] Jest unit tests for validation logic
- [ ] Playwright E2E tests for drag-drop and simulation flow
- [ ] WebSocket live collaboration
- [ ] Role-based access (who can edit vs view)
- [ ] Workflow templates gallery
