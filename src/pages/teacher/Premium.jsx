import { useState, useEffect } from "react";

const TAB_BTN = (active) => ({
  padding: "0.55rem 1.125rem",
  fontSize: "0.85rem",
  fontWeight: active ? 600 : 400,
  color: active ? "#059669" : "var(--text-muted)",
  background: "transparent",
  border: "none",
  borderBottom: `2px solid ${active ? "#059669" : "transparent"}`,
  cursor: "pointer",
  transition: "all 0.15s",
});

const TeacherPremium = () => {
  const [attendanceData, setAttendanceData] = useState(null);
  const [scheduledAnnouncements, setScheduledAnnouncements] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("attendance");
  const [annModal, setAnnModal] = useState(false);
  const [annForm, setAnnForm] = useState({
    title: "",
    content: "",
    course_id: "",
    scheduled_for: "",
    priority: "normal",
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("sms_token");
      const h = { Authorization: `Bearer ${token}` };
      const [attRes, annRes, cRes] = await Promise.all([
        fetch("/api/teacher/attendance/analytics?course_id=1", { headers: h }),
        fetch("/api/teacher/announcements/scheduled", { headers: h }),
        fetch("/api/courses", { headers: h }),
      ]);
      const [att, ann, c] = await Promise.all([
        attRes.json(),
        annRes.json(),
        cRes.json(),
      ]);
      setAttendanceData(att.data);
      setScheduledAnnouncements(ann.data || []);
      setCourses(c.data || []);
    } catch {
      setError("Failed to load premium features.");
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch("/api/teacher/announcements/schedule", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
        },
        body: JSON.stringify(annForm),
      });
      const data = await res.json();
      if (data.success) {
        setAnnModal(false);
        setAnnForm({
          title: "",
          content: "",
          course_id: "",
          scheduled_for: "",
          priority: "normal",
        });
        loadAll();
      } else setError(data.message);
    } catch {
      setError("Failed to schedule announcement.");
    }
  };

  const TABS = [
    { id: "attendance", label: "📊 Attendance Analytics" },
    { id: "announcements", label: "📢 Announcement Scheduler" },
    { id: "grades", label: "📝 Bulk Grade Upload" },
  ];

  const input = {
    width: "100%",
    background: "rgba(17,24,39,0.5)",
    border: "1px solid var(--border-color)",
    borderRadius: 8,
    padding: "0.625rem 0.875rem",
    fontSize: "0.875rem",
    color: "#fff",
    outline: "none",
    boxSizing: "border-box",
  };
  const label = {
    fontSize: "0.83rem",
    fontWeight: 500,
    color: "var(--text-secondary)",
    display: "block",
    marginBottom: "0.4rem",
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
          Loading premium features…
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
          Teacher Premium Features
        </h1>
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-muted)",
            margin: 0,
          }}
        >
          Attendance analytics, scheduled announcements, and bulk tools
        </p>
      </div>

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

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid var(--border-color)",
          marginBottom: "1.5rem",
          gap: "0.25rem",
        }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={TAB_BTN(activeTab === t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Attendance Analytics */}
      {activeTab === "attendance" && (
        <div>
          {attendanceData ? (
            <>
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
                    label: "Attendance Rate",
                    value: `${attendanceData.overall_stats?.attendance_rate?.toFixed(1) ?? 0}%`,
                    color: "#10b981",
                  },
                  {
                    label: "Present",
                    value: attendanceData.overall_stats?.present_count ?? 0,
                    color: "#6ee7b7",
                  },
                  {
                    label: "Absent",
                    value: attendanceData.overall_stats?.absent_count ?? 0,
                    color: "#fca5a5",
                  },
                  {
                    label: "Late",
                    value: attendanceData.overall_stats?.late_count ?? 0,
                    color: "#fde047",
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
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
              <div
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      {[
                        "Student",
                        "Total",
                        "Present",
                        "Absent",
                        "Late",
                        "Rate",
                      ].map((h) => (
                        <th
                          key={h}
                          style={{
                            background: "rgba(255,255,255,0.02)",
                            padding: "0.75rem 1.25rem",
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            color: "var(--text-muted)",
                            textTransform: "uppercase",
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
                    {(attendanceData.student_breakdown || []).length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          style={{
                            textAlign: "center",
                            padding: "2rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          No attendance data.
                        </td>
                      </tr>
                    ) : (
                      (attendanceData.student_breakdown || []).map((s) => {
                        const rate = s.attendance_rate ?? 0;
                        return (
                          <tr key={s.student_id}>
                            <td
                              style={{
                                padding: "0.75rem 1.25rem",
                                borderBottom: "1px solid rgba(55,65,81,0.4)",
                                fontWeight: 600,
                                color: "#fff",
                                fontSize: "0.875rem",
                              }}
                            >
                              {s.student_name}
                            </td>
                            <td
                              style={{
                                padding: "0.75rem 1.25rem",
                                borderBottom: "1px solid rgba(55,65,81,0.4)",
                                color: "var(--text-secondary)",
                              }}
                            >
                              {s.total_sessions}
                            </td>
                            <td
                              style={{
                                padding: "0.75rem 1.25rem",
                                borderBottom: "1px solid rgba(55,65,81,0.4)",
                                color: "#6ee7b7",
                              }}
                            >
                              {s.present}
                            </td>
                            <td
                              style={{
                                padding: "0.75rem 1.25rem",
                                borderBottom: "1px solid rgba(55,65,81,0.4)",
                                color: "#fca5a5",
                              }}
                            >
                              {s.absent}
                            </td>
                            <td
                              style={{
                                padding: "0.75rem 1.25rem",
                                borderBottom: "1px solid rgba(55,65,81,0.4)",
                                color: "#fde047",
                              }}
                            >
                              {s.late}
                            </td>
                            <td
                              style={{
                                padding: "0.75rem 1.25rem",
                                borderBottom: "1px solid rgba(55,65,81,0.4)",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "2px 8px",
                                  borderRadius: 999,
                                  fontSize: "0.72rem",
                                  fontWeight: 600,
                                  background:
                                    rate >= 80
                                      ? "rgba(16,185,129,0.12)"
                                      : rate >= 60
                                        ? "rgba(245,158,11,0.12)"
                                        : "rgba(239,68,68,0.12)",
                                  color:
                                    rate >= 80
                                      ? "#6ee7b7"
                                      : rate >= 60
                                        ? "#fde047"
                                        : "#fca5a5",
                                }}
                              >
                                {rate.toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "3rem",
                color: "var(--text-muted)",
              }}
            >
              No analytics available yet.
            </div>
          )}
        </div>
      )}

      {/* Scheduled Announcements */}
      {activeTab === "announcements" && (
        <div>
          <div
            style={{
              marginBottom: "1rem",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <button
              onClick={() => setAnnModal(true)}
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
              Schedule Announcement
            </button>
          </div>
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-color)",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Title", "Course", "Created", "Status", "Action"].map(
                    (h) => (
                      <th
                        key={h}
                        style={{
                          background: "rgba(255,255,255,0.02)",
                          padding: "0.75rem 1.25rem",
                          fontSize: "0.72rem",
                          fontWeight: 600,
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          borderBottom: "1px solid var(--border-color)",
                          textAlign: "left",
                        }}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {scheduledAnnouncements.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      style={{
                        textAlign: "center",
                        padding: "2.5rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      No scheduled announcements.
                    </td>
                  </tr>
                ) : (
                  scheduledAnnouncements.map((a) => (
                    <tr key={a.id}>
                      <td
                        style={{
                          padding: "0.75rem 1.25rem",
                          borderBottom: "1px solid rgba(55,65,81,0.4)",
                          fontWeight: 600,
                          color: "#fff",
                        }}
                      >
                        {a.title}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem 1.25rem",
                          borderBottom: "1px solid rgba(55,65,81,0.4)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {a.course_name}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem 1.25rem",
                          borderBottom: "1px solid rgba(55,65,81,0.4)",
                          fontSize: "0.78rem",
                          color: "var(--text-muted)",
                          fontFamily: "monospace",
                        }}
                      >
                        {new Date(a.created_at).toLocaleString()}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem 1.25rem",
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
                            background: "rgba(245,158,11,0.12)",
                            color: "#fde047",
                            border: "1px solid rgba(245,158,11,0.3)",
                          }}
                        >
                          Scheduled
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "0.75rem 1.25rem",
                          borderBottom: "1px solid rgba(55,65,81,0.4)",
                        }}
                      >
                        <button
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
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bulk grade upload */}
      {activeTab === "grades" && (
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-color)",
            borderRadius: 12,
            padding: "1.5rem",
          }}
        >
          <div
            style={{
              padding: "0.875rem 1rem",
              background: "rgba(59,130,246,0.08)",
              border: "1px solid rgba(59,130,246,0.2)",
              borderRadius: 8,
              marginBottom: "1.25rem",
              fontSize: "0.85rem",
              color: "#93c5fd",
              lineHeight: 1.6,
            }}
          >
            <strong>CSV Template:</strong> student_email, grade, semester,
            academic_year
            <br />
            <a
              href="/api/teacher/grades/template"
              target="_blank"
              style={{
                color: "#6366f1",
                marginTop: "0.5rem",
                display: "inline-block",
              }}
            >
              Download Template →
            </a>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              maxWidth: 420,
            }}
          >
            <div>
              <label style={label}>Course</label>
              <select style={input}>
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={label}>CSV File</label>
              <input
                type="file"
                accept=".csv"
                style={{ ...input, padding: "0.5rem" }}
              />
            </div>
            <button
              style={{
                padding: "0.6rem 1.25rem",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "#fff",
                background: "#059669",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              Upload Grades
            </button>
          </div>
        </div>
      )}

      {/* Schedule announcement modal */}
      {annModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-color)",
              borderRadius: 14,
              width: "100%",
              maxWidth: 500,
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
            }}
          >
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
                Schedule Announcement
              </h3>
              <button
                onClick={() => setAnnModal(false)}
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
            <form onSubmit={handleSchedule}>
              <div
                style={{
                  padding: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                {[
                  {
                    key: "title",
                    label: "Title",
                    placeholder: "Announcement title",
                  },
                  {
                    key: "content",
                    label: "Content",
                    placeholder: "Message…",
                    textarea: true,
                  },
                ].map((f) => (
                  <div key={f.key}>
                    <label style={label}>{f.label}</label>
                    {f.textarea ? (
                      <textarea
                        value={annForm[f.key]}
                        onChange={(e) =>
                          setAnnForm({ ...annForm, [f.key]: e.target.value })
                        }
                        required
                        rows={3}
                        placeholder={f.placeholder}
                        style={{ ...input, resize: "vertical" }}
                      />
                    ) : (
                      <input
                        value={annForm[f.key]}
                        onChange={(e) =>
                          setAnnForm({ ...annForm, [f.key]: e.target.value })
                        }
                        required
                        placeholder={f.placeholder}
                        style={input}
                      />
                    )}
                  </div>
                ))}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <label style={label}>Course</label>
                    <select
                      value={annForm.course_id}
                      onChange={(e) =>
                        setAnnForm({ ...annForm, course_id: e.target.value })
                      }
                      required
                      style={input}
                    >
                      <option value="">Select</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={label}>Priority</label>
                    <select
                      value={annForm.priority}
                      onChange={(e) =>
                        setAnnForm({ ...annForm, priority: e.target.value })
                      }
                      style={input}
                    >
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={label}>Schedule For</label>
                  <input
                    type="datetime-local"
                    value={annForm.scheduled_for}
                    onChange={(e) =>
                      setAnnForm({ ...annForm, scheduled_for: e.target.value })
                    }
                    required
                    style={input}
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
                  onClick={() => setAnnModal(false)}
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
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherPremium;
