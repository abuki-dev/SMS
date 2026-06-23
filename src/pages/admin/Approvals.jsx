import { useState, useEffect } from "react";
import {
  s,
  Spinner,
  Toast,
  Modal,
  EmptyState,
  Badge,
  RefreshBtn,
} from "./styles";

const AdminApprovals = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [filters, setFilters] = useState({ role: "", search: "" });
  const [rejectModal, setRejectModal] = useState({
    isOpen: false,
    userId: null,
    userName: "",
  });
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams(
        Object.entries(filters).filter(([, v]) => v),
      ).toString();
      const token = localStorage.getItem("sms_token");
      const headers = { Authorization: `Bearer ${token}` };
      const [pRes, sRes] = await Promise.all([
        fetch(`/api/approvals/pending?${params}`, { headers }),
        fetch("/api/approvals/stats", { headers }),
      ]);
      const pData = await pRes.json();
      const sData = await sRes.json();
      setPendingRequests(pData.data || []);
      setStats(sData.data);
    } catch {
      setError("Failed to load approval requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    if (!window.confirm("Approve this account?")) return;
    try {
      const res = await fetch("/api/approvals/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
        },
        body: JSON.stringify({ user_id: userId }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Account approved!");
        loadData();
      } else setError(data.message);
    } catch {
      setError("Failed to approve account.");
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setError("Rejection reason is required.");
      return;
    }
    try {
      const res = await fetch("/api/approvals/reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
        },
        body: JSON.stringify({
          user_id: rejectModal.userId,
          rejection_reason: rejectReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Account rejected.");
        setRejectModal({ isOpen: false, userId: null, userName: "" });
        setRejectReason("");
        loadData();
      } else setError(data.message);
    } catch {
      setError("Failed to reject account.");
    }
  };

  if (loading) return <Spinner text="Loading approval requests…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Account Approvals</h1>
          <p style={s.pageSub}>
            Review and approve pending student & teacher registrations
          </p>
        </div>
        <RefreshBtn onClick={loadData} />
      </div>

      <Toast success={success} error={error} />

      {/* Stats */}
      {stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
            gap: "1rem",
            marginBottom: "1.5rem",
          }}
        >
          {[
            {
              label: "Pending",
              value: stats.total_pending,
              color: "#D97706",
              bg: "rgba(217,119,6,0.1)",
            },
            {
              label: "Pending Students",
              value: stats.pending_students,
              color: "#0891b2",
              bg: "rgba(8,145,178,0.1)",
            },
            {
              label: "Pending Teachers",
              value: stats.pending_teachers,
              color: "#059669",
              bg: "rgba(5,150,105,0.1)",
            },
            {
              label: "Total Approved",
              value: stats.total_approved,
              color: "#6366f1",
              bg: "rgba(99,102,241,0.1)",
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                padding: "1.25rem",
              }}
            >
              <p
                style={{
                  margin: "0 0 0.4rem",
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  fontWeight: 500,
                }}
              >
                {item.label}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "1.75rem",
                  fontWeight: 700,
                  color: item.color,
                }}
              >
                {item.value ?? 0}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          marginBottom: "1.25rem",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <svg
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            style={{ ...s.input, paddingLeft: 32 }}
            placeholder="Search by name or email…"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <select
          style={{ ...s.select, width: 160 }}
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
        >
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="teacher">Teachers</option>
        </select>
      </div>

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {["Name", "Email", "Role", "Registered", "Actions"].map((h) => (
                <th key={h} style={s.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pendingRequests.length === 0 ? (
              <tr>
                <td colSpan="5">
                  <EmptyState icon="✅" text="No pending approval requests." />
                </td>
              </tr>
            ) : (
              pendingRequests.map((user) => (
                <tr key={user.id}>
                  <td style={s.td}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.625rem",
                      }}
                    >
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background:
                            user.role === "student"
                              ? "rgba(8,145,178,0.15)"
                              : "rgba(5,150,105,0.15)",
                          color:
                            user.role === "student" ? "#38bdf8" : "#34d399",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                          flexShrink: 0,
                        }}
                      >
                        {(user.name || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <p
                          style={{
                            margin: 0,
                            fontWeight: 600,
                            color: "#fff",
                            fontSize: "0.875rem",
                          }}
                        >
                          {user.name}
                        </p>
                        {user.student_id && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: "0.72rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            ID: {user.student_id}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={s.td}>{user.email}</td>
                  <td style={s.td}>
                    <Badge type={user.role === "student" ? "info" : "normal"}>
                      {user.role}
                    </Badge>
                  </td>
                  <td style={s.td}>
                    {new Date(user.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td style={s.td}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        onClick={() => handleApprove(user.id)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          padding: "0.35rem 0.75rem",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          background: "rgba(16,185,129,0.15)",
                          color: "#6ee7b7",
                          border: "1px solid rgba(16,185,129,0.3)",
                          borderRadius: 6,
                          cursor: "pointer",
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Approve
                      </button>
                      <button
                        onClick={() =>
                          setRejectModal({
                            isOpen: true,
                            userId: user.id,
                            userName: user.name,
                          })
                        }
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          padding: "0.35rem 0.75rem",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          background: "rgba(239,68,68,0.12)",
                          color: "#fca5a5",
                          border: "1px solid rgba(239,68,68,0.25)",
                          borderRadius: 6,
                          cursor: "pointer",
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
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

      <Modal
        isOpen={rejectModal.isOpen}
        onClose={() =>
          setRejectModal({ isOpen: false, userId: null, userName: "" })
        }
        title={`Reject Account — ${rejectModal.userName}`}
        footer={
          <>
            <button
              style={s.btnSecondary}
              onClick={() =>
                setRejectModal({ isOpen: false, userId: null, userName: "" })
              }
            >
              Cancel
            </button>
            <button
              style={{ ...s.btnPrimary, background: "#DC2626" }}
              onClick={handleReject}
            >
              Reject Account
            </button>
          </>
        }
      >
        <div style={s.fieldGroup}>
          <label style={s.label}>Rejection Reason *</label>
          <textarea
            style={{ ...s.textarea, minHeight: 100 }}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            required
            placeholder="Provide a reason for rejection…"
          />
        </div>
      </Modal>
    </div>
  );
};

export default AdminApprovals;
