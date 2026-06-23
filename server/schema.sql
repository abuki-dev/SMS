-- SMS Database Schema for PostgreSQL
-- Run this once to initialize the database

-- Create Database (run this manually if needed: CREATE DATABASE sms_db;)

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS submissions CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS grades CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS lessons CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS schedules CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
  phone VARCHAR(50),
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  student_id VARCHAR(50) UNIQUE,
  department_id INTEGER,
  approval_status VARCHAR(50) DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  approved_at TIMESTAMP,
  rejected_at TIMESTAMP,
  approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  rejected_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Departments
CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE users ADD CONSTRAINT fk_user_dept FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;

-- 3. Courses
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  credits INTEGER DEFAULT 3,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Enrollments
CREATE TABLE enrollments (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  enroll_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- 5. Lessons
CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Assignments
CREATE TABLE assignments (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_date DATE,
  points INTEGER DEFAULT 100,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. Submissions
CREATE TABLE submissions (
  id SERIAL PRIMARY KEY,
  assignment_id INTEGER REFERENCES assignments(id) ON DELETE CASCADE,
  student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  file_url VARCHAR(500),
  status VARCHAR(50) DEFAULT 'submitted' CHECK (status IN ('submitted', 'graded', 'late')),
  score NUMERIC(5,2),
  feedback TEXT,
  submitted_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(assignment_id, student_id)
);

-- 8. Grades
CREATE TABLE grades (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  grade NUMERIC(5,2),
  letter_grade VARCHAR(5),
  semester VARCHAR(50),
  academic_year VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, course_id, semester, academic_year)
);

-- 9. Attendance
CREATE TABLE attendance (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'excused')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, course_id, date)
);

-- 10. Schedules (Timetable)
CREATE TABLE schedules (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  day_of_week VARCHAR(20) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 11. Announcements
CREATE TABLE announcements (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  target_role VARCHAR(50) DEFAULT 'all' CHECK (target_role IN ('all', 'student', 'teacher')),
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 12. Attendance Sessions
CREATE TABLE attendance_sessions (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  title VARCHAR(255) DEFAULT 'Regular Lecture',
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE attendance ADD COLUMN session_id INTEGER REFERENCES attendance_sessions(id) ON DELETE SET NULL;

-- 13. Requests (admin → student/teacher tasks)
CREATE TABLE requests (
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
);

-- 14. Notifications
CREATE TABLE notifications (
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
);

-- =========================================
-- SEED DATA
-- =========================================

-- Seed Departments
INSERT INTO departments (name, code, description) VALUES
  ('Computer Science & Engineering', 'CSE', 'Study of computation, programming languages, and engineering systems.'),
  ('Mathematics', 'MATH', 'Pure and applied mathematics, algebra, analysis, and statistics.'),
  ('Physics & Astronomy', 'PHYS', 'Classical physics, quantum mechanics, and astrophysics.');

-- Seed Users (passwords are bcrypt hashes of "password")
INSERT INTO users (name, email, password, role, phone, status, department_id, approval_status, approved_at, approved_by) VALUES
  ('Admin User', 'admin@sms.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '+123456789', 'active', NULL, 'approved', NOW(), NULL);

INSERT INTO users (name, email, password, role, phone, status, department_id, approval_status) VALUES
  ('Dr. John Doe', 'teacher@sms.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher', '+123456780', 'active', 1, 'pending'),
  ('Prof. Mary Curry', 'mary@sms.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher', '+123456784', 'active', 2, 'pending');

INSERT INTO users (name, email, password, role, phone, status, department_id, student_id, approval_status) VALUES
  ('Jane Smith', 'student@sms.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', '+123456781', 'active', 1, 'STU001', 'pending'),
  ('Alice Cooper', 'alice@sms.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', '+123456782', 'active', 2, 'STU002', 'pending'),
  ('Bob Dylan', 'bob@sms.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', '+123456783', 'active', 1, 'STU003', 'pending');

-- Seed Courses
INSERT INTO courses (name, code, department_id, teacher_id, credits, description) VALUES
  ('Introduction to Programming', 'CSE101', 1, 2, 4, 'Learn logic and coding fundamentals using JavaScript.'),
  ('Advanced Calculus', 'MATH201', 2, 3, 3, 'Multivariable calculus, double integrals, and series.'),
  ('Quantum Mechanics', 'PHYS301', 3, 2, 4, 'Intro to wave equations, Schrodinger equation, and quantum states.');

-- Seed Enrollments
INSERT INTO enrollments (student_id, course_id, enroll_date) VALUES
  (4, 1, '2026-02-01'),
  (4, 2, '2026-02-01'),
  (5, 1, '2026-02-02'),
  (5, 3, '2026-02-02'),
  (6, 2, '2026-02-03'),
  (6, 3, '2026-02-03');

-- Seed Lessons
INSERT INTO lessons (course_id, title, content, status) VALUES
  (1, 'Introduction to JavaScript Syntax', 'In this lesson, we cover variables (let, const), data types, operators, and basic console output.', 'published'),
  (1, 'Control Flow and Conditional Statements', 'This lesson covers if-else blocks, switch statements, and logical comparison operators.', 'published'),
  (1, 'Understanding Loops (For/While)', 'We explore loops, iteration, nested loops, and loop control statements (break/continue).', 'draft'),
  (2, 'Limits and Functions of Several Variables', 'An introduction to multivariable domains, partial derivatives, and multidimensional limit properties.', 'published');

-- Seed Assignments
INSERT INTO assignments (course_id, title, description, due_date, points) VALUES
  (1, 'Build a Terminal Calculator', 'Write a program in JS that accepts two numbers and an operator, computes the result, and prints it.', '2026-06-30', 100),
  (1, 'Array Manipulation Exercises', 'Complete a series of JS array problems using map, filter, and reduce methods.', '2026-07-15', 50),
  (2, 'Double Integrals Problem Set', 'Solve problems 1-10 on page 245 of the calculus textbook.', '2026-07-02', 100);

-- Seed Submissions
INSERT INTO submissions (assignment_id, student_id, content, status, score, feedback, submitted_at) VALUES
  (1, 4, 'Terminal calculator code using readline. I support addition, subtraction, division, and multiplication.', 'graded', 95, 'Great job! Handled division by zero correctly.', '2026-06-18 09:00:00'),
  (1, 5, 'Terminal calculator code using standard alert prompts. Fully functional.', 'submitted', NULL, NULL, '2026-06-19 14:30:00');

-- Seed Grades
INSERT INTO grades (student_id, course_id, grade, letter_grade, semester, academic_year) VALUES
  (4, 1, 92.5, 'A', 'Spring', '2025-2026'),
  (5, 2, 78.0, 'B+', 'Spring', '2025-2026'),
  (6, 3, 85.0, 'B', 'Spring', '2025-2026');

-- Seed Attendance
INSERT INTO attendance (student_id, course_id, date, status) VALUES
  (4, 1, '2026-06-10', 'present'),
  (4, 1, '2026-06-12', 'present'),
  (4, 1, '2026-06-14', 'absent'),
  (5, 1, '2026-06-10', 'present'),
  (5, 1, '2026-06-12', 'late'),
  (5, 1, '2026-06-14', 'present'),
  (6, 2, '2026-06-10', 'present'),
  (6, 2, '2026-06-12', 'present');

-- Seed Schedules
INSERT INTO schedules (course_id, day_of_week, start_time, end_time, room) VALUES
  (1, 'Monday', '09:00', '10:30', 'CS Lab 1'),
  (1, 'Wednesday', '09:00', '10:30', 'CS Lab 1'),
  (2, 'Tuesday', '11:00', '12:30', 'Math Hall B'),
  (2, 'Thursday', '11:00', '12:30', 'Math Hall B'),
  (3, 'Monday', '14:00', '15:30', 'Physics Lab A'),
  (3, 'Friday', '14:00', '15:30', 'Physics Lab A');

-- Seed Announcements
INSERT INTO announcements (title, content, author_id, target_role) VALUES
  ('Welcome to Spring Semester 2026!', 'Dear students and faculty, welcome back! Classes officially begin on February 3rd. Please check your schedules and course registrations.', 1, 'all'),
  ('Grading Policy Update', 'Reminder: all assignments must be submitted by 11:59 PM on the due date. Late submissions will incur a 10% penalty per day.', 1, 'all');

-- Seed Requests
INSERT INTO requests (title, description, type, target_role, created_by, priority, due_date) VALUES
  ('Submit semester registration form', 'All students must complete the online registration form before the deadline.', 'document', 'student', 1, 'high', '2026-07-15'),
  ('Upload course syllabus', 'Teachers must upload updated syllabi for all assigned courses this semester.', 'document', 'teacher', 1, 'normal', '2026-07-10');
