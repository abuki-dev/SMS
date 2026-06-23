import { useState, useEffect } from "react";
import { announcementsAPI } from "../../services/api";

const T = {
  page: { fontFamily: "var(--sans)" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "1.75rem",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  title: {
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "#fff",
    margin: "0 0 0.2rem",
    letterSpacing: "-0.02em",
  },
  sub: { fontSize: "0.875rem", color: "var(--text-muted)", margin: 0 },
  btnPrimary: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    padding: "0.55rem 1.125rem",
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#fff",
    background: "#059669",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
  btnSecondary: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    padding: "0.55rem 1.125rem",
    fontSize: "0.85rem",
    fontWeight: 500,
    color: "var(--text-secondary)",
    background: "transparent",
    border: "1px solid var(--border-color)",
    borderRadius: 8,
    cursor: "pointer",
  },
  toast: (ok) => ({
    padding: "0.875rem 1rem",
    borderRadius: 8,
    marginBottom: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    background: ok ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
    color: ok ? "#6ee7b7" : "#fca5a5",
    border: `1px solid ${ok ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}`,
  }),
  card: (pinned) => ({
    background: "var(--bg-surface)",
    border: `1px solid ${pinned ? "rgba(5,150,105,0.45)" : "var(--border-color)"}`,
    borderRadius: 12,
    overflow: "hidden",
  }),
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.65)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    padding: "1rem",
  },
  modal: {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-color)",
    borderRadius: 14,
    width: "100%",
    maxWidth: 520,
    maxHeight: "90vh",
    overflow: "auto",
    boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
  },
  label: {
    fontSize: "0.83rem",
    fontWeight: 500,
    color: "var(--text-secondary)",
    display: "block",
    marginBottom: "0.4rem",
  },
  input: {
    width: "100%",
    background: "rgba(17,24,39,0.5)",
    border: "1px solid var(--border-color)",
    borderRadius: 8,
    padding: "0.625rem 0.875rem",
    fontSize: "0.875rem",
    color: "#fff",
    outline: "none",
    boxSizing: "border-box",
  },
};

const TeacherAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "" });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await announcementsAPI.getAll();
      setAnnouncements(res.data.data || []);
    } catch {
      setError("Failed to fetch announcements.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await announcementsAPI.create({ ...formData, is_pinned: false });
      setSuccess("Announcement posted!");
      setIsModalOpen(false);
      setFormData({ title: "", content: "" });
      load();
    } catch {
      setError("Failed to post announcement.");
    }
  };

  if (loading)
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "40vh",
          gap: "1rem",
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            border: "3px solid var(--border-color)",
            borderTop: "3px solid #059669",
            borderRadius: "50%",
            animation: "spin 0.75s linear infinite",
          }}
        />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-muted)",
            margin: 0,
          }}
        >
          Loading announcements…
        </p>
      </div>
    );

  return (
    <div style={T.page}>
      <div style={T.header}>
        <div>
          <h1 style={T.title}>Announcements Board</h1>
          <p style={T.sub}>
            Read university alerts and post class notifications
          </p>
        </div>
        <button
          style={T.btnPrimary}
          onClick={() => {
            setFormData({ title: "", content: "" });
            setIsModalOpen(true);
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Post Announcement
        </button>
      </div>

      {success && <div style={T.toast(true)}>{success}</div>}
      {error && <div style={T.toast(false)}>{error}</div>}

      {announcements.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "var(--text-muted)",
          }}
        >
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📢</div>
          No announcements posted yet.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {announcements.map((ann) => (
            <div key={ann.id} style={T.card(ann.is_pinned)}>
              {ann.is_pinned && (
                <div
                  style={{
                    height: 3,
                    background: "linear-gradient(90deg,#059669,#0891b2)",
                  }}
                />
              )}
              <div style={{ padding: "1.25rem 1.5rem" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    marginBottom: "0.75rem",
                    flexWrap: "wrap",
                  }}
                >
                  {ann.is_pinned && (
                    <span
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        background: "rgba(5,150,105,0.15)",
                        color: "#6ee7b7",
                        padding: "2px 8px",
                        borderRadius: 999,
                        border: "1px solid rgba(5,150,105,0.3)",
                      }}
                    >
                      📌 Pinned
                    </span>
                  )}
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "1rem",
                      fontWeight: 600,
                      color: "#fff",
                    }}
                  >
                    {ann.title}
                  </h3>
                </div>
                <p
                  style={{
                    margin: "0 0 1rem",
                    fontSize: "0.9rem",
                    color: "var(--text-secondary)",
                    lineHeight: 1.65,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {ann.content}
                </p>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    borderTop: "1px solid var(--border-color)",
                    paddingTop: "0.75rem",
                  }}
                >
                  <span>
                    By{" "}
                    <strong style={{ color: "var(--text-secondary)" }}>
                      {ann.author_name || "Faculty"}
                    </strong>
                  </span>
                  <span>
                    {ann.created_at
                      ? new Date(ann.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : ""}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div style={T.overlay}>
          <div style={T.modal}>
            <div
              style={{
                padding: "1.125rem 1.5rem",
                borderBottom: "1px solid var(--border-color)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: "1rem",
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                Post Class Alert
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-muted)",
                  fontSize: "1.4rem",
                  cursor: "pointer",
                  lineHeight: 1,
                }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div
                style={{
                  padding: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <div>
                  <label style={T.label}>Subject</label>
                  <input
                    style={T.input}
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                    placeholder="e.g. Lab session rescheduled"
                  />
                </div>
                <div>
                  <label style={T.label}>Message</label>
                  <textarea
                    style={{ ...T.input, minHeight: 110, resize: "vertical" }}
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    required
                    placeholder="Type announcement details…"
                  />
                </div>
              </div>
              <div
                style={{
                  padding: "0.875rem 1.5rem",
                  borderTop: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "0.75rem",
                  background: "rgba(0,0,0,0.15)",
                }}
              >
                <button
                  type="button"
                  style={T.btnSecondary}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" style={T.btnPrimary}>
                  Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAnnouncements;
