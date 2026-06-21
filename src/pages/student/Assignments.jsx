import { useState, useEffect } from 'react';
import { assignmentsAPI, submissionsAPI } from '../../services/api';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Submission Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeAss, setActiveAss] = useState(null);
  const [submitForm, setSubmitForm] = useState({
    content: '',
    file_url: ''
  });

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await assignmentsAPI.getMyAssignments();
      setAssignments(res.data.data);
    } catch (err) {
      setError('Failed to fetch assignments.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSubmit = (ass) => {
    setActiveAss(ass);
    setSubmitForm({ content: '', file_url: '' });
    setError(null);
    setSuccess(null);
    setIsModalOpen(true);
  };

  const handleCloseSubmit = () => {
    setIsModalOpen(false);
    setActiveAss(null);
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!submitForm.content.trim()) {
      setError('Please provide some written content or code for your submission.');
      return;
    }

    try {
      setLoading(true);
      await submissionsAPI.submit(activeAss.id, submitForm);
      setSuccess(`Assignment "${activeAss.title}" submitted successfully!`);
      handleCloseSubmit();
      loadAssignments();
    } catch (err) {
      setError('Failed to submit assignment.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !isModalOpen) {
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
          <h1>My Assignments</h1>
          <p>Review issued homework assignments, submission history, and grading results</p>
        </div>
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
              <th>Status</th>
              <th>Score</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No assignments issued for your courses.</td>
              </tr>
            ) : (
              assignments.map(ass => (
                <tr key={ass.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {ass.course_code}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#fff' }}>{ass.title}</div>
                    <span style={{ fontSize: '0.775rem', color: 'var(--text-secondary)' }}>{ass.description}</span>
                  </td>
                  <td><span className="counter" style={{ color: ass.status === 'pending' ? 'var(--danger)' : 'var(--text-secondary)' }}>{ass.due_date}</span></td>
                  <td>
                    <span className={`badge badge-${
                      ass.status === 'graded' ? 'success' : ass.status === 'submitted' ? 'warning' : 'primary'
                    }`}>
                      {ass.status}
                    </span>
                  </td>
                  <td>
                    {ass.grade !== null ? (
                      <span className="counter" style={{ color: 'var(--secondary)' }}>{ass.grade} / {ass.points}</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
                    )}
                  </td>
                  <td>
                    {ass.status === 'pending' ? (
                      <button 
                        className="btn btn-primary btn-sm" 
                        onClick={() => handleOpenSubmit(ass)}
                      >
                        📤 Submit Homework
                      </button>
                    ) : ass.status === 'graded' ? (
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)' }}>
                        <strong>Feedback:</strong> {ass.feedback || 'None'}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Waiting for grading</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Submission Modal */}
      {isModalOpen && activeAss && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Submit Assignment</h2>
              <button className="modal-close" onClick={handleCloseSubmit}>&times;</button>
            </div>
            <form onSubmit={handleSubmitWork}>
              <div className="modal-body">
                <div style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>{activeAss.title}</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Due Date: {activeAss.due_date} • Points Value: {activeAss.points} pts
                  </p>
                </div>

                <div className="form-group">
                  <label htmlFor="submit_content">Your Answer / Submission Text</label>
                  <textarea 
                    id="submit_content"
                    className="form-textarea"
                    rows={6}
                    placeholder="Enter your answers or paste your homework solution code here..."
                    value={submitForm.content}
                    onChange={(e) => setSubmitForm({ ...submitForm, content: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="submit_file">Submit URL Link (GitHub / Google Drive etc. - Optional)</label>
                  <input 
                    type="url"
                    id="submit_file"
                    className="form-control"
                    placeholder="https://github.com/yourusername/repo"
                    value={submitForm.file_url}
                    onChange={(e) => setSubmitForm({ ...submitForm, file_url: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseSubmit}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Submission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAssignments;
