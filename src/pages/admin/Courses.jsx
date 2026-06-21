import { useState, useEffect } from 'react';
import { coursesAPI, departmentsAPI, usersAPI } from '../../services/api';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create');
  const [currentCourse, setCurrentCourse] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    department_id: '',
    teacher_id: '',
    credits: '3',
    description: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [coursesRes, deptsRes, usersRes] = await Promise.all([
        coursesAPI.getAll(),
        departmentsAPI.getAll(),
        usersAPI.getAll({ role: 'teacher' })
      ]);
      setCourses(coursesRes.data.data);
      setDepartments(deptsRes.data.data);
      setTeachers(usersRes.data.data);
    } catch (err) {
      setError('Failed to load courses data.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, course = null) => {
    setModalType(type);
    setCurrentCourse(course);
    setError(null);
    setSuccess(null);

    if (type === 'edit' && course) {
      setFormData({
        name: course.name,
        code: course.code,
        department_id: course.department_id || '',
        teacher_id: course.teacher_id || '',
        credits: course.credits || '3',
        description: course.description || ''
      });
    } else {
      setFormData({
        name: '',
        code: '',
        department_id: departments[0]?.id || '',
        teacher_id: teachers[0]?.id || '',
        credits: '3',
        description: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentCourse(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === 'create') {
        await coursesAPI.create(formData);
        setSuccess('Course created successfully!');
      } else {
        await coursesAPI.update(currentCourse.id, formData);
        setSuccess('Course updated successfully!');
      }
      handleCloseModal();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete course ${name}?`)) {
      try {
        await coursesAPI.delete(id);
        setSuccess('Course deleted successfully!');
        loadData();
      } catch (err) {
        setError('Failed to delete course.');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading course catalogue...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Courses Management</h1>
          <p>Maintain the official curriculum registry and instructors</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal('create')}>
          📚 Add New Course
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Course Name</th>
              <th>Credits</th>
              <th>Department</th>
              <th>Instructor</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No courses created yet.</td>
              </tr>
            ) : (
              courses.map(course => (
                <tr key={course.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{course.code}</td>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{course.name}</td>
                  <td><span className="counter">{course.credits} Credits</span></td>
                  <td>{course.department_code}</td>
                  <td style={{ color: '#fff' }}>{course.teacher_name}</td>
                  <td>
                    <div className="actions-menu">
                      <button 
                        className="btn btn-secondary btn-sm" 
                        onClick={() => handleOpenModal('edit', course)}
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDelete(course.id, course.name)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{modalType === 'create' ? 'Create New Course' : 'Edit Course Details'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Course Title</label>
                    <input 
                      type="text" 
                      id="name" 
                      name="name" 
                      className="form-control" 
                      value={formData.name} 
                      onChange={handleChange} 
                      required 
                      placeholder="e.g. Introduction to Algorithms"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="code">Course Code</label>
                    <input 
                      type="text" 
                      id="code" 
                      name="code" 
                      className="form-control" 
                      value={formData.code} 
                      onChange={handleChange} 
                      required 
                      placeholder="e.g. CSE220"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="department_id">Academic Department</label>
                    <select 
                      id="department_id" 
                      name="department_id" 
                      className="form-select" 
                      value={formData.department_id} 
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="teacher_id">Course Instructor</label>
                    <select 
                      id="teacher_id" 
                      name="teacher_id" 
                      className="form-select" 
                      value={formData.teacher_id} 
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Instructor</option>
                      {teachers.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="credits">Course Credits (Hours)</label>
                  <input 
                    type="number" 
                    id="credits" 
                    name="credits" 
                    className="form-control" 
                    min="1" 
                    max="6" 
                    value={formData.credits} 
                    onChange={handleChange} 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="description">Syllabus Overview</label>
                  <textarea 
                    id="description" 
                    name="description" 
                    className="form-textarea" 
                    value={formData.description} 
                    onChange={handleChange} 
                    placeholder="Provide a brief course description..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'create' ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
