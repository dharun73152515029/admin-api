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
// --- BLOG POSTS ROUTES ---

// Get all posts
app.get('/api/posts', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM posts ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

// Create a new post
app.post('/api/posts', async (req, res) => {
  try {
    const { title, content } = req.body;
    const [result]: any = await pool.query(
      'INSERT INTO posts (title, content) VALUES (?, ?)',
      [title, content]
    );
    res.status(201).json({ message: "Post created!", postId: result.insertId });
  } catch (error) {
    res.status(500).json({ error: "Failed to create post" });
  }
});

// Delete a post
app.delete('/api/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM posts WHERE id = ?', [id]);
    res.json({ message: `Post ${id} deleted!` });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete post" });
  }
});
// Start the server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
// UPDATE POST ROUTE
app.post('/api/projects', async (req, res) => {
  try {
    const { title, description, tech_stack, github_url, live_url, image_url } = req.body;
    const [result]: any = await pool.query(
      `INSERT INTO projects (title, description, tech_stack, github_url, live_url, image_url) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description, tech_stack, github_url, live_url, image_url]
    );
    res.status(201).json({ message: "Project created successfully! 🎉", projectId: result.insertId });
  } catch (error) {
    res.status(500).json({ error: "Failed to create project" });
  }
});

// UPDATE PUT ROUTE
app.put('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, tech_stack, github_url, live_url, image_url } = req.body;
    await pool.query(
      `UPDATE projects 
       SET title = ?, description = ?, tech_stack = ?, github_url = ?, live_url = ?, image_url = ? 
       WHERE id = ?`,
      [title, description, tech_stack, github_url, live_url, image_url, id]
    );
    res.json({ message: `Project ${id} updated successfully! ✏️` });
  } catch (error) {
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
