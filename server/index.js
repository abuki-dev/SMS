import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import pool from "./db.js";
import { authenticateToken } from "./middleware/auth.js";

// Route imports
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import departmentsRouter from "./routes/departments.js";
import coursesRouter from "./routes/courses.js";
import enrollmentsRouter from "./routes/enrollments.js";
import lessonsRouter from "./routes/lessons.js";
import assignmentsRouter from "./routes/assignments.js";
import submissionsRouter from "./routes/submissions.js";
import gradesRouter from "./routes/grades.js";
import attendanceRouter from "./routes/attendance.js";
import schedulesRouter from "./routes/schedules.js";
import announcementsRouter from "./routes/announcements.js";
import requestsRouter from "./routes/requests.js";
import approvalsRouter from "./routes/approvals.js";
import rolesRouter from "./routes/roles.js";
import studentFeaturesRouter from "./routes/student-features.js";
import teacherFeaturesRouter from "./routes/teacher-features.js";
import dashboardSimpleRouter from "./routes/dashboard-simple.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, "../.env.server") });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:4173",
      "http://127.0.0.1:5173",
    ],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW() as time, version() as pg_version",
    );
    res.json({
      status: "ok",
      db: "connected",
      time: result.rows[0].time,
      pg: result.rows[0].pg_version,
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Dashboard stats endpoint - defined early to avoid route conflicts
app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
  try {
    const { role, id } = req.user;

    if (role === "admin") {
      const [
        users,
        students,
        teachers,
        courses,
        departments,
        enrollments,
        submissions,
        announcements,
      ] = await Promise.all([
        pool.query("SELECT COUNT(*) FROM users"),
        pool.query("SELECT COUNT(*) FROM users WHERE role='student'"),
        pool.query("SELECT COUNT(*) FROM users WHERE role='teacher'"),
        pool.query("SELECT COUNT(*) FROM courses"),
        pool.query("SELECT COUNT(*) FROM departments"),
        pool.query("SELECT COUNT(*) FROM enrollments"),
        pool.query("SELECT COUNT(*) FROM submissions WHERE status='submitted'"),
        pool.query("SELECT COUNT(*) FROM announcements"),
      ]);

      const recentUsers = await pool.query(
        "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5",
      );
      const topCourses = await pool.query(
        `SELECT c.name, c.code, COUNT(e.id) as enrollment_count
         FROM courses c LEFT JOIN enrollments e ON c.id = e.course_id
         GROUP BY c.id, c.name, c.code ORDER BY enrollment_count DESC LIMIT 5`,
      );
      const pendingRequests = await pool
        .query("SELECT COUNT(*) FROM requests WHERE status='pending'")
        .catch(() => ({ rows: [{ count: 0 }] }));

      const totalEnrollments = parseInt(enrollments.rows[0].count);

      return res.json({
        success: true,
        data: {
          total_users: parseInt(users.rows[0].count),
          total_students: parseInt(students.rows[0].count),
          total_teachers: parseInt(teachers.rows[0].count),
          total_courses: parseInt(courses.rows[0].count),
          total_departments: parseInt(departments.rows[0].count),
          total_enrollments: totalEnrollments,
          active_enrollments: totalEnrollments,
          pending_submissions: parseInt(submissions.rows[0].count),
          total_announcements: parseInt(announcements.rows[0].count),
          pending_requests: parseInt(pendingRequests.rows[0].count),
          recent_users: recentUsers.rows,
          top_courses: topCourses.rows,
        },
      });
    }

    if (role === "teacher") {
      const [
        myCourses,
        myStudents,
        pendingGrades,
        upcomingDeadlines,
        activeAssignments,
        publishedLessons,
        todaysClasses,
      ] = await Promise.all([
        pool.query("SELECT COUNT(*) FROM courses WHERE teacher_id=$1", [id]),
        pool.query(
          "SELECT COUNT(DISTINCT e.student_id) FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE c.teacher_id=$1",
          [id],
        ),
        pool.query(
          `SELECT COUNT(*) FROM submissions s JOIN assignments a ON s.assignment_id = a.id JOIN courses c ON a.course_id = c.id WHERE c.teacher_id=$1 AND s.status='submitted'`,
          [id],
        ),
        pool.query(
          `SELECT a.id, a.title, a.due_date, c.name as course_name FROM assignments a JOIN courses c ON a.course_id = c.id WHERE c.teacher_id=$1 AND a.due_date >= CURRENT_DATE ORDER BY a.due_date ASC LIMIT 5`,
          [id],
        ),
        pool.query(
          `SELECT COUNT(*) FROM assignments a JOIN courses c ON a.course_id = c.id WHERE c.teacher_id=$1 AND a.due_date >= CURRENT_DATE`,
          [id],
        ),
        pool.query(
          `SELECT COUNT(*) FROM lessons l JOIN courses c ON l.course_id = c.id WHERE c.teacher_id=$1 AND l.status='published'`,
          [id],
        ),
        pool.query(
          `SELECT COUNT(*) FROM schedules s JOIN courses c ON s.course_id = c.id WHERE c.teacher_id=$1 AND s.day_of_week=$2`,
          [id, new Date().toLocaleDateString("en-US", { weekday: "long" })],
        ),
      ]);

      const recentSubmissions = await pool.query(
        `SELECT s.*, u.name as student_name, a.title as assignment_title
         FROM submissions s JOIN users u ON s.student_id = u.id JOIN assignments a ON s.assignment_id = a.id
         JOIN courses c ON a.course_id = c.id WHERE c.teacher_id=$1 ORDER BY s.submitted_at DESC LIMIT 5`,
        [id],
      );

      const myStudentsCount = parseInt(myStudents.rows[0].count);
      const pendingCount = parseInt(pendingGrades.rows[0].count);

      return res.json({
        success: true,
        data: {
          my_courses: parseInt(myCourses.rows[0].count),
          my_students: myStudentsCount,
          total_students: myStudentsCount,
          pending_grades: pendingCount,
          pending_submissions: pendingCount,
          active_assignments: parseInt(activeAssignments.rows[0].count),
          published_lessons: parseInt(publishedLessons.rows[0].count),
          todays_classes: parseInt(todaysClasses.rows[0].count),
          upcoming_deadlines: upcomingDeadlines.rows,
          recent_submissions: recentSubmissions.rows,
        },
      });
    }

    if (role === "student") {
      const [
        enrolledCourses,
        completedAssignments,
        pendingAssignments,
        avgGrade,
        todaysClasses,
      ] = await Promise.all([
        pool.query("SELECT COUNT(*) FROM enrollments WHERE student_id=$1", [
          id,
        ]),
        pool.query(
          `SELECT COUNT(*) FROM submissions WHERE student_id=$1 AND status='graded'`,
          [id],
        ),
        pool.query(
          `SELECT COUNT(*) FROM assignments a
                   JOIN enrollments e ON a.course_id = e.course_id AND e.student_id=$1
                   WHERE a.due_date >= CURRENT_DATE AND NOT EXISTS
                   (SELECT 1 FROM submissions s WHERE s.assignment_id = a.id AND s.student_id=$1)`,
          [id],
        ),
        pool.query(
          "SELECT AVG(grade) as avg_grade FROM grades WHERE student_id=$1",
          [id],
        ),
        pool.query(
          `SELECT COUNT(*) FROM schedules s
                   JOIN enrollments e ON s.course_id = e.course_id AND e.student_id=$1
                   WHERE s.day_of_week=$2`,
          [id, new Date().toLocaleDateString("en-US", { weekday: "long" })],
        ),
      ]);

      const upcomingAssignments = await pool.query(
        `SELECT a.id, a.title, a.due_date, a.points, c.name as course_name FROM assignments a
         JOIN courses c ON a.course_id = c.id JOIN enrollments e ON a.course_id = e.course_id
         WHERE e.student_id=$1 AND a.due_date >= CURRENT_DATE ORDER BY a.due_date ASC LIMIT 5`,
        [id],
      );
      const recentGrades = await pool.query(
        `SELECT g.grade, g.letter_grade, g.semester, c.name as course_name FROM grades g
         JOIN courses c ON g.course_id = c.id WHERE g.student_id=$1 ORDER BY g.created_at DESC LIMIT 5`,
        [id],
      );
      const attendanceSummary = await pool.query(
        `SELECT status, COUNT(*)::int as count FROM attendance WHERE student_id=$1 GROUP BY status`,
        [id],
      );
      const recentAnnouncements = await pool.query(
        `SELECT id, title, content as body, created_at FROM announcements
         WHERE target_role IN ('all', 'student') ORDER BY created_at DESC LIMIT 5`,
      );

      const totalAtt = attendanceSummary.rows.reduce((s, r) => s + r.count, 0);
      const presentAtt =
        attendanceSummary.rows.find((r) => r.status === "present")?.count || 0;
      const attendanceRate =
        totalAtt > 0 ? Math.round((presentAtt / totalAtt) * 100) : 0;

      const submittedCount = await pool.query(
        `SELECT COUNT(*) FROM submissions WHERE student_id=$1`,
        [id],
      );

      return res.json({
        success: true,
        data: {
          enrolled_courses: parseInt(enrolledCourses.rows[0].count),
          completed_assignments: parseInt(completedAssignments.rows[0].count),
          submitted_assignments: parseInt(submittedCount.rows[0].count),
          pending_assignments: parseInt(pendingAssignments.rows[0].count),
          average_grade: avgGrade.rows[0].avg_grade
            ? parseFloat(avgGrade.rows[0].avg_grade).toFixed(1)
            : null,
          attendance_rate: attendanceRate,
          todays_classes: parseInt(todaysClasses.rows[0].count),
          upcoming_assignments: upcomingAssignments.rows,
          recent_grades: recentGrades.rows,
          attendance_summary: attendanceSummary.rows,
          recent_announcements: recentAnnouncements.rows,
        },
      });
    }

    res.status(400).json({ success: false, message: "Unknown role" });
  } catch (err) {
    console.error("[dashboard/stats]", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mount Routes
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/departments", departmentsRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/enrollments", enrollmentsRouter);
app.use("/api/lessons", lessonsRouter);
app.use("/api/assignments", assignmentsRouter);
app.use("/api/submissions", submissionsRouter);
app.use("/api/grades", gradesRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/schedules", schedulesRouter);
app.use("/api/announcements", announcementsRouter);
app.use("/api/requests", requestsRouter);
app.use("/api/approvals", approvalsRouter);
app.use("/api/roles", rolesRouter);
app.use("/api/student", studentFeaturesRouter);
app.use("/api/teacher", teacherFeaturesRouter);
app.use("/api/dashboard-simple", dashboardSimpleRouter);

// Global error handler
app.use((err, req, res, next) => {
  console.error("[Error]", err.stack);
  res
    .status(500)
    .json({ success: false, message: err.message || "Internal server error" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`,
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 SMS API Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health\n`);
});
