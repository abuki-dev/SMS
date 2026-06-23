import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(formData);
    if (result.success) {
      navigate("/");
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoMark}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="#4F46E5" />
              <path
                d="M7 14h14M14 7l7 7-7 7"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 style={styles.appName}>Student Management System</h1>
          <p style={styles.subtitle}>Sign in to your account</p>
        </div>

        {/* Demo hint */}
        <div style={styles.demoBox}>
          <span style={styles.demoBadge}>Demo</span>
          <span style={styles.demoText}>
            Use password <code style={styles.code}>password</code> with:&nbsp;
            <strong>admin@sms.com</strong> · teacher@sms.com · student@sms.com
          </span>
        </div>

        {/* Error */}
        {error && (
          <div style={styles.errorBox}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              style={{ flexShrink: 0 }}
            >
              <circle cx="8" cy="8" r="7.5" stroke="#DC2626" />
              <path
                d="M8 5v3.5M8 11h.01"
                stroke="#DC2626"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label} htmlFor="email">
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
              placeholder="you@example.com"
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <div style={styles.labelRow}>
              <label style={styles.label} htmlFor="password">
                Password
              </label>
              <Link to="/forgot-password" style={styles.forgotLink}>
                Forgot password?
              </Link>
            </div>
            <div style={styles.passwordWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                style={{ ...styles.input, paddingRight: "2.75rem" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.submitBtn, opacity: loading ? 0.75 : 1 }}
          >
            {loading ? (
              <span style={styles.spinnerRow}>
                <span style={styles.spinner} />
                Signing in…
              </span>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        {/* Footer */}
        <p style={styles.footer}>
          Don't have an account?{" "}
          <Link to="/register" style={styles.registerLink}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(135deg, #f0f4ff 0%, #fafafa 60%, #f5f3ff 100%)",
    padding: "1.5rem",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#ffffff",
    borderRadius: "16px",
    boxShadow:
      "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -1px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.05)",
    padding: "2.25rem 2.25rem 2rem",
  },
  header: {
    textAlign: "center",
    marginBottom: "1.5rem",
  },
  logoMark: {
    display: "inline-flex",
    marginBottom: "0.875rem",
  },
  appName: {
    fontSize: "1.125rem",
    fontWeight: 600,
    color: "#111827",
    margin: "0 0 0.25rem",
    letterSpacing: "-0.01em",
  },
  subtitle: {
    fontSize: "0.9rem",
    color: "#6B7280",
    margin: 0,
  },
  demoBox: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.5rem",
    background: "#F0F9FF",
    border: "1px solid #BAE6FD",
    borderRadius: "10px",
    padding: "0.75rem 1rem",
    marginBottom: "1.25rem",
    fontSize: "0.8rem",
    color: "#0C4A6E",
    lineHeight: 1.5,
  },
  demoBadge: {
    flexShrink: 0,
    fontSize: "0.7rem",
    fontWeight: 600,
    background: "#0EA5E9",
    color: "#fff",
    padding: "1px 7px",
    borderRadius: "999px",
    marginTop: "1px",
  },
  demoText: {
    color: "#0369A1",
  },
  code: {
    fontFamily: "monospace",
    background: "#E0F2FE",
    padding: "1px 5px",
    borderRadius: "4px",
    fontSize: "0.78rem",
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#FEF2F2",
    border: "1px solid #FECACA",
    borderRadius: "10px",
    padding: "0.75rem 1rem",
    marginBottom: "1.25rem",
    fontSize: "0.85rem",
    color: "#DC2626",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.1rem",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "0.375rem",
  },
  labelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: 500,
    color: "#374151",
  },
  forgotLink: {
    fontSize: "0.8rem",
    color: "#4F46E5",
    textDecoration: "none",
  },
  input: {
    width: "100%",
    padding: "0.625rem 0.875rem",
    fontSize: "0.9rem",
    color: "#111827",
    background: "#F9FAFB",
    border: "1px solid #E5E7EB",
    borderRadius: "8px",
    outline: "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
    boxSizing: "border-box",
    lineHeight: 1.5,
  },
  passwordWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  eyeBtn: {
    position: "absolute",
    right: "0.75rem",
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 0,
    color: "#9CA3AF",
    display: "flex",
    alignItems: "center",
  },
  submitBtn: {
    marginTop: "0.25rem",
    width: "100%",
    padding: "0.7rem",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#ffffff",
    background: "#4F46E5",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background 0.15s",
    letterSpacing: "0.01em",
  },
  spinnerRow: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  spinner: {
    width: "15px",
    height: "15px",
    border: "2px solid rgba(255,255,255,0.35)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
    display: "inline-block",
  },
  footer: {
    textAlign: "center",
    marginTop: "1.5rem",
    fontSize: "0.85rem",
    color: "#6B7280",
  },
  registerLink: {
    color: "#4F46E5",
    fontWeight: 500,
    textDecoration: "none",
  },
};

export default Login;
