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
  return gradeMap[letterGrade] || 0.0;
}

// Helper function to convert GPA to letter grade
function convertGPAToLetter(gpa) {
  if (gpa >= 4.0) return 'A';
  if (gpa >= 3.7) return 'A-';
  if (gpa >= 3.3) return 'B+';
  if (gpa >= 3.0) return 'B';
  if (gpa >= 2.7) return 'B-';
  if (gpa >= 2.3) return 'C+';
  if (gpa >= 2.0) return 'C';
  if (gpa >= 1.7) return 'C-';
  if (gpa >= 1.3) return 'D+';
  if (gpa >= 1.0) return 'D';
  return 'F';
}

// Helper function to get academic standing
function getAcademicStanding(gpa) {
  if (gpa >= 3.5) return 'Dean\'s List';
  if (gpa >= 3.0) return 'Good Standing';
  if (gpa >= 2.0) return 'Satisfactory';
  if (gpa >= 1.0) return 'Probation';
  return 'Academic Warning';
}

// GET /api/student/gpa - Calculate GPA for a student
router.get('/gpa', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const studentId = req.user.id;

    const gradesResult = await pool.query(
      `SELECT g.id, g.grade, g.letter_grade, g.semester, g.academic_year, 
              c.name as course_name, c.code as course_code, c.credits
       FROM grades g
       JOIN courses c ON g.course_id = c.id
       WHERE g.student_id = $1
       ORDER BY g.academic_year DESC, g.semester DESC`,
      [studentId]
    );

    if (gradesResult.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          gpa: 0.0,
          total_courses: 0,
          total_credits: 0,
          grades: [],
          message: 'No grades found for this student.'
        }
      });
    }

    let totalCredits = 0;
    let totalGradePoints = 0;
    const gradeBreakdown = [];

    for (const grade of gradesResult.rows) {
      const credits = grade.credits || 3;
      const gradePoints = calculateGPA(grade.letter_grade) * credits;
      
      totalCredits += credits;
      totalGradePoints += gradePoints;

      gradeBreakdown.push({
        course: grade.course_name,
        course_code: grade.course_code,
        grade: grade.grade,
        letter_grade: grade.letter_grade,
        gpa: calculateGPA(grade.letter_grade),
        credits: credits,
        grade_points: gradePoints,
        semester: grade.semester,
        academic_year: grade.academic_year
      });
    }

    const cumulativeGPA = totalCredits > 0 ? parseFloat((totalGradePoints / totalCredits).toFixed(2)) : 0.0;

    res.json({
      success: true,
      data: {
        gpa: cumulativeGPA,
        total_courses: gradesResult.rows.length,
        total_credits: totalCredits,
        total_grade_points: parseFloat(totalGradePoints.toFixed(2)),
        grades: gradeBreakdown,
        letter_grade: convertGPAToLetter(cumulativeGPA),
        academic_standing: getAcademicStanding(cumulativeGPA)
      }
    });
  } catch (err) {
    console.error('[student/gpa]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/student/course-progress - Get course progress
router.get('/course-progress', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const studentId = req.user.id;

    const enrollmentsResult = await pool.query(
      `SELECT e.id, e.enroll_date,
              c.id as course_id, c.name as course_name, c.code as course_code, c.credits
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.student_id = $1`,
      [studentId]
    );

    const courses = [];
    let totalProgress = 0;

    for (const enrollment of enrollmentsResult.rows) {
      const assignmentsResult = await pool.query(
        'SELECT COUNT(*) as total FROM assignments WHERE course_id = $1',
        [enrollment.course_id]
      );

      const submissionsResult = await pool.query(
        `SELECT COUNT(*) as submitted 
         FROM submissions s
         JOIN assignments a ON s.assignment_id = a.id
         WHERE s.student_id = $1 AND a.course_id = $2`,
        [studentId, enrollment.course_id]
      );

      const totalAssignments = parseInt(assignmentsResult.rows[0].total);
      const submittedAssignments = parseInt(submissionsResult.rows[0].submitted);
      const progressPercentage = totalAssignments > 0 
        ? parseFloat(((submittedAssignments / totalAssignments) * 100).toFixed(2))
        : 0;

      totalProgress += progressPercentage;

      courses.push({
        course_id: enrollment.course_id,
        course_name: enrollment.course_name,
        course_code: enrollment.course_code,
        credits: enrollment.credits || 3,
        enrollment_status: enrollment.status,
        total_assignments: totalAssignments,
        submitted_assignments: submittedAssignments,
        progress_percentage: progressPercentage,
        enrollment_date: enrollment.enroll_date
      });
    }

    const overallProgress = courses.length > 0 ? parseFloat((totalProgress / courses.length).toFixed(2)) : 0;

    res.json({
      success: true,
      data: {
        courses,
        overall_progress: overallProgress
      }
    });
  } catch (err) {
    console.error('[student/course-progress]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/student/assignment-reminders - Get assignment deadline reminders
router.get('/assignment-reminders', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const studentId = req.user.id;

    // Get enrolled course IDs
    const enrolledCoursesResult = await pool.query(
      'SELECT course_id FROM enrollments WHERE student_id = $1',
      [studentId]
    );

    if (enrolledCoursesResult.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          upcoming_assignments: [],
          total_count: 0
        }
      });
    }

    const courseIds = enrolledCoursesResult.rows.map(r => r.course_id);

    // Get assignments due in the next 7 days
    const assignmentsResult = await pool.query(
      `SELECT a.id, a.title, a.description, a.due_date, a.points,
              c.name as course_name, c.code as course_code
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       WHERE a.course_id = ANY($1)
       AND a.due_date >= NOW()
       AND a.due_date <= NOW() + INTERVAL '7 days'
       ORDER BY a.due_date ASC`,
      [courseIds]
    );

    const upcomingAssignments = [];

    for (const assignment of assignmentsResult.rows) {
      const submitted = await pool.query(
        'SELECT id FROM submissions WHERE assignment_id = $1 AND student_id = $2',
        [assignment.id, studentId]
      );

      const dueDate = new Date(assignment.due_date);
      const now = new Date();
      const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));

      let priority = 'low';
      if (daysUntilDue <= 1) priority = 'critical';
      else if (daysUntilDue <= 3) priority = 'high';
      else if (daysUntilDue <= 5) priority = 'medium';

      upcomingAssignments.push({
        id: assignment.id,
        title: assignment.title,
        description: assignment.description,
        course_name: assignment.course_name,
        course_code: assignment.course_code,
        due_date: assignment.due_date,
        days_until_due: daysUntilDue,
        is_submitted: submitted.rows.length > 0,
        priority
      });
    }

    res.json({
      success: true,
      data: {
        upcoming_assignments: upcomingAssignments,
        total_count: upcomingAssignments.length
      }
    });
  } catch (err) {
    console.error('[student/assignment-reminders]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/student/notifications - Get notification bell data
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const notificationsResult = await pool.query(
      `SELECT id, type, title, message, data, created_at
       FROM notifications
       WHERE user_id = $1 AND is_read = false
       AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY created_at DESC
       LIMIT 10`,
      [userId]
    );

    const unreadCountResult = await pool.query(
      `SELECT COUNT(*) as count
       FROM notifications
       WHERE user_id = $1 AND is_read = false
       AND (expires_at IS NULL OR expires_at > NOW())`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        notifications: notificationsResult.rows,
        unread_count: parseInt(unreadCountResult.rows[0].count)
      }
    });
  } catch (err) {
    console.error('[student/notifications]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/student/notifications/:id/read - Mark notification as read
router.put('/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const notificationId = req.params.id;
    const userId = req.user.id;

    const result = await pool.query(
      'UPDATE notifications SET is_read = true, read_at = NOW() WHERE id = $1 AND user_id = $2',
      [notificationId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    console.error('[student/notifications/:id/read]', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;