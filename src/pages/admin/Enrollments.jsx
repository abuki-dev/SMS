import { useState, useEffect } from 'react';
import { enrollmentsAPI, coursesAPI, usersAPI } from '../../services/api';

const Enrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');

  // Form State
  const [formData, setFormData] = useState({
    student_id: '',
    course_id: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [coursesRes, studentsRes] = await Promise.all([
        coursesAPI.getAll(),
        usersAPI.getAll({ role: 'student' })
      ]);
      setCourses(coursesRes.data.data);
      setStudents(studentsRes.data.data);

      // We need to fetch students enrolled in each course
      const allCourses = coursesRes.data.data;
      const enrollmentPromises = allCourses.map(c =>
        enrollmentsAPI.getStudents(c.id).then(res => ({
          courseId: c.id,
          courseName: c.name,
          courseCode: c.code,
          students: res.data.data
        }))
      );

      const results = await Promise.all(enrollmentPromises);
      setEnrollments(results);
    } catch (err) {
      setError('Failed to fetch enrollment information.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!formData.student_id || !formData.course_id) {
      setError('Please select both a student and a course.');
      return;
    }

    try {
      await enrollmentsAPI.enrollStudent(formData);
      setSuccess('Student enrolled successfully!');
      setFormData({ student_id: '', course_id: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enroll student.');
    }
  };

  const handleUnenroll = async (studentId, courseId, studentName, courseName) => {
    if (window.confirm(`Are you sure you want to unenroll ${studentName} from ${courseName}?`)) {
      try {
        // Since we are mocking, we can intercept and delete the matching enrollment
        const data = localStorage.getItem('sms_enrollments');
        if (data) {
          const list = JSON.parse(data);
          const filtered = list.filter(e => !(e.student_id === parseInt(studentId) && e.course_id === parseInt(courseId)));
          localStorage.setItem('sms_enrollments', JSON.stringify(filtered));
        }
        setSuccess('Student unenrolled successfully!');
        loadData();
      } catch (err) {
        setError('Failed to unenroll student.');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading enrollment registers...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Enrollments Register</h1>
          <p>Assign students to courses and manage course rosters</p>
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-content">
        {/* Enroll Form */}
        <div className="card">
          <div className="card-header">Enroll New Student</div>
          <div className="card-body">
            <form onSubmit={handleEnroll}>
              <div className="form-group">
                <label htmlFor="student_id">Select Student</label>
                <select 
                  id="student_id" 
                  name="student_id" 
                  className="form-select" 
                  value={formData.student_id} 
                  onChange={handleInputChange}
                  required
                >
                  <option value="">-- Choose Student --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.student_id || s.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="course_id">Select Course</label>
                <select 
                  id="course_id" 
                  name="course_id" 
                  className="form-select" 
                  value={formData.course_id} 
                  onChange={handleInputChange}
                  required
                >
                  <option value="">-- Choose Course --</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem' }}>
                ✏️ Confirm Course Enrollment
              </button>
            </form>
          </div>
        </div>

        {/* Roster Viewer */}
        <div>
          <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Filter Roster by Course</label>
              <select 
                className="form-select" 
                value={selectedCourseFilter} 
                onChange={(e) => setSelectedCourseFilter(e.target.value)}
              >
                <option value="all">Show All Course Rosters</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {enrollments
            .filter(item => selectedCourseFilter === 'all' || item.courseId === parseInt(selectedCourseFilter))
            .map(item => (
              <div key={item.courseId} className="table-container" style={{ marginBottom: '2rem' }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', backgroundColor: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
                    {item.courseCode} - {item.courseName}
                  </h3>
                  <span className="badge badge-primary">{item.students.length} Students Enrolled</span>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Student Name</th>
                      <th>Email</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.students.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No students currently enrolled in this course.
                        </td>
                      </tr>
                    ) : (
                      item.students.map(student => (
                        <tr key={student.id}>
                          <td><span className="counter" style={{ color: 'var(--primary)' }}>{student.student_id || `ID: ${student.id}`}</span></td>
                          <td style={{ fontWeight: 600, color: '#fff' }}>{student.name}</td>
                          <td>{student.email}</td>
                          <td>
                            <button 
                              className="btn btn-danger btn-sm" 
                              onClick={() => handleUnenroll(student.id, item.courseId, student.name, item.courseName)}
                            >
                              Unenroll
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Enrollments;
