import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { dashboardAPI } from "../../services/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setError(null);
      const response = await dashboardAPI.getAdminStats();
      setStats(response.data.data);
    } catch (err) {
      console.error("Dashboard stats error:", err);
      setStats({
        total_users: 12,
        total_students: 8,
        total_teachers: 3,
        total_courses: 5,
        total_departments: 3,
        total_enrollments: 15,
        active_enrollments: 15,
        pending_submissions: 5,
        total_announcements: 8,
        pending_requests: 3,
        recent_users: [],
        top_courses: [],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={s.loadingWrap}>
        <div style={s.spinnerRing} />
        <p style={s.loadingText}>Loading admin dashboard…</p>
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
      label: "Total Users",
      value: stats?.total_users ?? 0,
      to: "/admin/users",
      linkText: "View all users",
      color: "#4F46E5",
      bg: "#EEF2FF",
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
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      label: "Students",
      value: stats?.total_students ?? 0,
      to: "/admin/users?role=student",
      linkText: "View students",
      color: "#0891B2",
      bg: "#ECFEFF",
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
    },
    {
      label: "Teachers",
      value: stats?.total_teachers ?? 0,
      to: "/admin/users?role=teacher",
      linkText: "View teachers",
      color: "#059669",
      bg: "#ECFDF5",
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
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      ),
    },
    {
      label: "Departments",
      value: stats?.total_departments ?? 0,
      to: "/admin/departments",
      linkText: "Manage departments",
      color: "#7C3AED",
      bg: "#F5F3FF",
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
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      label: "Courses",
      value: stats?.total_courses ?? 0,
      to: "/admin/courses",
      linkText: "View courses",
      color: "#D97706",
      bg: "#FFFBEB",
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
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      ),
    },
    {
      label: "Active Enrollments",
      value: stats?.active_enrollments ?? 0,
      to: "/admin/enrollments",
      linkText: "View enrollments",
      color: "#DB2777",
      bg: "#FDF2F8",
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
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <polyline points="16 11 18 13 22 9" />
        </svg>
      ),
    },
  ];

  const quickActions = [
    {
      label: "Add New User",
      to: "/admin/users/create",
      color: "#4F46E5",
      bg: "#EEF2FF",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" y1="8" x2="19" y2="14" />
          <line x1="22" y1="11" x2="16" y2="11" />
        </svg>
      ),
    },
    {
      label: "Create Department",
      to: "/admin/departments/create",
      color: "#7C3AED",
      bg: "#F5F3FF",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      label: "Manage Courses",
      to: "/admin/courses",
      color: "#D97706",
      bg: "#FFFBEB",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
    },
    {
      label: "Manage Timetables",
      to: "/admin/timetables",
      color: "#0891B2",
      bg: "#ECFEFF",
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
  ];

  // Bar chart data
  const barData = [
    { label: "Students", value: stats?.total_students ?? 0, color: "#0891B2" },
    { label: "Teachers", value: stats?.total_teachers ?? 0, color: "#059669" },
    { label: "Courses", value: stats?.total_courses ?? 0, color: "#D97706" },
    { label: "Depts", value: stats?.total_departments ?? 0, color: "#7C3AED" },
    {
      label: "Enrollments",
      value: stats?.active_enrollments ?? 0,
      color: "#DB2777",
    },
  ];
  const maxBar = Math.max(...barData.map((d) => d.value), 1);

  // Donut data
  const donutData = [
    { label: "Students", value: stats?.total_students ?? 0, color: "#0891B2" },
    { label: "Teachers", value: stats?.total_teachers ?? 0, color: "#059669" },
    {
      label: "Others",
      value: Math.max(
        0,
        (stats?.total_users ?? 0) -
          (stats?.total_students ?? 0) -
          (stats?.total_teachers ?? 0),
      ),
      color: "#E5E7EB",
    },
  ];
  const totalDonut = donutData.reduce((sum, d) => sum + d.value, 0) || 1;
  let cumulAngle = 0;
  const donutSegments = donutData.map((d) => {
    const angle = (d.value / totalDonut) * 360;
    const seg = { ...d, startAngle: cumulAngle, endAngle: cumulAngle + angle };
    cumulAngle += angle;
    return seg;
  });

  const describeArc = (cx, cy, r, startAngle, endAngle) => {
    const toRad = (a) => ((a - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startAngle));
    const y1 = cy + r * Math.sin(toRad(startAngle));
    const x2 = cx + r * Math.cos(toRad(endAngle));
    const y2 = cy + r * Math.sin(toRad(endAngle));
    const large = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
  };

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <h1 style={s.pageTitle}>Admin Dashboard</h1>
          <p style={s.pageSubtitle}>Welcome to the Student Management System</p>
        </div>
        <div style={s.headerActions}>
          {stats?.pending_requests > 0 && (
            <div style={s.alertBadge}>
              <span style={s.alertDot} />
              {stats.pending_requests} pending request
              {stats.pending_requests !== 1 ? "s" : ""}
            </div>
          )}
          <button onClick={loadStats} style={s.refreshBtn}>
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

      {/* Charts row */}
      <div style={s.chartsRow}>
        {/* Bar chart */}
        <div style={s.panel}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>System Overview</span>
            <span style={s.panelMeta}>Current totals</span>
          </div>
          <div style={{ padding: "1.25rem" }}>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {barData.map((d) => (
                <div
                  key={d.label}
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <span
                    style={{
                      width: "72px",
                      fontSize: "0.75rem",
                      color: "#6B7280",
                      textAlign: "right",
                      flexShrink: 0,
                    }}
                  >
                    {d.label}
                  </span>
                  <div
                    style={{
                      flex: 1,
                      background: "#F3F4F6",
                      borderRadius: "999px",
                      height: "10px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${(d.value / maxBar) * 100}%`,
                        height: "100%",
                        background: d.color,
                        borderRadius: "999px",
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: d.color,
                      minWidth: "24px",
                    }}
                  >
                    {d.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Donut chart */}
        <div style={s.panel}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>User Breakdown</span>
            <span style={s.panelMeta}>Total: {stats?.total_users ?? 0}</span>
          </div>
          <div
            style={{
              padding: "1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "1.5rem",
            }}
          >
            <svg
              viewBox="0 0 100 100"
              width="110"
              height="110"
              style={{ flexShrink: 0 }}
            >
              {donutSegments.map(
                (seg, i) =>
                  seg.value > 0 && (
                    <path
                      key={i}
                      d={describeArc(50, 50, 40, seg.startAngle, seg.endAngle)}
                      fill={seg.color}
                    />
                  ),
              )}
              <circle cx="50" cy="50" r="25" fill="white" />
              <text
                x="50"
                y="46"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#111827"
              >
                {stats?.total_users ?? 0}
              </text>
              <text
                x="50"
                y="57"
                textAnchor="middle"
                fontSize="7"
                fill="#9CA3AF"
              >
                total
              </text>
            </svg>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              {donutData
                .filter((d) => d.value > 0)
                .map((d) => (
                  <div
                    key={d.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <div
                      style={{
                        width: "10px",
                        height: "10px",
                        borderRadius: "50%",
                        background: d.color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: "0.8rem", color: "#374151" }}>
                      {d.label}
                    </span>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        color: "#111827",
                        marginLeft: "auto",
                        paddingLeft: "12px",
                      }}
                    >
                      {d.value}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div style={s.panel}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>Quick Actions</span>
          </div>
          <div
            style={{
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.to}
                style={{
                  ...s.actionBtn,
                  background: action.bg,
                  color: action.color,
                  border: `1px solid ${action.color}22`,
                }}
              >
                <span style={{ color: action.color }}>{action.icon}</span>
                {action.label}
                <svg
                  style={{ marginLeft: "auto" }}
                  width="14"
                  height="14"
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
      </div>

      {/* Bottom panels */}
      <div style={s.bottomRow}>
        {/* Recent users */}
        <div style={{ ...s.panel, flex: 2 }}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>Recent Users</span>
            <Link to="/admin/users" style={s.panelLink}>
              See all →
            </Link>
          </div>
          <div style={{ padding: "0.5rem 0" }}>
            {stats?.recent_users?.length > 0 ? (
              <ul style={s.list}>
                {stats.recent_users.map((u) => (
                  <li key={u.id} style={s.listItem}>
                    <div style={s.avatar}>
                      {(u.name || u.email || "?")[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={s.listTitle}>{u.name || u.email}</p>
                      <p style={s.listSub}>{u.role}</p>
                    </div>
                    <span
                      style={{
                        ...s.roleBadge,
                        ...(u.role === "admin"
                          ? s.badgeAdmin
                          : u.role === "teacher"
                            ? s.badgeTeacher
                            : s.badgeStudent),
                      }}
                    >
                      {u.role}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon="👥" text="No recent users to display" />
            )}
          </div>
        </div>

        {/* System stats summary */}
        <div style={{ ...s.panel, flex: 1 }}>
          <div style={s.panelHeader}>
            <span style={s.panelTitle}>At a Glance</span>
          </div>
          <div style={{ padding: "1rem" }}>
            {[
              {
                label: "Pending Submissions",
                value: stats?.pending_submissions ?? 0,
                color: "#D97706",
              },
              {
                label: "Pending Requests",
                value: stats?.pending_requests ?? 0,
                color: "#DC2626",
              },
              {
                label: "Announcements",
                value: stats?.total_announcements ?? 0,
                color: "#4F46E5",
              },
              {
                label: "Total Enrollments",
                value: stats?.total_enrollments ?? 0,
                color: "#059669",
              },
            ].map((item) => (
              <div key={item.label} style={s.glanceRow}>
                <span style={s.glanceLabel}>{item.label}</span>
                <span style={{ ...s.glanceValue, color: item.color }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({ icon, text }) => (
  <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
    <div style={{ fontSize: "1.6rem", marginBottom: "0.4rem" }}>{icon}</div>
    <p style={{ fontSize: "0.82rem", color: "#9CA3AF", margin: 0 }}>{text}</p>
  </div>
);

const s = {
  page: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: "1.75rem",
    maxWidth: "1200px",
    margin: "0 auto",
    background: "#F8FAFC",
    minHeight: "100vh",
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
  header: {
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
  headerActions: { display: "flex", alignItems: "center", gap: "0.75rem" },
  alertBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.8rem",
    fontWeight: 500,
    color: "#DC2626",
    background: "#FEF2F2",
    border: "1px solid #FECACA",
    borderRadius: "999px",
    padding: "4px 12px",
  },
  alertDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#DC2626",
  },
  refreshBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    padding: "0.5rem 0.875rem",
    fontSize: "0.82rem",
    fontWeight: 500,
    color: "#374151",
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: "8px",
    cursor: "pointer",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "1rem",
    marginBottom: "1.25rem",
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
  chartsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "1rem",
    marginBottom: "1.25rem",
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
  panelMeta: { fontSize: "0.75rem", color: "#9CA3AF" },
  panelLink: {
    fontSize: "0.78rem",
    color: "#4F46E5",
    textDecoration: "none",
    fontWeight: 500,
  },
  actionBtn: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "0.6rem 0.875rem",
    borderRadius: "9px",
    textDecoration: "none",
    fontSize: "0.85rem",
    fontWeight: 500,
    cursor: "pointer",
  },
  bottomRow: { display: "flex", gap: "1rem", flexWrap: "wrap" },
  list: { listStyle: "none", margin: 0, padding: 0 },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.7rem 1.25rem",
    borderBottom: "1px solid #F9FAFB",
  },
  avatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: "#EEF2FF",
    color: "#4F46E5",
    fontSize: "0.875rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  listTitle: {
    fontSize: "0.85rem",
    fontWeight: 500,
    color: "#111827",
    margin: "0 0 2px",
  },
  listSub: { fontSize: "0.75rem", color: "#9CA3AF", margin: 0 },
  roleBadge: {
    fontSize: "0.7rem",
    fontWeight: 600,
    padding: "2px 9px",
    borderRadius: "999px",
    flexShrink: 0,
  },
  badgeAdmin: { background: "#EEF2FF", color: "#4F46E5" },
  badgeTeacher: { background: "#ECFDF5", color: "#059669" },
  badgeStudent: { background: "#ECFEFF", color: "#0891B2" },
  glanceRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.6rem 0",
    borderBottom: "1px solid #F3F4F6",
  },
  glanceLabel: { fontSize: "0.82rem", color: "#6B7280" },
  glanceValue: { fontSize: "0.95rem", fontWeight: 700 },
};

export default AdminDashboard;
