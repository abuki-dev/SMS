import { useState, useEffect } from 'react';
import { departmentsAPI } from '../../services/api';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create');
  const [currentDept, setCurrentDept] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: ''
  });

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const res = await departmentsAPI.getAll();
      setDepartments(res.data.data);
    } catch (err) {
      setError('Failed to fetch departments.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, dept = null) => {
    setModalType(type);
    setCurrentDept(dept);
    setError(null);
    setSuccess(null);

    if (type === 'edit' && dept) {
      setFormData({
        name: dept.name,
        code: dept.code,
        description: dept.description || ''
      });
    } else {
      setFormData({
        name: '',
        code: '',
        description: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentDept(null);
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
        await departmentsAPI.create(formData);
        setSuccess('Department created successfully!');
      } else {
        await departmentsAPI.update(currentDept.id, formData);
        setSuccess('Department updated successfully!');
      }
      handleCloseModal();
      loadDepartments();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete the department: ${name}?`)) {
      try {
        await departmentsAPI.delete(id);
        setSuccess('Department deleted successfully!');
        loadDepartments();
      } catch (err) {
        setError('Failed to delete department.');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading departments...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Departments Management</h1>
          <p>Configure colleges, faculties, and academic departments</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal('create')}>
          🏢 Create Department
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Department Name</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No departments created yet.</td>
              </tr>
            ) : (
              departments.map(dept => (
                <tr key={dept.id}>
                  <td><span className="counter">{dept.id}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{dept.code}</td>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{dept.name}</td>
                  <td>{dept.description || 'No description provided.'}</td>
                  <td>
                    <div className="actions-menu">
                      <button 
                        className="btn btn-secondary btn-sm" 
                        onClick={() => handleOpenModal('edit', dept)}
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDelete(dept.id, dept.name)}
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
              <h2>{modalType === 'create' ? 'Create Department' : 'Edit Department'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Department Name</label>
                    <input 
                      type="text" 
                      id="name" 
                      name="name" 
                      className="form-control" 
                      value={formData.name} 
                      onChange={handleChange} 
                      required 
                      placeholder="e.g. Computer Science"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="code">Department Code</label>
                    <input 
                      type="text" 
                      id="code" 
                      name="code" 
                      className="form-control" 
                      value={formData.code} 
                      onChange={handleChange} 
                      required 
                      placeholder="e.g. CSE"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea 
                    id="description" 
                    name="description" 
                    className="form-textarea" 
                    value={formData.description} 
                    onChange={handleChange} 
                    placeholder="Provide a brief description of the department curriculum..."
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

export default Departments;
