import pool from './db.js';

async function checkApproval() {
  try {
    const res = await pool.query('SELECT id, name, email, role, approval_status FROM users WHERE email = $1', ['teacher@sms.com']);
    console.log('Teacher user approval status:', res.rows[0]);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

checkApproval();