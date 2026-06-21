import { useState, useEffect } from 'react';
import { coursesAPI, lessonsAPI } from '../../services/api';

const StudentCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected Course details
  const [activeCourse, setActiveCourse] = useState(null);
  const [lessons, setLessons] = useState([]);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await coursesAPI.getEnrolledCourses();
      setCourses(res.data.data);
    } catch (err) {
      setError('Failed to load your enrolled courses.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCourse = async (course) => {
    try {
      setLoading(true);
      setError(null);
      setActiveCourse(course);

      const res = await lessonsAPI.getByCourse(course.id);
      // Filter out draft lessons, students can only see published ones!
      const publishedLessons = res.data.data.filter(l => l.status === 'published');
      setLessons(publishedLessons);
    } catch (err) {
      setError('Failed to fetch course lessons.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setActiveCourse(null);
    setLessons([]);
  };

  if (loading && !activeCourse) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your courses...</p>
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
              <p>Explore your current class enrollments, lessons, and course details</p>
            </div>
          </div>

          <div className="dashboard-grid">
            {courses.length === 0 ? (
              <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
                <p className="text-muted">You are not currently enrolled in any courses.</p>
              </div>
            ) : (
              courses.map(course => (
                <div key={course.id} className="card" style={{ cursor: 'pointer' }} onClick={() => handleSelectCourse(course)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className="badge badge-primary">{course.code}</span>
                    <span className="counter" style={{ color: 'var(--secondary)' }}>{course.credits} Credits</span>
                  </div>
                  <h2 style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700, margin: '0.5rem 0' }}>{course.name}</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Instructor: <strong style={{ color: '#fff' }}>{course.teacher_name}</strong>
                  </p>
                  <span className="stat-link" style={{ fontWeight: 600 }}>Open Course syllabus →</span>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div>
          {/* Detailed Course Syllabus */}
          <div className="page-header">
            <div>
              <button className="btn btn-secondary btn-sm" onClick={handleBack} style={{ marginBottom: '1rem' }}>
                ⬅️ Back to Courses
              </button>
              <h1>{activeCourse.code}: {activeCourse.name}</h1>
              <p>Instructor: {activeCourse.teacher_name} • {activeCourse.credits} Credits</p>
            </div>
          </div>

          <div className="dashboard-content" style={{ gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
            {/* Syllabus Lessons List */}
            <div className="card">
              <div className="card-header">Course syllabus & lectures</div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '0.5rem' }}>
                {lessons.length === 0 ? (
                  <p className="text-muted">No published lessons available for this course yet.</p>
                ) : (
                  lessons.map((lesson, index) => (
                    <div key={lesson.id} style={{ borderBottom: index !== lessons.length - 1 ? '1px solid var(--border-color)' : '', paddingBottom: '1.25rem' }}>
                      <h3 style={{ fontSize: '1rem', color: '#fff', fontWeight: 650, marginBottom: '0.5rem' }}>
                        {index + 1}. {lesson.title}
                      </h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                        {lesson.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Course Information Sidebar */}
            <div className="card">
              <div className="card-header">Course Information</div>
              <div className="card-body">
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  {activeCourse.description || 'No description provided.'}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.825rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Department</span>
                    <span style={{ color: '#fff', fontWeight: 600 }}>{activeCourse.department_name}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                    <span className="badge badge-success">Enrolled</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Date Enrolled</span>
                    <span style={{ color: '#fff', fontWeight: 600 }}>{activeCourse.enroll_date}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentCourses;
