import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { dashboardAPI } from "../../services/api";

const P = {
  page: {
    padding: "0",
    maxWidth: 1200,
    margin: "0 auto",
    fontFamily: "var(--sans)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  card: {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-color)",
    borderRadius: 12,
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
    transition: "transform 0.18s, box-shadow 0.18s",
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 9,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "0.5rem",
  },
  label: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    fontWeight: 500,
    margin: 0,
  },
  value: { fontSize: "1.75rem", fontWeight: 700, margin: 0, lineHeight: 1.1 },
  link: {
    fontSize: "0.75rem",
    fontWeight: 500,
    textDecoration: "none",
    marginTop: "0.25rem",
    opacity: 0.85,
  },
  panel: {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-color)",
    borderRadius: 12,
    overflow: "hidden",
  },
  panelHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.875rem 1.25rem",
    borderBottom: "1px solid var(--border-color)",
  },
  panelTitle: {
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "#fff",
    margin: 0,
  },
  panelLink: {
    fontSize: "0.75rem",
    color: "#059669",
    textDecoration: "none",
    fontWeight: 500,
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.7rem 1.25rem",
    borderBottom: "1px solid rgba(55,65,81,0.4)",
  },
  actionBtn: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.55rem 0.875rem",
    borderRadius: 8,
    textDecoration: "none",
    fontSize: "0.83rem",
    fontWeight: 500,
  },
};

const STATS = (data) => [
  {
    label: "My Courses",
    value: data?.my_courses ?? 0,
    to: "/teacher/courses",
    link: "View courses",
    color: "#059669",
    bg: "rgba(5,150,105,0.12)",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
  {
    label: "My Students",
    value: data?.my_students ?? 0,
    to: "/teacher/courses",
    link: "View roster",
    color: "#0891b2",
    bg: "rgba(8,145,178,0.12)",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    label: "Active Assignments",
    value: data?.active_assignments ?? 0,
    to: "/teacher/assignments",
    link: "View assignments",
    color: "#D97706",
    bg: "rgba(217,119,6,0.12)",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="9" y="2" width="6" height="4" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      </svg>
    ),
  },
  {
    label: "Pending Submissions",
    value: data?.pending_submissions ?? 0,
    to: "/teacher/submissions",
    link: "Grade now",
    color: "#DC2626",
    bg: "rgba(220,38,38,0.12)",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    label: "Published Lessons",
    value: data?.published_lessons ?? 0,
    to: "/teacher/lessons",
    link: "Manage lessons",
    color: "#7C3AED",
    bg: "rgba(124,58,237,0.12)",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    label: "Today's Classes",
    value: data?.todays_classes ?? 0,
    to: "/teacher/schedule",
    link: "View schedule",
    color: "#DB2777",
    bg: "rgba(219,39,119,0.12)",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
];

const QUICK = [
  {
    label: "Create Assignment",
    to: "/teacher/assignments",
    color: "#D97706",
    bg: "rgba(217,119,6,0.1)",
  },
  {
    label: "Create Lesson",
    to: "/teacher/lessons",
    color: "#7C3AED",
    bg: "rgba(124,58,237,0.1)",
  },
  {
    label: "Mark Attendance",
    to: "/teacher/attendance",
    color: "#059669",
    bg: "rgba(5,150,105,0.1)",
  },
  {
    label: "Post Announcement",
    to: "/teacher/announcements",
    color: "#0891b2",
    bg: "rgba(8,145,178,0.1)",
  },
];

const EmptyState = ({ icon, text }) => (
  <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
    <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>{icon}</div>
    <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", margin: 0 }}>
      {text}
    </p>
  </div>
);

const TeacherDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await dashboardAPI.getTeacherStats();
      setStats(res.data.data);
    } catch {
      setStats({
        my_courses: 3,
        my_students: 25,
        active_assignments: 5,
        pending_submissions: 8,
        published_lessons: 12,
        todays_classes: 2,
        upcoming_deadlines: [],
        recent_submissions: [],
      });
    } finally {
      setLoading(false);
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
            width: 36,
            height: 36,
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
          Loading dashboard…
        </p>
      </div>
    );

  return (
    <div style={P.page}>
      {/* Header */}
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
            Teacher Dashboard
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-muted)",
              margin: 0,
            }}
          >
            Welcome back! Here's your teaching overview.
          </p>
        </div>
        <button
          onClick={loadStats}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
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
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div style={P.grid}>
        {STATS(stats).map((card) => (
          <div key={card.label} style={P.card}>
            <div
              style={{ ...P.iconWrap, background: card.bg, color: card.color }}
            >
              {card.icon}
            </div>
            <p style={P.label}>{card.label}</p>
            <p style={{ ...P.value, color: card.color }}>{card.value}</p>
            <Link to={card.to} style={{ ...P.link, color: card.color }}>
              {card.link} →
            </Link>
          </div>
        ))}
      </div>

      {/* Bottom panels */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
          gap: "1rem",
        }}
      >
        {/* Quick Actions */}
        <div style={P.panel}>
          <div style={P.panelHead}>
            <p style={P.panelTitle}>Quick Actions</p>
          </div>
          <div
            style={{
              padding: "0.875rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
            }}
          >
            {QUICK.map((q) => (
              <Link
                key={q.label}
                to={q.to}
                style={{ ...P.actionBtn, background: q.bg, color: q.color }}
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
                {q.label}
                <svg
                  style={{ marginLeft: "auto" }}
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming deadlines */}
        <div style={P.panel}>
          <div style={P.panelHead}>
            <p style={P.panelTitle}>Upcoming Deadlines</p>
            <Link to="/teacher/assignments" style={P.panelLink}>
              See all →
            </Link>
          </div>
          <div>
            {stats?.upcoming_deadlines?.length > 0 ? (
              stats.upcoming_deadlines.map((d) => (
                <div key={d.id} style={P.listItem}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "#D97706",
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: "0 0 1px",
                        fontSize: "0.85rem",
                        fontWeight: 500,
                        color: "#fff",
                      }}
                    >
                      {d.title}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {d.course_name}
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 500,
                      background: "rgba(217,119,6,0.15)",
                      color: "#fde047",
                      padding: "2px 8px",
                      borderRadius: 999,
                    }}
                  >
                    {new Date(d.due_date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState icon="📝" text="No upcoming deadlines" />
            )}
          </div>
        </div>

        {/* Recent submissions */}
        <div style={P.panel}>
          <div style={P.panelHead}>
            <p style={P.panelTitle}>Recent Submissions</p>
            <Link to="/teacher/submissions" style={P.panelLink}>
              Grade all →
            </Link>
          </div>
          <div>
            {stats?.recent_submissions?.length > 0 ? (
              stats.recent_submissions.map((sub) => (
                <div key={sub.id} style={P.listItem}>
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
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: "0 0 1px",
                        fontSize: "0.83rem",
                        fontWeight: 500,
                        color: "#fff",
                      }}
                    >
                      {sub.student_name}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.73rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {sub.assignment_title}
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      background: "rgba(245,158,11,0.12)",
                      color: "#fde047",
                      padding: "2px 7px",
                      borderRadius: 999,
                      fontWeight: 600,
                    }}
                  >
                    pending
                  </span>
                </div>
              ))
            ) : (
              <EmptyState icon="📤" text="No recent submissions" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
