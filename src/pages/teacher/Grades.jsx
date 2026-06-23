import { useState, useEffect } from "react";
import { gradesAPI, coursesAPI, enrollmentsAPI } from "../../services/api";

const GRADE_LETTERS = [
  "A+",
  "A",
  "A-",
  "B+",
  "B",
  "B-",
  "C+",
  "C",
  "C-",
  "D",
  "F",
];
const GRADE_COLORS = {
  "A+": "#10b981",
  A: "#10b981",
  "A-": "#34d399",
  "B+": "#6366f1",
  B: "#6366f1",
  "B-": "#818cf8",
  "C+": "#D97706",
  C: "#D97706",
  "C-": "#fbbf24",
  D: "#DC2626",
  F: "#ef4444",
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
  maxWidth: 480,
  maxHeight: "90vh",
  overflowY: "auto",
  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
};

const TeacherGrades = () => {
  const [courses, setCourses] = useState([]);
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formType, setFormType] = useState("record");
  const [currentGradeId, setCurrentGradeId] = useState(null);
  const [formData, setFormData] = useState({
    student_id: "",
    grade: "A",
    remarks: "",
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await coursesAPI.getMyCourses();
      setCourses(res.data.data);
      if (res.data.data.length > 0) {
        setSelectedCourse(String(res.data.data[0].id));
        loadGrades(res.data.data[0].id);
      }
    } catch {
      setError("Failed to fetch courses.");
    } finally {
      setLoading(false);
    }
  };

  const loadGrades = async (courseId) => {
    try {
      setError(null);
      setSuccess(null);
      const [gRes, sRes] = await Promise.all([
        gradesAPI.getByCourse(courseId),
        enrollmentsAPI.getStudents(courseId),
      ]);
      setGrades(gRes.data.data || []);
      setStudents(sRes.data.data || []);
    } catch {
      setError("Failed to load grades.");
    }
  };

  const handleCourseChange = (e) => {
    const id = e.target.value;
    setSelectedCourse(id);
    setIsFormOpen(false);
    if (id) loadGrades(parseInt(id));
    else {
      setGrades([]);
      setStudents([]);
    }
  };

  const handleOpenForm = (type, g = null) => {
    setFormType(type);
    setCurrentGradeId(g?.id || null);
    setError(null);
    setSuccess(null);
    setFormData(
      type === "edit" && g
        ? {
            student_id: String(g.student_id),
            grade: g.grade,
            remarks: g.remarks || "",
          }
        : {
            student_id: students[0]?.id ? String(students[0].id) : "",
            grade: "A",
            remarks: "",
          },
    );
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!formData.student_id) {
      setError("Select a student.");
      return;
    }
    try {
      if (formType === "record") {
        await gradesAPI.record({
          course_id: parseInt(selectedCourse),
          student_id: parseInt(formData.student_id),
          grade: formData.grade,
          remarks: formData.remarks,
        });
        setSuccess("Grade recorded!");
      } else {
        await gradesAPI.update(currentGradeId, {
          grade: formData.grade,
          remarks: formData.remarks,
        });
        setSuccess("Grade updated!");
      }
      setIsFormOpen(false);
      loadGrades(parseInt(selectedCourse));
    } catch {
      setError("Failed to save grade.");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove grade for ${name}?`)) return;
    try {
      await gradesAPI.delete(id);
      setSuccess("Grade removed.");
      loadGrades(parseInt(selectedCourse));
    } catch {
      setError("Failed to remove grade.");
    }
  };

  const handlePublish = async (g) => {
    try {
      await gradesAPI.publish(g.id);
      setSuccess("Grade published!");
      loadGrades(parseInt(selectedCourse));
    } catch {
      setError("Failed to publish.");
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
          Loading grades…
        </p>
      </div>
    );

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
            Class Grades Registry
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-muted)",
              margin: 0,
            }}
          >
            Record, manage, and publish grades for enrolled students
          </p>
        </div>
        <button
          onClick={() => handleOpenForm("record")}
          disabled={!selectedCourse || students.length === 0}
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
            opacity: !selectedCourse || students.length === 0 ? 0.5 : 1,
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
          Record Grade
        </button>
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

      {/* Course selector */}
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
          Select Course
        </label>
        <select
          value={selectedCourse}
          onChange={handleCourseChange}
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
          <option value="">— Choose Course —</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} – {c.name}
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
                "Email",
                "Grade",
                "Remarks",
                "Status",
                "Actions",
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
            {grades.length === 0 ? (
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
                    🎓
                  </div>
                  No grades recorded for this course yet.
                </td>
              </tr>
            ) : (
              grades.map((g) => (
                <tr key={g.id}>
                  <td
                    style={{
                      padding: "0.875rem 1.25rem",
                      borderBottom: "1px solid rgba(55,65,81,0.4)",
                      fontWeight: 600,
                      color: "#fff",
                      fontSize: "0.875rem",
                    }}
                  >
                    {g.student_name}
                  </td>
                  <td
                    style={{
                      padding: "0.875rem 1.25rem",
                      borderBottom: "1px solid rgba(55,65,81,0.4)",
                      fontSize: "0.82rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {g.student_email}
                  </td>
                  <td
                    style={{
                      padding: "0.875rem 1.25rem",
                      borderBottom: "1px solid rgba(55,65,81,0.4)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 800,
                        color: GRADE_COLORS[g.grade] || "#fff",
                      }}
                    >
                      {g.grade}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "0.875rem 1.25rem",
                      borderBottom: "1px solid rgba(55,65,81,0.4)",
                      fontSize: "0.82rem",
                      color: "var(--text-secondary)",
                      maxWidth: 200,
                    }}
                  >
                    {g.remarks || (
                      <span style={{ color: "var(--text-muted)" }}>—</span>
                    )}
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
                        background: g.is_published
                          ? "rgba(16,185,129,0.12)"
                          : "rgba(245,158,11,0.12)",
                        color: g.is_published ? "#6ee7b7" : "#fde047",
                        border: `1px solid ${g.is_published ? "rgba(16,185,129,0.3)" : "rgba(245,158,11,0.3)"}`,
                      }}
                    >
                      {g.is_published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "0.875rem 1.25rem",
                      borderBottom: "1px solid rgba(55,65,81,0.4)",
                    }}
                  >
                    <div style={{ display: "flex", gap: "0.375rem" }}>
                      {!g.is_published && (
                        <button
                          onClick={() => handlePublish(g)}
                          style={{
                            padding: "3px 8px",
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            background: "rgba(16,185,129,0.12)",
                            color: "#6ee7b7",
                            border: "1px solid rgba(16,185,129,0.3)",
                            borderRadius: 6,
                            cursor: "pointer",
                          }}
                        >
                          Publish
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenForm("edit", g)}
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
                        onClick={() => handleDelete(g.id, g.student_name)}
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {isFormOpen && (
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
                {formType === "record" ? "Record Grade" : "Edit Grade"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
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
                {formType === "record" ? (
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
                      Student
                    </label>
                    <select
                      value={formData.student_id}
                      onChange={(e) =>
                        setFormData({ ...formData, student_id: e.target.value })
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
                      <option value="">— Choose Student —</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.student_id || s.email})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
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
                      Student
                    </label>
                    <input
                      value={
                        students.find(
                          (s) => s.id === parseInt(formData.student_id),
                        )?.name || "—"
                      }
                      disabled
                      style={{
                        width: "100%",
                        background: "rgba(17,24,39,0.3)",
                        border: "1px solid var(--border-color)",
                        borderRadius: 8,
                        padding: "0.625rem 0.875rem",
                        fontSize: "0.875rem",
                        color: "var(--text-muted)",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                )}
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
                    Letter Grade
                  </label>
                  <select
                    value={formData.grade}
                    onChange={(e) =>
                      setFormData({ ...formData, grade: e.target.value })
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
                    {GRADE_LETTERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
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
                    Performance Remarks
                  </label>
                  <textarea
                    value={formData.remarks}
                    onChange={(e) =>
                      setFormData({ ...formData, remarks: e.target.value })
                    }
                    rows={3}
                    placeholder="Optional notes on student performance…"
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
                  onClick={() => setIsFormOpen(false)}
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
                  {formType === "record" ? "Save Grade" : "Update Grade"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherGrades;
