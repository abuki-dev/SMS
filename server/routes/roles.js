import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/roles/users - Get all users eligible for role changes
router.get('/users', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, status, approval_status, created_at 
       FROM users 
       WHERE approval_status = 'approved' AND status = 'active'
       ORDER BY created_at DESC`
    );

    const users = result.rows.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      current_role: user.role,
      is_active: user.status === 'active',
      is_protected: user.role === 'admin' && user.id === 1, // First admin is protected
      created_at: user.created_at
    }));

    res.json({ success: true, data: users });
  } catch (err) {
    console.error('[roles/users]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/roles/promote - Promote a user to admin
router.post('/promote', authenticateToken, requireRole('admin'), async (req, res) => {
  const { user_id, confirm } = req.body;
  if (!user_id) {
    return res.status(400).json({ success: false, message: 'User ID is required' });
  }
  if (!confirm) {
    return res.status(400).json({ success: false, message: 'You must confirm this action' });
  }

  try {
    // Prevent self-promotion
    if (user_id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot change your own role' });
    }

    // Check if user exists and get current role
    const userCheck = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [user_id]
    );

    if (userCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const currentUser = userCheck.rows[0];
    if (currentUser.role === 'admin') {
      return res.status(400).json({ success: false, message: 'User is already an admin' });
    }

    // Check if this is the only admin left (if demoting)
    if (currentUser.role === 'admin') {
      const adminCount = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'admin'");
      if (parseInt(adminCount.rows[0].count) <= 1) {
        return res.status(400).json({ success: false, message: 'Cannot demote the only remaining admin' });
      }
    }

    // Update user role
    await pool.query(
      "UPDATE users SET role = 'admin' WHERE id = $1",
      [user_id]
    );

    // Create notification
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, data, created_at)
       VALUES ($1, 'system', 'Account Role Updated', 'Your account has been promoted to admin role.', 
       '{"changed_by": $2, "changed_by_name": $3, "old_role": $4, "new_role": "admin", "action": "promoted"}', NOW())`,
      [user_id, req.user.id, req.user.name, currentUser.role]
    );

    res.json({
      success: true,
      message: 'User successfully promoted to admin',
      data: {
        user_id,
        email: currentUser.email,
        name: currentUser.name,
        old_role: currentUser.role,
        new_role: 'admin'
      }
    });
  } catch (err) {
    console.error('[roles/promote]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/roles/demote - Demote an admin from admin role
router.post('/demote', authenticateToken, requireRole('admin'), async (req, res) => {
  const { user_id, confirm, new_role } = req.body;
  if (!user_id) {
    return res.status(400).json({ success: false, message: 'User ID is required' });
  }
  if (!confirm) {
    return res.status(400).json({ success: false, message: 'You must confirm this action' });
  }
  if (!new_role || !['student', 'teacher'].includes(new_role)) {
    return res.status(400).json({ success: false, message: 'New role must be student or teacher' });
  }

  try {
    // Prevent self-demotion
    if (user_id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot change your own role' });
    }

    // Check if user exists and get current role
    const userCheck = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [user_id]
    );

    if (userCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const currentUser = userCheck.rows[0];
    if (currentUser.role !== 'admin') {
      return res.status(400).json({ success: false, message: 'User is not an admin' });
    }

    // Check if this is the protected super admin
    if (currentUser.id === 1) {
      return res.status(400).json({ success: false, message: 'Cannot demote the protected super-admin account' });
    }

    // Check if this is the only admin left
    const adminCount = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'admin'");
    if (parseInt(adminCount.rows[0].count) <= 1) {
      return res.status(400).json({ success: false, message: 'Cannot demote the only remaining admin' });
    }

    // Update user role
    await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2',
      [new_role, user_id]
    );

    // Create notification
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, data, created_at)
       VALUES ($1, 'system', 'Account Role Updated', 'Your account role has been changed from admin to ' || $2, 
       '{"changed_by": $3, "changed_by_name": $4, "old_role": "admin", "new_role": $2, "action": "demoted"}', NOW())`,
      [user_id, new_role, req.user.id, req.user.name]
    );

    res.json({
      success: true,
      message: `User successfully demoted to ${new_role}`,
      data: {
        user_id,
        email: currentUser.email,
        name: currentUser.name,
        old_role: currentUser.role,
        new_role: new_role
      }
    });
  } catch (err) {
    console.error('[roles/demote]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/roles/administrators - Get current administrators
router.get('/administrators', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.status, u.created_at, u.approval_at, 
              u.approved_by, admin.name as approved_by_name
       FROM users u
       LEFT JOIN users admin ON u.approved_by = admin.id
       WHERE u.role = 'admin'
       ORDER BY u.created_at DESC`
    );

    const admins = result.rows.map(admin => ({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      is_active: admin.status === 'active',
      created_at: admin.created_at,
      approved_at: admin.approval_at,
      approved_by: admin.approved_by_name
    }));

    res.json({ 
      success: true, 
      data: admins,
      meta: { total_count: admins.length }
    });
  } catch (err) {
    console.error('[roles/administrators]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;