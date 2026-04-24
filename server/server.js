require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database connection setup
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hr_workflow',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test Database Connection
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS solution');
    res.json({ status: 'ok', message: 'Backend is running and connected to database!', db_solution: rows[0].solution });
  } catch (error) {
    console.error('Database connection failed:', error);
    res.status(500).json({ status: 'error', message: 'Database connection failed', error: error.message });
  }
});

// Save Workflow
app.post('/api/workflows', async (req, res) => {
  const { id, name, description, nodes, edges } = req.body;
  if (!id || !name) {
    return res.status(400).json({ error: 'id and name are required' });
  }

  try {
    const nodesJson = JSON.stringify(nodes);
    const edgesJson = JSON.stringify(edges);

    // Use INSERT ... ON DUPLICATE KEY UPDATE to handle both create and update
    const [result] = await pool.query(
      `INSERT INTO workflows (id, name, description, nodesJson, edgesJson) 
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
       name = VALUES(name), description = VALUES(description), 
       nodesJson = VALUES(nodesJson), edgesJson = VALUES(edgesJson)`,
      [id, name, description, nodesJson, edgesJson]
    );

    res.json({ message: 'Workflow saved successfully', id });
  } catch (error) {
    console.error('Error saving workflow:', error);
    res.status(500).json({ error: 'Failed to save workflow', details: error.message });
  }
});

// Load Workflow
app.get('/api/workflows/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM workflows WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    const workflow = rows[0];
    
    // Parse the JSON strings back into objects
    workflow.nodes = typeof workflow.nodesJson === 'string' ? JSON.parse(workflow.nodesJson) : workflow.nodesJson;
    workflow.edges = typeof workflow.edgesJson === 'string' ? JSON.parse(workflow.edgesJson) : workflow.edgesJson;
    
    delete workflow.nodesJson;
    delete workflow.edgesJson;

    res.json(workflow);
  } catch (error) {
    console.error('Error loading workflow:', error);
    res.status(500).json({ error: 'Failed to load workflow', details: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
