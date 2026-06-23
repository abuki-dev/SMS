import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users - admin only
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { role, status, department_id } = req.query;
    let query = 'SELECT u.id, u.name, u.email, u.role, u.phone, u.status, u.student_id, u.department_id, d.name as department_name, u.created_at FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE 1=1';
    const params = [];
    if (role) { params.push(role); query += ` AND u.role = $${params.length}`; }
    if (status) { params.push(status); query += ` AND u.status = $${params.length}`; }
    if (department_id) { params.push(department_id); query += ` AND u.department_id = $${params.length}`; }
    query += ' ORDER BY u.created_at DESC';
    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/:id
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT u.id, u.name, u.email, u.role, u.phone, u.status, u.student_id, u.department_id, d.name as department_name FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users - admin only
router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { name, email, password, role, phone, status, department_id, student_id } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ success: false, message: 'Name, email, password, and role are required' });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role, phone, status, department_id, student_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, name, email, role, phone, status, student_id, department_id',
      [name, email.toLowerCase(), hashedPassword, role, phone || null, status || 'active', department_id || null, student_id || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ success: false, message: 'Email or student ID already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/:id
router.put('/:id', authenticateToken, async (req, res) => {
  // Users can update themselves; admins can update anyone
  if (req.user.role !== 'admin' && req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }
  const { name, email, phone, status, department_id, student_id, password } = req.body;
  try {
    let updateQuery, params;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateQuery = 'UPDATE users SET name=$1, email=$2, phone=$3, status=$4, department_id=$5, student_id=$6, password=$7, updated_at=NOW() WHERE id=$8 RETURNING id, name, email, role, phone, status, student_id, department_id';
      params = [name, email, phone, status, department_id || null, student_id || null, hashedPassword, req.params.id];
    } else {
      updateQuery = 'UPDATE users SET name=$1, email=$2, phone=$3, status=$4, department_id=$5, student_id=$6, updated_at=NOW() WHERE id=$7 RETURNING id, name, email, role, phone, status, student_id, department_id';
      params = [name, email, phone, status, department_id || null, student_id || null, req.params.id];
    }
    const result = await pool.query(updateQuery, params);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/users/:id - admin only
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
