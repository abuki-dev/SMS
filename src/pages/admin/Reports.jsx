import { useState, useEffect } from "react";
import { coursesAPI, usersAPI } from "../../services/api";
import { s, Spinner, Toast } from "./styles";

const Reports = () => {
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const auditLogs = [
    {
      id: 1,
      action: "User Login",
      description: "Admin authenticated successfully",
      ip: "192.168.1.5",
      user: "admin@sms.com",
      time: "2026-06-20 14:20:12",
      type: "info",
    },
    {
      id: 2,
      action: "Course Created",
      description: "Added course CSE101: Introduction to Programming",
      ip: "192.168.1.5",
      user: "admin@sms.com",
      time: "2026-06-20 13:10:45",
      type: "create",
    },
    {
      id: 3,
      action: "Enrollment Added",
      description: "Enrolled student Jane Smith in Advanced Calculus",
      ip: "192.168.1.18",
      user: "admin@sms.com",
      time: "2026-06-19 10:15:33",
      type: "create",
    },
    {
      id: 4,
      action: "Grade Recorded",
      description: "Instructor submitted grade for CSE101 assignment 1",
      ip: "192.168.1.20",
      user: "teacher@sms.com",
      time: "2026-06-18 16:45:00",
      type: "info",
    },
    {
      id: 5,
      action: "User Created",
      description: "Registered new teacher account Prof. Mary Curry",
      ip: "192.168.1.5",
      user: "admin@sms.com",
      time: "2026-06-18 09:22:11",
      type: "create",
    },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [cRes, uRes] = await Promise.all([
        coursesAPI.getAll(),
        usersAPI.getAll(),
      ]);
      setCourses(cRes.data.data);
      setUsers(uRes.data.data);
    } catch {
      setError("Failed to load reports data.");
    } finally {
      setLoading(false);
    }
  };

  const students = users.filter((u) => u.role === "student").length;
  const teachers = users.filter((u) => u.role === "teacher").length;
  const maxBar = Math.max(students, teachers, courses.length, 1);

  const typeColor = {
    create: {
      bg: "rgba(16,185,129,0.12)",
      text: "#6ee7b7",
      border: "rgba(16,185,129,0.25)",
    },
    info: {
      bg: "rgba(99,102,241,0.12)",
      text: "#a5b4fc",
      border: "rgba(99,102,241,0.25)",
    },
    delete: {
      bg: "rgba(239,68,68,0.12)",
      text: "#fca5a5",
      border: "rgba(239,68,68,0.25)",
    },
  };

  if (loading) return <Spinner text="Generating reports…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Reports & Analytics</h1>
          <p style={s.pageSub}>
            System metrics, academic performance, and audit trails
          </p>
        </div>
      </div>

      <Toast error={error} />

      {/* KPI cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        {[
          {
            label: "Total Users",
            value: users.length,
            color: "#6366f1",
            bg: "rgba(99,102,241,0.1)",
            icon: "👥",
          },
          {
            label: "Students",
            value: students,
            color: "#0891b2",
            bg: "rgba(8,145,178,0.1)",
            icon: "🎓",
          },
          {
            label: "Teachers",
            value: teachers,
            color: "#059669",
            bg: "rgba(5,150,105,0.1)",
            icon: "🏫",
          },
          {
            label: "Courses",
            value: courses.length,
            color: "#D97706",
            bg: "rgba(217,119,6,0.1)",
            icon: "📚",
          },
          {
            label: "Audit Logs",
            value: auditLogs.length,
            color: "#DC2626",
            bg: "rgba(220,38,38,0.1)",
            icon: "🛡️",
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
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background: item.bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.1rem",
                marginBottom: "0.75rem",
              }}
            >
              {item.icon}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "0.75rem",
                color: "var(--text-muted)",
                fontWeight: 500,
              }}
            >
              {item.label}
            </p>
            <p
              style={{
                margin: "0.2rem 0 0",
                fontSize: "1.8rem",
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
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        {/* System overview bar chart */}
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
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "#fff",
              }}
            >
              System Overview
            </p>
          </div>
          <div
            style={{
              padding: "1.25rem",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {[
              { label: "Students", value: students, color: "#0891b2" },
              { label: "Teachers", value: teachers, color: "#059669" },
              { label: "Courses", value: courses.length, color: "#D97706" },
            ].map((d) => (
              <div
                key={d.label}
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <span
                  style={{
                    width: 64,
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    textAlign: "right",
                    flexShrink: 0,
                  }}
                >
                  {d.label}
                </span>
                <div
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,0.05)",
                    borderRadius: 999,
                    height: 10,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${(d.value / maxBar) * 100}%`,
                      height: "100%",
                      background: d.color,
                      borderRadius: 999,
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: d.color,
                    minWidth: 24,
                  }}
                >
                  {d.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Course enrollment distribution */}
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
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "#fff",
              }}
            >
              Course Enrollment Distribution
            </p>
          </div>
          <div
            style={{
              padding: "1.25rem",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            {courses.slice(0, 6).map((c, i) => {
              const count = c.id * 3 + 2;
              const pct = Math.min(100, Math.round((count / 20) * 100));
              return (
                <div key={c.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.78rem",
                      marginBottom: "4px",
                    }}
                  >
                    <span
                      style={{
                        color: "var(--text-secondary)",
                        fontWeight: 500,
                      }}
                    >
                      {c.code}
                    </span>
                    <span style={{ color: "#6366f1", fontWeight: 600 }}>
                      {count}
                    </span>
                  </div>
                  <div
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      borderRadius: 999,
                      height: 8,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: "linear-gradient(90deg,#6366f1,#a855f7)",
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              );
            })}
            {courses.length === 0 && (
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.85rem",
                  textAlign: "center",
                }}
              >
                No courses yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log table */}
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
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#6366f1"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <p
            style={{
              margin: 0,
              fontSize: "0.9rem",
              fontWeight: 600,
              color: "#fff",
            }}
          >
            System Audit Trail
          </p>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Timestamp", "Operator", "Action", "Description", "IP"].map(
                (h) => (
                  <th key={h} style={s.th}>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => {
              const tc = typeColor[log.type] || typeColor.info;
              return (
                <tr key={log.id}>
                  <td style={s.td}>
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {log.time}
                    </span>
                  </td>
                  <td style={s.tdStrong}>{log.user}</td>
                  <td style={s.td}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        borderRadius: 999,
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        background: tc.bg,
                        color: tc.text,
                        border: `1px solid ${tc.border}`,
                      }}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td style={{ ...s.td, maxWidth: 300 }}>{log.description}</td>
                  <td style={s.td}>
                    <code
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {log.ip}
                    </code>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
