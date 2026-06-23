import { useState, useEffect } from "react";
import { submissionsAPI, assignmentsAPI, coursesAPI } from "../../services/api";

const STATUS_STYLE = {
  graded: {
    bg: "rgba(16,185,129,0.12)",
    color: "#6ee7b7",
    border: "rgba(16,185,129,0.3)",
  },
  submitted: {
    bg: "rgba(245,158,11,0.12)",
    color: "#fde047",
    border: "rgba(245,158,11,0.3)",
  },
  pending: {
    bg: "rgba(107,114,128,0.12)",
    color: "#9ca3af",
    border: "rgba(107,114,128,0.3)",
  },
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
  maxWidth: 560,
  maxHeight: "90vh",
  overflowY: "auto",
  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
  animation: "mIn 0.2s ease",
};

const TeacherSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [filter, setFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeSubId, setActiveSubId] = useState(null);
  const [activeSubDetails, setActiveSubDetails] = useState(null);
  const [gradeForm, setGradeForm] = useState({ score: "", feedback: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [cRes, aRes] = await Promise.all([
        coursesAPI.getMyCourses(),
        assignmentsAPI.getAll(),
      ]);
      const myCourseIds = cRes.data.data.map((c) => c.id);
      const myAss = aRes.data.data.filter((a) =>
        myCourseIds.includes(a.course_id),
      );
      setAssignments(myAss);
      const subResults = await Promise.all(
        myAss.map((a) =>
          submissionsAPI
            .getSubmissions(a.id)
            .then((r) =>
              (r.data.data || []).map((s) => ({
                ...s,
                assignment_title: a.title,
                assignment_max_points: a.points,
              })),
            )
            .catch(() => []),
        ),
      );
      setSubmissions(subResults.flat());
    } catch {
      setError("Failed to load submissions.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGrading = async (sub) => {
    try {
      setActiveSubId(sub.id);
      const res = await submissionsAPI.getById(sub.id);
      const details = res.data.data;
      setActiveSubDetails(details);
      setGradeForm({
        score: details.score !== null ? String(details.score) : "",
        feedback: details.feedback || "",
      });
      setIsModalOpen(true);
    } catch {
      setError("Failed to load submission details.");
    }
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const maxPts =
      activeSubDetails?.max_points || activeSubDetails?.assignment_max_points;
    const scoreVal = parseInt(gradeForm.score);
    if (isNaN(scoreVal) || scoreVal < 0 || scoreVal > maxPts) {
      setError(`Score must be 0–${maxPts}.`);
      return;
    }
    try {
      await submissionsAPI.grade(activeSubId, {
        score: scoreVal,
        feedback: gradeForm.feedback,
      });
      setSuccess("Grade saved!");
      setIsModalOpen(false);
      setActiveSubDetails(null);
      loadData();
    } catch {
      setError("Failed to save grade.");
    }
  };

  const filtered =
    filter === "all"
      ? submissions
      : submissions.filter((s) => s.assignment_id === parseInt(filter));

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
        <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes mIn{from{opacity:0;transform:scale(0.96)}to{opacity:1;transform:scale(1)}}`}</style>
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-muted)",
            margin: 0,
          }}
        >
          Loading submissions…
        </p>
      </div>
    );

  return (
    <div style={{ fontFamily: "var(--sans)" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes mIn{from{opacity:0;transform:scale(0.96)}to{opacity:1;transform:scale(1)}}`}</style>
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
            Submissions Inbox
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-muted)",
              margin: 0,
            }}
          >
            Review and grade student homework submissions
          </p>
        </div>
        {/* Summary pills */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {[
            { label: "Total", value: submissions.length, color: "#6366f1" },
            {
              label: "Pending",
              value: submissions.filter((s) => s.status === "submitted").length,
              color: "#D97706",
            },
            {
              label: "Graded",
              value: submissions.filter((s) => s.status === "graded").length,
              color: "#059669",
            },
          ].map((p) => (
            <div
              key={p.label}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-color)",
                borderRadius: 8,
                padding: "0.35rem 0.75rem",
                fontSize: "0.78rem",
                color: "var(--text-muted)",
              }}
            >
              <span style={{ fontWeight: 700, color: p.color, marginRight: 4 }}>
                {p.value}
              </span>
              {p.label}
            </div>
          ))}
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

      {/* Filter bar */}
      <div
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
          borderRadius: 10,
          padding: "0.875rem 1rem",
          marginBottom: "1.25rem",
        }}
      >
        <label
          style={{
            fontSize: "0.8rem",
            fontWeight: 500,
            color: "var(--text-muted)",
            display: "block",
            marginBottom: "0.4rem",
          }}
        >
          Filter by Assignment
        </label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            width: "100%",
            background: "rgba(17,24,39,0.5)",
            border: "1px solid var(--border-color)",
            borderRadius: 8,
            padding: "0.55rem 0.875rem",
            fontSize: "0.875rem",
            color: "#fff",
            outline: "none",
          }}
        >
          <option value="all">All Submissions</option>
          {assignments.map((a) => (
            <option key={a.id} value={a.id}>
              {a.title} ({a.points} pts)
            </option>
          ))}
        </select>
      </div>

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
              {[
                "Student",
                "Assignment",
                "Submitted",
                "Score",
                "Status",
                "Action",
              ].map((h) => (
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
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  style={{
                    textAlign: "center",
                    padding: "3rem",
                    color: "var(--text-muted)",
                    fontSize: "0.875rem",
                  }}
                >
                  <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                    📤
                  </div>
                  No submissions found.
                </td>
              </tr>
            ) : (
              filtered.map((sub) => {
                const sc = STATUS_STYLE[sub.status] || STATUS_STYLE.pending;
                return (
                  <tr key={sub.id} style={{ transition: "background 0.1s" }}>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        verticalAlign: "middle",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.625rem",
                        }}
                      >
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: "50%",
                            background: "rgba(8,145,178,0.15)",
                            color: "#38bdf8",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {(sub.student_name || "?")[0].toUpperCase()}
                        </div>
                        <span
                          style={{
                            fontWeight: 600,
                            color: "#fff",
                            fontSize: "0.875rem",
                          }}
                        >
                          {sub.student_name}
                        </span>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                        verticalAlign: "middle",
                      }}
                    >
                      {sub.assignment_title}
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        fontFamily: "monospace",
                        verticalAlign: "middle",
                      }}
                    >
                      {sub.submitted_at
                        ? new Date(sub.submitted_at).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" },
                          )
                        : "—"}
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        verticalAlign: "middle",
                      }}
                    >
                      {sub.score !== null && sub.score !== undefined ? (
                        <span style={{ fontWeight: 700, color: "#6ee7b7" }}>
                          {sub.score} / {sub.assignment_max_points}
                        </span>
                      ) : (
                        <span
                          style={{
                            color: "var(--text-muted)",
                            fontSize: "0.8rem",
                          }}
                        >
                          Not graded
                        </span>
                      )}
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        verticalAlign: "middle",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: 999,
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          background: sc.bg,
                          color: sc.color,
                          border: `1px solid ${sc.border}`,
                        }}
                      >
                        {sub.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        verticalAlign: "middle",
                      }}
                    >
                      <button
                        onClick={() => handleOpenGrading(sub)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          padding: "0.35rem 0.75rem",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          borderRadius: 6,
                          cursor: "pointer",
                          border: "none",
                          background:
                            sub.status === "graded"
                              ? "rgba(107,114,128,0.12)"
                              : "rgba(5,150,105,0.15)",
                          color:
                            sub.status === "graded" ? "#9ca3af" : "#6ee7b7",
                        }}
                      >
                        {sub.status === "graded" ? "✏️ Edit" : "🎓 Grade"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Grading modal */}
      {isModalOpen && activeSubDetails && (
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
                Grade Submission
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setActiveSubDetails(null);
                }}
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
            <form onSubmit={handleGradeSubmit}>
              <div
                style={{
                  padding: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                {/* Meta */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.82rem",
                    color: "var(--text-muted)",
                    borderBottom: "1px solid var(--border-color)",
                    paddingBottom: "0.875rem",
                  }}
                >
                  <span>
                    Student:{" "}
                    <strong style={{ color: "#fff" }}>
                      {activeSubDetails.student_name}
                    </strong>
                  </span>
                  <span>
                    Task:{" "}
                    <strong style={{ color: "#fff" }}>
                      {activeSubDetails.assignment_title}
                    </strong>
                  </span>
                </div>
                {/* Submitted content */}
                <div>
                  <label
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 500,
                      color: "var(--text-muted)",
                      display: "block",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Submitted Content
                  </label>
                  <div
                    style={{
                      background: "rgba(0,0,0,0.2)",
                      border: "1px solid var(--border-color)",
                      borderRadius: 8,
                      padding: "0.875rem",
                      maxHeight: 160,
                      overflowY: "auto",
                      fontSize: "0.85rem",
                      color: "var(--text-secondary)",
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.6,
                    }}
                  >
                    {activeSubDetails.content || (
                      <em style={{ color: "var(--text-muted)" }}>
                        No text content submitted.
                      </em>
                    )}
                  </div>
                </div>
                {/* Score */}
                <div>
                  <label
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Score (out of{" "}
                    {activeSubDetails.max_points ||
                      activeSubDetails.assignment_max_points}
                    )
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={
                      activeSubDetails.max_points ||
                      activeSubDetails.assignment_max_points
                    }
                    value={gradeForm.score}
                    onChange={(e) =>
                      setGradeForm({ ...gradeForm, score: e.target.value })
                    }
                    required
                    placeholder="e.g. 85"
                    style={{
                      width: "100%",
                      background: "rgba(17,24,39,0.5)",
                      border: "1px solid var(--border-color)",
                      borderRadius: 8,
                      padding: "0.625rem 0.875rem",
                      fontSize: "0.9rem",
                      color: "#fff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                {/* Feedback */}
                <div>
                  <label
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Feedback
                  </label>
                  <textarea
                    value={gradeForm.feedback}
                    onChange={(e) =>
                      setGradeForm({ ...gradeForm, feedback: e.target.value })
                    }
                    rows={3}
                    placeholder="Constructive feedback for the student…"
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
                  onClick={() => {
                    setIsModalOpen(false);
                    setActiveSubDetails(null);
                  }}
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
                  Save Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherSubmissions;
