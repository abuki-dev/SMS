/**
 * SMS API Client — Express + PostgreSQL backend at /api
 */

import axios from 'axios';

const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('sms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const path = window.location.pathname;
      if (!path.startsWith('/login') && !path.startsWith('/register')) {
        localStorage.removeItem('sms_token');
        localStorage.removeItem('sms_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/** Return full axios response so pages can use res.data.data consistently */
const unwrap = (promise) => promise;

/** Extract payload from API response */
export const getData = (res) => res?.data?.data ?? res?.data ?? res;

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) => unwrap(http.post('/auth/login', { email, password })),
  register: (data) => unwrap(http.post('/auth/register', data)),
  me: () => unwrap(http.post('/auth/me')),
  getProfile: () => unwrap(http.get('/auth/profile')),
  changePassword: (data) => unwrap(http.post('/auth/change-password', data)),
  forgotPassword: (email) => unwrap(http.post('/auth/forgot-password', { email })),
  resetPassword: (data) => unwrap(http.post('/auth/reset-password', data)),
  enable2FA: () => unwrap(http.post('/auth/2fa/enable')),
  disable2FA: () => unwrap(http.post('/auth/2fa/disable')),
  verify2FA: (code) => unwrap(http.post('/auth/2fa/verify', { code })),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersAPI = {
  getAll: (params = {}) => unwrap(http.get('/users', { params })),
  getById: (id) => unwrap(http.get(`/users/${id}`)),
  create: (data) => unwrap(http.post('/users', data)),
  update: (id, data) => unwrap(http.put(`/users/${id}`, data)),
  updateProfile: (data) => unwrap(http.put('/auth/profile', data)),
  delete: (id) => unwrap(http.delete(`/users/${id}`)),
};

// ─── Departments ─────────────────────────────────────────────────────────────
export const departmentsAPI = {
  getAll: () => unwrap(http.get('/departments')),
  getById: (id) => unwrap(http.get(`/departments/${id}`)),
  create: (data) => unwrap(http.post('/departments', data)),
  update: (id, data) => unwrap(http.put(`/departments/${id}`, data)),
  delete: (id) => unwrap(http.delete(`/departments/${id}`)),
};

// ─── Courses ─────────────────────────────────────────────────────────────────
export const coursesAPI = {
  getAll: (params = {}) => unwrap(http.get('/courses', { params })),
  getById: (id) => unwrap(http.get(`/courses/${id}`)),
  getMyCourses: () => unwrap(http.get('/courses')),
  getEnrolledCourses: () => unwrap(http.get('/courses')),
  create: (data) => unwrap(http.post('/courses', data)),
  update: (id, data) => unwrap(http.put(`/courses/${id}`, data)),
  delete: (id) => unwrap(http.delete(`/courses/${id}`)),
};

// ─── Enrollments ─────────────────────────────────────────────────────────────
export const enrollmentsAPI = {
  getAll: (params = {}) => unwrap(http.get('/enrollments', { params })),
  getStudents: (courseId) => unwrap(http.get(`/enrollments/course/${courseId}/students`)),
  enrollStudent: (data) => unwrap(http.post('/enrollments', data)),
  create: (data) => unwrap(http.post('/enrollments', data)),
  delete: (id) => unwrap(http.delete(`/enrollments/${id}`)),
};

// ─── Lessons ─────────────────────────────────────────────────────────────────
export const lessonsAPI = {
  getAll: (params = {}) => unwrap(http.get('/lessons', { params })),
  getById: (id) => unwrap(http.get(`/lessons/${id}`)),
  getByCourse: (courseId) => unwrap(http.get('/lessons', { params: { course_id: courseId } })),
  create: (data) => unwrap(http.post('/lessons', data)),
  update: (id, data) => unwrap(http.put(`/lessons/${id}`, data)),
  publish: (id) => unwrap(http.put(`/lessons/${id}`, { status: 'published' })),
  unpublish: (id) => unwrap(http.put(`/lessons/${id}`, { status: 'draft' })),
  delete: (id) => unwrap(http.delete(`/lessons/${id}`)),
};

// ─── Assignments ─────────────────────────────────────────────────────────────
export const assignmentsAPI = {
  getAll: (params = {}) => unwrap(http.get('/assignments', { params })),
  getById: (id) => unwrap(http.get(`/assignments/${id}`)),
  getByCourse: (courseId) => unwrap(http.get('/assignments', { params: { course_id: courseId } })),
  getMyAssignments: () => unwrap(http.get('/assignments')),
  create: (data) => unwrap(http.post('/assignments', data)),
  update: (id, data) => unwrap(http.put(`/assignments/${id}`, data)),
  delete: (id) => unwrap(http.delete(`/assignments/${id}`)),
};

// ─── Submissions ─────────────────────────────────────────────────────────────
export const submissionsAPI = {
  getAll: (params = {}) => unwrap(http.get('/submissions', { params })),
  getSubmissions: (assignmentId) => unwrap(http.get('/submissions', { params: { assignment_id: assignmentId } })),
  getById: (id) => unwrap(http.get(`/submissions/${id}`)),
  submit: (assignmentId, data) => unwrap(http.post('/submissions', { assignment_id: assignmentId, ...data })),
  grade: (id, data) => unwrap(http.put(`/submissions/${id}/grade`, data)),
  delete: (id) => unwrap(http.delete(`/submissions/${id}`)),
};

// ─── Grades ──────────────────────────────────────────────────────────────────
export const gradesAPI = {
  getAll: (params = {}) => unwrap(http.get('/grades', { params })),
  getByCourse: (courseId) => unwrap(http.get('/grades', { params: { course_id: courseId } })),
  getMyGrades: () => unwrap(http.get('/grades')),
  create: (data) => unwrap(http.post('/grades', data)),
  record: (data) => unwrap(http.post('/grades', data)),
  update: (id, data) => unwrap(http.put(`/grades/${id}`, data)),
  publish: (id) => unwrap(http.put(`/grades/${id}`, { published: true })),
  delete: (id) => unwrap(http.delete(`/grades/${id}`)),
};

// ─── Attendance ──────────────────────────────────────────────────────────────
export const attendanceAPI = {
  getAll: (params = {}) => unwrap(http.get('/attendance', { params })),
  getMyAttendance: () => unwrap(http.get('/attendance')),
  getByCourse: (courseId) => unwrap(http.get('/attendance', { params: { course_id: courseId } })),
  getSessions: (params = {}) => unwrap(http.get('/attendance/sessions', { params })),
  createSession: (data) => unwrap(http.post('/attendance/sessions', data)),
  record: (data) => unwrap(http.post('/attendance', data)),
  bulkRecord: (records) => unwrap(http.post('/attendance/bulk', { records })),
  bulkMark: (data) => unwrap(http.post('/attendance/sessions/bulk', data)),
  update: (id, data) => unwrap(http.put(`/attendance/${id}`, data)),
};

// ─── Schedules ───────────────────────────────────────────────────────────────
export const schedulesAPI = {
  getAll: (params = {}) => unwrap(http.get('/schedules', { params })),
  getMySchedule: () => unwrap(http.get('/schedules')),
  create: (data) => unwrap(http.post('/schedules', data)),
  update: (id, data) => unwrap(http.put(`/schedules/${id}`, data)),
  delete: (id) => unwrap(http.delete(`/schedules/${id}`)),
};

// ─── Announcements ───────────────────────────────────────────────────────────
export const announcementsAPI = {
  getAll: () => unwrap(http.get('/announcements')),
  create: (data) => unwrap(http.post('/announcements', data)),
  update: (id, data) => unwrap(http.put(`/announcements/${id}`, data)),
  pin: (id) => unwrap(http.put(`/announcements/${id}/pin`)),
  unpin: (id) => unwrap(http.put(`/announcements/${id}/unpin`)),
  delete: (id) => unwrap(http.delete(`/announcements/${id}`)),
};

// ─── Requests (admin → student/teacher) ──────────────────────────────────────
export const requestsAPI = {
  getAll: (params = {}) => unwrap(http.get('/requests', { params })),
  getById: (id) => unwrap(http.get(`/requests/${id}`)),
  create: (data) => unwrap(http.post('/requests', data)),
  respond: (id, data) => unwrap(http.put(`/requests/${id}/respond`, data)),
  updateStatus: (id, status) => unwrap(http.put(`/requests/${id}`, { status })),
  delete: (id) => unwrap(http.delete(`/requests/${id}`)),
};

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getStats: () => unwrap(http.get('/dashboard/stats')),
  getAdminStats: () => unwrap(http.get('/dashboard/stats')),
  getTeacherStats: () => unwrap(http.get('/dashboard/stats')),
  getStudentStats: () => unwrap(http.get('/dashboard/stats')),
};

export const healthCheck = () => unwrap(http.get('/health'));

export default http;
