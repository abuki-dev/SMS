import { useState, useEffect } from 'react';
import { usersAPI, authAPI } from '../../services/api';

const TeacherProfile = () => {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setError(null);
      setSuccess(null);
      setLoading(true);
      const res = await authAPI.getProfile();
      const user = res.data.data;
      setProfile(user);
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone || ''
      });
    } catch (err) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      setLoading(true);
      await usersAPI.updateProfile(formData);
      setSuccess('Profile updated successfully!');
      loadProfile();
    } catch (err) {
      setError('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (passwordData.new_password !== passwordData.confirm_password) {
      setError('New passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await authAPI.changePassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      });
      setSuccess('Password updated successfully!');
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Password update failed.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>Review your academic credentials and update personal details</p>
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-content" style={{ gridTemplateColumns: '1.2fr 1.8fr', gap: '1.5rem' }}>
        {/* Profile Card */}
        <div className="card">
          <div className="card-header">Academic Details</div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="user-avatar" style={{ width: '72px', height: '72px', fontSize: '2rem' }}>
                {profile?.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: '1.1rem', color: '#fff', fontWeight: 600 }}>{profile?.name}</h3>
                <span className="badge badge-warning" style={{ marginTop: '0.25rem' }}>{profile?.role}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                <span className="badge badge-success">Active Instructor</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Email</span>
                <span style={{ color: '#fff', fontWeight: 550 }}>{profile?.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Faculty Code</span>
                <span style={{ color: '#fff', fontWeight: 550 }}>FAC0{profile?.id}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Update Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="card">
            <div className="card-header">Update Profile Info</div>
            <div className="card-body">
              <form onSubmit={handleProfileUpdate}>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input 
                    type="text" 
                    id="name" 
                    className="form-control" 
                    value={formData.name} 
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input 
                      type="email" 
                      id="email" 
                      className="form-control" 
                      value={formData.email} 
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input 
                      type="text" 
                      id="phone" 
                      className="form-control" 
                      value={formData.phone} 
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Save Info</button>
              </form>
            </div>
          </div>

          <div className="card">
            <div className="card-header">Update Password</div>
            <div className="card-body">
              <form onSubmit={handlePasswordChange}>
                <div className="form-group">
                  <label htmlFor="current_password">Current Password</label>
                  <input 
                    type="password" 
                    id="current_password" 
                    className="form-control" 
                    value={passwordData.current_password}
                    onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="new_password">New Password</label>
                    <input 
                      type="password" 
                      id="new_password" 
                      className="form-control" 
                      value={passwordData.new_password}
                      onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirm_password">Confirm New Password</label>
                    <input 
                      type="password" 
                      id="confirm_password" 
                      className="form-control" 
                      value={passwordData.confirm_password}
                      onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>Update Password</button>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;
