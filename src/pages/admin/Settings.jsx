import { useState, useEffect } from "react";
import { authAPI } from "../../services/api";
import { s, Toast } from "./styles";

const Settings = () => {
  const [profile, setProfile] = useState(null);
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  const [tfaEnabled, setTfaEnabled] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [tfaCode, setTfaCode] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      setProfile(JSON.parse(localStorage.getItem("sms_user")));
    } catch {}
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (passwordData.password !== passwordData.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }
    try {
      setLoading(true);
      await authAPI.changePassword(passwordData);
      setSuccess("Password updated successfully!");
      setPasswordData({
        current_password: "",
        password: "",
        password_confirmation: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Password update failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle2FA = async () => {
    setError(null);
    setSuccess(null);
    try {
      if (tfaEnabled) {
        await authAPI.disable2FA();
        setTfaEnabled(false);
        setQrCode(null);
        setSuccess("2FA disabled.");
      } else {
        const res = await authAPI.enable2FA();
        setQrCode(res.data.data?.qr_code);
      }
    } catch {
      setError("Failed to toggle 2FA.");
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await authAPI.verify2FA(tfaCode);
      setTfaEnabled(true);
      setQrCode(null);
      setTfaCode("");
      setSuccess("2FA activated successfully!");
    } catch {
      setError("Invalid 2FA code.");
    }
  };

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "A";

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Security & Settings</h1>
          <p style={s.pageSub}>
            Manage credentials, 2FA, and account preferences
          </p>
        </div>
      </div>

      <Toast success={success} error={error} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "300px 1fr",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Profile card */}
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-color)",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--border-color)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                Account Profile
              </p>
            </div>
            <div
              style={{
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#6366f1,#a855f7)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "1.5rem",
                  boxShadow: "0 0 20px rgba(99,102,241,0.3)",
                }}
              >
                {initials}
              </div>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    margin: "0 0 4px",
                    fontWeight: 600,
                    color: "#fff",
                    fontSize: "1rem",
                  }}
                >
                  {profile?.name}
                </p>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 10px",
                    borderRadius: 999,
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    background: "rgba(239,68,68,0.15)",
                    color: "#fca5a5",
                    border: "1px solid rgba(239,68,68,0.3)",
                  }}
                >
                  {profile?.role || "Admin"}
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                  fontSize: "0.82rem",
                }}
              >
                {[
                  { label: "Email", value: profile?.email },
                  { label: "Status", value: "Active", badge: true },
                  { label: "Access Level", value: "Superuser", colored: true },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.4rem 0",
                      borderBottom: "1px solid var(--border-color)",
                    }}
                  >
                    <span style={{ color: "var(--text-muted)" }}>
                      {row.label}
                    </span>
                    {row.badge ? (
                      <span
                        style={{
                          display: "inline-block",
                          padding: "1px 8px",
                          borderRadius: 999,
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          background: "rgba(16,185,129,0.15)",
                          color: "#6ee7b7",
                          border: "1px solid rgba(16,185,129,0.3)",
                        }}
                      >
                        Active
                      </span>
                    ) : (
                      <span
                        style={{
                          color: row.colored ? "#fca5a5" : "#fff",
                          fontWeight: 500,
                        }}
                      >
                        {row.value}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2FA card */}
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-color)",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--border-color)",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6366f1"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                Two-Factor Auth
              </p>
            </div>
            <div style={{ padding: "1.25rem" }}>
              <p
                style={{
                  margin: "0 0 1rem",
                  fontSize: "0.82rem",
                  color: "var(--text-muted)",
                  lineHeight: 1.5,
                }}
              >
                Require a verification code from an authenticator app at
                sign-in.
              </p>
              {!qrCode ? (
                <button
                  onClick={handleToggle2FA}
                  style={{
                    width: "100%",
                    padding: "0.6rem",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    borderRadius: 8,
                    cursor: "pointer",
                    border: "none",
                    background: tfaEnabled
                      ? "rgba(239,68,68,0.15)"
                      : "rgba(16,185,129,0.15)",
                    color: tfaEnabled ? "#fca5a5" : "#6ee7b7",
                  }}
                >
                  {tfaEnabled ? "Disable 2FA" : "🔒 Enable 2FA"}
                </button>
              ) : (
                <form
                  onSubmit={handleVerify2FA}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid var(--border-color)",
                      borderRadius: 8,
                      padding: "1rem",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <div style={{ fontSize: "3.5rem" }}>🔳</div>
                    <code
                      style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}
                    >
                      Secret: MOCKSECRET123
                    </code>
                  </div>
                  <input
                    style={s.input}
                    placeholder="Enter 6-digit code"
                    value={tfaCode}
                    onChange={(e) => setTfaCode(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    style={{
                      ...s.btnPrimary,
                      width: "100%",
                      justifyContent: "center",
                    }}
                  >
                    Confirm Setup
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Change password card */}
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-color)",
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "1rem 1.25rem",
              borderBottom: "1px solid var(--border-color)",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "#fff",
              }}
            >
              Change Password
            </p>
          </div>
          <form
            onSubmit={handlePasswordChange}
            style={{
              padding: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div style={s.fieldGroup}>
              <label style={s.label}>Current Password</label>
              <input
                type="password"
                style={s.input}
                value={passwordData.current_password}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    current_password: e.target.value,
                  })
                }
                required
              />
            </div>
            <div style={s.formRow}>
              <div style={s.fieldGroup}>
                <label style={s.label}>New Password</label>
                <input
                  type="password"
                  style={s.input}
                  value={passwordData.password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      password: e.target.value,
                    })
                  }
                  required
                  placeholder="Min. 8 characters"
                />
              </div>
              <div style={s.fieldGroup}>
                <label style={s.label}>Confirm New Password</label>
                <input
                  type="password"
                  style={s.input}
                  value={passwordData.password_confirmation}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      password_confirmation: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            {/* Password strength hint */}
            <div
              style={{
                background: "rgba(99,102,241,0.06)",
                border: "1px solid rgba(99,102,241,0.15)",
                borderRadius: 8,
                padding: "0.875rem 1rem",
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              Password requirements: at least{" "}
              <strong style={{ color: "var(--text-secondary)" }}>
                8 characters
              </strong>
              , mix of uppercase, lowercase, and numbers recommended.
            </div>

            <div>
              <button type="submit" style={s.btnPrimary} disabled={loading}>
                {loading ? "Updating…" : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
