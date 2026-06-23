import { useState, useEffect } from "react";
import { enrollmentsAPI, coursesAPI, usersAPI } from "../../services/api";
import {
  s,
  Spinner,
  Toast,
  EmptyState,
  Badge,
  ActionBtn,
  RefreshBtn,
} from "./styles";

const Enrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState("all");
  const [formData, setFormData] = useState({ student_id: "", course_id: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [cRes, sRes] = await Promise.all([
        coursesAPI.getAll(),
        usersAPI.getAll({ role: "student" }),
      ]);
      setCourses(cRes.data.data);
      setStudents(sRes.data.data);
      const all = cRes.data.data;
      const results = await Promise.all(
        all.map((c) =>
          enrollmentsAPI
            .getStudents(c.id)
            .then((r) => ({
              courseId: c.id,
              courseName: c.name,
              courseCode: c.code,
              students: r.data.data || [],
            }))
            .catch(() => ({
              courseId: c.id,
              courseName: c.name,
              courseCode: c.code,
              students: [],
            })),
        ),
      );
      setEnrollments(results);
    } catch {
      setError("Failed to fetch enrollment data.");
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!formData.student_id || !formData.course_id) {
      setError("Select both a student and a course.");
      return;
    }
    try {
      await enrollmentsAPI.enrollStudent(formData);
      setSuccess("Student enrolled successfully!");
      setFormData({ student_id: "", course_id: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to enroll student.");
    }
  };

  const handleUnenroll = async (enrollmentId, studentName, courseName) => {
    if (!window.confirm(`Unenroll ${studentName} from ${courseName}?`)) return;
    try {
      await enrollmentsAPI.delete(enrollmentId);
      setSuccess("Student unenrolled.");
      loadData();
    } catch {
      setError("Failed to unenroll student.");
    }
  };

  const totalEnrolled = enrollments.reduce(
    (acc, e) => acc + e.students.length,
    0,
  );

  if (loading) return <Spinner text="Loading enrollment registers…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Enrollments Register</h1>
          <p style={s.pageSub}>Assign students to courses and manage rosters</p>
        </div>
        <RefreshBtn onClick={loadData} />
      </div>

      <Toast success={success} error={error} />

      {/* Summary */}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
        }}
      >
        {[
          { label: "courses", value: courses.length, color: "#D97706" },
          { label: "students", value: students.length, color: "#0891B2" },
          { label: "enrollments", value: totalEnrolled, color: "#059669" },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-color)",
              borderRadius: 10,
              padding: "0.5rem 1rem",
              fontSize: "0.82rem",
              color: "var(--text-secondary)",
            }}
          >
            <span
              style={{ fontWeight: 700, color: item.color, marginRight: 4 }}
            >
              {item.value}
            </span>
            {item.label}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "320px 1fr",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        {/* Enroll Form */}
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
              Enroll New Student
            </p>
          </div>
          <form
            onSubmit={handleEnroll}
            style={{
              padding: "1.25rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div style={s.fieldGroup}>
              <label style={s.label}>Select Student</label>
              <select
                style={s.select}
                value={formData.student_id}
                onChange={(e) =>
                  setFormData({ ...formData, student_id: e.target.value })
                }
                required
              >
                <option value="">— Choose Student —</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.student_id || st.email})
                  </option>
                ))}
              </select>
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Select Course</label>
              <select
                style={s.select}
                value={formData.course_id}
                onChange={(e) =>
                  setFormData({ ...formData, course_id: e.target.value })
                }
                required
              >
                <option value="">— Choose Course —</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} – {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              style={{
                ...s.btnPrimary,
                width: "100%",
                justifyContent: "center",
              }}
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
              Confirm Enrollment
            </button>
          </form>
        </div>

        {/* Roster Viewer */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Filter */}
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-color)",
              borderRadius: 10,
              padding: "0.875rem 1rem",
            }}
          >
            <label
              style={{ ...s.label, marginBottom: "0.5rem", display: "block" }}
            >
              Filter by Course
            </label>
            <select
              style={s.select}
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.code} – {c.name}
                </option>
              ))}
            </select>
          </div>

          {enrollments
            .filter(
              (item) =>
                selectedCourseFilter === "all" ||
                item.courseId === parseInt(selectedCourseFilter),
            )
            .map((item) => (
              <div key={item.courseId} style={s.tableWrap}>
                <div
                  style={{
                    padding: "0.875rem 1.25rem",
                    borderBottom: "1px solid var(--border-color)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontWeight: 600,
                      fontSize: "0.9rem",
                      color: "#fff",
                    }}
                  >
                    {item.courseCode} – {item.courseName}
                  </span>
                  <Badge type="normal">{item.students.length} enrolled</Badge>
                </div>
                <table style={s.table}>
                  <thead>
                    <tr>
                      {["Student ID", "Name", "Email", "Action"].map((h) => (
                        <th key={h} style={s.th}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {item.students.length === 0 ? (
                      <tr>
                        <td colSpan="4">
                          <EmptyState
                            icon="👤"
                            text="No students enrolled in this course."
                          />
                        </td>
                      </tr>
                    ) : (
                      item.students.map((st) => (
                        <tr key={st.id}>
                          <td style={s.td}>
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
                              {st.student_id || `#${st.id}`}
                            </span>
                          </td>
                          <td style={s.tdStrong}>{st.name}</td>
                          <td style={s.td}>{st.email}</td>
                          <td style={s.td}>
                            <ActionBtn
                              variant="danger"
                              onClick={() =>
                                handleUnenroll(
                                  st.enrollment_id || st.id,
                                  st.name,
                                  item.courseName,
                                )
                              }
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
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                              Unenroll
                            </ActionBtn>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Enrollments;
