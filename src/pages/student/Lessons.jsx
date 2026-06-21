import { useState, useEffect } from 'react';
import { lessonsAPI, coursesAPI } from '../../services/api';

const StudentLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');
  const [activeReadingLesson, setActiveReadingLesson] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [coursesRes, lessonsRes] = await Promise.all([
        coursesAPI.getEnrolledCourses(),
        lessonsAPI.getAll()
      ]);

      const myCourses = coursesRes.data.data;
      const myCourseIds = myCourses.map(c => c.id);

      // Filter published lessons belonging to student's courses
      const myLessons = lessonsRes.data.data.filter(
        l => myCourseIds.includes(l.course_id) && l.status === 'published'
      );

      setLessons(myLessons);
      setCourses(myCourses);

      if (myLessons.length > 0) {
        setActiveReadingLesson(myLessons[0]);
      }
    } catch (err) {
      setError('Failed to load lessons.');
    } finally {
      setLoading(false);
    }
  };

  const filteredLessons = lessons.filter(l => {
    return selectedCourseFilter === 'all' || l.course_id === parseInt(selectedCourseFilter);
  });

  const handleSelectLesson = (lesson) => {
    setActiveReadingLesson(lesson);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading class lectures...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Lessons Syllabus</h1>
          <p>Read published lectures, course files, and study syllabus content</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-content" style={{ gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        
        {/* Navigation Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Course filter card */}
          <div className="card" style={{ padding: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '0.8rem' }}>Filter by Course</label>
              <select 
                className="form-select" 
                value={selectedCourseFilter} 
                onChange={(e) => {
                  setSelectedCourseFilter(e.target.value);
                  // Auto-select first lesson of course if available
                  const cid = e.target.value;
                  const firstOfCourse = lessons.find(l => cid === 'all' || l.course_id === parseInt(cid));
                  setActiveReadingLesson(firstOfCourse || null);
                }}
              >
                <option value="all">All Enrolled Courses</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Lessons List Card */}
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.75rem', fontWeight: 650 }}>Lectures Index</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '350px', overflowY: 'auto' }}>
              {filteredLessons.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.8rem' }}>No lectures available.</p>
              ) : (
                filteredLessons.map(lesson => {
                  const course = courses.find(c => c.id === lesson.course_id);
                  const isReading = activeReadingLesson?.id === lesson.id;
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => handleSelectLesson(lesson)}
                      style={{
                        textAlign: 'left',
                        padding: '0.6rem 0.8rem',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: isReading ? 'var(--primary)' : 'rgba(255,255,255,0.02)',
                        border: 'none',
                        cursor: 'pointer',
                        color: isReading ? '#fff' : 'var(--text-secondary)',
                        transition: 'all 0.2s',
                        fontSize: '0.825rem',
                        fontWeight: isReading ? 600 : 500
                      }}
                    >
                      <div style={{ fontSize: '0.7rem', opacity: 0.85, textTransform: 'uppercase', fontWeight: 'bold' }}>
                        {course?.code}
                      </div>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '0.15rem' }}>
                        {lesson.title}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Lecture Reading Panel */}
        <div className="card" style={{ minHeight: '400px' }}>
          {activeReadingLesson ? (
            <div>
              <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
                  {courses.find(c => c.id === activeReadingLesson.course_id)?.code} Lectures
                </span>
                <h2 style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 700, margin: 0 }}>
                  {activeReadingLesson.title}
                </h2>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                  Published date: {activeReadingLesson.created_at}
                </div>
              </div>

              <div style={{ fontSize: '1rem', lineHeight: '1.6', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                {activeReadingLesson.content}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <span>📖 Select a lecture from the sidebar index to read notes.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default StudentLessons;
