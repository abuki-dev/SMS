import { useState, useEffect } from "react";
import { requestsAPI, usersAPI } from "../../services/api";
import {
  s,
  Spinner,
  Toast,
  Modal,
  EmptyState,
  Badge,
  ActionBtn,
  RefreshBtn,
} from "./styles";

const PRIORITY_STYLE = {
  urgent: {
    bg: "rgba(239,68,68,0.12)",
    color: "#fca5a5",
    border: "rgba(239,68,68,0.3)",
  },
  high: {
    bg: "rgba(245,158,11,0.12)",
    color: "#fde047",
    border: "rgba(245,158,11,0.3)",
  },
  normal: {
    bg: "rgba(99,102,241,0.12)",
    color: "#a5b4fc",
    border: "rgba(99,102,241,0.3)",
  },
  low: {
    bg: "rgba(107,114,128,0.12)",
    color: "#9ca3af",
    border: "rgba(107,114,128,0.3)",
  },
};

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "general",
    target_role: "student",
    target_user_id: "",
    priority: "normal",
    due_date: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [rRes, uRes] = await Promise.all([
        requestsAPI.getAll(),
        usersAPI.getAll(),
      ]);
      setRequests(rRes.data.data || []);
      setUsers(uRes.data.data || []);
    } catch {
      setError("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await requestsAPI.create({
        ...formData,
        target_user_id: formData.target_user_id
          ? parseInt(formData.target_user_id)
          : null,
      });
      setSuccess("Request sent!");
      setIsModalOpen(false);
      setFormData({
        title: "",
        description: "",
        type: "general",
        target_role: "student",
        target_user_id: "",
        priority: "normal",
        due_date: "",
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create request.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this request?")) return;
    try {
      await requestsAPI.delete(id);
      setSuccess("Deleted.");
      loadData();
    } catch {
      setError("Failed to delete.");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await requestsAPI.updateStatus(id, status);
      loadData();
    } catch {
      setError("Failed to update status.");
    }
  };

  const filteredUsers = users.filter((u) => u.role === formData.target_role);

  if (loading) return <Spinner text="Loading requests…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Requests</h1>
          <p style={s.pageSub}>
            Send tasks and requests to students and teachers
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <RefreshBtn onClick={loadData} />
          <button style={s.btnPrimary} onClick={() => setIsModalOpen(true)}>
            <svg
              width="15"
              height="15"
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
            New Request
          </button>
        </div>
      </div>

      <Toast success={success} error={error} />

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {[
                "Title",
                "Target",
                "Priority",
                "Due Date",
                "Status",
                "Actions",
              ].map((h) => (
                <th key={h} style={s.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr>
                <td colSpan="6">
                  <EmptyState
                    icon="📋"
                    text="No requests yet. Create one to notify users."
                  />
                </td>
              </tr>
            ) : (
              requests.map((req) => {
                const pc =
                  PRIORITY_STYLE[req.priority] || PRIORITY_STYLE.normal;
                return (
                  <tr key={req.id}>
                    <td style={s.td}>
                      <p
                        style={{
                          margin: "0 0 2px",
                          fontWeight: 600,
                          color: "#fff",
                          fontSize: "0.875rem",
                        }}
                      >
                        {req.title}
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.75rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {req.description?.slice(0, 60)}…
                      </p>
                    </td>
                    <td style={s.td}>
                      <Badge type="info">{req.target_role}</Badge>
                      {req.target_user_name && (
                        <span
                          style={{
                            marginLeft: 6,
                            fontSize: "0.75rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          → {req.target_user_name}
                        </span>
                      )}
                    </td>
                    <td style={s.td}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: 999,
                          fontSize: "0.72rem",
                          fontWeight: 600,
                          background: pc.bg,
                          color: pc.color,
                          border: `1px solid ${pc.border}`,
                        }}
                      >
                        {req.priority}
                      </span>
                    </td>
                    <td style={s.td}>
                      {req.due_date ? (
                        new Date(req.due_date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>—</span>
                      )}
                    </td>
                    <td style={s.td}>
                      <select
                        value={req.status}
                        onChange={(e) =>
                          handleStatusChange(req.id, e.target.value)
                        }
                        style={{
                          ...s.select,
                          padding: "0.3rem 0.6rem",
                          fontSize: "0.78rem",
                          width: "auto",
                        }}
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="declined">Declined</option>
                      </select>
                    </td>
                    <td style={s.td}>
                      <ActionBtn
                        variant="danger"
                        onClick={() => handleDelete(req.id)}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        </svg>
                        Delete
                      </ActionBtn>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Send New Request"
        footer={
          <>
            <button
              style={s.btnSecondary}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button style={s.btnPrimary} form="req-form" type="submit">
              Send Request
            </button>
          </>
        }
      >
        <form id="req-form" onSubmit={handleSubmit}>
          <div style={s.fieldGroup}>
            <label style={s.label}>Title</label>
            <input
              style={s.input}
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.label}>Description</label>
            <textarea
              style={s.textarea}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              required
            />
          </div>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Send To</label>
              <select
                style={s.select}
                value={formData.target_role}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    target_role: e.target.value,
                    target_user_id: "",
                  })
                }
              >
                <option value="student">All Students</option>
                <option value="teacher">All Teachers</option>
                <option value="all">Everyone</option>
              </select>
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>
                Specific User{" "}
                <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
                  (optional)
                </span>
              </label>
              <select
                style={s.select}
                value={formData.target_user_id}
                onChange={(e) =>
                  setFormData({ ...formData, target_user_id: e.target.value })
                }
              >
                <option value="">— Broadcast to role —</option>
                {filteredUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Priority</label>
              <select
                style={s.select}
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Due Date</label>
              <input
                type="date"
                style={s.input}
                value={formData.due_date}
                onChange={(e) =>
                  setFormData({ ...formData, due_date: e.target.value })
                }
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminRequests;
