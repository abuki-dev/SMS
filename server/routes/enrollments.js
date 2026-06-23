import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { course_id, student_id } = req.query;
    let q = `SELECT e.*, u.name as student_name, u.email as student_email, u.student_id as student_number,
             c.name as course_name, c.code as course_code
             FROM enrollments e
             JOIN users u ON e.student_id = u.id
             JOIN courses c ON e.course_id = c.id
             WHERE 1=1`;
    const params = [];
    if (req.user.role === 'student') {
      params.push(req.user.id); q += ` AND e.student_id = $${params.length}`;
    }
    if (course_id) { params.push(course_id); q += ` AND e.course_id = $${params.length}`; }
    if (student_id && req.user.role !== 'student') { params.push(student_id); q += ` AND e.student_id = $${params.length}`; }
    q += ' ORDER BY e.enroll_date DESC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/enrollments/course/:courseId/students
router.get('/course/:courseId/students', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.student_id, u.phone, e.enroll_date, e.id as enrollment_id
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       WHERE e.course_id = $1
       ORDER BY u.name ASC`,
      [req.params.courseId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { student_id, course_id, enroll_date } = req.body;
  if (!student_id || !course_id) return res.status(400).json({ success: false, message: 'student_id and course_id are required' });
  try {
    const result = await pool.query(
      'INSERT INTO enrollments (student_id, course_id, enroll_date) VALUES ($1,$2,$3) RETURNING *',
      [student_id, course_id, enroll_date || new Date().toISOString().split('T')[0]]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ success: false, message: 'Student already enrolled in this course' });
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM enrollments WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Enrollment not found' });
    res.json({ success: true, message: 'Enrollment removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
