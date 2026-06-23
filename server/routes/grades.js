import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, course_id, semester, academic_year } = req.query;
    let q = `SELECT g.*, u.name as student_name, u.student_id as student_number, c.name as course_name, c.code as course_code
             FROM grades g JOIN users u ON g.student_id = u.id JOIN courses c ON g.course_id = c.id WHERE 1=1`;
    const params = [];
    if (req.user.role === 'student') { params.push(req.user.id); q += ` AND g.student_id = $${params.length}`; }
    if (student_id && req.user.role !== 'student') { params.push(student_id); q += ` AND g.student_id = $${params.length}`; }
    if (course_id) { params.push(course_id); q += ` AND g.course_id = $${params.length}`; }
    if (semester) { params.push(semester); q += ` AND g.semester = $${params.length}`; }
    if (academic_year) { params.push(academic_year); q += ` AND g.academic_year = $${params.length}`; }
    q += ' ORDER BY g.created_at DESC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { student_id, course_id, grade, letter_grade, semester, academic_year } = req.body;
  if (!student_id || !course_id || grade == null) return res.status(400).json({ success: false, message: 'student_id, course_id, and grade are required' });
  try {
    const result = await pool.query(
      `INSERT INTO grades (student_id, course_id, grade, letter_grade, semester, academic_year) 
       VALUES ($1,$2,$3,$4,$5,$6) 
       ON CONFLICT (student_id, course_id, semester, academic_year) DO UPDATE SET grade=$3, letter_grade=$4 
       RETURNING *`,
      [student_id, course_id, grade, letter_grade || null, semester || 'Spring', academic_year || '2025-2026']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { grade, letter_grade, semester, academic_year } = req.body;
  try {
    const result = await pool.query(
      'UPDATE grades SET grade=$1, letter_grade=$2, semester=$3, academic_year=$4 WHERE id=$5 RETURNING *',
      [grade, letter_grade || null, semester, academic_year, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Grade not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM grades WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Grade not found' });
    res.json({ success: true, message: 'Grade deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
