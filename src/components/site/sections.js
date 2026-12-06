import Link from "next/link";

import { SOCIAL_LABELS } from "@/lib/site-defaults";
import { AppLinks, AppMeta, AppVisual, appPlatforms } from "./app-parts";
import { ArrowRightIcon, ArrowUpRightIcon, MailIcon, MapPinIcon, SOCIAL_ICONS, StarIcon } from "./icons";

export function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div>
        <p className="text-sm font-semibold text-accent">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/** Profile social links that are filled in. */
function socialLinks(profile) {
  return Object.entries(profile.socials ?? {})
    .filter(([key, url]) => url && SOCIAL_ICONS[key])
    .map(([key, url]) => ({ key, url, label: SOCIAL_LABELS[key], Icon: SOCIAL_ICONS[key] }));
}

export function SocialLinks({ profile, className = "" }) {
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
            className="flex size-10 items-center justify-center rounded-full bg-surface text-ink-soft ring-1 ring-line transition hover:text-ink hover:ring-line-strong"
          >
            <Icon className="size-[18px]" />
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
    <div className="rounded-2xl bg-surface-muted/70 px-4 py-3.5">
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  );
}

export function Hero({ profile, apps, stack }) {
  const platforms = new Set(apps.flatMap(appPlatforms));
  const tools = stack.groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-24">
      <div className="lg:col-span-7">
        {profile.available ? (
          <p className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {profile.availableText}
          </p>
        ) : null}

        <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
          <span className="text-muted">Hi, I&apos;m {profile.name.split(" ")[0]}.</span>{" "}
          {profile.headline}
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-ink-soft">{profile.bio}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="#work"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-lg shadow-accent/20 transition hover:-translate-y-0.5"
          >
            See my apps
            <ArrowRightIcon />
          </Link>
          <Link
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full bg-surface px-5 py-3 text-sm font-semibold ring-1 ring-line transition hover:ring-line-strong"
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
        <SocialLinks profile={profile} className="mt-8" />
      </div>

      {/* Profile card: below the intro on phones, beside it on desktop. */}
      <aside className="lg:col-span-5">
        <div className="rounded-[2rem] bg-surface p-5 shadow-xl shadow-black/[0.04] ring-1 ring-line sm:p-6">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- avatar can be any URL set in the admin */}
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              width={72}
              height={72}
              className="size-16 rounded-full object-cover ring-4 ring-accent-soft sm:size-[72px]"
            />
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
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <Stat value={apps.length} label={apps.length === 1 ? "App shipped" : "Apps shipped"} />
            <Stat value={platforms.size || "—"} label="Platforms" />
            <Stat value={tools} label="Tools" />
          </div>
          {platforms.size ? (
            <p className="mt-4 text-sm text-ink-soft">
              Live on <span className="font-medium text-ink">{[...platforms].join(", ")}</span>.
            </p>
          ) : null}
        </div>
      </aside>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Work: featured app + the rest
// ---------------------------------------------------------------------------

export function FeaturedApp({ app }) {
  return (
    <article className="grid overflow-hidden rounded-[2rem] bg-surface ring-1 ring-line md:grid-cols-2">
      <AppVisual app={app} className="aspect-[4/3] md:order-2 md:aspect-auto md:min-h-[24rem]" />
      <div className="flex flex-col justify-center p-6 sm:p-10">
        <AppMeta app={app} />
        <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{app.title}</h3>
        {app.desc ? <p className="mt-4 text-base leading-7 text-ink-soft sm:text-lg">{app.desc}</p> : null}
        <div className="mt-8">
          <AppLinks app={app} />
        </div>
      </div>
    </article>
  );
}

export function AppCard({ app }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-surface ring-1 ring-line transition hover:-translate-y-1 hover:shadow-xl hover:shadow-black/[0.05] hover:ring-line-strong">
      <AppVisual app={app} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col p-6">
        <AppMeta app={app} />
        <h3 className="mt-2 text-xl font-semibold tracking-tight">{app.title}</h3>
        {app.desc ? <p className="mt-2 flex-1 text-sm leading-6 text-ink-soft">{app.desc}</p> : null}
        <div className="mt-5">
          <AppLinks app={app} size="sm" />
        </div>
      </div>
    </article>
  );
}

export function AppsGrid({ apps }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {apps.map((app) => (
        <AppCard key={app.id} app={app} />
      ))}
    </div>
  );
}

export function EmptyApps() {
  return (
    <p className="rounded-3xl border border-dashed border-line px-6 py-12 text-center text-ink-soft">
      New apps are on the way.
    </p>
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
            className="group flex h-full flex-col rounded-2xl bg-surface p-5 ring-1 ring-line transition hover:ring-line-strong"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold break-all">{repo.name}</p>
              <ArrowUpRightIcon className="size-4 shrink-0 text-muted transition group-hover:text-ink" />
            </div>
            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-ink-soft">{repo.description}</p>
            <p className="mt-4 flex items-center gap-4 text-xs text-muted">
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
      {stack.groups.map((group) => (
        <div key={group.title} className="rounded-3xl bg-surface p-6 ring-1 ring-line">
          <h3 className="text-sm font-semibold text-muted">{group.title}</h3>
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
  const hasSocials = socialLinks(profile).length > 0;

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div id="about" className="scroll-mt-24 rounded-[2rem] bg-surface p-6 ring-1 ring-line sm:p-10 lg:col-span-7">
        <p className="text-sm font-semibold text-accent">About</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight">A bit about me</h2>
        <div className="mt-5 space-y-4 text-base leading-7 text-ink-soft">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      <div
        id="contact"
        className="flex scroll-mt-24 flex-col justify-between rounded-[2rem] bg-ink p-6 text-bg sm:p-10 lg:col-span-5"
      >
        <div>
          <p className="text-sm font-semibold opacity-60">Contact</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">Have an app in mind?</h2>
          <p className="mt-4 leading-7 opacity-75">
            I&apos;m happy to talk about new projects, freelance work or full-time roles.
          </p>
        </div>
        <div className="mt-8 space-y-5">
          {profile.email ? (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-bg px-5 py-3 text-sm font-semibold text-ink transition hover:opacity-90"
            >
              <MailIcon />
              {profile.email}
            </a>
          ) : null}
          {hasSocials ? <SocialLinks profile={profile} /> : null}
        </div>
      </div>
    </div>
  );
}

export function SiteFooter({ profile }) {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p>Built with Next.js · Hosted on Vercel</p>
      </div>
    </footer>
  );
}
