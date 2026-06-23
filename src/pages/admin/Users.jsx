import { useState, useEffect } from "react";
import { usersAPI, departmentsAPI } from "../../services/api";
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

const Users = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [roleFilter, setRoleFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("create");
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    phone: "",
    department_id: "",
    student_id: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [usersRes, deptsRes] = await Promise.all([
        usersAPI.getAll(),
        departmentsAPI.getAll(),
      ]);
      setUsers(usersRes.data.data);
      setDepartments(deptsRes.data.data);
    } catch {
      setError("Failed to fetch users or departments.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, user = null) => {
    setModalType(type);
    setCurrentUser(user);
    setError(null);
    setSuccess(null);
    setFormData(
      type === "edit" && user
        ? {
            name: user.name,
            email: user.email,
            password: "",
            role: user.role,
            phone: user.phone || "",
            department_id: user.department_id || "",
            student_id: user.student_id || "",
          }
        : {
            name: "",
            email: "",
            password: "",
            role: "student",
            phone: "",
            department_id: "",
            student_id: "",
          },
    );
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      if (modalType === "create") {
        await usersAPI.create(formData);
        setSuccess("User created successfully!");
      } else {
        const d = { ...formData };
        if (!d.password) delete d.password;
        await usersAPI.update(currentUser.id, d);
        setSuccess("User updated successfully!");
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user ${name}?`)) return;
    try {
      await usersAPI.delete(id);
      setSuccess("User deleted.");
      loadData();
    } catch {
      setError("Failed to delete user.");
    }
  };

  const filtered = users.filter((u) => {
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.student_id || "").toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  const roleCounts = {
    all: users.length,
    admin: users.filter((u) => u.role === "admin").length,
    teacher: users.filter((u) => u.role === "teacher").length,
    student: users.filter((u) => u.role === "student").length,
  };

  if (loading) return <Spinner text="Loading users database…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Users Management</h1>
          <p style={s.pageSub}>
            Control all student, teacher, and administrator accounts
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
            Add New User
          </button>
        </div>
      </div>

      <Toast success={success} error={error} />

      {/* Role tabs */}
      <div
        style={{
          display: "flex",
          gap: "6px",
          marginBottom: "1.25rem",
          flexWrap: "wrap",
        }}
      >
        {[
          ["all", "All Users"],
          ["admin", "Admins"],
          ["teacher", "Teachers"],
          ["student", "Students"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setRoleFilter(val)}
            style={{
              padding: "0.4rem 0.875rem",
              fontSize: "0.8rem",
              fontWeight: 500,
              borderRadius: "999px",
              cursor: "pointer",
              border: "1px solid",
              borderColor: roleFilter === val ? "#4F46E5" : "#E5E7EB",
              background: roleFilter === val ? "#4F46E5" : "#fff",
              color: roleFilter === val ? "#fff" : "#6B7280",
            }}
          >
            {label}{" "}
            <span
              style={{ marginLeft: "4px", fontSize: "0.7rem", opacity: 0.75 }}
            >
              ({roleCounts[val]})
            </span>
          </button>
        ))}
      </div>

      {/* Search + filter bar */}
      <div style={s.filterBar}>
        <div style={{ flex: 1, minWidth: "200px" }}>
          <label style={s.label}>Search users</label>
          <div style={{ position: "relative" }}>
            <svg
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#9CA3AF",
              }}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              style={{ ...s.input, paddingLeft: "32px" }}
              placeholder="Name, email, or student ID…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {[
                "ID / Student ID",
                "Name",
                "Email",
                "Phone",
                "Role",
                "Status",
                "Actions",
              ].map((h) => (
                <th key={h} style={s.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="7">
                  <EmptyState
                    icon="👥"
                    text="No users match the current filter."
                  />
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <tr key={user.id} style={{ transition: "background 0.1s" }}>
                  <td style={s.td}>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        fontFamily: "monospace",
                        background: "#F3F4F6",
                        padding: "2px 7px",
                        borderRadius: "6px",
                        color: "#4F46E5",
                      }}
                    >
                      {user.role === "student"
                        ? user.student_id || `#${user.id}`
                        : `#${user.id}`}
                    </span>
                  </td>
                  <td style={s.td}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <div
                        style={{
                          ...s.avatar,
                          background:
                            user.role === "admin"
                              ? "#EEF2FF"
                              : user.role === "teacher"
                                ? "#ECFDF5"
                                : "#ECFEFF",
                          color:
                            user.role === "admin"
                              ? "#4F46E5"
                              : user.role === "teacher"
                                ? "#059669"
                                : "#0891B2",
                        }}
                      >
                        {(user.name || "?")[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: "#111827" }}>
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td style={s.td}>{user.email}</td>
                  <td style={s.td}>
                    {user.phone || <span style={{ color: "#D1D5DB" }}>—</span>}
                  </td>
                  <td style={s.td}>
                    <Badge type={user.role}>{user.role}</Badge>
                  </td>
                  <td style={s.td}>
                    <Badge type="success">Active</Badge>
                  </td>
                  <td style={s.td}>
                    <div style={s.actions}>
                      <ActionBtn onClick={() => handleOpenModal("edit", user)}>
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
                        onClick={() => handleDelete(user.id, user.name)}
                        disabled={user.id === 1}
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
        title={
          modalType === "create" ? "Add New User Account" : "Edit User Account"
        }
        footer={
          <>
            <button
              style={s.btnSecondary}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button style={s.btnPrimary} form="user-form" type="submit">
              {modalType === "create" ? "Create Account" : "Save Changes"}
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSubmit}>
          <div style={s.fieldGroup}>
            <label style={s.label}>Full Name</label>
            <input
              style={s.input}
              name="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Email Address</label>
              <input
                type="email"
                style={s.input}
                name="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>
                Password{" "}
                {modalType === "edit" && (
                  <span style={{ fontWeight: 400, color: "#9CA3AF" }}>
                    (blank = keep current)
                  </span>
                )}
              </label>
              <input
                type="password"
                style={s.input}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required={modalType === "create"}
              />
            </div>
          </div>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Role</label>
              <select
                style={s.select}
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Phone</label>
              <input
                style={s.input}
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="+251 900 000 000"
              />
            </div>
          </div>
          {formData.role === "student" && (
            <div style={s.formRow}>
              <div style={s.fieldGroup}>
                <label style={s.label}>Student ID</label>
                <input
                  style={s.input}
                  value={formData.student_id}
                  onChange={(e) =>
                    setFormData({ ...formData, student_id: e.target.value })
                  }
                  placeholder="e.g. STU123"
                  required
                />
              </div>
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
            </div>
          )}
          {formData.role === "teacher" && (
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
          )}
        </form>
      </Modal>
    </div>
  );
};

export default Users;
