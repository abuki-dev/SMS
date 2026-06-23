import { useState, useEffect } from "react";
import { departmentsAPI } from "../../services/api";
import {
  s,
  Spinner,
  Toast,
  Modal,
  EmptyState,
  ActionBtn,
  RefreshBtn,
} from "./styles";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("create");
  const [currentDept, setCurrentDept] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
  });

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const res = await departmentsAPI.getAll();
      setDepartments(res.data.data);
    } catch {
      setError("Failed to fetch departments.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, dept = null) => {
    setModalType(type);
    setCurrentDept(dept);
    setError(null);
    setSuccess(null);
    setFormData(
      type === "edit" && dept
        ? {
            name: dept.name,
            code: dept.code,
            description: dept.description || "",
          }
        : { name: "", code: "", description: "" },
    );
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === "create") {
        await departmentsAPI.create(formData);
        setSuccess("Department created!");
      } else {
        await departmentsAPI.update(currentDept.id, formData);
        setSuccess("Department updated!");
      }
      setIsModalOpen(false);
      loadDepartments();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete department "${name}"?`)) return;
    try {
      await departmentsAPI.delete(id);
      setSuccess("Department deleted.");
      loadDepartments();
    } catch {
      setError("Failed to delete department.");
    }
  };

  if (loading) return <Spinner text="Loading departments…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Departments</h1>
          <p style={s.pageSub}>Configure academic colleges and faculties</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <RefreshBtn onClick={loadDepartments} />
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
            New Department
          </button>
        </div>
      </div>

      <Toast success={success} error={error} />

      {/* Summary pill */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-color)",
            borderRadius: 10,
            padding: "0.5rem 1rem",
            fontSize: "0.82rem",
            color: "var(--text-secondary)",
          }}
        >
          <span style={{ fontWeight: 700, color: "#7C3AED", marginRight: 4 }}>
            {departments.length}
          </span>
          departments total
        </div>
      </div>

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {["Code", "Department Name", "Description", "Actions"].map(
                (h) => (
                  <th key={h} style={s.th}>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {departments.length === 0 ? (
              <tr>
                <td colSpan="4">
                  <EmptyState icon="🏢" text="No departments created yet." />
                </td>
              </tr>
            ) : (
              departments.map((dept) => (
                <tr key={dept.id}>
                  <td style={s.td}>
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        background: "rgba(124,58,237,0.12)",
                        color: "#a78bfa",
                        padding: "2px 8px",
                        borderRadius: 6,
                      }}
                    >
                      {dept.code}
                    </span>
                  </td>
                  <td style={s.tdStrong}>{dept.name}</td>
                  <td style={s.td}>
                    {dept.description || (
                      <span style={{ color: "var(--text-muted)" }}>—</span>
                    )}
                  </td>
                  <td style={s.td}>
                    <div style={s.actions}>
                      <ActionBtn onClick={() => handleOpenModal("edit", dept)}>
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
                        onClick={() => handleDelete(dept.id, dept.name)}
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
                          <path d="M10 11v6M14 11v6" />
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
        title={modalType === "create" ? "Create Department" : "Edit Department"}
        footer={
          <>
            <button
              style={s.btnSecondary}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button style={s.btnPrimary} form="dept-form" type="submit">
              {modalType === "create" ? "Create" : "Save Changes"}
            </button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSubmit}>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Department Name</label>
              <input
                style={s.input}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                placeholder="e.g. Computer Science"
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Department Code</label>
              <input
                style={s.input}
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                required
                placeholder="e.g. CSE"
              />
            </div>
          </div>
          <div style={s.fieldGroup}>
            <label style={s.label}>Description</label>
            <textarea
              style={s.textarea}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Brief description of the department…"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Departments;
