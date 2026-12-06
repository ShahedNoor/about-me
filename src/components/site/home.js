import Link from "next/link";

import { SOCIAL_LABELS, typingRolesOf } from "@/lib/site-defaults";
import { HomeApps } from "./home-apps";
import { Typewriter } from "./typewriter";
import { ArrowUpRightIcon, GithubIcon, MailIcon, NotebookIcon, SOCIAL_ICONS } from "./icons";

// The home page: intro, then three cards (apps, code, notes).

/** Name, typed roles, one line about you, and your links as small chips. */
export function HomeIntro({ profile }) {
  const links = Object.entries(profile.socials ?? {})
    .filter(([key, url]) => url && SOCIAL_ICONS[key])
    .map(([key, url]) => ({ key, url, label: SOCIAL_LABELS[key], Icon: SOCIAL_ICONS[key] }));
  if (profile.email) links.push({ key: "email", url: `mailto:${profile.email}`, label: "Email", Icon: MailIcon });

  return (
    <header className="mk-intro">
      <p className="mk-eyebrow">
        <span className="text-muted">{"//"}</span> <Typewriter words={typingRolesOf(profile)} />
      </p>
      <h1 className="mk-name">{profile.name}</h1>
      <p className="mk-tagline">{profile.headline}</p>
      {links.length ? (
        <ul className="mt-4 flex flex-wrap gap-x-3.5 gap-y-2">
          {links.map(({ key, url, label, Icon }) => (
            <li key={key}>
              <a
                href={url}
                target={key === "email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="mk-chip"
              >
                <Icon className="size-3" />
                {label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}

function CardHead({ href, external, color, icon, verb, meta, title, desc }) {
  const body = (
    <>
      <div className="mk-icon mb-3" style={{ "--c": color }}>
        {icon}
      </div>
      <div className="mk-meta-row" style={{ "--c": color }}>
        <span className="mk-verb">{verb}</span>
        <span className="mk-dot">·</span>
        <span className="mk-meta">{meta}</span>
      </div>
      <h2 className="mk-title">{title}</h2>
      <p className="mk-desc">{desc}</p>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="mk-card-body">
      {body}
    </a>
  ) : (
    <Link href={href} className="mk-card-body">
      {body}
    </Link>
  );
}

const LANGUAGE_COLORS = {
  Dart: "#00b4ab",
  TypeScript: "#3178c6",
  JavaScript: "#e5b800",
  Kotlin: "#a97bff",
  Python: "#3572a5",
  PowerShell: "#2f6bb3",
  HTML: "#e34c26",
  C: "#6e7681",
};

/** Your two most recently updated repos. */
function CodeCard({ username, repos, total }) {
  const github = `https://github.com/${username}`;
  return (
    <article className="mk-card mk-side">
      <CardHead
        href={github}
        external
        color="#71717a"
        icon={<GithubIcon className="size-6" />}
        verb="Code"
        meta={`${total} ${total === 1 ? "repo" : "repos"}`}
        title="GitHub"
        desc="What I'm building in the open, newest first."
      />
      <ul className="mk-tile-grid">
        {repos.map((repo) => {
          const color = LANGUAGE_COLORS[repo.language] || "#71717a";
          return (
            <li key={repo.name} className="flex">
              <a href={repo.url} target="_blank" rel="noopener noreferrer" className="mk-tile mk-repo-tile">
                <span className="mk-poster" style={{ "--c": color }}>
                  <span className="mk-poster-lang">
                    <span className="size-2 rounded-full" style={{ background: color }} />
                    {repo.language || "Code"}
                  </span>
                </span>
                <span className="mk-tile-text">
                  <span className="mk-tile-title">{repo.name}</span>
                  <span className="mk-tile-label">
                    <span>{repo.pushedAt ? `Updated ${repo.pushedAt.slice(0, 4)}` : "Repository"}</span>
                    <ArrowUpRightIcon className="size-2.5" />
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

/** Your newest notes, or a placeholder until the first one is out. */
function NotesCard({ notes }) {
  return (
    <article className="mk-card mk-side">
      <CardHead
        href="/notes"
        color="#ea580c"
        icon={<NotebookIcon className="size-6" />}
        verb="Read"
        meta={`${notes.length} ${notes.length === 1 ? "note" : "notes"}`}
        title="Notes"
        desc="What I learn building and shipping apps."
      />
      <ul className="mk-note-list">
        {notes.length ? (
          notes.slice(0, 2).map((note) => (
            <li key={note.id} className="flex">
              <Link href={`/notes/${note.slug}`} className="mk-tile mk-note-tile">
                <span className="mk-note-icon">
                  <NotebookIcon className="size-[18px]" />
                </span>
                <span className="mk-tile-title min-w-0 flex-1 truncate">{note.title}</span>
                <span className="mk-tile-label shrink-0 gap-2.5">
                  {note.minutes ? <span>{note.minutes} min</span> : null}
                  <ArrowUpRightIcon className="size-2.5" />
                </span>
              </Link>
            </li>
          ))
        ) : (
          <li className="flex">
            <span className="mk-tile mk-note-tile mk-note-empty">
              <span className="mk-note-icon">
                <NotebookIcon className="size-[18px]" />
              </span>
              <span className="mk-tile-title text-muted">The first note is on its way.</span>
            </span>
          </li>
        )}
      </ul>
    </article>
  );
}

export function HomeCards({ apps, repos, repoTotal, notes, username }) {
  return (
    <section aria-label="Featured" className="mk-grid">
      {apps.length ? <HomeApps apps={apps} /> : null}
      <div className="mk-side-col">
        {repos.length ? <CodeCard username={username} repos={repos.slice(0, 2)} total={repoTotal} /> : null}
        <NotesCard notes={notes} />
      </div>
    </section>
  );
}

export function HomeFooter({ profile }) {
  return (
    <footer className="mk-signoff">
      © {new Date().getFullYear()} · Built by {profile.name}
    </footer>
  );
}
