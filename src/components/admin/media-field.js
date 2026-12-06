"use client";

import { useRef, useState } from "react";

import { UPLOAD_ACCEPT, mediaKind, mediaSrc, youtubeId } from "@/lib/media";
import { uploadMedia } from "@/lib/upload-media";

function Preview({ value }) {
  const kind = mediaKind(value);
  const src = mediaSrc(value);
  const box = {
    width: "120px",
    height: "90px",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    background: "var(--surface-muted, rgba(255,255,255,0.04))",
    objectFit: "contain",
    flexShrink: 0,
  };
  if (!kind) return <div style={{ ...box, display: "grid", placeItems: "center", fontSize: "11px", color: "var(--text-muted)" }}>No media</div>;
  if (kind === "youtube") {
    // eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail
    return <img src={`https://i.ytimg.com/vi/${youtubeId(value)}/hqdefault.jpg`} alt="" style={{ ...box, objectFit: "cover" }} />;
  }
  if (!src) return <div style={{ ...box, display: "grid", placeItems: "center", fontSize: "11px", color: "var(--text-muted)", padding: "8px", textAlign: "center" }}>Set NEXT_PUBLIC_MEDIA_BASE_URL to preview</div>;
  if (kind === "video") return <video src={src} muted loop autoPlay playsInline style={box} />;
  // eslint-disable-next-line @next/next/no-img-element -- any host set in the admin
  return <img src={src} alt="" style={box} />;
}

/**
 * A media value with three ways in: upload a file to R2, paste a link, or clear it.
 * Uploaded files show as "Uploaded: <name>" instead of the raw "r2:" value.
 */
export function MediaField({ label, hint, value, onChange, accept = UPLOAD_ACCEPT, placeholder }) {
  const input = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const uploaded = value?.startsWith("r2:");

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setProgress(0);
    try {
      onChange(await uploadMedia(file, setProgress));
    } catch (err) {
      console.error("Upload failed:", err);
      setError(err.message || "The upload failed.");
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="admin-form-group full-width">
      <label className="admin-label">{label}</label>
      <div style={{ display: "flex", gap: "14px", alignItems: "flex-start", flexWrap: "wrap" }}>
        <Preview value={value} />
        <div style={{ flex: 1, minWidth: "220px", display: "grid", gap: "8px" }}>
          <input
            type="text"
            className="admin-input"
            value={uploaded ? `Uploaded: ${value.split("/").pop()}` : value || ""}
            readOnly={uploaded}
            onChange={(e) => onChange(e.target.value.trim())}
            placeholder={placeholder || "Paste a link, or upload a file"}
          />
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <input ref={input} type="file" accept={accept} onChange={pick} hidden />
            <button type="button" className="admin-btn-secondary" style={{ padding: "6px 14px", fontSize: "12px" }} disabled={progress !== null} onClick={() => input.current?.click()}>
              {progress !== null ? `Uploading… ${Math.round(progress * 100)}%` : "Upload file"}
            </button>
            {value ? (
              <button type="button" className="admin-btn-secondary" style={{ padding: "6px 14px", fontSize: "12px" }} disabled={progress !== null} onClick={() => onChange("")}>
                Remove
              </button>
            ) : null}
          </div>
          {error ? <p style={{ color: "#ef4444", fontSize: "12px", margin: 0 }}>{error}</p> : null}
          {hint ? <p className="admin-hint" style={{ margin: 0 }}>{hint}</p> : null}
        </div>
      </div>
    </div>
  );
}
