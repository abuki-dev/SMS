import { useState, useEffect } from 'react';

const AdminApprovals = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [filters, setFilters] = useState({
    role: '',
    search: '',
    date_from: '',
    date_to: '',
  });
  const [rejectModal, setRejectModal] = useState({ isOpen: false, userId: null, userName: '' });
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load pending requests with filters
      const queryString = new URLSearchParams(
        Object.entries(filters).filter(([_, v]) => v !== '').reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {})
      ).toString();
      
      const pendingRes = await fetch(`/api/approvals/pending?${queryString}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sms_token')}`,
        },
      });
      
      const pendingData = await pendingRes.json();
      setPendingRequests(pendingData.data || []);

      // Load stats
      const statsRes = await fetch('/api/approvals/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sms_token')}`,
        },
      });
      
      const statsData = await statsRes.json();
      setStats(statsData.data);
    } catch (err) {
      setError('Failed to load approval requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    if (!window.confirm('Are you sure you want to approve this account?')) return;
    
    try {
      setError(null);
      const res = await fetch('/api/approvals/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('sms_token')}`,
        },
        body: JSON.stringify({ user_id: userId }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setSuccess('Account approved successfully!');
        loadData();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to approve account.');
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setError('Rejection reason is required.');
      return;
    }
    
    try {
      setError(null);
      const res = await fetch('/api/approvals/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('sms_token')}`,
        },
        body: JSON.stringify({ 
          user_id: rejectModal.userId, 
          rejection_reason: rejectReason 
        }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setSuccess('Account rejected successfully.');
        setRejectModal({ isOpen: false, userId: null, userName: '' });
        setRejectReason('');
        loadData();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to reject account.');
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading approval requests...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Account Approvals</h1>
          <p>Manage pending student and teacher account requests</p>
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Pending Requests</div>
            <div className="stat-value">{stats.total_pending}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Students</div>
            <div className="stat-value">{stats.pending_students}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Teachers</div>
            <div className="stat-value">{stats.pending_teachers}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Approved</div>
            <div className="stat-value">{stats.total_approved}</div>
          </div>
        </div>
      )}

      <div className="filter-bar">
        <input
          type="text"
          name="search"
          placeholder="Search by name or email..."
          className="form-control"
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select
          name="role"
          className="form-select"
          value={filters.role}
          onChange={handleFilterChange}
        >
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="teacher">Teachers</option>
        </select>
        <input
          type="date"
          name="date_from"
          className="form-control"
          value={filters.date_from}
          onChange={handleFilterChange}
          placeholder="From"
        />
        <input
          type="date"
          name="date_to"
          className="form-control"
          value={filters.date_to}
          onChange={handleFilterChange}
          placeholder="To"
        />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Registration Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingRequests.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                  No pending approval requests.
                </td>
              </tr>
            ) : (
              pendingRequests.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.name}</strong>
                    {user.student_id && <div className="text-sm text-muted">ID: {user.student_id}</div>}
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-${user.role === 'student' ? 'primary' : 'secondary'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="btn-group">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleApprove(user.id)}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setRejectModal({ isOpen: true, userId: user.id, userName: user.name })}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {rejectModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Reject Account</h2>
              <button className="modal-close" onClick={() => setRejectModal({ isOpen: false, userId: null, userName: '' })}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to reject <strong>{rejectModal.userName}</strong>'s account?</p>
              <div className="form-group">
                <label htmlFor="rejectReason">Rejection Reason *</label>
                <textarea
                  id="rejectReason"
                  className="form-control"
                  rows="4"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Please provide a reason for rejection..."
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setRejectModal({ isOpen: false, userId: null, userName: '' })}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={handleReject}>
                Reject Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApprovals;