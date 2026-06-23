/**
 * Apply incremental DB migrations (safe to run multiple times)
 * Usage: node server/migrate.js
 */
import pool from './db.js';

const migrations = [
  `CREATE TABLE IF NOT EXISTS attendance_sessions (
    id SERIAL PRIMARY KEY,
    course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    title VARCHAR(255) DEFAULT 'Regular Lecture',
    created_at TIMESTAMP DEFAULT NOW()
  )`,
  `ALTER TABLE attendance ADD COLUMN IF NOT EXISTS session_id INTEGER REFERENCES attendance_sessions(id) ON DELETE SET NULL`,
  `ALTER TABLE announcements ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN DEFAULT false`,
  `CREATE TABLE IF NOT EXISTS requests (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'general',
    target_role VARCHAR(50) NOT NULL CHECK (target_role IN ('student', 'teacher', 'all')),
    target_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'declined')),
    priority VARCHAR(50) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    due_date DATE,
    response TEXT,
    responded_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS approval_status VARCHAR(50) DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'))`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS rejection_reason TEXT`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMP`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS rejected_by INTEGER REFERENCES users(id) ON DELETE SET NULL`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('account_approval', 'account_rejection', 'assignment_reminder', 'grade_posted', 'announcement', 'attendance_warning', 'system')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    related_model_id INTEGER,
    related_model_type VARCHAR(100),
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
  )`,
  `INSERT INTO requests (title, description, type, target_role, created_by, priority, due_date)
   SELECT 'Submit semester registration form', 'All students must complete the online registration form before the deadline.', 'document', 'student', 1, 'high', CURRENT_DATE + 14
   WHERE NOT EXISTS (SELECT 1 FROM requests LIMIT 1)`,
  `INSERT INTO requests (title, description, type, target_role, created_by, priority, due_date)
   SELECT 'Upload course syllabus', 'Teachers must upload updated syllabi for all assigned courses.', 'document', 'teacher', 1, 'normal', CURRENT_DATE + 7
   WHERE (SELECT COUNT(*) FROM requests) < 2`,
  `UPDATE users SET approval_status = 'approved', approved_at = NOW() WHERE role = 'admin' AND approval_status IS NULL`,
  `UPDATE users SET approval_status = 'pending' WHERE role != 'admin' AND approval_status IS NULL`,
];

async function migrate() {
  console.log('Running migrations...');
  for (const sql of migrations) {
    await pool.query(sql);
  }
  console.log('Migrations complete.');
  await pool.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
