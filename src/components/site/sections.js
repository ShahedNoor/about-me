import Link from "next/link";

import { SOCIAL_LABELS } from "@/lib/site-defaults";
import { AppLinks, AppMeta, AppVisual, appPlatforms } from "./app-parts";
import { ArrowRightIcon, ArrowUpRightIcon, SOCIAL_ICONS } from "./icons";

// ---------------------------------------------------------------------------
// Page scaffolding
// ---------------------------------------------------------------------------

/** Small monospace label, e.g. "// 01 · Work". */
export function Eyebrow({ children, className = "" }) {
  return (
    <p className={`font-mono text-xs uppercase tracking-[0.18em] text-muted ${className}`}>
      <span className="text-accent">{"//"}</span> {children}
    </p>
  );
}

export function SectionHeading({ index, eyebrow, title, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div>
        <Eyebrow>
          {index ? `${index} · ` : ""}
          {eyebrow}
        </Eyebrow>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function TextLink({ href, children, external = false }) {
  const cls = "inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition hover:text-accent";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children} <ArrowUpRightIcon className="size-3.5" />
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children} <ArrowRightIcon className="size-4" />
    </Link>
  );
}

/** Page title block for inner pages (Apps, Notes). */
export function PageIntro({ eyebrow, title, children }) {
  return (
    <header className="rise">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
      {children ? <div className="mt-5 max-w-2xl text-lg leading-8 text-ink-soft">{children}</div> : null}
    </header>
  );
}

// ---------------------------------------------------------------------------
// Socials
// ---------------------------------------------------------------------------

function socialLinks(profile) {
  return Object.entries(profile.socials ?? {})
    .filter(([key, url]) => url && SOCIAL_ICONS[key])
    .map(([key, url]) => ({ key, url, label: SOCIAL_LABELS[key], Icon: SOCIAL_ICONS[key] }));
}

export function SocialLinks({ profile, className = "", labels = false }) {
  const links = socialLinks(profile);
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map(({ key, url, label, Icon }) => (
        <li key={key}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={`flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-surface text-ink-soft transition hover:border-line-strong hover:text-ink ${
              labels ? "px-4 font-mono text-xs uppercase tracking-[0.12em]" : "w-10"
            }`}
          >
            <Icon className="size-4" />
            {labels ? label : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Apps
// ---------------------------------------------------------------------------

export function FeaturedApp({ app }) {
  return (
    <article className="card grid overflow-hidden rounded-[2rem] md:grid-cols-2">
      <AppVisual app={app} className="aspect-[4/3] md:order-2 md:aspect-auto md:min-h-[26rem]" />
      <div className="relative flex flex-col justify-center p-6 sm:p-10">
        <span className="font-mono text-xs text-muted">01</span>
        <div className="mt-4">
          <AppMeta app={app} />
        </div>
        <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{app.title}</h3>
        {app.desc ? <p className="mt-4 text-base leading-7 text-ink-soft sm:text-lg">{app.desc}</p> : null}
        <div className="mt-8">
          <AppLinks app={app} />
        </div>
      </div>
    </article>
  );
}

export function AppCard({ app, index }) {
  return (
    <article className="card flex flex-col overflow-hidden rounded-3xl hover:-translate-y-1">
      <AppVisual app={app} className="aspect-[16/10]" />
      <div className="relative flex flex-1 flex-col p-6">
        <span className="font-mono text-xs text-muted">{String(index).padStart(2, "0")}</span>
        <div className="mt-3">
          <AppMeta app={app} />
        </div>
        <h3 className="mt-2 text-xl font-semibold tracking-tight">{app.title}</h3>
        {app.desc ? <p className="mt-2 flex-1 text-sm leading-6 text-ink-soft">{app.desc}</p> : null}
        <div className="mt-5">
          <AppLinks app={app} size="sm" />
        </div>
      </div>
    </article>
  );
}

/** Apps after the featured one; numbering continues from 02. */
export function AppsGrid({ apps }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {apps.map((app, i) => (
        <AppCard key={app.id} app={app} index={i + 2} />
      ))}
    </div>
  );
}

export function EmptyState({ children }) {
  return (
    <p className="rounded-3xl border border-dashed border-line px-6 py-14 text-center text-ink-soft">{children}</p>
  );
}

// ---------------------------------------------------------------------------
// Notes
// ---------------------------------------------------------------------------

export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Numbered list of notes, newest first. */
export function NotesList({ notes, total }) {
  return (
    <ol className="card divide-y divide-[var(--border)] overflow-hidden rounded-[1.75rem]">
      {notes.map((note, i) => (
        <li key={note.id}>
          <Link
            href={`/notes/${note.slug}`}
            className="group relative flex gap-4 px-5 py-5 transition hover:bg-[var(--hover-bg)] sm:gap-6 sm:px-7 sm:py-6"
          >
            <span className="pt-1 font-mono text-xs text-muted">{String((total ?? notes.length) - i).padStart(2, "0")}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-lg font-semibold tracking-tight transition group-hover:text-accent">{note.title}</h3>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  {formatDate(note.publishedAt)}
                  {note.minutes ? ` · ${note.minutes} min` : ""}
                </p>
              </div>
              {note.summary ? <p className="mt-1.5 text-sm leading-6 text-ink-soft">{note.summary}</p> : null}
              {note.tags?.length ? (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {note.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <ArrowRightIcon className="mt-1.5 hidden size-4 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-accent sm:block" />
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function SiteFooter({ profile }) {
  return (
    <footer className="mx-auto max-w-6xl px-5 pb-12 pt-16 sm:px-8">
      <div className="flex flex-col gap-2 border-t border-line pt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p>Built with Next.js</p>
      </div>
    </footer>
  );
}
