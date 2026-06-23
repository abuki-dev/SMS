import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { coursesAPI, lessonsAPI, assignmentsAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

const CourseDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [assignments, setAssignments] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadCourseData()
  }, [id])

  const loadCourseData = async () => {
    try {
      const [courseRes, lessonsRes, assignmentsRes] = await Promise.all([
        coursesAPI.getById(id),
        lessonsAPI.getByCourse(id),
        assignmentsAPI.getByCourse(id),
      ])

      setCourse(courseRes.data.data)
      setLessons(lessonsRes.data.data)
      setAssignments(assignmentsRes.data.data)
    } catch (err) {
      setError('Failed to load course details')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading course...</p>
      </div>
    )
  }

  if (error || !course) {
    return <div className="alert alert-error">{error || 'Course not found'}</div>
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} className="btn btn-secondary mb-3">
        ← Back
      </button>

      <div className="course-header-card">
        <div className="course-header-content">
          <div>
            <h1>{course.name}</h1>
            <p className="course-code">{course.code}</p>
          </div>
          <span className={`badge badge-${course.status}`}>
            {course.status}
          </span>
        </div>
        <p className="course-description">{course.description}</p>
        <div className="course-meta">
          <div className="meta-item">
            <strong>Credits:</strong> {course.credits}
          </div>
          <div className="meta-item">
            <strong>Semester:</strong> {course.semester}
          </div>
          <div className="meta-item">
            <strong>Department:</strong> {course.department?.name}
          </div>
          <div className="meta-item">
            <strong>Students:</strong> {course.enrolled_students || 0}
          </div>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'lessons' ? 'active' : ''}`}
          onClick={() => setActiveTab('lessons')}
        >
          Lessons ({lessons.length})
        </button>
        <button
          className={`tab ${activeTab === 'assignments' ? 'active' : ''}`}
          onClick={() => setActiveTab('assignments')}
        >
          Assignments ({assignments.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="card">
            <div className="card-header">Course Information</div>
            <div className="card-body">
              <div className="info-grid">
                <div className="info-item">
                  <strong>Course Code:</strong>
                  <span>{course.code}</span>
                </div>
                <div className="info-item">
                  <strong>Credits:</strong>
                  <span>{course.credits}</span>
                </div>
                <div className="info-item">
                  <strong>Semester:</strong>
                  <span>{course.semester}</span>
                </div>
                <div className="info-item">
                  <strong>Status:</strong>
                  <span className={`badge badge-${course.status}`}>
                    {course.status}
                  </span>
                </div>
                {course.department && (
                  <div className="info-item">
                    <strong>Department:</strong>
                    <span>{course.department.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'lessons' && (
          <div className="card">
            <div className="card-header">
              Course Lessons
              {user.role === 'teacher' && (
                <Link
                  to={`/teacher/lessons/create?course_id=${id}`}
                  className="btn btn-primary btn-sm"
                >
                  Add Lesson
                </Link>
              )}
            </div>
            <div className="card-body">
              {lessons.length === 0 ? (
                <p className="text-muted">No lessons available</p>
              ) : (
                <div className="lessons-list">
                  {lessons.map((lesson, index) => (
                    <div key={lesson.id} className="lesson-item">
                      <div className="lesson-number">{index + 1}</div>
                      <div className="lesson-content">
                        <h4>{lesson.title}</h4>
                        <p>{lesson.content?.substring(0, 100)}...</p>
                        <div className="lesson-meta">
                          <span>{lesson.lesson_type}</span>
                          {lesson.duration_minutes && (
                            <span>⏱ {lesson.duration_minutes} min</span>
                          )}
                        </div>
                      </div>
                      <Link
                        to={`/${user.role}/lessons/${lesson.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        View
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'assignments' && (
          <div className="card">
            <div className="card-header">
              Course Assignments
              {user.role === 'teacher' && (
                <Link
                  to={`/teacher/assignments/create?course_id=${id}`}
                  className="btn btn-primary btn-sm"
                >
                  Add Assignment
                </Link>
              )}
            </div>
            <div className="card-body">
              {assignments.length === 0 ? (
                <p className="text-muted">No assignments available</p>
              ) : (
                <div className="assignments-list">
                  {assignments.map((assignment) => (
                    <div key={assignment.id} className="assignment-item">
                      <div>
                        <h4>{assignment.title}</h4>
                        <p>{assignment.description?.substring(0, 100)}...</p>
                        <div className="assignment-meta">
                          <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
                          <span>Points: {assignment.max_score}</span>
                        </div>
                      </div>
                      <Link
                        to={`/${user.role}/assignments/${assignment.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        View
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .mb-3 {
          margin-bottom: 1rem;
        }

        .course-header-card {
          background: white;
          border-radius: 8px;
          padding: 2rem;
          margin-bottom: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .course-header-content {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 1rem;
        }

        .course-header-content h1 {
          margin: 0 0 0.5rem 0;
          color: #2c3e50;
        }

        .course-code {
          color: #7f8c8d;
          font-size: 1.1rem;
        }

        .course-description {
          color: #555;
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .course-meta {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .meta-item {
          display: flex;
          gap: 0.5rem;
        }

        .tabs {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          border-bottom: 2px solid #ecf0f1;
        }

        .tab {
          padding: 1rem 1.5rem;
          border: none;
          background: none;
          cursor: pointer;
          color: #7f8c8d;
          font-size: 1rem;
          border-bottom: 3px solid transparent;
          transition: all 0.2s;
        }

        .tab:hover {
          color: #2c3e50;
        }

        .tab.active {
          color: #3498db;
          border-bottom-color: #3498db;
        }

        .tab-content {
          margin-top: -2px;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .info-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .lessons-list,
        .assignments-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .lesson-item,
        .assignment-item {
          display: flex;
          gap: 1rem;
          padding: 1rem;
          border: 1px solid #ecf0f1;
          border-radius: 6px;
          align-items: center;
        }

        .lesson-number {
          background: #3498db;
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .lesson-content,
        .assignment-item > div {
          flex: 1;
        }

        .lesson-content h4,
        .assignment-item h4 {
          margin: 0 0 0.5rem 0;
          color: #2c3e50;
        }

        .lesson-content p,
        .assignment-item p {
          margin: 0 0 0.5rem 0;
          color: #555;
          font-size: 0.95rem;
        }

        .lesson-meta,
        .assignment-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: #7f8c8d;
        }

        .text-muted {
          color: #95a5a6;
          text-align: center;
          padding: 2rem;
        }

        .badge {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .badge-active {
          background-color: #d4edda;
          color: #155724;
        }

        .badge-draft {
          background-color: #fff3cd;
          color: #856404;
        }

        .badge-archived {
          background-color: #f8d7da;
          color: #721c24;
        }
      `}</style>
    </div>
  )
}

export default CourseDetail
