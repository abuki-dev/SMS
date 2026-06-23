import { useState, useEffect } from 'react';
import { assignmentsAPI, coursesAPI } from '../../services/api';

const TeacherAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create');
  const [currentAss, setCurrentAss] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    course_id: '',
    description: '',
    due_date: '',
    points: 100
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setError(null);
      setSuccess(null);
      setLoading(true);
      const [coursesRes, assignmentsRes] = await Promise.all([
        coursesAPI.getMyCourses(),
        assignmentsAPI.getAll()
      ]);

      const myCourses = coursesRes.data.data;
      const myCourseIds = myCourses.map(c => c.id);
      
      // Filter assignments for courses taught by this teacher
      const myAssignments = assignmentsRes.data.data.filter(a => myCourseIds.includes(a.course_id));

      setAssignments(myAssignments);
      setCourses(myCourses);
    } catch (err) {
      setError('Failed to load assignments.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, ass = null) => {
    setModalType(type);
    setCurrentAss(ass);
    setError(null);
    setSuccess(null);

    if (type === 'edit' && ass) {
      setFormData({
        title: ass.title,
        course_id: ass.course_id || '',
        description: ass.description || '',
        due_date: ass.due_date || '',
        points: ass.points || 100
      });
    } else {
      setFormData({
        title: '',
        course_id: courses[0]?.id || '',
        description: '',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week default
        points: 100
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentAss(null);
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
        await assignmentsAPI.create(formData);
        setSuccess('Assignment created successfully!');
      } else {
        await assignmentsAPI.update(currentAss.id, formData);
        setSuccess('Assignment updated successfully!');
      }
      handleCloseModal();
      loadData();
    } catch (err) {
      setError('Failed to save assignment.');
    }
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete assignment: "${title}"?`)) {
      try {
        await assignmentsAPI.delete(id);
        setSuccess('Assignment deleted successfully!');
        loadData();
      } catch (err) {
        setError('Failed to delete assignment.');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading assignments...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Assignments Registry</h1>
          <p>Issue, update, and manage homework parameters for your classes</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal('create')} disabled={courses.length === 0}>
          📝 Issue Assignment
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Assignment Title</th>
              <th>Due Date</th>
              <th>Max Points</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No assignments created yet. Click "Issue Assignment" above.</td>
              </tr>
            ) : (
              assignments.map(ass => (
                <tr key={ass.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {ass.course_code}
                  </td>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{ass.title}</td>
                  <td><span className="counter" style={{ color: 'var(--danger)' }}>{ass.due_date}</span></td>
                  <td><span className="counter" style={{ color: '#fff' }}>{ass.points} Pts</span></td>
                  <td>
                    <div className="actions-menu">
                      <button 
                        className="btn btn-secondary btn-sm" 
                        onClick={() => handleOpenModal('edit', ass)}
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDelete(ass.id, ass.title)}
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
              <h2>{modalType === 'create' ? 'Issue New Assignment' : 'Edit Assignment Details'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="title">Assignment Title</label>
                    <input 
                      type="text" 
                      id="title" 
                      name="title" 
                      className="form-control" 
                      value={formData.title} 
                      onChange={handleChange} 
                      required 
                      placeholder="e.g. Midterm Programming Project"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="course_id">Course</label>
                    <select 
                      id="course_id" 
                      name="course_id" 
                      className="form-select" 
                      value={formData.course_id} 
                      onChange={handleChange}
                      required
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="due_date">Due Date</label>
                    <input 
                      type="date" 
                      id="due_date" 
                      name="due_date" 
                      className="form-control" 
                      value={formData.due_date} 
                      onChange={handleChange} 
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="points">Maximum Points Available</label>
                    <input 
                      type="number" 
                      id="points" 
                      name="points" 
                      className="form-control" 
                      min="1" 
                      value={formData.points} 
                      onChange={handleChange} 
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Assignment Guidelines / Specifications</label>
                  <textarea 
                    id="description" 
                    name="description" 
                    className="form-textarea" 
                    rows={6}
                    value={formData.description} 
                    onChange={handleChange} 
                    required 
                    placeholder="Enter full assignment instructions, references, submission rules..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'create' ? 'Issue' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAssignments;
