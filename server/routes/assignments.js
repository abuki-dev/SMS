import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { course_id } = req.query;
    let q = `SELECT a.*, c.name as course_name, c.code as course_code,
             (SELECT COUNT(*) FROM submissions s WHERE s.assignment_id = a.id) as submission_count
             FROM assignments a JOIN courses c ON a.course_id = c.id WHERE 1=1`;
    const params = [];
    if (course_id) { params.push(course_id); q += ` AND a.course_id = $${params.length}`; }
    if (req.user.role === 'student') {
      params.push(req.user.id);
      q += ` AND a.course_id IN (SELECT course_id FROM enrollments WHERE student_id = $${params.length})`;
    }
    if (req.user.role === 'teacher') {
      params.push(req.user.id);
      q += ` AND c.teacher_id = $${params.length}`;
    }
    q += ' ORDER BY a.due_date ASC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT a.*, c.name as course_name FROM assignments a JOIN courses c ON a.course_id = c.id WHERE a.id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Assignment not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { course_id, title, description, due_date, points } = req.body;
  if (!course_id || !title) return res.status(400).json({ success: false, message: 'course_id and title are required' });
  try {
    const result = await pool.query(
      'INSERT INTO assignments (course_id, title, description, due_date, points) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [course_id, title, description || null, due_date || null, points || 100]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { title, description, due_date, points } = req.body;
  try {
    const result = await pool.query(
      'UPDATE assignments SET title=$1, description=$2, due_date=$3, points=$4 WHERE id=$5 RETURNING *',
      [title, description || null, due_date || null, points || 100, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Assignment not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM assignments WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Assignment not found' });
    res.json({ success: true, message: 'Assignment deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
