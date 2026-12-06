"use client";

import { useEffect, useState } from "react";

import { Field, Loading, PageHeader, SaveButton, Toast, savedMessage, useToast } from "@/components/admin/admin-form";
import { getProfile, saveProfile } from "@/lib/firestore-service";
import { refreshSite } from "@/lib/refresh-site";
import { SOCIAL_LABELS } from "@/lib/site-defaults";

const SOCIAL_PLACEHOLDERS = {
  github: "https://github.com/you",
  linkedin: "https://www.linkedin.com/in/you",
  x: "https://x.com/you",
  youtube: "https://www.youtube.com/@you",
  instagram: "https://instagram.com/you",
  facebook: "https://facebook.com/you",
};

export default function AdminProfilePage() {
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useToast();

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch((err) => {
        console.error("Loading profile failed:", err);
        setToast("Couldn't load the profile. Check your connection and reload.");
      });
  }, [setToast]);

  const set = (key) => (e) =>
    setProfile((p) => ({ ...p, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setSocial = (key) => (e) =>
    setProfile((p) => ({ ...p, socials: { ...p.socials, [key]: e.target.value.trim() } }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile(profile);
      setToast(savedMessage(await refreshSite()));
    } catch (err) {
      console.error("Saving profile failed:", err);
      setToast(`Couldn't save: ${err.message || "unknown error"}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main>
      <Toast message={toast} />
      <PageHeader
        eyebrow="Profile"
        title="Profile & socials"
        subtitle="What visitors see in the intro, the About section and the contact card."
      />

      {!profile ? (
        <Loading />
      ) : (
        <form onSubmit={handleSave}>
          <section className="admin-panel">
            <h2 className="admin-panel-title">Intro</h2>
            <div className="admin-form-grid">
              <Field label="Name">
                <input className="admin-input" value={profile.name} onChange={set("name")} required />
              </Field>
              <Field label="Role">
                <input className="admin-input" value={profile.role} onChange={set("role")} placeholder="Flutter Developer" />
              </Field>
              <Field label="Typing roles" hint="Separate with commas. The intro types these out one after another." full>
                <input
                  className="admin-input"
                  value={profile.typingRoles}
                  onChange={set("typingRoles")}
                  placeholder="Flutter Developer, Product Builder, AI Engineer"
                />
              </Field>
              <Field label="Headline" hint="The big line after “Hi, I'm …”." full>
                <input className="admin-input" value={profile.headline} onChange={set("headline")} />
              </Field>
              <Field label="Short bio" hint="One or two sentences under the headline." full>
                <textarea className="admin-textarea" value={profile.bio} onChange={set("bio")} />
              </Field>
              <Field label="Location">
                <input className="admin-input" value={profile.location} onChange={set("location")} placeholder="Dhaka, Bangladesh" />
              </Field>
              <Field label="Photo URL" hint="Leave as /images/shahed_noor.png to keep the current photo.">
                <input className="admin-input" value={profile.avatarUrl} onChange={set("avatarUrl")} />
              </Field>
              <Field label="Résumé URL" hint="Optional. Shows a Résumé link in the intro." full>
                <input className="admin-input" type="url" value={profile.resumeUrl} onChange={set("resumeUrl")} placeholder="https://..." />
              </Field>
            </div>
          </section>

          <section className="admin-panel">
            <h2 className="admin-panel-title">Availability & contact</h2>
            <div className="admin-form-grid">
              <Field label="Show availability badge" full>
                <span style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                  <input type="checkbox" checked={!!profile.available} onChange={set("available")} />
                  <span>Show the green “available” badge above the headline</span>
                </span>
              </Field>
              <Field label="Badge text" full>
                <input className="admin-input" value={profile.availableText} onChange={set("availableText")} />
              </Field>
              <Field label="Public contact email" hint="Shown on the site. Leave empty to hide it." full>
                <input className="admin-input" type="email" value={profile.email} onChange={set("email")} placeholder="hello@example.com" />
              </Field>
            </div>
          </section>

          <section className="admin-panel">
            <h2 className="admin-panel-title">About</h2>
            <Field label="About text" hint="Leave a blank line between paragraphs." full>
              <textarea className="admin-textarea" style={{ minHeight: "160px" }} value={profile.about} onChange={set("about")} />
            </Field>
          </section>

          <section className="admin-panel">
            <h2 className="admin-panel-title">Social links</h2>
            <p className="admin-hint" style={{ marginTop: "-8px", marginBottom: "16px" }}>
              Only the links you fill in are shown.
            </p>
            <div className="admin-form-grid">
              {Object.keys(SOCIAL_LABELS).map((key) => (
                <Field key={key} label={SOCIAL_LABELS[key]}>
                  <input
                    className="admin-input"
                    type="url"
                    value={profile.socials[key] || ""}
                    onChange={setSocial(key)}
                    placeholder={SOCIAL_PLACEHOLDERS[key]}
                  />
                </Field>
              ))}
            </div>
          </section>

          <section className="admin-panel">
            <h2 className="admin-panel-title">GitHub projects</h2>
            <div className="admin-form-grid">
              <Field label="Show GitHub projects" full>
                <span style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                  <input type="checkbox" checked={!!profile.showGithubRepos} onChange={set("showGithubRepos")} />
                  <span>Show your latest public repositories that have a description (needs at least three)</span>
                </span>
              </Field>
              <Field label="GitHub username">
                <input className="admin-input" value={profile.githubUsername} onChange={set("githubUsername")} />
              </Field>
            </div>
          </section>

          <SaveButton saving={saving} />
        </form>
      )}
    </main>
  );
}
