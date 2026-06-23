import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { course_id } = req.query;
    let q = `SELECT s.*, c.name as course_name, c.code as course_code, u.name as teacher_name
             FROM schedules s JOIN courses c ON s.course_id = c.id JOIN users u ON c.teacher_id = u.id WHERE 1=1`;
    const params = [];
    if (course_id) { params.push(course_id); q += ` AND s.course_id = $${params.length}`; }
    if (req.user.role === 'student') {
      params.push(req.user.id);
      q += ` AND s.course_id IN (SELECT course_id FROM enrollments WHERE student_id = $${params.length})`;
    }
    if (req.user.role === 'teacher') {
      params.push(req.user.id);
      q += ` AND c.teacher_id = $${params.length}`;
    }
    q += ' ORDER BY CASE s.day_of_week WHEN \'Monday\' THEN 1 WHEN \'Tuesday\' THEN 2 WHEN \'Wednesday\' THEN 3 WHEN \'Thursday\' THEN 4 WHEN \'Friday\' THEN 5 ELSE 6 END, s.start_time ASC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { course_id, day_of_week, start_time, end_time, room } = req.body;
  if (!course_id || !day_of_week || !start_time || !end_time) return res.status(400).json({ success: false, message: 'course_id, day_of_week, start_time, end_time are required' });
  try {
    const result = await pool.query(
      'INSERT INTO schedules (course_id, day_of_week, start_time, end_time, room) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [course_id, day_of_week, start_time, end_time, room || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  const { day_of_week, start_time, end_time, room } = req.body;
  try {
    const result = await pool.query(
      'UPDATE schedules SET day_of_week=$1, start_time=$2, end_time=$3, room=$4 WHERE id=$5 RETURNING *',
      [day_of_week, start_time, end_time, room || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM schedules WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, message: 'Schedule deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
