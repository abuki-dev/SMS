import { useState, useEffect } from 'react';
import { usersAPI, departmentsAPI } from '../../services/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create'); // 'create' or 'edit'
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    phone: '',
    department_id: '',
    student_id: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [usersRes, deptsRes] = await Promise.all([
        usersAPI.getAll(),
        departmentsAPI.getAll()
      ]);
      setUsers(usersRes.data.data);
      setDepartments(deptsRes.data.data);
    } catch (err) {
      setError('Failed to fetch users or departments.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, user = null) => {
    setModalType(type);
    setCurrentUser(user);
    setError(null);
    setSuccess(null);
    
    if (type === 'edit' && user) {
      setFormData({
        name: user.name,
        email: user.email,
        password: '', // Keep empty unless updating
        role: user.role,
        phone: user.phone || '',
        department_id: user.department_id || '',
        student_id: user.student_id || ''
      });
    } else {
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'student',
        phone: '',
        department_id: '',
        student_id: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentUser(null);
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
    setSuccess(null);
    
    try {
      if (modalType === 'create') {
        await usersAPI.create(formData);
        setSuccess('User created successfully!');
      } else {
        const updateData = { ...formData };
        if (!updateData.password) {
          delete updateData.password; // Do not update password if left blank
        }
        await usersAPI.update(currentUser.id, updateData);
        setSuccess('User updated successfully!');
      }
      handleCloseModal();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete user ${name}?`)) {
      try {
        await usersAPI.delete(id);
        setSuccess('User deleted successfully!');
        loadData();
      } catch (err) {
        setError('Failed to delete user.');
      }
    }
  };

  // Filters and Search
  const filteredUsers = users.filter(user => {
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (user.student_id && user.student_id.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesRole && matchesSearch;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading users database...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Users Management</h1>
          <p>Control all student, teacher, and administrator accounts</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal('create')}>
          ➕ Add New User
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters Toolbar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div className="form-row" style={{ alignItems: 'center' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Filter by Role</label>
            <select 
              className="form-select" 
              value={roleFilter} 
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Administrators</option>
              <option value="teacher">Teachers</option>
              <option value="student">Students</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Search Users</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search by name, email, or Student ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID/Student ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>No users found matching filters.</td>
              </tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    {user.role === 'student' ? (
                      <span className="counter" style={{ color: 'var(--primary)' }}>{user.student_id || `ID: ${user.id}`}</span>
                    ) : (
                      <span className="counter">{`ID: ${user.id}`}</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone || 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${
                      user.role === 'admin' ? 'danger' : user.role === 'teacher' ? 'warning' : 'primary'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-success">Active</span>
                  </td>
                  <td>
                    <div className="actions-menu">
                      <button 
                        className="btn btn-secondary btn-sm" 
                        onClick={() => handleOpenModal('edit', user)}
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDelete(user.id, user.name)}
                        disabled={user.id === 1} // Prevent deleting super admin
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

      {/* Edit / Create User Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{modalType === 'create' ? 'Add New User Account' : 'Edit User Account'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input 
                    type="text" 
                    id="name" 
                    name="name" 
                    className="form-control" 
                    value={formData.name} 
                    onChange={handleChange} 
                    required 
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input 
                      type="email" 
                      id="email" 
                      name="email" 
                      className="form-control" 
                      value={formData.email} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="password">
                      Password {modalType === 'edit' && '(Leave blank to keep current)'}
                    </label>
                    <input 
                      type="password" 
                      id="password" 
                      name="password" 
                      className="form-control" 
                      value={formData.password} 
                      onChange={handleChange} 
                      required={modalType === 'create'} 
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="role">User Role</label>
                    <select 
                      id="role" 
                      name="role" 
                      className="form-select" 
                      value={formData.role} 
                      onChange={handleChange}
                    >
                      <option value="student">Student</option>
                      <option value="teacher">Teacher</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input 
                      type="text" 
                      id="phone" 
                      name="phone" 
                      className="form-control" 
                      value={formData.phone} 
                      onChange={handleChange} 
                    />
                  </div>
                </div>

                {formData.role === 'student' && (
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="student_id">Student ID Card #</label>
                      <input 
                        type="text" 
                        id="student_id" 
                        name="student_id" 
                        className="form-control" 
                        placeholder="e.g. STU123" 
                        value={formData.student_id} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="department_id">Department</label>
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
                  </div>
                )}

                {formData.role === 'teacher' && (
                  <div className="form-group">
                    <label htmlFor="department_id">Teacher Department</label>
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
                )}
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'create' ? 'Create Account' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
