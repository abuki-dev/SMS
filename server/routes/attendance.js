import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// ─── Attendance Sessions ─────────────────────────────────────────────────────

router.get('/sessions', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  try {
    const { course_id } = req.query;
    let q = `SELECT s.*, c.name as course_name FROM attendance_sessions s
             JOIN courses c ON s.course_id = c.id WHERE 1=1`;
    const params = [];
    if (course_id) { params.push(course_id); q += ` AND s.course_id = $${params.length}`; }
    if (req.user.role === 'teacher') {
      params.push(req.user.id);
      q += ` AND c.teacher_id = $${params.length}`;
    }
    q += ' ORDER BY s.date DESC, s.created_at DESC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/sessions', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { course_id, date, title } = req.body;
  if (!course_id || !date) {
    return res.status(400).json({ success: false, message: 'course_id and date are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO attendance_sessions (course_id, date, title) VALUES ($1, $2, $3) RETURNING *`,
      [course_id, date, title || 'Regular Lecture']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/sessions/bulk', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { session_id, records } = req.body;
  if (!session_id || !records || !Array.isArray(records)) {
    return res.status(400).json({ success: false, message: 'session_id and records array are required' });
  }

  try {
    const sessionRes = await pool.query('SELECT * FROM attendance_sessions WHERE id = $1', [session_id]);
    if (sessionRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    const session = sessionRes.rows[0];

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const results = [];
      for (const r of records) {
        const result = await client.query(
          `INSERT INTO attendance (student_id, course_id, date, status, session_id)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (student_id, course_id, date) DO UPDATE SET status=$4, session_id=$5
           RETURNING *`,
          [r.student_id, session.course_id, session.date, r.status || 'present', session_id]
        );
        results.push(result.rows[0]);
      }
      await client.query('COMMIT');
      res.json({ success: true, data: results });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Attendance Records ──────────────────────────────────────────────────────

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, course_id, date, start_date, end_date } = req.query;
    let q = `SELECT a.*, u.name as student_name, u.student_id as student_number, c.name as course_name
             FROM attendance a JOIN users u ON a.student_id = u.id JOIN courses c ON a.course_id = c.id WHERE 1=1`;
    const params = [];
    if (req.user.role === 'student') { params.push(req.user.id); q += ` AND a.student_id = $${params.length}`; }
    if (student_id && req.user.role !== 'student') { params.push(student_id); q += ` AND a.student_id = $${params.length}`; }
    if (course_id) { params.push(course_id); q += ` AND a.course_id = $${params.length}`; }
    if (date) { params.push(date); q += ` AND a.date = $${params.length}`; }
    if (start_date) { params.push(start_date); q += ` AND a.date >= $${params.length}`; }
    if (end_date) { params.push(end_date); q += ` AND a.date <= $${params.length}`; }
    q += ' ORDER BY a.date DESC, u.name ASC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { student_id, course_id, date, status, session_id } = req.body;
  if (!student_id || !course_id || !date) {
    return res.status(400).json({ success: false, message: 'student_id, course_id, and date are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO attendance (student_id, course_id, date, status, session_id) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (student_id, course_id, date) DO UPDATE SET status=$4, session_id=$5 RETURNING *`,
      [student_id, course_id, date, status || 'present', session_id || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/bulk', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { records } = req.body;
  if (!records || !Array.isArray(records)) {
    return res.status(400).json({ success: false, message: 'records array is required' });
  }
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const results = [];
      for (const r of records) {
        const result = await client.query(
          `INSERT INTO attendance (student_id, course_id, date, status, session_id) VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (student_id, course_id, date) DO UPDATE SET status=$4 RETURNING *`,
          [r.student_id, r.course_id, r.date, r.status || 'present', r.session_id || null]
        );
        results.push(result.rows[0]);
      }
      await client.query('COMMIT');
      res.json({ success: true, data: results });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query('UPDATE attendance SET status=$1 WHERE id=$2 RETURNING *', [status, req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Attendance record not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
