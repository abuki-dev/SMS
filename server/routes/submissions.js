import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { assignment_id, student_id } = req.query;
    let q = `SELECT s.*, u.name as student_name, u.student_id as student_number, a.title as assignment_title, a.points as max_points
             FROM submissions s 
             JOIN users u ON s.student_id = u.id 
             JOIN assignments a ON s.assignment_id = a.id
             WHERE 1=1`;
    const params = [];
    if (req.user.role === 'student') {
      params.push(req.user.id); q += ` AND s.student_id = $${params.length}`;
    }
    if (assignment_id) { params.push(assignment_id); q += ` AND s.assignment_id = $${params.length}`; }
    if (student_id && req.user.role !== 'student') { params.push(student_id); q += ` AND s.student_id = $${params.length}`; }
    q += ' ORDER BY s.submitted_at DESC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('student'), async (req, res) => {
  const { assignment_id, content, file_url } = req.body;
  if (!assignment_id) return res.status(400).json({ success: false, message: 'assignment_id is required' });
  try {
    const result = await pool.query(
      'INSERT INTO submissions (assignment_id, student_id, content, file_url, status) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (assignment_id, student_id) DO UPDATE SET content=$3, file_url=$4, submitted_at=NOW() RETURNING *',
      [assignment_id, req.user.id, content || null, file_url || null, 'submitted']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, u.name as student_name, u.student_id as student_number, a.title as assignment_title, a.points as max_points
       FROM submissions s JOIN users u ON s.student_id = u.id JOIN assignments a ON s.assignment_id = a.id
       WHERE s.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Submission not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Grade a submission - teacher/admin
router.put('/:id/grade', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { score, feedback } = req.body;
  try {
    const result = await pool.query(
      'UPDATE submissions SET score=$1, feedback=$2, status=\'graded\' WHERE id=$3 RETURNING *',
      [score, feedback || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Submission not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM submissions WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Submission not found' });
    res.json({ success: true, message: 'Submission deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
