import { useState, useEffect } from 'react';

const StudentPremium = () => {
  const [assignmentReminders, setAssignmentReminders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [courseProgress, setCourseProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('reminders');

  useEffect(() => {
    loadPremiumData();
  }, []);

  const loadPremiumData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [remindersRes, notificationsRes, progressRes] = await Promise.all([
        fetch('/api/student/assignment-reminders', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('sms_token')}` },
        }),
        fetch('/api/student/notifications', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('sms_token')}` },
        }),
        fetch('/api/student/course-progress', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('sms_token')}` },
        }),
      ]);

      const remindersData = await remindersRes.json();
      const notificationsData = await notificationsRes.json();
      const progressData = await progressRes.json();

      setAssignmentReminders(remindersData.data?.upcoming_assignments || []);
      setNotifications(notificationsData.data?.notifications || []);
      setCourseProgress(progressData.data?.courses || []);
    } catch (err) {
      setError('Failed to load premium features.');
    } finally {
      setLoading(false);
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      await fetch(`/api/student/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('sms_token')}` },
      });
      loadPremiumData();
    } catch (err) {
      setError('Failed to mark notification as read.');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading premium features...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Student Premium Features</h1>
          <p>Assignment reminders, course progress, and notifications</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'reminders' ? 'active' : ''}`}
          onClick={() => setActiveTab('reminders')}
        >
          📅 Assignment Reminders
        </button>
        <button
          className={`tab ${activeTab === 'progress' ? 'active' : ''}`}
          onClick={() => setActiveTab('progress')}
        >
          📊 Course Progress
        </button>
        <button
          className={`tab ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          🔔 Notifications
        </button>
      </div>

      {activeTab === 'reminders' && (
        <div>
          <div className="table-container">
            <h3>Upcoming Assignment Deadlines ({assignmentReminders.length})</h3>
            {assignmentReminders.length === 0 ? (
              <div className="alert alert-info">No upcoming assignments in the next 7 days.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Course</th>
                    <th>Due Date</th>
                    <th>Days Until Due</th>
                    <th>Status</th>
                    <th>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {assignmentReminders.map((assignment) => (
                    <tr key={assignment.id}>
                      <td>
                        <strong>{assignment.title}</strong>
                      </td>
                      <td>{assignment.course_code}</td>
                      <td>{new Date(assignment.due_date).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge-${assignment.days_until_due <= 1 ? 'danger' : assignment.days_until_due <= 3 ? 'warning' : 'primary'}`}>
                          {assignment.days_until_due} days
                        </span>
                      </td>
                      <td>
                        {assignment.is_submitted ? (
                          <span className="badge badge-success">Submitted</span>
                        ) : (
                          <span className="badge badge-warning">Pending</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${assignment.priority === 'critical' ? 'danger' : assignment.priority === 'high' ? 'warning' : assignment.priority === 'medium' ? 'primary' : 'secondary'}`}>
                          {assignment.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'progress' && (
        <div>
          <div className="table-container">
            <h3>Course Progress</h3>
            {courseProgress.length === 0 ? (
              <div className="alert alert-info">No enrolled courses found.</div>
            ) : (
              courseProgress.map((course) => (
                <div key={course.course_id} style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <div>
                      <strong>{course.course_name}</strong>
                      <div className="text-sm text-muted">{course.course_code} · {course.credits} credits</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: course.progress_percentage >= 80 ? '#10b981' : course.progress_percentage >= 50 ? '#3b82f6' : '#f59e0b' }}>
                        {course.progress_percentage.toFixed(0)}%
                      </div>
                      <div className="text-sm text-muted">
                        {course.submitted_assignments}/{course.total_assignments} assignments
                      </div>
                    </div>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${course.progress_percentage}%`,
                        height: '100%',
                        backgroundColor: course.progress_percentage >= 80 ? '#10b981' : course.progress_percentage >= 50 ? '#3b82f6' : '#f59e0b',
                        transition: 'width 0.3s ease'
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div>
          <div className="table-container">
            <h3>Notifications</h3>
            {notifications.length === 0 ? (
              <div className="alert alert-info">No new notifications.</div>
            ) : (
              <div className="notifications-list">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    style={{
                      padding: '1rem',
                      marginBottom: '0.5rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      backgroundColor: 'white',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{notification.title}</div>
                      <div className="text-sm text-muted">{notification.message}</div>
                      <div className="text-sm text-muted" style={{ marginTop: '0.25rem' }}>
                        {new Date(notification.created_at).toLocaleString()}
                      </div>
                    </div>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => markNotificationRead(notification.id)}
                    >
                      Mark Read
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPremium;