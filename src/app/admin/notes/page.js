"use client";

import { useEffect, useMemo, useState } from "react";

import { Field, Loading, PageHeader, Toast, useToast } from "@/components/admin/admin-form";
import { deleteNote, getAllNotes, saveNote } from "@/lib/firestore-service";
import { readingMinutes, renderMarkdown, slugify } from "@/lib/markdown";
import { refreshSite } from "@/lib/refresh-site";

const today = () => new Date().toISOString().slice(0, 10);

const blankNote = () => ({
  id: "",
  title: "",
  slug: "",
  summary: "",
  tags: "",
  body: "",
  published: false,
  date: today(),
});

/** Firestore note -> editor fields. */
const toForm = (note) => ({
  id: note.id,
  title: note.title ?? "",
  slug: note.slug ?? "",
  summary: note.summary ?? "",
  tags: (note.tags ?? []).join(", "),
  body: note.body ?? "",
  published: note.published === true,
  date: (note.publishedAt ?? "").slice(0, 10) || today(),
});

const SAMPLE = `Start with a sentence or two about what this note covers.

## A section heading

Write in **Markdown**. Headings (##, ###) show up in the table of contents.

- Lists work
- So do [links](https://flutter.dev)

\`\`\`dart
void main() => print('Hello');
\`\`\`
`;

function Editor({ initial, notes, onClose, onSaved, setToast }) {
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [tab, setTab] = useState("write");
  const [saving, setSaving] = useState(false);
  const preview = useMemo(() => (tab === "preview" ? renderMarkdown(form.body).html : ""), [tab, form.body]);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(value);
      return next;
    });
  };

  const save = async (publish) => {
    const slug = slugify(form.slug || form.title);
    if (!form.title.trim()) return setToast("Give the note a title.");
    if (!slug) return setToast("The link name (slug) can't be empty.");
    if (notes.some((n) => n.slug === slug && n.id !== form.id)) {
      return setToast(`Another note already uses /notes/${slug}. Change the link name.`);
    }
    setSaving(true);
    try {
      const published = publish ?? form.published;
      const id = await saveNote({
        id: form.id || undefined,
        title: form.title.trim(),
        slug,
        summary: form.summary.trim(),
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        body: form.body,
        published,
        publishedAt: new Date(`${form.date || today()}T12:00:00Z`).toISOString(),
      });
      setForm((f) => ({ ...f, id, slug, published }));
      const live = await refreshSite();
      setToast(
        published
          ? live
            ? `Published. It's live at /notes/${slug}.`
            : "Published. The site shows it within 10 minutes."
          : "Saved as a draft. Only you can see it.",
      );
      onSaved();
    } catch (err) {
      console.error("Saving note failed:", err);
      setToast(`Couldn't save: ${err.message || "unknown error"}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="admin-header-actions">
        <button type="button" className="admin-btn-secondary" onClick={onClose}>
          ← All notes
        </button>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {form.published && form.id ? (
            <a className="admin-btn-secondary" href={`/notes/${form.slug}`} target="_blank" rel="noreferrer">
              View on site ↗
            </a>
          ) : null}
          {form.published ? (
            <button type="button" className="admin-btn-secondary" disabled={saving} onClick={() => save(false)}>
              Unpublish
            </button>
          ) : (
            <button type="button" className="admin-btn-secondary" disabled={saving} onClick={() => save(false)}>
              Save draft
            </button>
          )}
          <button type="button" className="admin-btn-primary" disabled={saving} onClick={() => save(true)}>
            {saving ? "Saving..." : form.published ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-form-grid">
          <Field label="Title" full>
            <input className="admin-input" value={form.title} onChange={set("title")} placeholder="How I shipped a Flutter app to the Microsoft Store" />
          </Field>
          <Field label="Link name (slug)" hint={`shahednoor.me/notes/${slugify(form.slug || form.title) || "…"}`}>
            <input
              className="admin-input"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug")(e);
              }}
            />
          </Field>
          <Field label="Date">
            <input className="admin-input" type="date" value={form.date} onChange={set("date")} />
          </Field>
          <Field label="Summary" hint="One line shown in the list and in link previews." full>
            <input className="admin-input" value={form.summary} onChange={set("summary")} />
          </Field>
          <Field label="Tags" hint="Separate with commas, e.g. Flutter, Windows, Store." full>
            <input className="admin-input" value={form.tags} onChange={set("tags")} />
          </Field>
        </div>
      </section>

      <section className="admin-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            {["write", "preview"].map((t) => (
              <button
                key={t}
                type="button"
                className={tab === t ? "admin-btn-primary" : "admin-btn-secondary"}
                style={{ padding: "6px 14px", fontSize: "12px" }}
                onClick={() => setTab(t)}
              >
                {t === "write" ? "Write" : "Preview"}
              </button>
            ))}
          </div>
          <span className="admin-hint" style={{ marginTop: 0 }}>
            Markdown · {readingMinutes(form.body)} min read
          </span>
        </div>
        {tab === "write" ? (
          <textarea
            className="admin-textarea"
            aria-label="Note text (Markdown)"
            value={form.body}
            onChange={set("body")}
            placeholder={SAMPLE}
            style={{ minHeight: "460px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "14px", lineHeight: 1.65 }}
          />
        ) : (
          <div className="admin-note-preview prose-note" dangerouslySetInnerHTML={{ __html: preview || "<p>Nothing to preview yet.</p>" }} />
        )}
      </section>
    </form>
  );
}

export default function AdminNotesPage() {
  const [notes, setNotes] = useState(null);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useToast();

  const load = () =>
    getAllNotes()
      .then(setNotes)
      .catch((err) => {
        console.error("Loading notes failed:", err);
        setToast("Couldn't load notes. Check your connection and reload.");
        setNotes([]);
      });

  useEffect(() => {
    getAllNotes()
      .then(setNotes)
      .catch((err) => {
        console.error("Loading notes failed:", err);
        setToast("Couldn't load notes. Check your connection and reload.");
        setNotes([]);
      });
  }, [setToast]);

  const remove = async (note) => {
    if (!confirm(`Delete "${note.title}"? This can't be undone.`)) return;
    try {
      await deleteNote(note.id);
      setNotes((ns) => ns.filter((n) => n.id !== note.id));
      const live = await refreshSite();
      setToast(live ? "Deleted. It's gone from the site." : "Deleted. The site updates within 10 minutes.");
    } catch (err) {
      console.error("Deleting note failed:", err);
      setToast(`Couldn't delete: ${err.message || "unknown error"}`);
    }
  };

  return (
    <main>
      <Toast message={toast} />
      {editing ? (
        <Editor
          initial={editing}
          notes={notes ?? []}
          onClose={() => setEditing(null)}
          onSaved={load}
          setToast={setToast}
        />
      ) : (
        <>
          <div className="admin-header-actions">
            <PageHeader
              eyebrow="Writing"
              title="Notes"
              subtitle="Write in Markdown. Drafts stay private; published notes appear on /notes and the homepage."
            />
            <button type="button" className="admin-btn-primary" onClick={() => setEditing(blankNote())}>
              + New note
            </button>
          </div>

          {!notes ? (
            <Loading />
          ) : notes.length === 0 ? (
            <div className="admin-panel" style={{ textAlign: "center", padding: "48px 20px" }}>
              <p style={{ fontWeight: 600, marginBottom: "8px", color: "var(--text-primary)" }}>No notes yet</p>
              <p className="admin-hint" style={{ marginBottom: "18px" }}>
                Your first note will show up on the homepage and at /notes.
              </p>
              <button type="button" className="admin-btn-primary" onClick={() => setEditing(blankNote())}>
                Write your first note
              </button>
            </div>
          ) : (
            <div className="admin-items-list">
              {notes.map((note) => (
                <div key={note.id} className="admin-item-row">
                  <div className="admin-item-left">
                    <div className="admin-item-info">
                      <div className="admin-item-meta">
                        <span style={{ color: note.published ? "#22c55e" : "#f59e0b", fontWeight: 700 }}>
                          {note.published ? "Published" : "Draft"}
                        </span>
                        <span>·</span>
                        <span>{(note.publishedAt ?? "").slice(0, 10)}</span>
                        <span>·</span>
                        <span>/notes/{note.slug}</span>
                      </div>
                      <h3 className="admin-item-title">{note.title}</h3>
                      {note.summary ? <p className="admin-item-desc">{note.summary}</p> : null}
                    </div>
                  </div>
                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      style={{ padding: "6px 14px", fontSize: "12px" }}
                      onClick={() => setEditing(toForm(note))}
                    >
                      Edit
                    </button>
                    <button type="button" className="admin-btn-danger" onClick={() => remove(note)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
