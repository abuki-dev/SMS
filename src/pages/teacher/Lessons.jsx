import { useState, useEffect } from "react";
import { lessonsAPI, coursesAPI } from "../../services/api";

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
  maxWidth: 560,
  maxHeight: "90vh",
  overflowY: "auto",
  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
};

const TeacherLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("create");
  const [currentLesson, setCurrentLesson] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    course_id: "",
    content: "",
    status: "draft",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [lRes, cRes] = await Promise.all([
        lessonsAPI.getAll(),
        coursesAPI.getMyCourses(),
      ]);
      const ids = cRes.data.data.map((c) => c.id);
      setLessons(
        (lRes.data.data || []).filter((l) => ids.includes(l.course_id)),
      );
      setCourses(cRes.data.data);
    } catch {
      setError("Failed to load lessons.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, lesson = null) => {
    setModalType(type);
    setCurrentLesson(lesson);
    setError(null);
    setSuccess(null);
    setFormData(
      type === "edit" && lesson
        ? {
            title: lesson.title,
            course_id: lesson.course_id || "",
            content: lesson.content || "",
            status: lesson.status,
          }
        : {
            title: "",
            course_id: courses[0]?.id || "",
            content: "",
            status: "draft",
          },
    );
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === "create") {
        await lessonsAPI.create(formData);
        setSuccess("Lesson created!");
      } else {
        await lessonsAPI.update(currentLesson.id, formData);
        setSuccess("Lesson updated!");
      }
      setIsModalOpen(false);
      loadData();
    } catch {
      setError("Operation failed.");
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await lessonsAPI.delete(id);
      setSuccess("Lesson deleted.");
      loadData();
    } catch {
      setError("Failed to delete.");
    }
  };

  const handleTogglePublish = async (lesson) => {
    try {
      if (lesson.status === "published") await lessonsAPI.unpublish(lesson.id);
      else await lessonsAPI.publish(lesson.id);
      setSuccess(
        `"${lesson.title}" ${lesson.status === "published" ? "reverted to draft" : "published"}.`,
      );
      loadData();
    } catch {
      setError("Failed to update status.");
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
          Loading lessons…
        </p>
      </div>
    );

  const published = lessons.filter((l) => l.status === "published").length;
  const draft = lessons.filter((l) => l.status !== "published").length;

  return (
    <div style={{ fontFamily: "var(--sans)" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "1.75rem",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "1.4rem",
              fontWeight: 700,
              color: "#fff",
              margin: "0 0 0.2rem",
              letterSpacing: "-0.02em",
            }}
          >
            Lessons Syllabus
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-muted)",
              margin: 0,
            }}
          >
            Draft, publish, and manage lecture materials
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          {/* Summary pills */}
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <span
              style={{
                fontSize: "0.75rem",
                padding: "3px 8px",
                borderRadius: 999,
                background: "rgba(16,185,129,0.1)",
                color: "#6ee7b7",
                border: "1px solid rgba(16,185,129,0.2)",
              }}
            >
              {published} published
            </span>
            <span
              style={{
                fontSize: "0.75rem",
                padding: "3px 8px",
                borderRadius: 999,
                background: "rgba(245,158,11,0.1)",
                color: "#fde047",
                border: "1px solid rgba(245,158,11,0.2)",
              }}
            >
              {draft} draft
            </span>
          </div>
          <button
            onClick={() => handleOpenModal("create")}
            disabled={courses.length === 0}
            style={{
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
            New Lesson
          </button>
        </div>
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

      <div
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
          }}
        >
          <thead>
            <tr>
              {["Course", "Lesson Title", "Status", "Created", "Actions"].map(
                (h) => (
                  <th
                    key={h}
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      padding: "0.875rem 1.25rem",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      borderBottom: "1px solid var(--border-color)",
                    }}
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {lessons.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  style={{
                    textAlign: "center",
                    padding: "3rem",
                    color: "var(--text-muted)",
                    fontSize: "0.875rem",
                  }}
                >
                  <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                    📖
                  </div>
                  No lessons yet. Create your first lesson.
                </td>
              </tr>
            ) : (
              lessons.map((lesson) => {
                const course = courses.find((c) => c.id === lesson.course_id);
                const isPublished = lesson.status === "published";
                return (
                  <tr key={lesson.id}>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "monospace",
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          background: "rgba(5,150,105,0.1)",
                          color: "#6ee7b7",
                          padding: "2px 7px",
                          borderRadius: 6,
                        }}
                      >
                        {course?.code || "—"}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        fontWeight: 600,
                        color: "#fff",
                        fontSize: "0.875rem",
                      }}
                    >
                      {lesson.title}
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: 999,
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          background: isPublished
                            ? "rgba(16,185,129,0.12)"
                            : "rgba(245,158,11,0.12)",
                          color: isPublished ? "#6ee7b7" : "#fde047",
                          border: `1px solid ${isPublished ? "rgba(16,185,129,0.3)" : "rgba(245,158,11,0.3)"}`,
                        }}
                      >
                        {lesson.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        fontFamily: "monospace",
                      }}
                    >
                      {lesson.created_at
                        ? new Date(lesson.created_at).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" },
                          )
                        : "—"}
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "0.375rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          onClick={() => handleTogglePublish(lesson)}
                          style={{
                            padding: "3px 8px",
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            background: isPublished
                              ? "rgba(107,114,128,0.12)"
                              : "rgba(16,185,129,0.12)",
                            color: isPublished ? "#9ca3af" : "#6ee7b7",
                            border: `1px solid ${isPublished ? "rgba(107,114,128,0.3)" : "rgba(16,185,129,0.3)"}`,
                            borderRadius: 6,
                            cursor: "pointer",
                          }}
                        >
                          {isPublished ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          onClick={() => handleOpenModal("edit", lesson)}
                          style={{
                            padding: "3px 8px",
                            fontSize: "0.72rem",
                            fontWeight: 500,
                            background: "rgba(99,102,241,0.1)",
                            color: "#a5b4fc",
                            border: "1px solid rgba(99,102,241,0.25)",
                            borderRadius: 6,
                            cursor: "pointer",
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(lesson.id, lesson.title)}
                          style={{
                            padding: "3px 8px",
                            fontSize: "0.72rem",
                            fontWeight: 500,
                            background: "rgba(239,68,68,0.1)",
                            color: "#fca5a5",
                            border: "1px solid rgba(239,68,68,0.25)",
                            borderRadius: 6,
                            cursor: "pointer",
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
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
                {modalType === "create" ? "Create Lesson" : "Edit Lesson"}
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
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: "0.83rem",
                        fontWeight: 500,
                        color: "var(--text-secondary)",
                        display: "block",
                        marginBottom: "0.4rem",
                      }}
                    >
                      Lesson Title
                    </label>
                    <input
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      required
                      placeholder="e.g. Chapter 1: Intro"
                      style={{
                        width: "100%",
                        background: "rgba(17,24,39,0.5)",
                        border: "1px solid var(--border-color)",
                        borderRadius: 8,
                        padding: "0.625rem 0.875rem",
                        fontSize: "0.875rem",
                        color: "#fff",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: "0.83rem",
                        fontWeight: 500,
                        color: "var(--text-secondary)",
                        display: "block",
                        marginBottom: "0.4rem",
                      }}
                    >
                      Course
                    </label>
                    <select
                      value={formData.course_id}
                      onChange={(e) =>
                        setFormData({ ...formData, course_id: e.target.value })
                      }
                      required
                      style={{
                        width: "100%",
                        background: "rgba(17,24,39,0.5)",
                        border: "1px solid var(--border-color)",
                        borderRadius: 8,
                        padding: "0.625rem 0.875rem",
                        fontSize: "0.875rem",
                        color: "#fff",
                        outline: "none",
                      }}
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} – {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: "0.83rem",
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    style={{
                      width: "100%",
                      background: "rgba(17,24,39,0.5)",
                      border: "1px solid var(--border-color)",
                      borderRadius: 8,
                      padding: "0.625rem 0.875rem",
                      fontSize: "0.875rem",
                      color: "#fff",
                      outline: "none",
                    }}
                  >
                    <option value="draft">Draft (hidden from students)</option>
                    <option value="published">
                      Published (visible to enrolled students)
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: "0.83rem",
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Lecture Content / Notes
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    required
                    rows={7}
                    placeholder="Enter full lecture notes, references, and outlines…"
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
                  onClick={() => setIsModalOpen(false)}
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
                    padding: "0.5rem 1.125rem",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "#fff",
                    background: "#059669",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                >
                  {modalType === "create" ? "Create Lesson" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherLessons;
