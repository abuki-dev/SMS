import { useState, useEffect, Fragment } from "react";
import { schedulesAPI } from "../../services/api";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const SLOTS = ["08:00", "10:00", "12:00", "14:00", "16:00"];
const COLORS = [
  "#6366f1",
  "#0891b2",
  "#059669",
  "#D97706",
  "#DB2777",
  "#7C3AED",
  "#DC2626",
];

const TeacherSchedule = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await schedulesAPI.getMySchedule();
      setSchedule(res.data.data || []);
    } catch {
      setError("Failed to fetch schedule.");
    } finally {
      setLoading(false);
    }
  };

  const getSlot = (day, time) =>
    schedule.find(
      (s) => (s.day_of_week || s.day) === day && s.start_time === time,
    );

  // Assign a stable color per course
  const courseColorMap = {};
  let colorIdx = 0;
  schedule.forEach((s) => {
    if (!courseColorMap[s.course_id]) {
      courseColorMap[s.course_id] = COLORS[colorIdx % COLORS.length];
      colorIdx++;
    }
  });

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
          Loading schedule…
        </p>
      </div>
    );

  return (
    <div style={{ fontFamily: "var(--sans)" }}>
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
            My Weekly Schedule
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-muted)",
              margin: 0,
            }}
          >
            View your class timetables and classroom locations
          </p>
        </div>
        <button
          onClick={loadSchedule}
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

      {error && (
        <div
          style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 8,
            padding: "0.875rem 1rem",
            color: "#fca5a5",
            fontSize: "0.875rem",
            marginBottom: "1rem",
          }}
        >
          {error}
        </div>
      )}

      {/* Legend */}
      {schedule.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            marginBottom: "1rem",
            flexWrap: "wrap",
          }}
        >
          {[...new Map(schedule.map((s) => [s.course_id, s])).values()].map(
            (s) => (
              <div
                key={s.course_id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.78rem",
                  color: "var(--text-secondary)",
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: courseColorMap[s.course_id],
                  }}
                />
                {s.course_code} – {s.course_name}
              </div>
            ),
          )}
        </div>
      )}

      {/* Timetable grid */}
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
            display: "grid",
            gridTemplateColumns: "90px repeat(5, 1fr)",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: "rgba(255,255,255,0.02)",
              padding: "0.875rem",
              fontSize: "0.72rem",
              fontWeight: 600,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              borderBottom: "1px solid var(--border-color)",
              borderRight: "1px solid var(--border-color)",
            }}
          >
            Time
          </div>
          {DAYS.map((d) => (
            <div
              key={d}
              style={{
                background: "rgba(255,255,255,0.02)",
                padding: "0.875rem",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "#fff",
                textAlign: "center",
                textTransform: "capitalize",
                borderBottom: "1px solid var(--border-color)",
                borderRight: "1px solid var(--border-color)",
              }}
            >
              {d}
            </div>
          ))}

          {/* Rows */}
          {SLOTS.map((time, rowIdx) => {
            const endH = String(parseInt(time) + 2).padStart(2, "0");
            return (
              <Fragment key={time}>
                <div
                  style={{
                    padding: "0.75rem 0.5rem",
                    fontSize: "0.72rem",
                    color: "var(--text-muted)",
                    fontWeight: 500,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    borderBottom:
                      rowIdx < SLOTS.length - 1
                        ? "1px solid var(--border-color)"
                        : "none",
                    borderRight: "1px solid var(--border-color)",
                    minHeight: 80,
                  }}
                >
                  {time}
                  <br />
                  <span style={{ opacity: 0.6 }}>{endH}:00</span>
                </div>
                {DAYS.map((day, colIdx) => {
                  const slot = getSlot(day, time);
                  const color = slot
                    ? courseColorMap[slot.course_id] || "#6366f1"
                    : null;
                  return (
                    <div
                      key={`${day}_${time}`}
                      style={{
                        padding: "0.5rem",
                        minHeight: 80,
                        borderBottom:
                          rowIdx < SLOTS.length - 1
                            ? "1px solid var(--border-color)"
                            : "none",
                        borderRight:
                          colIdx < DAYS.length - 1
                            ? "1px solid var(--border-color)"
                            : "none",
                        display: "flex",
                      }}
                    >
                      {slot ? (
                        <div
                          style={{
                            flex: 1,
                            background: `${color}15`,
                            border: `1px solid ${color}35`,
                            borderRadius: 8,
                            padding: "0.5rem",
                            display: "flex",
                            flexDirection: "column",
                            gap: "3px",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color,
                              letterSpacing: "0.02em",
                            }}
                          >
                            {slot.course_code}
                          </span>
                          <span
                            style={{
                              fontSize: "0.68rem",
                              color: "#fff",
                              fontWeight: 500,
                              lineHeight: 1.3,
                            }}
                          >
                            {slot.course_name}
                          </span>
                          {slot.room && (
                            <span
                              style={{
                                fontSize: "0.65rem",
                                color: "var(--text-muted)",
                                marginTop: "auto",
                              }}
                            >
                              📍 {slot.room}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div
                          style={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <span
                            style={{
                              color: "rgba(107,114,128,0.3)",
                              fontSize: "1.2rem",
                            }}
                          >
                            ·
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </Fragment>
            );
          })}
        </div>
      </div>

      {schedule.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "var(--text-muted)",
            fontSize: "0.875rem",
          }}
        >
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📅</div>
          No schedule assigned yet.
        </div>
      )}
    </div>
  );
};

export default TeacherSchedule;
