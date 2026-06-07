import React, { useEffect } from "react";
import { CheckCircle2, Info, X } from "lucide-react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000); // Auto close after 4 seconds

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`}>
      {type === "success" ? (
        <CheckCircle2 size={18} style={{ color: "var(--secondary-accent)" }} />
      ) : (
        <Info size={18} style={{ color: "var(--primary-accent)" }} />
      )}
      <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>{message}</span>
      <button 
        onClick={onClose} 
        style={{ 
          background: "none", 
          border: "none", 
          cursor: "pointer", 
          color: "var(--text-muted)", 
          display: "flex", 
          padding: 0,
          marginLeft: "0.5rem"
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
