import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { coursesAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

const CourseList = ({ teacherView = false, studentView = false }) => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      let response
      if (teacherView) {
        response = await coursesAPI.getMyCourses()
      } else if (studentView) {
        response = await coursesAPI.getEnrolledCourses()
      } else {
        response = await coursesAPI.getAll()
      }
      setCourses(response.data.data)
    } catch (err) {
      setError('Failed to load courses')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return
    }

    try {
      await coursesAPI.delete(id)
      setCourses(courses.filter(course => course.id !== id))
    } catch (err) {
      alert('Failed to delete course')
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading courses...</p>
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>
  }

  return (
    <div>
      <div className="page-header">
        <h1>{teacherView ? 'My Courses' : studentView ? 'Enrolled Courses' : 'All Courses'}</h1>
        {teacherView && (
          <Link to="/teacher/courses/create" className="btn btn-primary">
            Create New Course
          </Link>
        )}
      </div>

      {courses.length === 0 ? (
        <div className="card">
          <div className="card-body text-center">
            <p className="text-muted">No courses available</p>
          </div>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map((course) => (
            <div key={course.id} className="course-card">
              <div className="course-header">
                <h3>{course.name}</h3>
                <span className={`badge badge-${course.status}`}>
                  {course.status}
                </span>
              </div>
              <div className="course-body">
                <p className="course-code">{course.code}</p>
                <p className="course-description">{course.description}</p>
                <div className="course-meta">
                  <span>📚 {course.credits} Credits</span>
                  <span>👥 {course.enrolled_students || 0} Students</span>
                </div>
                {course.department && (
                  <p className="course-department">
                    🏢 {course.department.name}
                  </p>
                )}
              </div>
              <div className="course-footer">
                <Link
                  to={`/${user.role}/courses/${course.id}`}
                  className="btn btn-secondary btn-sm"
                >
                  View Details
                </Link>
                {teacherView && (
                  <>
                    <Link
                      to={`/teacher/courses/${course.id}/edit`}
                      className="btn btn-primary btn-sm"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="btn btn-danger btn-sm"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .courses-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }

        .course-card {
          background: white;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          display: flex;
          flex-direction: column;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .course-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .course-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 1rem;
        }

        .course-header h3 {
          font-size: 1.25rem;
          color: #2c3e50;
          margin: 0;
          flex: 1;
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

        .course-body {
          flex: 1;
          margin-bottom: 1rem;
        }

        .course-code {
          color: #7f8c8d;
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
        }

        .course-description {
          color: #555;
          font-size: 0.95rem;
          margin-bottom: 1rem;
          line-height: 1.5;
        }

        .course-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: #7f8c8d;
          margin-bottom: 0.5rem;
        }

        .course-department {
          font-size: 0.875rem;
          color: #7f8c8d;
        }

        .course-footer {
          display: flex;
          gap: 0.5rem;
          padding-top: 1rem;
          border-top: 1px solid #ecf0f1;
        }

        .btn-sm {
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
        }

        .text-center {
          text-align: center;
        }

        .text-muted {
          color: #95a5a6;
        }
      `}</style>
    </div>
  )
}

export default CourseList
