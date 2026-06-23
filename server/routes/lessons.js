import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { course_id } = req.query;
    let q = 'SELECT l.*, c.name as course_name FROM lessons l JOIN courses c ON l.course_id = c.id WHERE 1=1';
    const params = [];
    if (course_id) { params.push(course_id); q += ` AND l.course_id = $${params.length}`; }
    // Students only see published
    if (req.user.role === 'student') { q += ` AND l.status = 'published'`; }
    q += ' ORDER BY l.created_at ASC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM lessons WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { course_id, title, content, status } = req.body;
  if (!course_id || !title) return res.status(400).json({ success: false, message: 'course_id and title are required' });
  try {
    const result = await pool.query(
      'INSERT INTO lessons (course_id, title, content, status) VALUES ($1,$2,$3,$4) RETURNING *',
      [course_id, title, content || null, status || 'draft']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { title, content, status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE lessons SET title=$1, content=$2, status=$3 WHERE id=$4 RETURNING *',
      [title, content || null, status || 'draft', req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM lessons WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.json({ success: true, message: 'Lesson deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
