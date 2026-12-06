"use client";

import { cloneElement, isValidElement, useEffect, useId, useState } from "react";

/** Shared pieces for the admin's single-document editors (Profile, Stack). */

/** A labelled field. A single input/textarea child is linked to the label by id. */
export function Field({ label, hint, full = false, children }) {
  const id = useId();
  const linkable = isValidElement(children) && (children.type === "input" || children.type === "textarea");
  return (
    <div className={`admin-form-group${full ? " full-width" : ""}`}>
      {linkable ? (
        <label className="admin-label" htmlFor={id}>
          {label}
        </label>
      ) : (
        <span className="admin-label">{label}</span>
      )}
      {linkable ? cloneElement(children, { id }) : children}
      {hint ? <p className="admin-hint">{hint}</p> : null}
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="admin-toast" role="status">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

export function useToast() {
  const [message, setMessage] = useState(null);
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(null), 3500);
    return () => clearTimeout(t);
  }, [message]);
  return [message, setMessage];
}

export function PageHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="admin-header-actions">
      <div>
        <div className="admin-eyebrow">
          <span className="admin-eyebrow-slash">{"//"}</span>
          <span>{eyebrow}</span>
        </div>
        <h1 className="admin-title">{title}</h1>
        <p className="admin-subtitle">{subtitle}</p>
      </div>
    </div>
  );
}

export function Loading() {
  return (
    <div style={{ padding: "60px 0", textAlign: "center" }}>
      <div className="admin-spinner" style={{ margin: "0 auto", width: "28px", height: "28px", borderTopColor: "#f97316" }} />
    </div>
  );
}

export function SaveButton({ saving }) {
  return (
    <div className="admin-form-actions">
      <button type="submit" className="admin-btn-primary" disabled={saving}>
        {saving ? (
          <>
            <span className="admin-spinner" style={{ borderTopColor: "#fff" }} />
            <span>Saving...</span>
          </>
        ) : (
          <span>Save changes</span>
        )}
      </button>
    </div>
  );
}

export function savedMessage(live) {
  return live ? "Saved. The site shows it now." : "Saved. The site updates within 10 minutes.";
}
