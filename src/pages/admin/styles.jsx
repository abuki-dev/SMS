// styles.js
import React from "react";

// 1. Core styling objects used via style={s.propertyName}
export const s = {
  page: {
    padding: "2rem",
    maxWidth: "1280px",
    margin: "0 auto",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    backgroundColor: "#F9FAFB",
    minHeight: "100vh",
  },
  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2rem",
  },
  pageTitle: {
    fontSize: "1.75rem",
    fontWeight: "700",
    color: "#111827",
    margin: "0 0 0.25rem 0",
  },
  pageSub: {
    fontSize: "0.95rem",
    color: "#6B7280",
    margin: 0,
  },
  btnPrimary: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    backgroundColor: "#4F46E5",
    color: "#ffffff",
    padding: "0.625rem 1.25rem",
    borderRadius: "8px",
    fontWeight: "500",
    fontSize: "0.875rem",
    border: "none",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
  btnSecondary: {
    backgroundColor: "#ffffff",
    color: "#374151",
    padding: "0.625rem 1.25rem",
    borderRadius: "8px",
    fontWeight: "500",
    fontSize: "0.875rem",
    border: "1px solid #D1D5DB",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
  tableWrap: {
    background: "#ffffff",
    borderRadius: "12px",
    boxShadow:
      "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)",
    border: "1px solid #E5E7EB",
    overflow: "hidden",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    backgroundColor: "#F9FAFB",
    padding: "0.875rem 1.5rem",
    fontSize: "0.75rem",
    fontWeight: "600",
    color: "#374151",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: "1px solid #E5E7EB",
  },
  td: {
    padding: "1rem 1.5rem",
    fontSize: "0.875rem",
    color: "#4B5563",
    borderBottom: "1px solid #E5E7EB",
    verticalAlign: "middle",
  },
  tdStrong: {
    padding: "1rem 1.5rem",
    fontSize: "0.875rem",
    fontWeight: "600",
    color: "#111827",
    borderBottom: "1px solid #E5E7EB",
    verticalAlign: "middle",
  },
  avatar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    fontWeight: "600",
  },
  actions: {
    display: "flex",
    gap: "0.5rem",
  },
  formRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
    marginBottom: "1rem",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.375rem",
    marginBottom: "1rem",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: "500",
    color: "#374151",
  },
  input: {
    padding: "0.625rem 0.75rem",
    borderRadius: "6px",
    border: "1px solid #D1D5DB",
    fontSize: "0.875rem",
    color: "#111827",
    outline: "none",
  },
  select: {
    padding: "0.625rem 0.75rem",
    borderRadius: "6px",
    border: "1px solid #D1D5DB",
    fontSize: "0.875rem",
    color: "#111827",
    backgroundColor: "#ffffff",
    outline: "none",
  },
  textarea: {
    padding: "0.625rem 0.75rem",
    borderRadius: "6px",
    border: "1px solid #D1D5DB",
    fontSize: "0.875rem",
    color: "#111827",
    minHeight: "80px",
    resize: "vertical",
    outline: "none",
  },
};

// 2. High-End UI Components
export const Spinner = ({ text }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "400px",
      gap: "1rem",
    }}
  >
    <div
      style={{
        width: "40px",
        height: "40px",
        border: "3px solid #E5E7EB",
        borderTopColor: "#4F46E5",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
      }}
    />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <p style={{ color: "#4B5563", fontSize: "0.9rem" }}>{text}</p>
  </div>
);

export const Toast = ({ success, error }) => {
  if (!success && !error) return null;
  const isSuccess = !!success;
  return (
    <div
      style={{
        padding: "1rem",
        borderRadius: "8px",
        marginBottom: "1.5rem",
        fontSize: "0.9rem",
        fontWeight: "500",
        backgroundColor: isSuccess ? "#ECFDF5" : "#FEF2F2",
        color: isSuccess ? "#065F46" : "#991B1B",
        border: `1px solid ${isSuccess ? "#A7F3D0" : "#FCA5A5"}`,
      }}
    >
      {success || error}
    </div>
  );
};

export const Modal = ({ isOpen, onClose, title, footer, children }) => {
  if (!isOpen) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "550px",
          boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
          maxHeight: "90vh",
        }}
      >
        <div
          style={{
            padding: "1.25rem 1.5rem",
            borderBottom: "1px solid #E5E7EB",
            display: "flex",
            justifyContent: "between",
            alignItems: "center",
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: "1.1rem",
              fontWeight: "600",
              color: "#111827",
            }}
          >
            {title}
          </h3>
        </div>
        <div style={{ padding: "1.5rem", overflowY: "auto" }}>{children}</div>
        <div
          style={{
            padding: "1rem 1.5rem",
            borderTop: "1px solid #E5E7EB",
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.75rem",
            backgroundColor: "#F9FAFB",
            borderBottomLeftRadius: "12px",
            borderBottomRightRadius: "12px",
          }}
        >
          {footer}
        </div>
      </div>
    </div>
  );
};

export const EmptyState = ({ icon, text }) => (
  <div style={{ padding: "4rem 2rem", textAlign: "center", color: "#6B7280" }}>
    <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>{icon}</div>
    <p style={{ fontSize: "0.95rem", margin: 0 }}>{text}</p>
  </div>
);

export const Badge = ({ type, children }) => {
  const configs = {
    default: { bg: "#F3F4F6", text: "#374151" },
    info: { bg: "#EFF6FF", text: "#1D4ED8" },
    normal: { bg: "#EEF2FF", text: "#4F46E5" },
    warning: { bg: "#FFFBEB", text: "#B45309" },
    high: { bg: "#FFF5F5", text: "#C53030" },
    danger: { bg: "#FEF2F2", text: "#991B1B" },
  };
  const config = configs[type] || configs.default;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: "9999px",
        fontSize: "0.75rem",
        fontWeight: "600",
        backgroundColor: config.bg,
        color: config.text,
      }}
    >
      {children}
    </span>
  );
};

export const ActionBtn = ({ variant, onClick, children }) => {
  const isDanger = variant === "danger";
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.25rem",
        background: "none",
        border: "none",
        padding: "4px 8px",
        borderRadius: "4px",
        fontSize: "0.8rem",
        fontWeight: "500",
        cursor: "pointer",
        color: isDanger ? "#DC2626" : "#4F46E5",
      }}
    >
      {children}
    </button>
  );
};

export const RefreshBtn = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{ ...s.btnSecondary, padding: "0.625rem" }}
    title="Refresh Registry"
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
      <path d="M23.49 12A11.5 11.5 0 1 1 12 .5a11.39 11.39 0 0 1 7.5 2.89L23.49 7" />
      <path d="M16 1h7v7" />
    </svg>
  </button>
);
