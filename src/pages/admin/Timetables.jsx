import { useState, useEffect } from "react";
import { schedulesAPI, coursesAPI } from "../../services/api";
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

const DAY_ORDER = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
const DAY_COLORS = {
  monday: "#4F46E5",
  tuesday: "#0891B2",
  wednesday: "#059669",
  thursday: "#D97706",
  friday: "#DB2777",
  saturday: "#7C3AED",
  sunday: "#DC2626",
};

const Timetables = () => {
  const [timetables, setTimetables] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("create");
  const [currentSlot, setCurrentSlot] = useState(null);
  const [formData, setFormData] = useState({
    course_id: "",
    day_of_week: "monday",
    start_time: "09:00",
    end_time: "11:00",
    room: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [ttRes, cRes] = await Promise.all([
        schedulesAPI.getAll(),
        coursesAPI.getAll(),
      ]);
      setTimetables(ttRes.data.data);
      setCourses(cRes.data.data);
    } catch {
      setError("Failed to load timetable schedules.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, slot = null) => {
    setModalType(type);
    setCurrentSlot(slot);
    setError(null);
    setSuccess(null);
    setFormData(
      type === "edit" && slot
        ? {
            course_id: slot.course_id || "",
            day_of_week: slot.day_of_week || slot.day || "monday",
            start_time: slot.start_time,
            end_time: slot.end_time,
            room: slot.room,
          }
        : {
            course_id: courses[0]?.id || "",
            day_of_week: "monday",
            start_time: "09:00",
            end_time: "11:00",
            room: "",
          },
    );
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === "create") {
        await schedulesAPI.create(formData);
        setSuccess("Schedule slot added!");
      } else {
        await schedulesAPI.update(currentSlot.id, formData);
        setSuccess("Schedule slot updated!");
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    }
  };

  const handleDelete = async (id, courseName, day) => {
    if (!window.confirm(`Remove ${courseName} slot on ${day}?`)) return;
    try {
      await schedulesAPI.delete(id);
      setSuccess("Slot removed.");
      loadData();
    } catch {
      setError("Failed to remove slot.");
    }
  };

  const sorted = [...timetables].sort(
    (a, b) =>
      DAY_ORDER.indexOf(a.day_of_week || a.day) -
      DAY_ORDER.indexOf(b.day_of_week || b.day),
  );

  if (loading) return <Spinner text="Loading timetable schedules…" />;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Timetable Management</h1>
          <p style={s.pageSub}>
            Organize classroom schedules and course time slots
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
            Add Slot
          </button>
        </div>
      </div>

      <Toast success={success} error={error} />

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {["Day", "Time Window", "Course", "Room", "Actions"].map((h) => (
                <th key={h} style={s.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan="5">
                  <EmptyState icon="📅" text="No schedule slots defined yet." />
                </td>
              </tr>
            ) : (
              sorted.map((slot) => {
                const day = slot.day_of_week || slot.day;
                const color = DAY_COLORS[day] || "#6366f1";
                return (
                  <tr key={slot.id}>
                    <td style={s.td}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "3px 10px",
                          borderRadius: 999,
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          textTransform: "capitalize",
                          background: `${color}20`,
                          color,
                          border: `1px solid ${color}40`,
                        }}
                      >
                        {day}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span
                        style={{
                          fontFamily: "monospace",
                          fontSize: "0.82rem",
                          color: "var(--text-primary)",
                          background: "rgba(255,255,255,0.04)",
                          padding: "3px 8px",
                          borderRadius: 6,
                        }}
                      >
                        {slot.start_time} – {slot.end_time}
                      </span>
                    </td>
                    <td style={s.tdStrong}>
                      {slot.course_name}{" "}
                      <span
                        style={{
                          fontWeight: 400,
                          color: "var(--text-muted)",
                          fontSize: "0.78rem",
                        }}
                      >
                        ({slot.course_code})
                      </span>
                    </td>
                    <td style={s.td}>
                      <Badge type="normal">{slot.room}</Badge>
                    </td>
                    <td style={s.td}>
                      <div style={s.actions}>
                        <ActionBtn
                          onClick={() => handleOpenModal("edit", slot)}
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
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                          Edit
                        </ActionBtn>
                        <ActionBtn
                          variant="danger"
                          onClick={() =>
                            handleDelete(slot.id, slot.course_name, day)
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
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          </svg>
                          Remove
                        </ActionBtn>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalType === "create" ? "Add Schedule Slot" : "Edit Schedule Slot"
        }
        footer={
          <>
            <button
              style={s.btnSecondary}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button style={s.btnPrimary} form="tt-form" type="submit">
              {modalType === "create" ? "Create Slot" : "Save Changes"}
            </button>
          </>
        }
      >
        <form id="tt-form" onSubmit={handleSubmit}>
          <div style={s.fieldGroup}>
            <label style={s.label}>Course</label>
            <select
              style={s.select}
              value={formData.course_id}
              onChange={(e) =>
                setFormData({ ...formData, course_id: e.target.value })
              }
              required
            >
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Day of Week</label>
              <select
                style={s.select}
                value={formData.day_of_week}
                onChange={(e) =>
                  setFormData({ ...formData, day_of_week: e.target.value })
                }
                required
              >
                {DAY_ORDER.map((d) => (
                  <option
                    key={d}
                    value={d}
                    style={{ textTransform: "capitalize" }}
                  >
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Room / Lecture Hall</label>
              <input
                style={s.input}
                value={formData.room}
                onChange={(e) =>
                  setFormData({ ...formData, room: e.target.value })
                }
                required
                placeholder="e.g. Science Hall 401"
              />
            </div>
          </div>
          <div style={s.formRow}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Start Time</label>
              <input
                type="time"
                style={s.input}
                value={formData.start_time}
                onChange={(e) =>
                  setFormData({ ...formData, start_time: e.target.value })
                }
                required
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>End Time</label>
              <input
                type="time"
                style={s.input}
                value={formData.end_time}
                onChange={(e) =>
                  setFormData({ ...formData, end_time: e.target.value })
                }
                required
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Timetables;
