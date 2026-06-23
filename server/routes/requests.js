import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, target_role } = req.query;
    let q = `SELECT r.*, u.name as target_user_name, c.name as created_by_name
             FROM requests r
             LEFT JOIN users u ON r.target_user_id = u.id
             LEFT JOIN users c ON r.created_by = c.id
             WHERE 1=1`;
    const params = [];

    if (req.user.role === 'student') {
      params.push('student', req.user.id);
      q += ` AND (r.target_role = $${params.length - 1} OR r.target_role = 'all')`;
      q += ` AND (r.target_user_id IS NULL OR r.target_user_id = $${params.length})`;
    } else if (req.user.role === 'teacher') {
      params.push('teacher', req.user.id);
      q += ` AND (r.target_role = $${params.length - 1} OR r.target_role = 'all')`;
      q += ` AND (r.target_user_id IS NULL OR r.target_user_id = $${params.length})`;
    }

    if (status) { params.push(status); q += ` AND r.status = $${params.length}`; }
    if (target_role && req.user.role === 'admin') { params.push(target_role); q += ` AND r.target_role = $${params.length}`; }

    q += ' ORDER BY CASE r.priority WHEN \'urgent\' THEN 1 WHEN \'high\' THEN 2 WHEN \'normal\' THEN 3 ELSE 4 END, r.created_at DESC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name as target_user_name, c.name as created_by_name
       FROM requests r
       LEFT JOIN users u ON r.target_user_id = u.id
       LEFT JOIN users c ON r.created_by = c.id
       WHERE r.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { title, description, type, target_role, target_user_id, priority, due_date } = req.body;
  if (!title || !description || !target_role) {
    return res.status(400).json({ success: false, message: 'title, description, and target_role are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO requests (title, description, type, target_role, target_user_id, created_by, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [title, description, type || 'general', target_role, target_user_id || null, req.user.id, priority || 'normal', due_date || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id/respond', authenticateToken, async (req, res) => {
  const { response, status } = req.body;
  if (!response) return res.status(400).json({ success: false, message: 'response is required' });

  try {
    const existing = await pool.query('SELECT * FROM requests WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0) return res.status(404).json({ success: false, message: 'Request not found' });

    const reqRow = existing.rows[0];
    if (req.user.role !== 'admin') {
      const allowed = (reqRow.target_role === req.user.role || reqRow.target_role === 'all')
        && (!reqRow.target_user_id || reqRow.target_user_id === req.user.id);
      if (!allowed) return res.status(403).json({ success: false, message: 'Not authorized to respond' });
    }

    const newStatus = status || 'completed';
    const result = await pool.query(
      `UPDATE requests SET response=$1, status=$2, responded_at=NOW(), updated_at=NOW() WHERE id=$3 RETURNING *`,
      [response, newStatus, req.params.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  const { status, priority } = req.body;
  try {
    const result = await pool.query(
      'UPDATE requests SET status=COALESCE($1, status), priority=COALESCE($2, priority), updated_at=NOW() WHERE id=$3 RETURNING *',
      [status || null, priority || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM requests WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, message: 'Request deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
