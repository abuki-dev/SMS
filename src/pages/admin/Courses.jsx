import { useState, useEffect } from "react";
import { coursesAPI, departmentsAPI, usersAPI } from "../../services/api";
import {
  s,
  Spinner,
  Toast,
  Modal,
  EmptyState,
  Badge,
  ActionBtn,
  RefreshBtn,
} from "./styles";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("create");
  const [currentCourse, setCurrentCourse] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    department_id: "",
    teacher_id: "",
    credits: "3",
    description: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [cRes, dRes, uRes] = await Promise.all([
        coursesAPI.getAll(),
        departmentsAPI.getAll(),
        usersAPI.getAll({ role: "teacher" }),
      ]);
      setCourses(cRes.data.data);
      setDepartments(dRes.data.data);
      setTeachers(uRes.data.data);
    } catch {
      setError("Failed to load courses data.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, course = null) => {
    setModalType(type);
    setCurrentCourse(course);
    setError(null);
    setFormData(
      type === "edit" && course
        ? {
            name: course.name,
            code: course.code,
            department_id: course.department_id || "",
            teacher_id: course.teacher_id || "",
            credits: course.credits || "3",
            description: course.description || "",
          }
        : {
            name: "",
            code: "",
            department_id: departments[0]?.id || "",
            teacher_id: teachers[0]?.id || "",
            credits: "3",
            description: "",
          },
    );
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === "create") {
        await coursesAPI.create(formData);
        setSuccess("Course created successfully!");
      } else {
        await coursesAPI.update(currentCourse.id, formData);
        setSuccess("Course updated successfully!");
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete course "${name}"?`)) return;
    try {
      await coursesAPI.delete(id);
      setSuccess("Course deleted.");
      loadData();
    } catch {
      setError("Failed to delete course.");
    }
  };

  const creditColors = {
    1: "default",
    2: "info",
    3: "normal",
    4: "warning",
    5: "high",
    6: "danger",
  };

  if (loading) return <Spinner text="Loading course catalogue…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Courses Management</h1>
          <p style={s.pageSub}>
            Maintain the official curriculum registry and instructors
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <RefreshBtn onClick={loadData} />
          <button
            style={s.btnPrimary}
            onClick={() => handleOpenModal("create")}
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
            Add Course
          </button>
        </div>
      </div>

      <Toast success={success} error={error} />

      {/* Summary pills */}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          marginBottom: "1.25rem",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            background: "#fff",
            border: "1px solid #E5E7EB",
            borderRadius: "10px",
            padding: "0.5rem 1rem",
            fontSize: "0.82rem",
            color: "#374151",
          }}
        >
          <span
            style={{ fontWeight: 700, color: "#4F46E5", marginRight: "4px" }}
          >
            {courses.length}
          </span>{" "}
          courses total
        </div>
        <div
          style={{
            background: "#fff",
            border: "1px solid #E5E7EB",
            borderRadius: "10px",
            padding: "0.5rem 1rem",
            fontSize: "0.82rem",
            color: "#374151",
          }}
        >
          <span
            style={{ fontWeight: 700, color: "#059669", marginRight: "4px" }}
          >
            {teachers.length}
          </span>{" "}
          instructors
        </div>
        <div
          style={{
            background: "#fff",
            border: "1px solid #E5E7EB",
            borderRadius: "10px",
            padding: "0.5rem 1rem",
            fontSize: "0.82rem",
            color: "#374151",
          }}
        >
          <span
            style={{ fontWeight: 700, color: "#7C3AED", marginRight: "4px" }}
          >
            {departments.length}
          </span>{" "}
          departments
        </div>
      </div>

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {[
                "Code",
                "Course Name",
                "Credits",
                "Department",
                "Instructor",
                "Actions",
              ].map((h) => (
                <th key={h} style={s.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan="6">
                  <EmptyState
                    icon="📚"
                    text="No courses created yet. Add your first course."
                  />
                </td>
              </tr>
            ) : (
              courses.map((c) => (
                <tr key={c.id}>
                  <td style={s.td}>
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        background: "#EEF2FF",
                        color: "#4F46E5",
                        padding: "2px 8px",
                        borderRadius: "6px",
                      }}
                    >
                      {c.code}
                    </span>
                  </td>
                  <td style={s.tdStrong}>{c.name}</td>
                  <td style={s.td}>
                    <Badge type={creditColors[c.credits] || "default"}>
                      {c.credits} cr
                    </Badge>
                  </td>
                  <td style={s.td}>
                    {c.department_code || (
                      <span style={{ color: "#D1D5DB" }}>—</span>
                    )}
                  </td>
                  <td style={s.td}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "7px",
                      }}
                    >
                      <div
                        style={{
                          ...s.avatar,
                          width: "26px",
                          height: "26px",
                          fontSize: "0.7rem",
                          background: "#ECFDF5",
                          color: "#059669",
                        }}
                      >
                        {(c.teacher_name || "?")[0]}
                      </div>
                      {c.teacher_name || (
                        <span style={{ color: "#D1D5DB" }}>Unassigned</span>
                      )}
                    </div>
                  </td>
                  <td style={s.td}>
                    <div style={s.actions}>
                      <ActionBtn onClick={() => handleOpenModal("edit", c)}>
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
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Edit
                      </ActionBtn>
                      <ActionBtn
                        variant="danger"
                        onClick={() => handleDelete(c.id, c.name)}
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
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        </svg>
                        Delete
                      </ActionBtn>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalType === "create" ? "Create New Course" : "Edit Course Details"
        }
        footer={
          <>
            <button
              style={s.btnSecondary}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button style={s.btnPrimary} form="course-form" type="submit">
              {modalType === "create" ? "Create Course" : "Save Changes"}
            </button>
          </>
        }
      >
        <form id="course-form" onSubmit={handleSubmit}>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Course Title</label>
              <input
                style={s.input}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                placeholder="e.g. Introduction to Algorithms"
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Course Code</label>
              <input
                style={s.input}
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                required
                placeholder="e.g. CSE220"
              />
            </div>
          </div>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Department</label>
              <select
                style={s.select}
                value={formData.department_id}
                onChange={(e) =>
                  setFormData({ ...formData, department_id: e.target.value })
                }
                required
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Instructor</label>
              <select
                style={s.select}
                value={formData.teacher_id}
                onChange={(e) =>
                  setFormData({ ...formData, teacher_id: e.target.value })
                }
                required
              >
                <option value="">Select Instructor</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={s.fieldGroup}>
            <label style={s.label}>Credits</label>
            <input
              type="number"
              style={s.input}
              min="1"
              max="6"
              value={formData.credits}
              onChange={(e) =>
                setFormData({ ...formData, credits: e.target.value })
              }
              required
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.label}>Syllabus Overview</label>
            <textarea
              style={s.textarea}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Brief course description…"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Courses;
