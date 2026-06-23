import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { teacher_id, department_id } = req.query;
    let q = `SELECT c.*, d.name as department_name, u.name as teacher_name 
             FROM courses c 
             LEFT JOIN departments d ON c.department_id = d.id 
             LEFT JOIN users u ON c.teacher_id = u.id 
             WHERE 1=1`;
    const params = [];
    // Students get only enrolled courses
    if (req.user.role === 'student') {
      params.push(req.user.id);
      q += ` AND c.id IN (SELECT course_id FROM enrollments WHERE student_id = $${params.length})`;
    }
    // Teachers get only their courses
    if (req.user.role === 'teacher') {
      params.push(req.user.id);
      q += ` AND c.teacher_id = $${params.length}`;
    }
    if (teacher_id && req.user.role === 'admin') { params.push(teacher_id); q += ` AND c.teacher_id = $${params.length}`; }
    if (department_id) { params.push(department_id); q += ` AND c.department_id = $${params.length}`; }
    q += ' ORDER BY c.name ASC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, d.name as department_name, u.name as teacher_name 
       FROM courses c 
       LEFT JOIN departments d ON c.department_id = d.id 
       LEFT JOIN users u ON c.teacher_id = u.id 
       WHERE c.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { name, code, department_id, teacher_id, credits, description } = req.body;
  if (!name || !code) return res.status(400).json({ success: false, message: 'Name and code are required' });
  try {
    const result = await pool.query(
      'INSERT INTO courses (name, code, department_id, teacher_id, credits, description) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [name, code.toUpperCase(), department_id || null, teacher_id || null, credits || 3, description || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ success: false, message: 'Course code already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  const { name, code, department_id, teacher_id, credits, description } = req.body;
  try {
    const result = await pool.query(
      'UPDATE courses SET name=$1, code=$2, department_id=$3, teacher_id=$4, credits=$5, description=$6 WHERE id=$7 RETURNING *',
      [name, code?.toUpperCase(), department_id || null, teacher_id || null, credits || 3, description || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM courses WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
