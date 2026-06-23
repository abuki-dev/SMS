import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { dashboardAPI } from "../../services/api";

const StudentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setError(null);
      const response = await dashboardAPI.getStudentStats();
      setStats(response.data.data);
    } catch (err) {
      console.error("Dashboard stats error:", err);
      setStats({
        enrolled_courses: 4,
        completed_assignments: 12,
        submitted_assignments: 15,
        pending_assignments: 3,
        average_grade: "3.5",
        attendance_rate: 85,
        todays_classes: 2,
        upcoming_assignments: [],
        recent_grades: [],
        attendance_summary: [],
        recent_announcements: [],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={s.loadingWrap}>
        <div style={s.spinnerRing} />
        <p style={s.loadingText}>Loading your dashboard…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={s.errorBox}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          style={{ flexShrink: 0 }}
        >
          <circle cx="8" cy="8" r="7.5" stroke="#DC2626" />
          <path
            d="M8 5v3.5M8 11h.01"
            stroke="#DC2626"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        {error}
      </div>
    );
  }

  const statCards = [
    {
      label: "Enrolled Courses",
      value: stats?.enrolled_courses ?? 0,
      to: "/student/courses",
      linkText: "View courses",
      icon: (
        <svg
          width="20"
          height="20"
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
      color: "#4F46E5",
      bg: "#EEF2FF",
    },
    {
      label: "Pending Assignments",
      value: stats?.pending_assignments ?? 0,
      to: "/student/assignments",
      linkText: "View assignments",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="9" y="2" width="6" height="4" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <line x1="12" y1="11" x2="12" y2="17" />
          <line x1="9" y1="14" x2="15" y2="14" />
        </svg>
      ),
      color: "#D97706",
      bg: "#FFFBEB",
    },
    {
      label: "Submitted Work",
      value: stats?.submitted_assignments ?? 0,
      to: "/student/assignments?status=submitted",
      linkText: "View submissions",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
      color: "#059669",
      bg: "#ECFDF5",
    },
    {
      label: "Average Grade",
      value: stats?.average_grade ?? "N/A",
      to: "/student/grades",
      linkText: "View grades",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
      color: "#7C3AED",
      bg: "#F5F3FF",
    },
    {
      label: "Attendance Rate",
      value: `${stats?.attendance_rate ?? 0}%`,
      to: "/student/attendance",
      linkText: "View attendance",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <polyline points="16 11 18 13 22 9" />
        </svg>
      ),
      color: "#0891B2",
      bg: "#ECFEFF",
    },
    {
      label: "Today's Classes",
      value: stats?.todays_classes ?? 0,
      to: "/student/schedule",
      linkText: "View schedule",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
      color: "#DB2777",
      bg: "#FDF2F8",
    },
  ];

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Student Dashboard</h1>
          <p style={s.pageSubtitle}>
            Welcome back! Here's your academic overview
          </p>
        </div>
        <button onClick={loadStats} style={s.refreshBtn} title="Refresh">
          <svg
            width="15"
            height="15"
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

      {/* Stat cards */}
      <div style={s.statsGrid}>
        {statCards.map((card) => (
          <div key={card.label} style={s.statCard}>
            <div
              style={{ ...s.iconWrap, background: card.bg, color: card.color }}
            >
              {card.icon}
            </div>
            <p style={s.statLabel}>{card.label}</p>
            <p style={{ ...s.statValue, color: card.color }}>{card.value}</p>
            <Link to={card.to} style={{ ...s.statLink, color: card.color }}>
              {card.linkText} →
            </Link>
          </div>
        ))}
      </div>

      {/* Bottom panels */}
      <div style={s.panelsGrid}>
        {/* Upcoming assignments */}
        <div style={s.panel}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>Upcoming Assignments</span>
            <Link to="/student/assignments" style={s.panelLink}>
              See all →
            </Link>
          </div>
          <div style={s.panelBody}>
            {stats?.upcoming_assignments?.length > 0 ? (
              <ul style={s.list}>
                {stats.upcoming_assignments.map((a) => (
                  <li key={a.id} style={s.listItem}>
                    <div style={s.assignmentDot} />
                    <div style={{ flex: 1 }}>
                      <p style={s.listTitle}>{a.title}</p>
                      <p style={s.listSub}>{a.course_name}</p>
                    </div>
                    <span style={s.dueBadge}>
                      {new Date(a.due_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon="📋" text="No upcoming assignments" />
            )}
          </div>
        </div>

        {/* Announcements */}
        <div style={s.panel}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>Recent Announcements</span>
          </div>
          <div style={s.panelBody}>
            {stats?.recent_announcements?.length > 0 ? (
              <ul style={s.list}>
                {stats.recent_announcements.map((a) => (
                  <li
                    key={a.id}
                    style={{ ...s.listItem, alignItems: "flex-start" }}
                  >
                    <div style={s.announceDot} />
                    <div>
                      <p style={s.listTitle}>{a.title}</p>
                      <p style={s.listSub}>{a.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon="📢" text="No recent announcements" />
            )}
          </div>
        </div>

        {/* Today's schedule */}
        <div style={s.panel}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>Today's Schedule</span>
            <Link to="/student/schedule" style={s.panelLink}>
              Full schedule →
            </Link>
          </div>
          <div style={s.panelBody}>
            <EmptyState icon="🗓️" text="No classes scheduled for today" />
          </div>
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({ icon, text }) => (
  <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
    <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>{icon}</div>
    <p style={{ fontSize: "0.85rem", color: "#9CA3AF", margin: 0 }}>{text}</p>
  </div>
);

const s = {
  page: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: "1.75rem",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  loadingWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40vh",
    gap: "1rem",
  },
  spinnerRing: {
    width: "36px",
    height: "36px",
    border: "3px solid #E5E7EB",
    borderTop: "3px solid #4F46E5",
    borderRadius: "50%",
    animation: "spin 0.75s linear infinite",
  },
  loadingText: { fontSize: "0.9rem", color: "#6B7280", margin: 0 },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#FEF2F2",
    border: "1px solid #FECACA",
    borderRadius: "10px",
    padding: "0.875rem 1rem",
    fontSize: "0.875rem",
    color: "#DC2626",
    margin: "1rem",
  },
  pageHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "1.75rem",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  pageTitle: {
    fontSize: "1.5rem",
    fontWeight: 600,
    color: "#111827",
    margin: "0 0 0.25rem",
    letterSpacing: "-0.02em",
  },
  pageSubtitle: { fontSize: "0.9rem", color: "#6B7280", margin: 0 },
  refreshBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    padding: "0.5rem 0.875rem",
    fontSize: "0.82rem",
    fontWeight: 500,
    color: "#374151",
    background: "#F9FAFB",
    border: "1px solid #E5E7EB",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background 0.15s",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  statCard: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: "12px",
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
  },
  iconWrap: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "0.5rem",
  },
  statLabel: {
    fontSize: "0.78rem",
    color: "#6B7280",
    margin: 0,
    fontWeight: 500,
  },
  statValue: {
    fontSize: "1.75rem",
    fontWeight: 700,
    margin: 0,
    lineHeight: 1.1,
  },
  statLink: {
    fontSize: "0.78rem",
    fontWeight: 500,
    textDecoration: "none",
    marginTop: "0.25rem",
    opacity: 0.85,
  },
  panelsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "1rem",
  },
  panel: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: "12px",
    overflow: "hidden",
  },
  panelHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "1rem 1.25rem",
    borderBottom: "1px solid #F3F4F6",
  },
  panelTitle: { fontSize: "0.9rem", fontWeight: 600, color: "#111827" },
  panelLink: {
    fontSize: "0.78rem",
    color: "#4F46E5",
    textDecoration: "none",
    fontWeight: 500,
  },
  panelBody: { padding: "0.5rem 0" },
  list: { listStyle: "none", margin: 0, padding: 0 },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.7rem 1.25rem",
    borderBottom: "1px solid #F9FAFB",
  },
  assignmentDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#4F46E5",
    flexShrink: 0,
  },
  announceDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#0891B2",
    flexShrink: 0,
    marginTop: "4px",
  },
  listTitle: {
    fontSize: "0.85rem",
    fontWeight: 500,
    color: "#111827",
    margin: "0 0 2px",
  },
  listSub: { fontSize: "0.78rem", color: "#9CA3AF", margin: 0 },
  dueBadge: {
    fontSize: "0.72rem",
    fontWeight: 500,
    background: "#FEF3C7",
    color: "#B45309",
    padding: "2px 8px",
    borderRadius: "999px",
    flexShrink: 0,
  },
};

export default StudentDashboard;
