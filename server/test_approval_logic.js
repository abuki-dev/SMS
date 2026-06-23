import pool from './db.js';

async function testApprovalLogic() {
  try {
    console.log('Testing approval logic...');
    
    const result = await pool.query(
      'SELECT id, name, email, password, role, phone, status, student_id, department_id, approval_status, rejection_reason FROM users WHERE email = $1',
      ['teacher@sms.com']
    );

    if (result.rows.length === 0) {
      console.log('User not found');
      return;
    }

    const user = result.rows[0];
    console.log('User object:', { id: user.id, email: user.email, role: user.role, approval_status: user.approval_status });
    
    console.log('Checking condition: user.role !== "admin" && user.approval_status !== "approved"');
    console.log('user.role:', user.role);
    console.log('user.role !== "admin":', user.role !== 'admin');
    console.log('user.approval_status:', user.approval_status);
    console.log('user.approval_status !== "approved":', user.approval_status !== 'approved');
    console.log('Combined condition:', user.role !== 'admin' && user.approval_status !== 'approved');
    
    if (user.role !== 'admin' && user.approval_status !== 'approved') {
      console.log('✓ User should be blocked - approval check triggered');
      const message = user.approval_status === 'pending' 
        ? 'Your account is pending approval. Please wait for administrator approval.'
        : `Your account has been rejected. ${user.rejection_reason || 'Please contact administrator for details.'}`;
      console.log('Message:', message);
    } else {
      console.log('✗ User should be allowed - approval check bypassed');
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

testApprovalLogic();