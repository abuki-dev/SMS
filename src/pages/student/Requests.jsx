import { useState, useEffect } from 'react';
import { requestsAPI } from '../../services/api';

const StudentRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeRequest, setActiveRequest] = useState(null);
  const [response, setResponse] = useState('');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await requestsAPI.getAll();
      setRequests(res.data.data || []);
    } catch (err) {
      setError('Failed to load requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (e) => {
    e.preventDefault();
    if (!response.trim()) return;
    try {
      await requestsAPI.respond(activeRequest.id, { response, status: 'completed' });
      setSuccess('Response submitted successfully!');
      setActiveRequest(null);
      setResponse('');
      loadRequests();
    } catch (err) {
      setError('Failed to submit response.');
    }
  };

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
        <h1>Requests from Admin</h1>
        <p>Tasks and requests assigned to you by the administration</p>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-grid">
        {requests.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card-body">
              <p className="text-muted">No pending requests at this time.</p>
            </div>
          </div>
        ) : (
          requests.map((req) => (
            <div key={req.id} className="card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{req.title}</span>
                <span className={`badge badge-${req.status === 'completed' ? 'success' : req.status === 'pending' ? 'warning' : 'primary'}`}>
                  {req.status}
                </span>
              </div>
              <div className="card-body">
                <p>{req.description}</p>
                <p className="text-sm text-muted">
                  Priority: {req.priority}
                  {req.due_date && ` · Due: ${new Date(req.due_date).toLocaleDateString()}`}
                </p>
                {req.response && (
                  <div className="alert alert-success" style={{ marginTop: '1rem' }}>
                    <strong>Your response:</strong> {req.response}
                  </div>
                )}
                {req.status === 'pending' && (
                  <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} onClick={() => setActiveRequest(req)}>
                    Respond
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {activeRequest && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Respond to: {activeRequest.title}</h2>
              <button className="modal-close" onClick={() => setActiveRequest(null)}>&times;</button>
            </div>
            <form onSubmit={handleRespond}>
              <div className="modal-body">
                <p>{activeRequest.description}</p>
                <div className="form-group">
                  <label htmlFor="response">Your Response</label>
                  <textarea id="response" className="form-control" rows="4" value={response} onChange={(e) => setResponse(e.target.value)} required placeholder="Describe what you completed or your answer..." />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setActiveRequest(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Response</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentRequests;
