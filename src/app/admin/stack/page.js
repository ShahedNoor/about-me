"use client";

import { useEffect, useState } from "react";

import { Field, Loading, PageHeader, SaveButton, Toast, savedMessage, useToast } from "@/components/admin/admin-form";
import { getStack, saveStack } from "@/lib/firestore-service";
import { refreshSite } from "@/lib/refresh-site";

/** Groups are edited with their items as comma-separated text. */
const toRows = (stack) => stack.groups.map((g) => ({ title: g.title, items: g.items.join(", ") }));
const toGroups = (rows) =>
  rows
    .map((r) => ({
      title: r.title.trim(),
      items: r.items
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }))
    .filter((g) => g.title && g.items.length);

export default function AdminStackPage() {
  const [rows, setRows] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useToast();

  useEffect(() => {
    getStack()
      .then((stack) => setRows(toRows(stack)))
      .catch((err) => {
        console.error("Loading stack failed:", err);
        setToast("Couldn't load the stack. Check your connection and reload.");
      });
  }, [setToast]);

  const update = (i, key) => (e) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: e.target.value } : r)));
  const remove = (i) => setRows((rs) => rs.filter((_, j) => j !== i));
  const move = (i, d) =>
    setRows((rs) => {
      const next = [...rs];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });

  const handleSave = async (e) => {
    e.preventDefault();
    const groups = toGroups(rows);
    if (!groups.length) {
      setToast("Add at least one group with a title and one tool.");
      return;
    }
    setSaving(true);
    try {
      await saveStack({ groups });
      setRows(toRows({ groups }));
      setToast(savedMessage(await refreshSite()));
    } catch (err) {
      console.error("Saving stack failed:", err);
      setToast(`Couldn't save: ${err.message || "unknown error"}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main>
      <Toast message={toast} />
      <PageHeader
        eyebrow="Stack"
        title="Tech stack"
        subtitle="Groups of tools shown in the “What I build with” section, in this order."
      />

      {!rows ? (
        <Loading />
      ) : (
        <form onSubmit={handleSave}>
          {rows.map((row, i) => (
            <section key={i} className="admin-panel">
              <div className="admin-form-grid">
                <Field label="Group title" full>
                  <input className="admin-input" value={row.title} onChange={update(i, "title")} placeholder="Mobile & desktop" />
                </Field>
                <Field label="Tools" hint="Separate with commas." full>
                  <textarea className="admin-textarea" value={row.items} onChange={update(i, "items")} placeholder="Flutter, Dart, Bloc" />
                </Field>
              </div>
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button type="button" className="admin-btn-secondary" onClick={() => move(i, -1)} disabled={i === 0}>
                  Move up
                </button>
                <button type="button" className="admin-btn-secondary" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>
                  Move down
                </button>
                <button type="button" className="admin-btn-danger" onClick={() => remove(i)}>
                  Remove
                </button>
              </div>
            </section>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setRows((rs) => [...rs, { title: "", items: "" }])}
            >
              + Add group
            </button>
            <SaveButton saving={saving} />
          </div>
        </form>
      )}
    </main>
  );
}
