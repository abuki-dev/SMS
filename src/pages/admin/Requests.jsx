import { useState, useEffect } from 'react';
import { requestsAPI, usersAPI } from '../../services/api';

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'general',
    target_role: 'student',
    target_user_id: '',
    priority: 'normal',
    due_date: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [reqRes, usersRes] = await Promise.all([
        requestsAPI.getAll(),
        usersAPI.getAll(),
      ]);
      setRequests(reqRes.data.data || []);
      setUsers(usersRes.data.data || []);
    } catch (err) {
      setError('Failed to load requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      const payload = {
        ...formData,
        target_user_id: formData.target_user_id ? parseInt(formData.target_user_id, 10) : null,
      };
      await requestsAPI.create(payload);
      setSuccess('Request sent successfully!');
      setIsModalOpen(false);
      setFormData({
        title: '',
        description: '',
        type: 'general',
        target_role: 'student',
        target_user_id: '',
        priority: 'normal',
        due_date: '',
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create request.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this request?')) return;
    try {
      await requestsAPI.delete(id);
      setSuccess('Request deleted.');
      loadData();
    } catch (err) {
      setError('Failed to delete request.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await requestsAPI.updateStatus(id, status);
      loadData();
    } catch (err) {
      setError('Failed to update status.');
    }
  };

  const filteredUsers = users.filter((u) => u.role === formData.target_role);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading requests...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Requests</h1>
          <p>Send tasks and requests to students and teachers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          + New Request
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Target</th>
              <th>Priority</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                  No requests yet. Create one to notify students or teachers.
                </td>
              </tr>
            ) : (
              requests.map((req) => (
                <tr key={req.id}>
                  <td>
                    <strong>{req.title}</strong>
                    <p className="text-sm text-muted">{req.description?.slice(0, 80)}...</p>
                  </td>
                  <td>
                    <span className="badge badge-primary">{req.target_role}</span>
                    {req.target_user_name && (
                      <span className="text-sm"> → {req.target_user_name}</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge badge-${req.priority === 'urgent' || req.priority === 'high' ? 'danger' : 'warning'}`}>
                      {req.priority}
                    </span>
                  </td>
                  <td>{req.due_date ? new Date(req.due_date).toLocaleDateString() : '—'}</td>
                  <td>
                    <select
                      className="form-select"
                      value={req.status}
                      onChange={(e) => handleStatusChange(req.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="declined">Declined</option>
                    </select>
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(req.id)}>
                      Delete
                    </button>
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
              <h2>Send New Request</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="title">Title</label>
                  <input id="title" name="title" className="form-control" value={formData.title} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea id="description" name="description" className="form-control" rows="4" value={formData.description} onChange={handleChange} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="target_role">Send To</label>
                    <select id="target_role" name="target_role" className="form-select" value={formData.target_role} onChange={handleChange}>
                      <option value="student">All Students</option>
                      <option value="teacher">All Teachers</option>
                      <option value="all">Everyone</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="target_user_id">Specific User (optional)</label>
                    <select id="target_user_id" name="target_user_id" className="form-select" value={formData.target_user_id} onChange={handleChange}>
                      <option value="">— Broadcast to role —</option>
                      {filteredUsers.map((u) => (
                        <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="priority">Priority</label>
                    <select id="priority" name="priority" className="form-select" value={formData.priority} onChange={handleChange}>
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="due_date">Due Date</label>
                    <input type="date" id="due_date" name="due_date" className="form-control" value={formData.due_date} onChange={handleChange} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRequests;
