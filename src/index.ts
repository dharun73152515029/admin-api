import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ message: "Backend is running successfully! 🚀" });
});

// 2. Get all projects from MySQL
app.get('/api/projects', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM projects');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database connection failed" });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
// 3. Create a new project (POST)
app.post('/api/projects', async (req, res) => {
  try {
    // We grab the data sent from the frontend (or curl)
    const { title, description, tech_stack, github_url, live_url } = req.body;

    // We use '?' placeholders to prevent SQL Injection attacks!
    const [result]: any = await pool.query(
      `INSERT INTO projects (title, description, tech_stack, github_url, live_url) 
       VALUES (?, ?, ?, ?, ?)`,
      [title, description, tech_stack, github_url, live_url]
    );

    res.status(201).json({ 
      message: "Project created successfully! 🎉", 
      projectId: result.insertId 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create project" });
  }
});
// 4. Update an existing project (PUT)
app.put('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params; // Get the ID from the URL
    const { title, description, tech_stack, github_url, live_url } = req.body;

    await pool.query(
      `UPDATE projects 
       SET title = ?, description = ?, tech_stack = ?, github_url = ?, live_url = ? 
       WHERE id = ?`,
      [title, description, tech_stack, github_url, live_url, id]
    );

    res.json({ message: `Project ${id} updated successfully! ✏️` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update project" });
  }
});

// 5. Delete a project (DELETE)
app.delete('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM projects WHERE id = ?', [id]);

    res.json({ message: `Project ${id} deleted successfully! 🗑️` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete project" });
  }
});
