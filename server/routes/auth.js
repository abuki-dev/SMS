import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, name, email, password, role, phone, status, student_id, department_id, approval_status, rejection_reason FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    if (user.status !== 'active') {
      return res.status(403).json({ success: false, message: 'Your account is inactive. Contact the administrator.' });
    }

    // Check approval status (admin bypasses this check)
    if (user.role !== 'admin' && user.approval_status !== 'approved') {
      const message = user.approval_status === 'pending' 
        ? 'Your account is pending approval. Please wait for administrator approval.'
        : `Your account has been rejected. ${user.rejection_reason || 'Please contact administrator for details.'}`;
      
      return res.status(403).json({ 
        success: false, 
        message,
        approval_status: user.approval_status,
        rejection_reason: user.rejection_reason 
      });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    const { password: _, ...userData } = user;

    res.json({ success: true, token, user: userData });
  } catch (err) {
    console.error('[auth/login]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role, phone, department_id, student_id } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
  }

  const userRole = role === 'teacher' ? 'teacher' : 'student';

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role, phone, status, approval_status, department_id, student_id)
       VALUES ($1, $2, $3, $4, $5, 'inactive', 'pending', $6, $7)
       RETURNING id, name, email, role, phone, status, approval_status, student_id, department_id`,
      [name, email.toLowerCase().trim(), hashedPassword, userRole, phone || null, department_id || null, student_id || null]
    );

    const user = result.rows[0];
    const token = generateToken(user);
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Email or student ID already exists' });
    }
    console.error('[auth/register]', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/me
router.post('/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.phone, u.status, u.student_id, u.department_id, d.name as department_name
       FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.id = $1`,
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.phone, u.status, u.student_id, u.department_id, d.name as department_name, u.created_at
       FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.id = $1`,
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticateToken, async (req, res) => {
  const { name, email, phone, department_id, student_id } = req.body;
  try {
    const result = await pool.query(
      `UPDATE users SET name=$1, email=$2, phone=$3, department_id=$4, student_id=$5, updated_at=NOW()
       WHERE id=$6 RETURNING id, name, email, role, phone, status, student_id, department_id`,
      [name, email?.toLowerCase(), phone || null, department_id || null, student_id || null, req.user.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ success: false, message: 'Email already in use' });
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/change-password
router.post('/change-password', authenticateToken, async (req, res) => {
  const { current_password, password, password_confirmation } = req.body;
  if (!current_password || !password) {
    return res.status(400).json({ success: false, message: 'Current and new password are required' });
  }
  if (password !== password_confirmation) {
    return res.status(400).json({ success: false, message: 'Passwords do not match' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
  }

  try {
    const userRes = await pool.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
    const valid = await bcrypt.compare(current_password, userRes.rows[0].password);
    if (!valid) return res.status(401).json({ success: false, message: 'Current password is incorrect' });

    const hashed = await bcrypt.hash(password, 10);
    await pool.query('UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2', [hashed, req.user.id]);
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/forgot-password (demo — logs token)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email is required' });
  res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
});

// POST /api/auth/reset-password (stub)
router.post('/reset-password', async (req, res) => {
  res.json({ success: true, message: 'Password reset is not configured in demo mode.' });
});

// 2FA stubs
router.post('/2fa/enable', authenticateToken, (req, res) => {
  res.json({ success: true, data: { qr_code: null, message: '2FA is not enabled in this demo build.' } });
});
router.post('/2fa/disable', authenticateToken, (req, res) => {
  res.json({ success: true, message: '2FA disabled.' });
});
router.post('/2fa/verify', authenticateToken, (req, res) => {
  res.json({ success: true, message: '2FA verified.' });
});

export default router;
