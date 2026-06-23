import pool from './db.js';

async function testDBFields() {
  try {
    console.log('Testing database fields...');
    const res = await pool.query('SELECT * FROM users WHERE email = $1', ['teacher@sms.com']);
    console.log('Full row:', JSON.stringify(res.rows[0], null, 2));
    console.log('Approval status:', res.rows[0].approval_status);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

testDBFields();