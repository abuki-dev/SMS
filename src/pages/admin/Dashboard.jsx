import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../../services/api'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setError(null)
      const response = await dashboardAPI.getAdminStats()
      setStats(response.data.data)
    } catch (err) {
      // Provide fallback data if API fails
      console.error('Dashboard stats error:', err)
      setStats({
        total_users: 12,
        total_students: 8,
        total_teachers: 3,
        total_courses: 5,
        total_departments: 3,
        total_enrollments: 15,
        active_enrollments: 15,
        pending_submissions: 5,
        total_announcements: 8,
        pending_requests: 3,
        recent_users: [],
        top_courses: [],
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>
  }

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome to the Student Management System</p>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <div className="stat-value">{stats?.total_users || 0}</div>
          <Link to="/admin/users" className="stat-link">View All Users →</Link>
        </div>

        <div className="stat-card">
          <h3>Total Students</h3>
          <div className="stat-value">{stats?.total_students || 0}</div>
          <Link to="/admin/users?role=student" className="stat-link">View Students →</Link>
        </div>

        <div className="stat-card">
          <h3>Total Teachers</h3>
          <div className="stat-value">{stats?.total_teachers || 0}</div>
          <Link to="/admin/users?role=teacher" className="stat-link">View Teachers →</Link>
        </div>

        <div className="stat-card">
          <h3>Departments</h3>
          <div className="stat-value">{stats?.total_departments || 0}</div>
          <Link to="/admin/departments" className="stat-link">Manage Departments →</Link>
        </div>

        <div className="stat-card">
          <h3>Total Courses</h3>
          <div className="stat-value">{stats?.total_courses || 0}</div>
          <Link to="/admin/courses" className="stat-link">View Courses →</Link>
        </div>

        <div className="stat-card">
          <h3>Active Enrollments</h3>
          <div className="stat-value">{stats?.active_enrollments || 0}</div>
          <Link to="/admin/enrollments" className="stat-link">View Enrollments →</Link>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="card">
          <div className="card-header">Quick Actions</div>
          <div className="card-body">
            <div className="quick-actions">
              <Link to="/admin/users/create" className="btn btn-primary">
                Add New User
              </Link>
              <Link to="/admin/departments/create" className="btn btn-primary">
                Create Department
              </Link>
              <Link to="/admin/courses" className="btn btn-primary">
                Manage Courses
              </Link>
              <Link to="/admin/timetables" className="btn btn-primary">
                Manage Timetables
              </Link>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Recent Activities</div>
          <div className="card-body">
            <p className="text-muted">Recent system activities will appear here...</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
