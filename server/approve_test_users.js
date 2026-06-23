import pool from './db.js';

async function approveTestUsers() {
  try {
    console.log('Approving test users for dashboard testing...');
    
    // Approve teacher
    await pool.query(
      "UPDATE users SET approval_status = 'approved', approved_at = NOW() WHERE email = 'teacher@sms.com'"
    );
    
    // Approve students
    await pool.query(
      "UPDATE users SET approval_status = 'approved', approved_at = NOW() WHERE role = 'student'"
    );
    
    console.log('✓ Test users approved successfully');
    
    // Verify
    const teacherCheck = await pool.query("SELECT email, approval_status FROM users WHERE email = 'teacher@sms.com'");
    const studentCheck = await pool.query("SELECT email, approval_status FROM users WHERE role = 'student' LIMIT 1");
    
    console.log('Teacher status:', teacherCheck.rows[0]);
    console.log('Student status:', studentCheck.rows[0]);
    
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

approveTestUsers();