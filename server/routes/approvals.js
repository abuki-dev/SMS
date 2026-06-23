import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/approvals/pending - Get all pending approval requests
router.get('/pending', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { role, search, date_from, date_to } = req.query;
    
    let query = `
      SELECT id, name, email, role, phone, student_id, department_id, 
             approval_status, created_at 
      FROM users 
      WHERE approval_status = 'pending'
    `;
    const params = [];
    let paramCount = 0;

    if (role) {
      paramCount++;
      query += ` AND role = $${paramCount}`;
      params.push(role);
    }

    if (search) {
      paramCount++;
      query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    if (date_from) {
      paramCount++;
      query += ` AND created_at >= $${paramCount}`;
      params.push(date_from);
    }

    if (date_to) {
      paramCount++;
      query += ` AND created_at <= $${paramCount}`;
      params.push(date_to);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    
    res.json({ 
      success: true, 
      data: result.rows,
      meta: {
        total_count: result.rows.length,
        filters_applied: { role, search, date_from, date_to }
      }
    });
  } catch (err) {
    console.error('[approvals/pending]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/approvals/stats - Get approval statistics
router.get('/stats', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const pending = await pool.query('SELECT COUNT(*) FROM users WHERE approval_status = \'pending\'');
    const approved = await pool.query('SELECT COUNT(*) FROM users WHERE approval_status = \'approved\'');
    const rejected = await pool.query('SELECT COUNT(*) FROM users WHERE approval_status = \'rejected\'');
    const pendingStudents = await pool.query('SELECT COUNT(*) FROM users WHERE approval_status = \'pending\' AND role = \'student\'');
    const pendingTeachers = await pool.query('SELECT COUNT(*) FROM users WHERE approval_status = \'pending\' AND role = \'teacher\'');

    const recentApprovals = await pool.query(
      'SELECT id, name, email, role, approved_at FROM users WHERE approval_status = \'approved\' AND approved_at IS NOT NULL ORDER BY approved_at DESC LIMIT 5'
    );

    res.json({
      success: true,
      data: {
        total_pending: parseInt(pending.rows[0].count),
        total_approved: parseInt(approved.rows[0].count),
        total_rejected: parseInt(rejected.rows[0].count),
        pending_students: parseInt(pendingStudents.rows[0].count),
        pending_teachers: parseInt(pendingTeachers.rows[0].count),
        recent_approvals: recentApprovals.rows
      }
    });
  } catch (err) {
    console.error('[approvals/stats]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/approvals/approve - Approve a user account
router.post('/approve', authenticateToken, requireRole('admin'), async (req, res) => {
  const { user_id } = req.body;
  if (!user_id) {
    return res.status(400).json({ success: false, message: 'User ID is required' });
  }

  try {
    const adminId = req.user.id;
    
    // Check if user exists and is pending
    const userCheck = await pool.query(
      'SELECT id, name, email, role, approval_status FROM users WHERE id = $1',
      [user_id]
    );

    if (userCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (userCheck.rows[0].approval_status === 'approved') {
      return res.status(400).json({ success: false, message: 'User account is already approved' });
    }

    // Update user approval status
    await pool.query(
      `UPDATE users
       SET approval_status = 'approved',
           status = 'active',
           approved_at = NOW(),
           approved_by = $1,
           rejection_reason = NULL,
           rejected_at = NULL,
           rejected_by = NULL
       WHERE id = $2`,
      [adminId, user_id]
    );

    // Create notification
    const notificationData = JSON.stringify({
      approved_by: adminId,
      approved_by_name: req.user.name
    });
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, data, created_at)
       VALUES ($1, 'account_approval', 'Account Approved', 'Your account has been approved by the administration team.',
       $2, NOW())`,
      [user_id, notificationData]
    );

    res.json({
      success: true,
      message: 'User account has been approved successfully',
      data: {
        user_id,
        email: userCheck.rows[0].email,
        name: userCheck.rows[0].name,
        role: userCheck.rows[0].role,
        approved_at: new Date()
      }
    });
  } catch (err) {
    console.error('[approvals/approve]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/approvals/reject - Reject a user account
router.post('/reject', authenticateToken, requireRole('admin'), async (req, res) => {
  const { user_id, rejection_reason } = req.body;
  if (!user_id) {
    return res.status(400).json({ success: false, message: 'User ID is required' });
  }
  if (!rejection_reason) {
    return res.status(400).json({ success: false, message: 'Rejection reason is required' });
  }

  try {
    const adminId = req.user.id;
    
    // Check if user exists
    const userCheck = await pool.query(
      'SELECT id, name, email, role, approval_status FROM users WHERE id = $1',
      [user_id]
    );

    if (userCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (userCheck.rows[0].approval_status === 'rejected') {
      return res.status(400).json({ success: false, message: 'User account is already rejected' });
    }

    // Update user approval status
    await pool.query(
      `UPDATE users 
       SET approval_status = 'rejected', 
           rejected_at = NOW(), 
           rejected_by = $1,
           rejection_reason = $2,
           approved_at = NULL,
           approved_by = NULL
       WHERE id = $3`,
      [adminId, rejection_reason, user_id]
    );

    // Create notification
    const notificationData = JSON.stringify({
      rejected_by: adminId,
      rejected_by_name: req.user.name,
      reason: rejection_reason
    });
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, data, created_at)
       VALUES ($1, 'account_rejection', 'Account Rejected', 'Your account application has been reviewed and cannot be approved at this time.',
       $2, NOW())`,
      [user_id, notificationData]
    );

    res.json({
      success: true,
      message: 'User account has been rejected successfully',
      data: {
        user_id,
        email: userCheck.rows[0].email,
        name: userCheck.rows[0].name,
        role: userCheck.rows[0].role,
        rejected_at: new Date(),
        rejection_reason
      }
    });
  } catch (err) {
    console.error('[approvals/reject]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/approvals/bulk - Bulk approve or reject accounts
router.post('/bulk', authenticateToken, requireRole('admin'), async (req, res) => {
  const { user_ids, action, rejection_reason } = req.body;
  if (!user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
    return res.status(400).json({ success: false, message: 'User IDs are required' });
  }
  if (!action || !['approve', 'reject'].includes(action)) {
    return res.status(400).json({ success: false, message: 'Action must be either approve or reject' });
  }
  if (action === 'reject' && !rejection_reason) {
    return res.status(400).json({ success: false, message: 'Rejection reason is required for rejection' });
  }

  try {
    const adminId = req.user.id;
    let successCount = 0;
    let failCount = 0;
    const errors = [];

    for (const userId of user_ids) {
      try {
        if (action === 'approve') {
          await pool.query(
            `UPDATE users
             SET approval_status = 'approved', status = 'active', approved_at = NOW(), approved_by = $1,
                 rejection_reason = NULL, rejected_at = NULL, rejected_by = NULL
             WHERE id = $2 AND approval_status != 'approved'`,
            [adminId, userId]
          );
          successCount++;
        } else {
          await pool.query(
            `UPDATE users 
             SET approval_status = 'rejected', rejected_at = NOW(), rejected_by = $1,
                 rejection_reason = $2, approved_at = NULL, approved_by = NULL
             WHERE id = $3 AND approval_status != 'rejected'`,
            [adminId, rejection_reason, userId]
          );
          successCount++;
        }
      } catch (err) {
        failCount++;
        errors.push({ user_id: userId, error: err.message });
      }
    }

    res.json({
      success: failCount === 0,
      message: `Successfully ${action}d ${successCount} accounts${failCount > 0 ? `, ${failCount} failed` : ''}`,
      data: {
        success_count: successCount,
        failed_count: failCount,
        errors
      }
    });
  } catch (err) {
    console.error('[approvals/bulk]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/approvals/:id - Get details of a specific pending request
router.get('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, phone, student_id, department_id, approval_status, created_at FROM users WHERE id = $1 AND approval_status = \'pending\'',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Pending user not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('[approvals/:id]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;