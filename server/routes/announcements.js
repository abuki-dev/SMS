import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    let q = `SELECT a.*, u.name as author_name FROM announcements a LEFT JOIN users u ON a.author_id = u.id WHERE 1=1`;
    const params = [];
    if (req.user.role !== 'admin') {
      params.push(req.user.role);
      q += ` AND (a.target_role = 'all' OR a.target_role = $${params.length})`;
    }
    q += ' ORDER BY a.is_pinned DESC NULLS LAST, a.created_at DESC';
    const result = await pool.query(q, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { title, content, target_role } = req.body;
  if (!title || !content) return res.status(400).json({ success: false, message: 'title and content are required' });
  try {
    const result = await pool.query(
      'INSERT INTO announcements (title, content, author_id, target_role) VALUES ($1,$2,$3,$4) RETURNING *',
      [title, content, req.user.id, target_role || 'all']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', authenticateToken, requireRole('admin', 'teacher'), async (req, res) => {
  const { title, content, target_role } = req.body;
  try {
    const result = await pool.query(
      'UPDATE announcements SET title=$1, content=$2, target_role=$3 WHERE id=$4 RETURNING *',
      [title, content, target_role || 'all', req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id/pin', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('UPDATE announcements SET is_pinned=true WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id/unpin', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('UPDATE announcements SET is_pinned=false WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM announcements WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
