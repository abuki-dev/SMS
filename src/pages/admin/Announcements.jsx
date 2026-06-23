import { useState, useEffect } from "react";
import { announcementsAPI } from "../../services/api";
import {
  s,
  Spinner,
  Toast,
  Modal,
  EmptyState,
  ActionBtn,
  RefreshBtn,
} from "./styles";

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("create");
  const [currentAnn, setCurrentAnn] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    is_pinned: false,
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
    } catch {
      setError("Failed to fetch announcements.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, ann = null) => {
    setModalType(type);
    setCurrentAnn(ann);
    setError(null);
    setSuccess(null);
    setFormData(
      type === "edit" && ann
        ? { title: ann.title, content: ann.content, is_pinned: !!ann.is_pinned }
        : { title: "", content: "", is_pinned: false },
    );
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === "create") {
        await announcementsAPI.create(formData);
        setSuccess("Announcement posted!");
      } else {
        await announcementsAPI.update(currentAnn.id, formData);
        setSuccess("Announcement updated!");
      }
      setIsModalOpen(false);
      loadAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await announcementsAPI.delete(id);
      setSuccess("Deleted.");
      loadAnnouncements();
    } catch {
      setError("Failed to delete.");
    }
  };

  const handleTogglePin = async (id, isPinned) => {
    try {
      if (isPinned) await announcementsAPI.unpin(id);
      else await announcementsAPI.pin(id);
      loadAnnouncements();
    } catch {
      setError("Failed to update pin status.");
    }
  };

  if (loading) return <Spinner text="Loading announcements…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Announcements</h1>
          <p style={s.pageSub}>Broadcast alerts and pin important notices</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <RefreshBtn onClick={loadAnnouncements} />
          <button
            style={s.btnPrimary}
            onClick={() => handleOpenModal("create")}
          >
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
            Post Announcement
          </button>
        </div>
      </div>

      <Toast success={success} error={error} />

      {announcements.length === 0 ? (
        <EmptyState icon="📢" text="No announcements posted yet." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {announcements.map((ann) => (
            <div
              key={ann.id}
              style={{
                background: "var(--bg-surface)",
                border: `1px solid ${ann.is_pinned ? "rgba(99,102,241,0.5)" : "var(--border-color)"}`,
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: ann.is_pinned
                  ? "0 0 0 1px rgba(99,102,241,0.2)"
                  : "none",
              }}
            >
              {/* Pin stripe */}
              {ann.is_pinned && (
                <div
                  style={{
                    height: 3,
                    background: "linear-gradient(90deg,#6366f1,#a855f7)",
                  }}
                />
              )}
              <div style={{ padding: "1.25rem 1.5rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "1rem",
                    marginBottom: "0.875rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      flexWrap: "wrap",
                    }}
                  >
                    {ann.is_pinned && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "0.72rem",
                          fontWeight: 600,
                          background: "rgba(99,102,241,0.15)",
                          color: "#a5b4fc",
                          padding: "2px 8px",
                          borderRadius: 999,
                          border: "1px solid rgba(99,102,241,0.3)",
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
                  <div
                    style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}
                  >
                    <button
                      onClick={() => handleTogglePin(ann.id, ann.is_pinned)}
                      style={{
                        ...s.btnSecondary,
                        padding: "0.35rem 0.75rem",
                        fontSize: "0.78rem",
                      }}
                    >
                      {ann.is_pinned ? "Unpin" : "📌 Pin"}
                    </button>
                    <ActionBtn onClick={() => handleOpenModal("edit", ann)}>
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
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      Edit
                    </ActionBtn>
                    <ActionBtn
                      variant="danger"
                      onClick={() => handleDelete(ann.id, ann.title)}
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
                  </div>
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
                      {ann.author_name || "Admin"}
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalType === "create" ? "Post Announcement" : "Edit Announcement"
        }
        footer={
          <>
            <button
              style={s.btnSecondary}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button style={s.btnPrimary} form="ann-form" type="submit">
              {modalType === "create" ? "Post" : "Save Changes"}
            </button>
          </>
        }
      >
        <form id="ann-form" onSubmit={handleSubmit}>
          <div style={s.fieldGroup}>
            <label style={s.label}>Title</label>
            <input
              style={s.input}
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
              placeholder="e.g. Midterm Exam Schedule"
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.label}>Message</label>
            <textarea
              style={{ ...s.textarea, minHeight: 120 }}
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              required
              placeholder="Announcement content…"
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.625rem",
              marginTop: "0.5rem",
            }}
          >
            <input
              type="checkbox"
              id="is_pinned"
              checked={formData.is_pinned}
              onChange={(e) =>
                setFormData({ ...formData, is_pinned: e.target.checked })
              }
              style={{
                width: 16,
                height: 16,
                cursor: "pointer",
                accentColor: "#6366f1",
              }}
            />
            <label
              htmlFor="is_pinned"
              style={{ ...s.label, margin: 0, cursor: "pointer" }}
            >
              Pin to top of all dashboards
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Announcements;
