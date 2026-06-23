import { useState, useEffect } from 'react';
import { coursesAPI, enrollmentsAPI, lessonsAPI, assignmentsAPI } from '../../services/api';

const TeacherCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Selected course detailed view
  const [activeCourse, setActiveCourse] = useState(null);
  const [roster, setRoster] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setError(null);
      setLoading(true);
      const res = await coursesAPI.getMyCourses();
      setCourses(res.data.data);
    } catch (err) {
      setError('Failed to fetch your assigned courses.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCourse = async (course) => {
    try {
      setError(null);
      setLoading(true);
      setActiveCourse(course);
      
      const [studentsRes, lessonsRes, assignmentsRes] = await Promise.all([
        enrollmentsAPI.getStudents(course.id),
        lessonsAPI.getByCourse(course.id),
        assignmentsAPI.getByCourse(course.id)
      ]);

      setRoster(studentsRes.data.data);
      setLessons(lessonsRes.data.data);
      setAssignments(assignmentsRes.data.data);
    } catch (err) {
      setError('Failed to load course details.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setActiveCourse(null);
    setRoster([]);
    setLessons([]);
    setAssignments([]);
  };

  if (loading && !activeCourse) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading courses...</p>
      </div>
    );
  }

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}

      {!activeCourse ? (
        <div>
          <div className="page-header">
            <div>
              <h1>My Courses</h1>
              <p>Select a course card below to view details, course syllabus, and student rosters</p>
            </div>
          </div>

          <div className="dashboard-grid">
            {courses.length === 0 ? (
              <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
                <p className="text-muted">You are not currently assigned to teach any courses.</p>
              </div>
            ) : (
              courses.map(course => (
                <div key={course.id} className="card" style={{ cursor: 'pointer' }} onClick={() => handleSelectCourse(course)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className="badge badge-primary">{course.code}</span>
                    <span className="counter" style={{ color: 'var(--secondary)' }}>{course.credits} Credits</span>
                  </div>
                  <h2 style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700, margin: '0.5rem 0' }}>{course.name}</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {course.description || 'No description provided.'}
                  </p>
                  <span className="stat-link" style={{ fontWeight: 600 }}>Open Class Dashboard →</span>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div>
          {/* Detailed Course Dashboard */}
          <div className="page-header">
            <div>
              <button className="btn btn-secondary btn-sm" onClick={handleBack} style={{ marginBottom: '1rem' }}>
                ⬅️ Back to Courses
              </button>
              <h1>{activeCourse.code}: {activeCourse.name}</h1>
              <p>{activeCourse.department_name} • {activeCourse.credits} Credits</p>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="stat-card">
              <h3>Enrolled Students</h3>
              <div className="stat-value">{roster.length}</div>
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>Active student accounts</span>
            </div>
            <div className="stat-card">
              <h3>Syllabus Lessons</h3>
              <div className="stat-value">{lessons.length}</div>
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>Published & draft lessons</span>
            </div>
            <div className="stat-card">
              <h3>Assignments</h3>
              <div className="stat-value">{assignments.length}</div>
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>Homework items issued</span>
            </div>
          </div>

          <div className="dashboard-content" style={{ gridTemplateColumns: '1.8fr 1.2fr', gap: '1.5rem' }}>
            {/* Roster list */}
            <div className="table-container">
              <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', margin: 0 }}>Class Student Roster</h3>
              </div>
              <table className="table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Contact Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {roster.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No students enrolled in this course.
                      </td>
                    </tr>
                  ) : (
                    roster.map(student => (
                      <tr key={student.id}>
                        <td><span className="counter" style={{ color: 'var(--primary)' }}>{student.student_id || `ID: ${student.id}`}</span></td>
                        <td style={{ fontWeight: 600, color: '#fff' }}>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.phone || 'N/A'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Syllabus Overview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="card">
                <div className="card-header">Syllabus Outlines</div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {lessons.length === 0 ? (
                    <p className="text-muted" style={{ fontSize: '0.85rem' }}>No lessons created for this course yet.</p>
                  ) : (
                    lessons.map((lesson, idx) => (
                      <div key={lesson.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: idx !== lessons.length - 1 ? '1px solid var(--border-light)' : '' }}>
                        <span style={{ fontSize: '0.875rem', color: '#fff', fontWeight: 550 }}>
                          {idx + 1}. {lesson.title}
                        </span>
                        <span className={`badge badge-${lesson.status === 'published' ? 'success' : 'warning'}`} style={{ fontSize: '0.65rem' }}>
                          {lesson.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">Active Assignments</div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {assignments.length === 0 ? (
                    <p className="text-muted" style={{ fontSize: '0.85rem' }}>No homework issued yet.</p>
                  ) : (
                    assignments.map((ass, idx) => (
                      <div key={ass.id} style={{ display: 'flex', flexDirection: 'column', padding: '0.5rem 0', borderBottom: idx !== assignments.length - 1 ? '1px solid var(--border-light)' : '' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '0.875rem', color: '#fff', fontWeight: 550 }}>{ass.title}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>{ass.points} pts</span>
                        </div>
                        <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Due: {ass.due_date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherCourses;
