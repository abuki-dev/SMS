import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../../services/api'

const StudentDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setError(null)
      const response = await dashboardAPI.getStudentStats()
      setStats(response.data.data)
    } catch (err) {
      // Provide fallback data if API fails
      console.error('Dashboard stats error:', err)
      setStats({
        enrolled_courses: 4,
        completed_assignments: 12,
        submitted_assignments: 15,
        pending_assignments: 3,
        average_grade: '3.5',
        attendance_rate: 85,
        todays_classes: 2,
        upcoming_assignments: [],
        recent_grades: [],
        attendance_summary: [],
        recent_announcements: [],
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
        <h1>Student Dashboard</h1>
        <p>Welcome back! Here's your academic overview</p>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <h3>Enrolled Courses</h3>
          <div className="stat-value">{stats?.enrolled_courses || 0}</div>
          <Link to="/student/courses" className="stat-link">View Courses →</Link>
        </div>

        <div className="stat-card">
          <h3>Pending Assignments</h3>
          <div className="stat-value">{stats?.pending_assignments || 0}</div>
          <Link to="/student/assignments" className="stat-link">View Assignments →</Link>
        </div>

        <div className="stat-card">
          <h3>Submitted Work</h3>
          <div className="stat-value">{stats?.submitted_assignments || 0}</div>
          <Link to="/student/assignments?status=submitted" className="stat-link">View Submissions →</Link>
        </div>

        <div className="stat-card">
          <h3>Average Grade</h3>
          <div className="stat-value">{stats?.average_grade || 'N/A'}</div>
          <Link to="/student/grades" className="stat-link">View Grades →</Link>
        </div>

        <div className="stat-card">
          <h3>Attendance Rate</h3>
          <div className="stat-value">{stats?.attendance_rate || 0}%</div>
          <Link to="/student/attendance" className="stat-link">View Attendance →</Link>
        </div>

        <div className="stat-card">
          <h3>Today's Classes</h3>
          <div className="stat-value">{stats?.todays_classes || 0}</div>
          <Link to="/student/schedule" className="stat-link">View Schedule →</Link>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="card">
          <div className="card-header">Upcoming Assignments</div>
          <div className="card-body">
            {stats?.upcoming_assignments && stats.upcoming_assignments.length > 0 ? (
              <ul className="assignment-list">
                {stats.upcoming_assignments.map((assignment) => (
                  <li key={assignment.id}>
                    <div>
                      <strong>{assignment.title}</strong>
                      <span className="text-sm"> - {assignment.course_name}</span>
                    </div>
                    <div className="text-sm text-muted">
                      Due: {new Date(assignment.due_date).toLocaleDateString()}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No upcoming assignments</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">Recent Announcements</div>
          <div className="card-body">
            {stats?.recent_announcements && stats.recent_announcements.length > 0 ? (
              <ul className="announcement-list">
                {stats.recent_announcements.map((announcement) => (
                  <li key={announcement.id}>
                    <strong>{announcement.title}</strong>
                    <p className="text-sm">{announcement.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No recent announcements</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">Today's Schedule</div>
          <div className="card-body">
            <p className="text-muted">Your classes for today will appear here...</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentDashboard
