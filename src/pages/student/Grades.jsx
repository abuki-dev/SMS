import { useState, useEffect } from 'react';
import { gradesAPI } from '../../services/api';

const StudentGrades = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [gpa, setGpa] = useState('0.00');

  useEffect(() => {
    loadGrades();
  }, []);

  const loadGrades = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await gradesAPI.getMyGrades();
      const gradesList = res.data.data;
      setGrades(gradesList);
      calculateGPA(gradesList);
    } catch (err) {
      setError('Failed to fetch report card grades.');
    } finally {
      setLoading(false);
    }
  };

  const calculateGPA = (gradesList) => {
    if (gradesList.length === 0) {
      setGpa('0.00');
      return;
    }

    const gradePoints = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D': 1.0, 'F': 0.0
    };

    let totalPoints = 0;
    let totalCredits = 0;

    gradesList.forEach(g => {
      // Look up points, default to 3.0 if not found
      const gp = gradePoints[g.grade] !== undefined ? gradePoints[g.grade] : 3.0;
      // Assume default 3 credits per course if not defined
      const credits = g.credits || 3;
      totalPoints += gp * credits;
      totalCredits += credits;
    });

    const calculated = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
    setGpa(calculated);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading report card...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Academic Report Card</h1>
          <p>Review final letter grades, professor remarks, and cumulative GPA</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* GPA overview card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem 2rem', marginBottom: '2rem', borderLeft: '5px solid var(--primary)' }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', margin: 0, fontWeight: 600 }}>Cumulative GPA</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Calculated across all graded courses</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '3rem', fontWeight: 800, color: '#fff', lineHeight: 1 }}>{gpa}</div>
          <span className="badge badge-primary" style={{ marginTop: '0.25rem' }}>Scale 4.00</span>
        </div>
      </div>

      {/* Grades Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Instructor</th>
              <th>Grade</th>
              <th>Professor Remarks</th>
            </tr>
          </thead>
          <tbody>
            {grades.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No grades published on your report card yet.</td>
              </tr>
            ) : (
              grades.map(g => (
                <tr key={g.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{g.course_code}</td>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{g.course_name}</td>
                  <td>{g.teacher_name}</td>
                  <td>
                    <span 
                      className="counter" 
                      style={{ 
                        fontSize: '1.25rem', 
                        fontWeight: 'bold', 
                        color: g.grade.startsWith('A') ? 'var(--secondary)' : g.grade.startsWith('B') ? 'var(--primary)' : 'var(--warning)' 
                      }}
                    >
                      {g.grade}
                    </span>
                  </td>
                  <td>{g.remarks || 'No remarks provided.'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentGrades;
