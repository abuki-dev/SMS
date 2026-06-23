import { useState, useEffect } from "react";
import { attendanceAPI, coursesAPI, enrollmentsAPI } from "../../services/api";

const STATUS_OPTS = [
  { value: "present", color: "#10b981", label: "Present" },
  { value: "absent", color: "#ef4444", label: "Absent" },
  { value: "late", color: "#f59e0b", label: "Late" },
];

const TeacherAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [activeSession, setActiveSession] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [newSession, setNewSession] = useState({
    title: "",
    date: new Date().toISOString().split("T")[0],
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
        loadSessions(res.data.data[0].id);
      }
    } catch {
      setError("Failed to load courses.");
    } finally {
      setLoading(false);
    }
  };

  const loadSessions = async (courseId) => {
    try {
      const res = await attendanceAPI.getSessions({ course_id: courseId });
      setSessions(res.data.data || []);
    } catch {
      setError("Failed to fetch sessions.");
    }
  };

  const handleCourseChange = (e) => {
    const id = e.target.value;
    setSelectedCourse(id);
    setActiveSession(null);
    setStudents([]);
    if (id) loadSessions(parseInt(id));
    else setSessions([]);
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!selectedCourse) {
      setError("Select a course first.");
      return;
    }
    try {
      setLoading(true);
      const res = await attendanceAPI.createSession({
        course_id: parseInt(selectedCourse),
        date: newSession.date,
        title: newSession.title || "Regular Lecture",
      });
      setSuccess("Session created!");
      setNewSession({
        title: "",
        date: new Date().toISOString().split("T")[0],
      });
      loadSessions(parseInt(selectedCourse));
      handleStartAttendance(res.data.data);
    } catch {
      setError("Failed to create session.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartAttendance = async (session) => {
    try {
      setLoading(true);
      setActiveSession(session);
      const [sRes, aRes] = await Promise.all([
        enrollmentsAPI.getStudents(session.course_id),
        attendanceAPI.getByCourse(session.course_id),
      ]);
      const roster = sRes.data.data || [];
      setStudents(roster);
      const existing = (aRes.data.data || []).filter(
        (r) => r.session_id === session.id,
      );
      const map = {};
      roster.forEach((s) => {
        const found = existing.find((r) => r.student_id === s.id);
        map[s.id] = found?.status || "present";
      });
      setAttendanceRecords(map);
    } catch {
      setError("Failed to load roster.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError(null);
      await attendanceAPI.bulkMark({
        session_id: activeSession.id,
        records: Object.entries(attendanceRecords).map(([id, status]) => ({
          student_id: parseInt(id),
          status,
        })),
      });
      setSuccess("Attendance saved!");
      setActiveSession(null);
      setStudents([]);
      loadSessions(parseInt(selectedCourse));
    } catch {
      setError("Failed to save attendance.");
    } finally {
      setLoading(false);
    }
  };

  const presentCount = Object.values(attendanceRecords).filter(
    (s) => s === "present",
  ).length;
  const absentCount = Object.values(attendanceRecords).filter(
    (s) => s === "absent",
  ).length;

  if (loading && !activeSession)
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
          Loading…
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
          Attendance Manager
        </h1>
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-muted)",
            margin: 0,
          }}
        >
          Create sessions and record daily attendance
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

      {!activeSession ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "300px 1fr",
            gap: "1.5rem",
            alignItems: "start",
          }}
        >
          {/* Left: course + create session */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                padding: "1.125rem",
              }}
            >
              <p
                style={{
                  margin: "0 0 0.75rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                Select Course
              </p>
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
            {selectedCourse && (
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
                    padding: "0.875rem 1.125rem",
                    borderBottom: "1px solid var(--border-color)",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      color: "#fff",
                    }}
                  >
                    New Attendance Sheet
                  </p>
                </div>
                <form
                  onSubmit={handleCreateSession}
                  style={{
                    padding: "1.125rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.875rem",
                  }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 500,
                        color: "var(--text-muted)",
                        display: "block",
                        marginBottom: "0.4rem",
                      }}
                    >
                      Session Title
                    </label>
                    <input
                      value={newSession.title}
                      onChange={(e) =>
                        setNewSession({ ...newSession, title: e.target.value })
                      }
                      required
                      placeholder="e.g. Loops & Arrays Lab"
                      style={{
                        width: "100%",
                        background: "rgba(17,24,39,0.5)",
                        border: "1px solid var(--border-color)",
                        borderRadius: 8,
                        padding: "0.55rem 0.875rem",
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
                        fontSize: "0.8rem",
                        fontWeight: 500,
                        color: "var(--text-muted)",
                        display: "block",
                        marginBottom: "0.4rem",
                      }}
                    >
                      Date
                    </label>
                    <input
                      type="date"
                      value={newSession.date}
                      onChange={(e) =>
                        setNewSession({ ...newSession, date: e.target.value })
                      }
                      required
                      style={{
                        width: "100%",
                        background: "rgba(17,24,39,0.5)",
                        border: "1px solid var(--border-color)",
                        borderRadius: 8,
                        padding: "0.55rem 0.875rem",
                        fontSize: "0.875rem",
                        color: "#fff",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      width: "100%",
                      padding: "0.6rem",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      color: "#fff",
                      background: "#059669",
                      border: "none",
                      borderRadius: 8,
                      cursor: "pointer",
                    }}
                  >
                    Create & Mark Attendance
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right: session history */}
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
                padding: "0.875rem 1.25rem",
                borderBottom: "1px solid var(--border-color)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                Session History
              </p>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Date", "Session Title", "Action"].map((h) => (
                    <th
                      key={h}
                      style={{
                        background: "rgba(255,255,255,0.02)",
                        padding: "0.75rem 1.25rem",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        borderBottom: "1px solid var(--border-color)",
                        textAlign: "left",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sessions.length === 0 ? (
                  <tr>
                    <td
                      colSpan="3"
                      style={{
                        textAlign: "center",
                        padding: "2.5rem",
                        color: "var(--text-muted)",
                        fontSize: "0.875rem",
                      }}
                    >
                      No sessions yet for this course.
                    </td>
                  </tr>
                ) : (
                  sessions.map((sess) => (
                    <tr key={sess.id}>
                      <td
                        style={{
                          padding: "0.875rem 1.25rem",
                          borderBottom: "1px solid rgba(55,65,81,0.4)",
                          fontSize: "0.8rem",
                          fontFamily: "monospace",
                          color: "var(--text-muted)",
                        }}
                      >
                        {sess.date}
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
                        {sess.title}
                      </td>
                      <td
                        style={{
                          padding: "0.875rem 1.25rem",
                          borderBottom: "1px solid rgba(55,65,81,0.4)",
                        }}
                      >
                        <button
                          onClick={() => handleStartAttendance(sess)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                            padding: "4px 10px",
                            fontSize: "0.78rem",
                            fontWeight: 500,
                            background: "rgba(99,102,241,0.1)",
                            color: "#a5b4fc",
                            border: "1px solid rgba(99,102,241,0.25)",
                            borderRadius: 6,
                            cursor: "pointer",
                          }}
                        >
                          ✏️ Mark / Edit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Active attendance sheet */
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
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <div>
              <h3
                style={{
                  margin: "0 0 3px",
                  fontSize: "1rem",
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                {activeSession.title}
              </h3>
              <div
                style={{
                  display: "flex",
                  gap: "0.75rem",
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                }}
              >
                <span>Date: {activeSession.date}</span>
                <span style={{ color: "#10b981" }}>
                  ✓ {presentCount} present
                </span>
                <span style={{ color: "#ef4444" }}>✗ {absentCount} absent</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                onClick={() => setActiveSession(null)}
                style={{
                  padding: "0.45rem 0.875rem",
                  fontSize: "0.8rem",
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
                onClick={handleSave}
                style={{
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
                💾 Save Sheet
              </button>
            </div>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Student ID", "Name", "Email", "Status"].map((h) => (
                  <th
                    key={h}
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      padding: "0.75rem 1.25rem",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      borderBottom: "1px solid var(--border-color)",
                      textAlign: "left",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    style={{
                      textAlign: "center",
                      padding: "2.5rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    No students enrolled.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id}>
                    <td
                      style={{
                        padding: "0.75rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "monospace",
                          fontSize: "0.78rem",
                          background: "rgba(99,102,241,0.1)",
                          color: "#a5b4fc",
                          padding: "2px 7px",
                          borderRadius: 6,
                        }}
                      >
                        {student.student_id || `#${student.id}`}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        fontWeight: 600,
                        color: "#fff",
                        fontSize: "0.875rem",
                      }}
                    >
                      {student.name}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                        fontSize: "0.82rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {student.email}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 1.25rem",
                        borderBottom: "1px solid rgba(55,65,81,0.4)",
                      }}
                    >
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {STATUS_OPTS.map((opt) => {
                          const isSelected =
                            attendanceRecords[student.id] === opt.value;
                          return (
                            <label
                              key={opt.value}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                cursor: "pointer",
                                fontSize: "0.82rem",
                                fontWeight: isSelected ? 600 : 400,
                                color: isSelected
                                  ? opt.color
                                  : "var(--text-muted)",
                                transition: "color 0.15s",
                              }}
                            >
                              <input
                                type="radio"
                                name={`s_${student.id}`}
                                checked={isSelected}
                                onChange={() =>
                                  setAttendanceRecords((p) => ({
                                    ...p,
                                    [student.id]: opt.value,
                                  }))
                                }
                                style={{ accentColor: opt.color }}
                              />
                              {opt.label}
                            </label>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TeacherAttendance;
