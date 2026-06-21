import { useState, useEffect } from 'react';
import { announcementsAPI } from '../../services/api';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create');
  const [currentAnn, setCurrentAnn] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    is_pinned: false
  });

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const res = await announcementsAPI.getAll();
      setAnnouncements(res.data.data);
    } catch (err) {
      setError('Failed to fetch announcements.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, ann = null) => {
    setModalType(type);
    setCurrentAnn(ann);
    setError(null);
    setSuccess(null);

    if (type === 'edit' && ann) {
      setFormData({
        title: ann.title,
        content: ann.content,
        is_pinned: !!ann.is_pinned
      });
    } else {
      setFormData({
        title: '',
        content: '',
        is_pinned: false
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentAnn(null);
  };

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: val
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === 'create') {
        await announcementsAPI.create(formData);
        setSuccess('Announcement posted successfully!');
      } else {
        await announcementsAPI.update(currentAnn.id, formData);
        setSuccess('Announcement updated successfully!');
      }
      handleCloseModal();
      loadAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete the announcement: "${title}"?`)) {
      try {
        await announcementsAPI.delete(id);
        setSuccess('Announcement deleted successfully!');
        loadAnnouncements();
      } catch (err) {
        setError('Failed to delete announcement.');
      }
    }
  };

  const handleTogglePin = async (id, isPinned) => {
    try {
      if (isPinned) {
        await announcementsAPI.unpin(id);
      } else {
        await announcementsAPI.pin(id);
      }
      loadAnnouncements();
    } catch (err) {
      setError('Failed to change pinned status.');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading announcements...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Announcements Broadcast</h1>
          <p>Send notifications and pin alerts for student/faculty dashboards</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal('create')}>
          📢 Post Announcement
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {announcements.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p className="text-muted">No announcements posted yet.</p>
          </div>
        ) : (
          announcements.map(ann => (
            <div key={ann.id} className="card" style={{ borderColor: ann.is_pinned ? 'rgba(99, 102, 241, 0.4)' : '' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {ann.is_pinned && <span className="badge badge-danger">📌 Pinned</span>}
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', margin: 0 }}>{ann.title}</h3>
                </div>
                <div className="actions-menu">
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleTogglePin(ann.id, ann.is_pinned)}
                    title={ann.is_pinned ? 'Unpin Announcement' : 'Pin Announcement'}
                  >
                    {ann.is_pinned ? '📍 Unpin' : '📌 Pin'}
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm" 
                    onClick={() => handleOpenModal('edit', ann)}
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    className="btn btn-danger btn-sm" 
                    onClick={() => handleDelete(ann.id, ann.title)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
              
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', whiteSpace: 'pre-wrap', marginBottom: '1.25rem' }}>
                {ann.content}
              </p>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                <span>Posted by: <strong style={{ color: 'var(--text-secondary)' }}>{ann.author_name}</strong></span>
                <span>Date: {ann.created_at}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{modalType === 'create' ? 'Post New Announcement' : 'Edit Announcement'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="title">Broadcast Title</label>
                  <input 
                    type="text" 
                    id="title" 
                    name="title" 
                    className="form-control" 
                    value={formData.title} 
                    onChange={handleChange} 
                    required 
                    placeholder="e.g. Midterm Grades and Course Registrations"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="content">Announcement Message</label>
                  <textarea 
                    id="content" 
                    name="content" 
                    className="form-textarea" 
                    rows={6}
                    value={formData.content} 
                    onChange={handleChange} 
                    required 
                    placeholder="Type the message details here..."
                  />
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                  <input 
                    type="checkbox" 
                    id="is_pinned" 
                    name="is_pinned" 
                    checked={formData.is_pinned} 
                    onChange={handleChange}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="is_pinned" style={{ marginBottom: 0, cursor: 'pointer' }}>Pin this announcement to the top of all dashboards</label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'create' ? 'Broadcast' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
