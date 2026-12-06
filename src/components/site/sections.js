import Link from "next/link";

import { SOCIAL_LABELS, typingRolesOf } from "@/lib/site-defaults";
import { AppLinks, AppMeta, AppVisual, appPlatforms } from "./app-parts";
import { Typewriter } from "./typewriter";
import { ArrowRightIcon, ArrowUpRightIcon, MailIcon, MapPinIcon, SOCIAL_ICONS, StarIcon } from "./icons";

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
// Hero
// ---------------------------------------------------------------------------

function Stat({ value, label }) {
  return (
    <div className="rounded-2xl border border-line bg-surface-muted/60 px-4 py-3.5">
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
    </div>
  );
}

export function Hero({ profile, apps, stack, noteCount }) {
  const platforms = new Set(apps.flatMap(appPlatforms));
  const tools = stack.groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-32 sm:px-8 sm:pt-40 lg:grid-cols-12 lg:gap-14 lg:pb-24">
      <div className="lg:col-span-7">
        <div className="rise">
          <Eyebrow>
            <Typewriter words={typingRolesOf(profile)} className="text-ink-soft" />
          </Eyebrow>
        </div>
        <h1
          className="rise mt-5 text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-7xl"
          style={{ "--d": "80ms" }}
        >
          {profile.name}
        </h1>
        <p
          className="rise mt-5 max-w-2xl text-xl font-medium leading-snug tracking-tight text-ink-soft sm:text-2xl"
          style={{ "--d": "160ms" }}
        >
          {profile.headline}
        </p>
        <p className="rise mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8" style={{ "--d": "220ms" }}>
          {profile.bio}
        </p>

        <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ "--d": "300ms" }}>
          <Link
            href="#work"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-[0_10px_30px_-10px_var(--accent)] transition hover:-translate-y-0.5"
          >
            See my apps <ArrowRightIcon />
          </Link>
          <Link
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-sm font-semibold transition hover:border-line-strong"
          >
            Get in touch
          </Link>
          {profile.resumeUrl ? (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2 py-3 text-sm font-semibold text-ink-soft hover:text-ink"
            >
              Résumé <ArrowUpRightIcon className="size-3.5" />
            </a>
          ) : null}
        </div>
        <div className="rise" style={{ "--d": "360ms" }}>
          <SocialLinks profile={profile} className="mt-8" labels />
        </div>
      </div>

      {/* Profile card: below the intro on phones, beside it on desktop. */}
      <aside className="rise lg:col-span-5" style={{ "--d": "240ms" }}>
        <div className="card overflow-hidden rounded-[2rem] p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- avatar can be any URL set in the admin */}
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                width={72}
                height={72}
                className="size-16 rounded-full object-cover sm:size-[72px]"
              />
              {profile.available ? (
                <span className="absolute bottom-0.5 right-0.5 size-4 rounded-full border-[3px] border-[var(--surface)] bg-emerald-500" />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold">{profile.name}</p>
              <p className="text-sm text-ink-soft">{profile.role}</p>
              {profile.location ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <MapPinIcon className="size-3.5" />
                  {profile.location}
                </p>
              ) : null}
            </div>
          </div>

          {profile.available ? (
            <p className="mt-5 flex items-center gap-2.5 rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {profile.availableText}
            </p>
          ) : null}

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <Stat value={apps.length} label={apps.length === 1 ? "App" : "Apps"} />
            <Stat value={noteCount} label={noteCount === 1 ? "Note" : "Notes"} />
            <Stat value={tools} label="Tools" />
          </div>
          {platforms.size ? (
            <p className="mt-4 text-sm text-muted">
              Shipping on <span className="font-medium text-ink">{[...platforms].join(" · ")}</span>
            </p>
          ) : null}
        </div>
      </aside>
    </section>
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

// ---------------------------------------------------------------------------
// Open source
// ---------------------------------------------------------------------------

export function RepoGrid({ repos }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {repos.map((repo) => (
        <li key={repo.name}>
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="card group flex h-full flex-col rounded-2xl p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold break-all">{repo.name}</p>
              <ArrowUpRightIcon className="size-4 shrink-0 text-muted transition group-hover:text-accent" />
            </div>
            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-ink-soft">{repo.description}</p>
            <p className="mt-4 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              {repo.language ? <span>{repo.language}</span> : null}
              {repo.stars ? (
                <span className="flex items-center gap-1">
                  <StarIcon className="size-3.5" />
                  {repo.stars}
                </span>
              ) : null}
            </p>
          </a>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Stack
// ---------------------------------------------------------------------------

export function StackGrid({ stack }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stack.groups.map((group, i) => (
        <div key={group.title} className="card rounded-3xl p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            {String(i + 1).padStart(2, "0")} · {group.title}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li key={item} className="rounded-full bg-surface-muted px-3 py-1.5 text-sm font-medium">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// About + contact
// ---------------------------------------------------------------------------

export function AboutContact({ profile }) {
  const paragraphs = (profile.about || "").split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div id="about" className="card scroll-mt-28 rounded-[2rem] p-6 sm:p-10 lg:col-span-7">
        <Eyebrow>About</Eyebrow>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight">A bit about me</h2>
        <div className="mt-5 space-y-4 text-base leading-7 text-ink-soft">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      <div
        id="contact"
        className="relative flex scroll-mt-28 flex-col justify-between overflow-hidden rounded-[2rem] bg-accent p-6 text-on-accent sm:p-10 lg:col-span-5"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-white/20 blur-2xl"
        />
        <div className="relative">
          <p className="font-mono text-xs uppercase tracking-[0.18em] opacity-70">{"//"} Contact</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Have an app in mind?</h2>
          <p className="mt-4 leading-7 opacity-80">
            I&apos;m happy to talk about new projects, freelance work or full-time roles.
          </p>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-2">
          {profile.email ? (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#111] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <MailIcon />
              {profile.email}
            </a>
          ) : null}
          {socialLinks(profile).map(({ key, url, label, Icon }) => (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-black/10 px-4 py-3 text-sm font-semibold transition hover:bg-black/20"
            >
              <Icon className="size-4" />
              {label}
            </a>
          ))}
        </div>
      </div>
    </div>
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
