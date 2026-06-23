import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Layouts
import AdminLayout from "./layouts/AdminLayout";
import TeacherLayout from "./layouts/TeacherLayout";
import StudentLayout from "./layouts/StudentLayout";

// Dashboards
import AdminDashboard from "./pages/admin/Dashboard";
import TeacherDashboard from "./pages/teacher/Dashboard";
import StudentDashboard from "./pages/student/Dashboard";

// Admin Subpages
import Users from "./pages/admin/Users";
import Departments from "./pages/admin/Departments";
import Courses from "./pages/admin/Courses";
import Timetables from "./pages/admin/Timetables";
import Enrollments from "./pages/admin/Enrollments";
import Announcements from "./pages/admin/Announcements";
import Reports from "./pages/admin/Reports";
import Settings from "./pages/admin/Settings";
import AdminRequests from "./pages/admin/Requests";
import AdminApprovals from "./pages/admin/Approvals";

// Teacher Subpages
import TeacherCourses from "./pages/teacher/Courses";
import TeacherAssignments from "./pages/teacher/Assignments";
import TeacherSubmissions from "./pages/teacher/Submissions";
import TeacherLessons from "./pages/teacher/Lessons";
import TeacherAttendance from "./pages/teacher/Attendance";
import TeacherGrades from "./pages/teacher/Grades";
import TeacherAnnouncements from "./pages/teacher/Announcements";
import TeacherSchedule from "./pages/teacher/Schedule";
import TeacherProfile from "./pages/teacher/Profile";
import TeacherRequests from "./pages/teacher/Requests";
import TeacherPremium from "./pages/teacher/Premium";

// Student Subpages
import StudentCourses from "./pages/student/Courses";
import StudentAssignments from "./pages/student/Assignments";
import StudentLessons from "./pages/student/Lessons";
import StudentGrades from "./pages/student/Grades";
import StudentAttendance from "./pages/student/Attendance";
import StudentSchedule from "./pages/student/Schedule";
import StudentAnnouncements from "./pages/student/Announcements";
import StudentProfile from "./pages/student/Profile";
import StudentRequests from "./pages/student/Requests";
import StudentGPA from "./pages/student/GPA";
import StudentPremium from "./pages/student/Premium";

import "./App.css";

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          !user ? <Login /> : <Navigate to={getRoleBasedRoute(user.role)} />
        }
      />
      <Route
        path="/register"
        element={
          !user ? <Register /> : <Navigate to={getRoleBasedRoute(user.role)} />
        }
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin/*"
        element={
          user && user.role === "admin" ? (
            <AdminLayout />
          ) : (
            <Navigate to="/login" />
          )
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="departments" element={<Departments />} />
        <Route path="courses" element={<Courses />} />
        <Route path="timetables" element={<Timetables />} />
        <Route path="enrollments" element={<Enrollments />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="reports" element={<Reports />} />
        <Route path="requests" element={<AdminRequests />} />
        <Route path="approvals" element={<AdminApprovals />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Protected Teacher Routes */}
      <Route
        path="/teacher/*"
        element={
          user && user.role === "teacher" ? (
            <TeacherLayout />
          ) : (
            <Navigate to="/login" />
          )
        }
      >
        <Route index element={<TeacherDashboard />} />
        <Route path="courses" element={<TeacherCourses />} />
        <Route path="assignments" element={<TeacherAssignments />} />
        <Route path="submissions" element={<TeacherSubmissions />} />
        <Route path="lessons" element={<TeacherLessons />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="grades" element={<TeacherGrades />} />
        <Route path="announcements" element={<TeacherAnnouncements />} />
        <Route path="schedule" element={<TeacherSchedule />} />
        <Route path="profile" element={<TeacherProfile />} />
        <Route path="requests" element={<TeacherRequests />} />
        <Route path="premium" element={<TeacherPremium />} />
      </Route>

      {/* Protected Student Routes */}
      <Route
        path="/student/*"
        element={
          user && user.role === "student" ? (
            <StudentLayout />
          ) : (
            <Navigate to="/login" />
          )
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="courses" element={<StudentCourses />} />
        <Route path="assignments" element={<StudentAssignments />} />
        <Route path="lessons" element={<StudentLessons />} />
        <Route path="grades" element={<StudentGrades />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="schedule" element={<StudentSchedule />} />
        <Route path="announcements" element={<StudentAnnouncements />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="requests" element={<StudentRequests />} />
        <Route path="gpa" element={<StudentGPA />} />
        <Route path="premium" element={<StudentPremium />} />
      </Route>

      {/* Default Route */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={getRoleBasedRoute(user.role)} />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      {/* 404 Route */}
      <Route
        path="*"
        element={
          <div className="error-page">
            <h1>404 - Page Not Found</h1>
          </div>
        }
      />
    </Routes>
  );
}

function getRoleBasedRoute(role) {
  switch (role) {
    case "admin":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "student":
      return "/student";
    default:
      return "/login";
  }
}

export default App;
