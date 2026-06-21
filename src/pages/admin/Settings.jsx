import { useState, useEffect } from 'react';
import { authAPI } from '../../services/api';

const Settings = () => {
  const [profile, setProfile] = useState(null);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [tfaEnabled, setTfaEnabled] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [tfaCode, setTfaCode] = useState('');
  
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setProfile(user);
  }, []);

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

  const handleToggle2FA = async () => {
    setError(null);
    setSuccess(null);
    
    if (tfaEnabled) {
      // Disable
      try {
        await authAPI.disable2FA();
        setTfaEnabled(false);
        setQrCode(null);
        setSuccess('Two-Factor Authentication disabled.');
      } catch (err) {
        setError('Failed to disable 2FA.');
      }
    } else {
      // Enable (Generate QR)
      try {
        const res = await authAPI.enable2FA();
        setQrCode(res.data.data.qr_code);
      } catch (err) {
        setError('Failed to generate 2FA key.');
      }
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await authAPI.verify2FA(tfaCode);
      setTfaEnabled(true);
      setQrCode(null);
      setTfaCode('');
      setSuccess('Two-Factor Authentication activated successfully!');
    } catch (err) {
      setError('Invalid 2FA Verification code.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Security & Account Settings</h1>
          <p>Configure credential security, Two-Factor Authentication, and preferences</p>
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-content" style={{ gridTemplateColumns: '1.2fr 1.8fr', gap: '1.5rem' }}>
        {/* Profile Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">Account Profile</div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="user-avatar" style={{ width: '70px', height: '70px', fontSize: '2rem' }}>
                  {profile?.name?.charAt(0).toUpperCase()}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ fontSize: '1.1rem', color: '#fff', fontWeight: 600 }}>{profile?.name}</h3>
                  <span className="badge badge-danger" style={{ marginTop: '0.25rem' }}>{profile?.role}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Email Address</span>
                  <span style={{ color: '#fff', fontWeight: 550 }}>{profile?.email}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Security Level</span>
                  <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Superuser Admin</span>
                </div>
              </div>
            </div>
          </div>

          {/* Two Factor Authentication */}
          <div className="card">
            <div className="card-header">🛡️ Two-Factor Authentication</div>
            <div className="card-body">
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Require a verification code from an authenticator app (like Google Authenticator) whenever you sign in.
              </p>

              {!qrCode ? (
                <button 
                  className={`btn ${tfaEnabled ? 'btn-danger' : 'btn-success'} btn-block`}
                  onClick={handleToggle2FA}
                >
                  {tfaEnabled ? 'Disable Two-Factor Auth' : '🔒 Enable Two-Factor Auth'}
                </button>
              ) : (
                <div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                    <div style={{ width: '120px', height: '120px', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                      {/* Fake QR code visualization */}
                      <span style={{ color: '#000', fontSize: '3rem' }}>🔳</span>
                    </div>
                    <code style={{ fontSize: '0.75rem' }}>Secret: MOCKSECRET123</code>
                  </div>
                  <form onSubmit={handleVerify2FA}>
                    <div className="form-group">
                      <label>Verification Code</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Enter 6-digit code" 
                        value={tfaCode}
                        onChange={(e) => setTfaCode(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block">Confirm Setup</button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="card">
          <div className="card-header">Change Access Password</div>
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

              <button type="submit" className="btn btn-primary" disabled={loading}>
                Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
