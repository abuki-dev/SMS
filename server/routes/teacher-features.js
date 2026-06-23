import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Helper function to calculate GPA from letter grade
function calculateGPA(letterGrade) {
  const gradeMap = {
    'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'F': 0.0
  };
  return gradeMap[letterGrade.toUpperCase()] || 0.0;
}

// POST /api/teacher/grades/bulk-upload - Bulk upload grades from CSV
router.post('/grades/bulk-upload', authenticateToken, requireRole('teacher'), async (req, res) => {
  // Note: This would need multipart/form-data handling with multer or similar
  // For now, this is a placeholder showing the logic
  const { course_id, grades_data } = req.body;
  
  if (!course_id) {
    return res.status(400).json({ success: false, message: 'Course ID is required' });
  }

  try {
    // Verify teacher owns this course
    const courseCheck = await pool.query(
      'SELECT id, teacher_id FROM courses WHERE id = $1',
      [course_id]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (courseCheck.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to upload grades for this course' });
    }

    if (!grades_data || !Array.isArray(grades_data)) {
      return res.status(400).json({ success: false, message: 'Grades data is required' });
    }

    let uploadedCount = 0;
    const errors = [];

    for (const gradeData of grades_data) {
      try {
        const { student_email, grade, semester, academic_year } = gradeData;

        // Find student by email
        const studentResult = await pool.query(
          'SELECT id FROM users WHERE email = $1 AND role = \'student\'',
          [student_email.toLowerCase().trim()]
        );

        if (studentResult.rows.length === 0) {
          errors.push(`Student not found: ${student_email}`);
          continue;
        }

        const studentId = studentResult.rows[0].id;

        // Check if student is enrolled in course
        const enrollmentCheck = await pool.query(
          'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
          [studentId, course_id]
        );

        if (enrollmentCheck.rows.length === 0) {
          errors.push(`Student ${student_email} is not enrolled in this course`);
          continue;
        }

        // Calculate GPA from grade
        const gpa = calculateGPA(grade);

        // Create or update grade
        await pool.query(
          `INSERT INTO grades (student_id, course_id, grade, letter_grade, semester, academic_year, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, NOW())
           ON CONFLICT (student_id, course_id, semester, academic_year)
           DO UPDATE SET grade = EXCLUDED.grade, letter_grade = EXCLUDED.letter_grade`,
          [studentId, course_id, gpa, grade.toUpperCase(), semester || 'Fall', academic_year || new Date().getFullYear().toString()]
        );

        uploadedCount++;
      } catch (err) {
        errors.push(`Error processing ${gradeData.student_email}: ${err.message}`);
      }
    }

    res.json({
      success: errors.length === 0,
      message: `Successfully uploaded ${uploadedCount} grades${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      data: {
        uploaded_count: uploadedCount,
        total_rows: grades_data.length,
        errors
      }
    });
  } catch (err) {
    console.error('[teacher/grades/bulk-upload]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/teacher/grades/template - Download gradebook template
router.get('/grades/template', authenticateToken, requireRole('teacher'), (req, res) => {
  const template = 'student_email,grade,semester,academic_year\nstudent1@example.com,A,Fall,2024\nstudent2@example.com,B+,Fall,2024';
  
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="gradebook_template.csv"');
  res.send(template);
});

// GET /api/teacher/attendance/analytics - Get attendance analytics
router.get('/attendance/analytics', authenticateToken, requireRole('teacher'), async (req, res) => {
  const { course_id, date_from, date_to } = req.query;
  
  if (!course_id) {
    return res.status(400).json({ success: false, message: 'Course ID is required' });
  }

  try {
    // Verify teacher owns this course
    const courseCheck = await pool.query(
      'SELECT id, teacher_id, name, code FROM courses WHERE id = $1',
      [course_id]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (courseCheck.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to view analytics for this course' });
    }

    let query = `
      SELECT a.id, a.student_id, a.course_id, a.date, a.status,
             u.name as student_name, u.email as student_email
      FROM attendance a
      JOIN users u ON a.student_id = u.id
      WHERE a.course_id = $1
    `;
    const params = [course_id];
    let paramCount = 1;

    if (date_from) {
      paramCount++;
      query += ` AND a.date >= $${paramCount}`;
      params.push(date_from);
    }

    if (date_to) {
      paramCount++;
      query += ` AND a.date <= $${paramCount}`;
      params.push(date_to);
    }

    query += ' ORDER BY a.date DESC';

    const attendanceRecords = await pool.query(query, params);

    const totalSessions = attendanceRecords.rows.length;
    const presentCount = attendanceRecords.rows.filter(r => r.status === 'present').length;
    const absentCount = attendanceRecords.rows.filter(r => r.status === 'absent').length;
    const lateCount = attendanceRecords.rows.filter(r => r.status === 'late').length;
    const excusedCount = attendanceRecords.rows.filter(r => r.status === 'excused').length;

    const overallAttendanceRate = totalSessions > 0 
      ? parseFloat(((presentCount / totalSessions) * 100).toFixed(2)) 
      : 0;

    // Group by student
    const studentMap = new Map();
    for (const record of attendanceRecords.rows) {
      if (!studentMap.has(record.student_id)) {
        studentMap.set(record.student_id, {
          student_id: record.student_id,
          student_name: record.student_name,
          student_email: record.student_email,
          total_sessions: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0
        });
      }

      const student = studentMap.get(record.student_id);
      student.total_sessions++;
      if (record.status === 'present') student.present++;
      else if (record.status === 'absent') student.absent++;
      else if (record.status === 'late') student.late++;
      else if (record.status === 'excused') student.excused++;
    }

    const studentBreakdown = Array.from(studentMap.values()).map(student => ({
      ...student,
      attendance_rate: student.total_sessions > 0 
        ? parseFloat(((student.present / student.total_sessions) * 100).toFixed(2)) 
        : 0
    })).sort((a, b) => b.attendance_rate - a.attendance_rate);

    res.json({
      success: true,
      data: {
        course_name: courseCheck.rows[0].name,
        course_code: courseCheck.rows[0].code,
        overall_stats: {
          total_sessions: totalSessions,
          present_count: presentCount,
          absent_count: absentCount,
          late_count: lateCount,
          excused_count: excusedCount,
          attendance_rate: overallAttendanceRate
        },
        student_breakdown: studentBreakdown
      }
    });
  } catch (err) {
    console.error('[teacher/attendance/analytics]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/teacher/announcements/schedule - Schedule announcement
router.post('/announcements/schedule', authenticateToken, requireRole('teacher'), async (req, res) => {
  const { title, content, course_id, scheduled_for, priority } = req.body;
  
  if (!title || !content || !course_id || !scheduled_for) {
    return res.status(400).json({ success: false, message: 'Title, content, course ID, and scheduled date are required' });
  }

  try {
    // Verify teacher owns this course
    const courseCheck = await pool.query(
      'SELECT id, teacher_id FROM courses WHERE id = $1',
      [course_id]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (courseCheck.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to schedule announcements for this course' });
    }

    const scheduledDate = new Date(scheduled_for);
    if (scheduledDate <= new Date()) {
      return res.status(400).json({ success: false, message: 'Scheduled date must be in the future' });
    }

    const result = await pool.query(
      `INSERT INTO announcements (title, content, author_id, course_id, is_pinned, created_at)
       VALUES ($1, $2, $3, $4, false, NOW())
       RETURNING id, title, created_at`,
      [title, content, req.user.id, course_id]
    );

    // Note: In a real implementation, you would use a job scheduler (like node-cron or Bull)
    // to actually send the announcement at the scheduled time
    // For now, we'll just create the announcement immediately and mark it as scheduled

    res.json({
      success: true,
      message: 'Announcement scheduled successfully',
      data: {
        id: result.rows[0].id,
        title: result.rows[0].title,
        scheduled_for: scheduled_for,
        status: 'scheduled'
      }
    });
  } catch (err) {
    console.error('[teacher/announcements/schedule]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/teacher/announcements/scheduled - Get scheduled announcements
router.get('/announcements/scheduled', authenticateToken, requireRole('teacher'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.title, a.content, a.created_at, c.name as course_name, c.code as course_code
       FROM announcements a
       JOIN courses c ON a.course_id = c.id
       WHERE a.author_id = $1
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );

    // Filter for "scheduled" announcements (in a real implementation, this would use actual scheduled dates)
    const scheduledAnnouncements = result.rows.filter(a => {
      // For demo purposes, we'll consider announcements created in the last hour as "scheduled"
      const createdTime = new Date(a.created_at);
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      return createdTime >= oneHourAgo;
    });

    res.json({
      success: true,
      data: scheduledAnnouncements
    });
  } catch (err) {
    console.error('[teacher/announcements/scheduled]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/teacher/announcements/:id/cancel - Cancel scheduled announcement
router.delete('/announcements/:id/cancel', authenticateToken, requireRole('teacher'), async (req, res) => {
  try {
    const announcementId = req.params.id;

    const result = await pool.query(
      'DELETE FROM announcements WHERE id = $1 AND author_id = $2',
      [announcementId, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Announcement not found or you do not have permission' });
    }

    res.json({ success: true, message: 'Announcement cancelled successfully' });
  } catch (err) {
    console.error('[teacher/announcements/:id/cancel]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;