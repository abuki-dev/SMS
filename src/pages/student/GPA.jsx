import { useState, useEffect } from 'react';

const StudentGPA = () => {
  const [gpaData, setGpaData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadGPA();
  }, []);

  const loadGPA = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/student/gpa', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sms_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setGpaData(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load GPA data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading GPA data...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>GPA Calculator</h1>
          <p>View your academic performance and cumulative GPA</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {gpaData && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Cumulative GPA</div>
              <div className="stat-value" style={{ fontSize: '2.5rem', color: gpaData.gpa >= 3.5 ? '#10b981' : gpaData.gpa >= 2.5 ? '#3b82f6' : '#ef4444' }}>
                {gpaData.gpa.toFixed(2)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Letter Grade</div>
              <div className="stat-value" style={{ fontSize: '2.5rem' }}>
                {gpaData.letter_grade}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Academic Standing</div>
              <div className="stat-value" style={{ fontSize: '1.5rem', color: gpaData.academic_standing === "Dean's List" ? '#10b981' : '#3b82f6' }}>
                {gpaData.academic_standing}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Credits</div>
              <div className="stat-value">{gpaData.total_credits}</div>
            </div>
          </div>

          <div className="table-container">
            <h3>Detailed Course Grades</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Code</th>
                  <th>Grade</th>
                  <th>GPA</th>
                  <th>Credits</th>
                  <th>Grade Points</th>
                  <th>Semester</th>
                  <th>Academic Year</th>
                </tr>
              </thead>
              <tbody>
                {gpaData.grades.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>
                      No grades recorded yet.
                    </td>
                  </tr>
                ) : (
                  gpaData.grades.map((grade, index) => (
                    <tr key={index}>
                      <td>{grade.course}</td>
                      <td>{grade.course_code}</td>
                      <td>
                        <span className={`badge badge-${grade.letter_grade.startsWith('A') ? 'success' : grade.letter_grade.startsWith('B') ? 'primary' : grade.letter_grade.startsWith('C') ? 'warning' : 'danger'}`}>
                          {grade.letter_grade}
                        </span>
                      </td>
                      <td>{grade.gpa.toFixed(2)}</td>
                      <td>{grade.credits}</td>
                      <td>{grade.grade_points.toFixed(2)}</td>
                      <td>{grade.semester}</td>
                      <td>{grade.academic_year}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {gpaData.total_courses > 0 && (
            <div className="alert alert-info" style={{ marginTop: '1rem' }}>
              <strong>Summary:</strong> You have completed {gpaData.total_courses} courses with {gpaData.total_credits} total credits,
              achieving a cumulative GPA of {gpaData.gpa.toFixed(2)}.
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentGPA;