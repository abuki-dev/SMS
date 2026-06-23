import { useState, useEffect } from "react";
import { requestsAPI } from "../../services/api";

const STATUS_STYLE = {
  completed: {
    bg: "rgba(16,185,129,0.12)",
    color: "#6ee7b7",
    border: "rgba(16,185,129,0.3)",
  },
  pending: {
    bg: "rgba(245,158,11,0.12)",
    color: "#fde047",
    border: "rgba(245,158,11,0.3)",
  },
  in_progress: {
    bg: "rgba(99,102,241,0.12)",
    color: "#a5b4fc",
    border: "rgba(99,102,241,0.3)",
  },
  declined: {
    bg: "rgba(239,68,68,0.12)",
    color: "#fca5a5",
    border: "rgba(239,68,68,0.3)",
  },
};
const PRIORITY_STYLE = {
  urgent: { bg: "rgba(239,68,68,0.12)", color: "#fca5a5" },
  high: { bg: "rgba(245,158,11,0.12)", color: "#fde047" },
  normal: { bg: "rgba(99,102,241,0.12)", color: "#a5b4fc" },
  low: { bg: "rgba(107,114,128,0.12)", color: "#9ca3af" },
};

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.65)",
  backdropFilter: "blur(4px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 100,
  padding: "1rem",
};
const modal = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-color)",
  borderRadius: 14,
  width: "100%",
  maxWidth: 500,
  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
};

const TeacherRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeRequest, setActiveRequest] = useState(null);
  const [response, setResponse] = useState("");

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      const res = await requestsAPI.getAll();
      setRequests(res.data.data || []);
    } catch {
      setError("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (e) => {
    e.preventDefault();
    if (!response.trim()) return;
    try {
      await requestsAPI.respond(activeRequest.id, {
        response,
        status: "completed",
      });
      setSuccess("Response submitted!");
      setActiveRequest(null);
      setResponse("");
      load();
    } catch {
      setError("Failed to submit response.");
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
          Loading requests…
        </p>
      </div>
    );

  return (
    <div style={{ fontFamily: "var(--sans)" }}>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1
          style={{
            fontSize: "1.4rem",
            fontWeight: 700,
            color: "#fff",
            margin: "0 0 0.2rem",
            letterSpacing: "-0.02em",
          }}
        >
          Admin Requests
        </h1>
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-muted)",
            margin: 0,
          }}
        >
          Tasks and requests from the administration
        </p>
      </div>

      {success && (
        <div
          style={{
            padding: "0.875rem 1rem",
            borderRadius: 8,
            marginBottom: "1rem",
            fontSize: "0.875rem",
            background: "rgba(16,185,129,0.1)",
            color: "#6ee7b7",
            border: "1px solid rgba(16,185,129,0.2)",
          }}
        >
          {success}
        </div>
      )}
      {error && (
        <div
          style={{
            padding: "0.875rem 1rem",
            borderRadius: 8,
            marginBottom: "1rem",
            fontSize: "0.875rem",
            background: "rgba(239,68,68,0.1)",
            color: "#fca5a5",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          {error}
        </div>
      )}

      {requests.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-color)",
            borderRadius: 12,
          }}
        >
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📋</div>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.875rem",
              margin: 0,
            }}
          >
            No pending requests at this time.
          </p>
        </div>
      ) : (
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}
        >
          {requests.map((req) => {
            const sc = STATUS_STYLE[req.status] || STATUS_STYLE.pending;
            const pc = PRIORITY_STYLE[req.priority] || PRIORITY_STYLE.normal;
            return (
              <div
                key={req.id}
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
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "1px solid var(--border-color)",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "0.95rem",
                      fontWeight: 600,
                      color: "#fff",
                    }}
                  >
                    {req.title}
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.5rem",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        padding: "2px 8px",
                        borderRadius: 999,
                        background: pc.bg,
                        color: pc.color,
                      }}
                    >
                      {req.priority}
                    </span>
                    <span
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        padding: "2px 8px",
                        borderRadius: 999,
                        background: sc.bg,
                        color: sc.color,
                        border: `1px solid ${sc.border}`,
                      }}
                    >
                      {req.status}
                    </span>
                  </div>
                </div>
                <div style={{ padding: "1rem 1.25rem" }}>
                  <p
                    style={{
                      margin: "0 0 0.75rem",
                      fontSize: "0.875rem",
                      color: "var(--text-secondary)",
                      lineHeight: 1.6,
                    }}
                  >
                    {req.description}
                  </p>
                  {req.due_date && (
                    <p
                      style={{
                        margin: "0 0 0.75rem",
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Due:{" "}
                      <strong style={{ color: "var(--text-secondary)" }}>
                        {new Date(req.due_date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </strong>
                    </p>
                  )}
                  {req.response && (
                    <div
                      style={{
                        padding: "0.75rem",
                        background: "rgba(16,185,129,0.06)",
                        border: "1px solid rgba(16,185,129,0.15)",
                        borderRadius: 8,
                        fontSize: "0.82rem",
                        color: "#6ee7b7",
                        marginBottom: "0.75rem",
                      }}
                    >
                      <strong>Your response:</strong> {req.response}
                    </div>
                  )}
                  {req.status === "pending" && (
                    <button
                      onClick={() => {
                        setActiveRequest(req);
                        setResponse("");
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        padding: "0.45rem 0.875rem",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        color: "#fff",
                        background: "#059669",
                        border: "none",
                        borderRadius: 8,
                        cursor: "pointer",
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                      Respond
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeRequest && (
        <div style={overlay}>
          <div style={modal}>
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
                Respond: {activeRequest.title}
              </h3>
              <button
                onClick={() => setActiveRequest(null)}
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
            <form onSubmit={handleRespond}>
              <div style={{ padding: "1.25rem" }}>
                <p
                  style={{
                    margin: "0 0 1rem",
                    fontSize: "0.875rem",
                    color: "var(--text-secondary)",
                    lineHeight: 1.6,
                  }}
                >
                  {activeRequest.description}
                </p>
                <label
                  style={{
                    fontSize: "0.83rem",
                    fontWeight: 500,
                    color: "var(--text-secondary)",
                    display: "block",
                    marginBottom: "0.4rem",
                  }}
                >
                  Your Response
                </label>
                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  required
                  rows={4}
                  placeholder="Confirm completion or provide details…"
                  style={{
                    width: "100%",
                    background: "rgba(17,24,39,0.5)",
                    border: "1px solid var(--border-color)",
                    borderRadius: 8,
                    padding: "0.625rem 0.875rem",
                    fontSize: "0.875rem",
                    color: "#fff",
                    outline: "none",
                    resize: "vertical",
                    boxSizing: "border-box",
                  }}
                />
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
                  onClick={() => setActiveRequest(null)}
                  style={{
                    padding: "0.5rem 1rem",
                    fontSize: "0.85rem",
                    fontWeight: 500,
                    color: "var(--text-secondary)",
                    background: "transparent",
                    border: "1px solid var(--border-color)",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "0.5rem 1rem",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "#fff",
                    background: "#059669",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                >
                  Submit Response
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherRequests;
