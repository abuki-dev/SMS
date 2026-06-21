import { useState, useEffect } from 'react';
import { attendanceAPI } from '../../services/api';

const StudentAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rate, setRate] = useState(100);

  useEffect(() => {
    loadAttendance();
  }, []);

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await attendanceAPI.getMyAttendance();
      const list = res.data.data;
      setAttendance(list);

      // Calculate rate
      if (list.length > 0) {
        const presentCount = list.filter(a => a.status === 'present' || a.status === 'late').length;
        const calculatedRate = Math.round((presentCount / list.length) * 100);
        setRate(calculatedRate);
      }
    } catch (err) {
      setError('Failed to fetch attendance history.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading attendance history...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance Tracking</h1>
          <p>Review check-in status log and calculate cumulative class attendance rate</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Attendance rate card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem 2rem', marginBottom: '2rem', borderLeft: '5px solid var(--secondary)' }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', margin: 0, fontWeight: 600 }}>Attendance Rate</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Required minimum attendance: 75%</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '3rem', fontWeight: 800, color: rate >= 75 ? 'var(--secondary)' : 'var(--danger)', lineHeight: 1 }}>{rate}%</div>
          <span className={`badge badge-${rate >= 75 ? 'success' : 'danger'}`} style={{ marginTop: '0.25rem' }}>
            {rate >= 75 ? 'Good Standing' : 'Below Minimum'}
          </span>
        </div>
      </div>

      {/* Logs Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Course</th>
              <th>Session / Topic</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {attendance.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No attendance sheets logged for you yet.</td>
              </tr>
            ) : (
              attendance.map(a => (
                <tr key={a.id}>
                  <td><span className="counter">{a.date}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{a.course_code}</td>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{a.session_title}</td>
                  <td>
                    <span className={`badge badge-${
                      a.status === 'present' ? 'success' : a.status === 'late' ? 'warning' : 'danger'
                    }`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentAttendance;
