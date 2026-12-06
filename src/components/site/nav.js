"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  ArrowLeftIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GithubIcon,
  HomeIcon,
  LayersIcon,
  LinkIcon,
  ListIcon,
  MailIcon,
  MoonIcon,
  NotebookIcon,
  PhoneIcon,
  SunIcon,
  UserIcon,
} from "./icons";

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------

const pill =
  "flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft transition hover:bg-[var(--hover-bg)] hover:text-ink";
const pillActive = "bar-pill-active hover:bg-[var(--bar-pill)] hover:text-accent";

function Divider() {
  return <span aria-hidden className="mx-0.5 h-5 w-px bg-current opacity-15" />;
}

function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", next);
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the choice isn't remembered, the page still switches.
  }
}

function ThemeToggle() {
  return (
    <button type="button" onClick={toggleTheme} aria-label="Switch between light and dark" className={pill}>
      {/* Which icon shows is decided by CSS from the theme, so it's right before hydration. */}
      <MoonIcon className="size-[18px] dark:hidden" />
      <SunIcon className="hidden size-[18px] dark:block" />
    </button>
  );
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------------------------------------------------------------------------
// Top bar: back, pages, theme
// ---------------------------------------------------------------------------

const PAGES = [
  { href: "/", label: "Home", Icon: HomeIcon, match: (p) => p === "/" },
  { href: "/apps", label: "Apps", Icon: PhoneIcon, match: (p) => p.startsWith("/apps") },
  { href: "/notes", label: "Notes", Icon: NotebookIcon, match: (p) => p.startsWith("/notes") },
];

/** Where Back goes when there's no page of this site to go back to. */
function parentOf(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  return parts.length > 1 ? `/${parts.slice(0, -1).join("/")}` : "/";
}

function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const goBack = () => {
    const cameFromHere = document.referrer.startsWith(window.location.origin);
    if (cameFromHere && window.history.length > 1) router.back();
    else router.push(parentOf(pathname));
  };
  return (
    <button type="button" onClick={goBack} aria-label="Back" className={pill}>
      <ArrowLeftIcon className="size-[18px]" />
    </button>
  );
}

export function TopBar({ name }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-5">
      <nav aria-label="Main" className="glass-bar pointer-events-auto flex items-center gap-1 rounded-full p-1.5">
        {isHome ? (
          <Link href="/" aria-label={`${name}, home`} className="flex size-10 items-center justify-center">
            <span className="flex size-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent">
              {name.charAt(0)}
            </span>
          </Link>
        ) : (
          <BackButton />
        )}
        <Divider />
        {PAGES.map(({ href, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`${pill} ${active ? pillActive : ""}`}
            >
              <Icon className="size-[18px]" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          );
        })}
        <Divider />
        <ThemeToggle />
      </nav>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Bottom dock
// ---------------------------------------------------------------------------

function DockShell({ children, label }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 sm:bottom-5">
      <nav aria-label={label} className="glass-bar pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5">
        {children}
      </nav>
    </div>
  );
}

/** Which section id is currently in view. */
function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join(",");
  useEffect(() => {
    const els = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!els.length) return undefined;
    const visible = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        let best = null;
        let ratio = 0;
        for (const [id, r] of visible) {
          if (r > ratio) {
            ratio = r;
            best = id;
          }
        }
        setActive(best);
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

// Server pages pass icon names; components can't cross to the client as props.
const DOCK_ICONS = {
  phone: PhoneIcon,
  notes: NotebookIcon,
  stack: LayersIcon,
  user: UserIcon,
  mail: MailIcon,
  code: GithubIcon,
};

/** Jump links to the sections of a page, highlighting the one in view. */
export function SectionDock({ sections }) {
  const active = useActiveSection(sections.map((s) => s.id));
  return (
    <DockShell label="Sections">
      {sections.map(({ id, label, icon }) => {
        const Icon = DOCK_ICONS[icon] ?? ListIcon;
        const on = active === id;
        return (
          <a key={id} href={`#${id}`} aria-label={label} aria-current={on ? "true" : undefined} className={`${pill} ${on ? pillActive : ""}`}>
            <Icon className="size-[18px]" />
            <span className={on ? "inline" : "hidden md:inline"}>{label}</span>
          </a>
        );
      })}
      <Divider />
      <button type="button" onClick={scrollToTop} aria-label="Back to top" className={pill}>
        <ArrowUpIcon className="size-[18px]" />
      </button>
    </DockShell>
  );
}

/** Bottom bar on inner pages (Apps, Notes): the other pages, contact and top. */
export function PageDock() {
  const pathname = usePathname();
  const links = [
    { href: "/apps", label: "Apps", Icon: PhoneIcon },
    { href: "/notes", label: "Notes", Icon: NotebookIcon },
    { href: "/#contact", label: "Contact", Icon: MailIcon },
  ];
  return (
    <DockShell label="Pages">
      {links.map(({ href, label, Icon }) => {
        const on = pathname === href;
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`${pill} ${on ? pillActive : ""}`}>
            <Icon className="size-[18px]" />
            <span>{label}</span>
          </Link>
        );
      })}
      <Divider />
      <button type="button" onClick={scrollToTop} aria-label="Back to top" className={pill}>
        <ArrowUpIcon className="size-[18px]" />
      </button>
    </DockShell>
  );
}

function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", window.location.href.split("#")[0]);
    }
  };
  return (
    <button type="button" onClick={copy} aria-label={copied ? "Link copied" : "Copy link"} className={pill}>
      {copied ? <CheckIcon className="size-[18px] text-emerald-500" /> : <LinkIcon className="size-[18px]" />}
      <span className={copied ? "inline" : "hidden md:inline"}>{copied ? "Copied" : "Share"}</span>
    </button>
  );
}

function Contents({ headings }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const panelRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "pointerdown" && (ref.current?.contains(e.target) || panelRef.current?.contains(e.target))) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (!headings.length) return null;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Contents"
        className={`${pill} ${open ? pillActive : ""}`}
      >
        <ListIcon className="size-[18px]" />
        <span className="hidden md:inline">Contents</span>
      </button>
      {open
        ? createPortal(
        <div ref={panelRef} className="glass fixed bottom-20 left-1/2 z-[55] max-h-[60vh] w-[min(22rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-y-auto rounded-3xl p-2 sm:bottom-24">
          <p className="px-3 pb-1 pt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">On this page</p>
          {headings.map((h) => (
            <a
              key={h.id}
              href={`#${h.id}`}
              onClick={() => setOpen(false)}
              className={`block rounded-2xl px-3 py-2 text-sm text-ink-soft transition hover:bg-[var(--hover-bg)] hover:text-ink ${
                h.depth === 3 ? "pl-7" : "font-medium"
              }`}
            >
              {h.text}
            </a>
          ))}
        </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/** Bottom bar on a note: previous/next note, contents, share, top. */
export function NoteDock({ newer, older, headings }) {
  return (
    <DockShell label="Note">
      {older ? (
        <Link href={`/notes/${older.slug}`} className={pill} aria-label={`Previous note: ${older.title}`}>
          <ChevronLeftIcon className="size-[18px]" />
        </Link>
      ) : (
        <span className={`${pill} pointer-events-none opacity-30`} aria-hidden>
          <ChevronLeftIcon className="size-[18px]" />
        </span>
      )}
      <Divider />
      <Link href="/notes" className={pill} aria-label="All notes">
        <NotebookIcon className="size-[18px]" />
        <span className="hidden md:inline">All notes</span>
      </Link>
      <Contents headings={headings} />
      <CopyLinkButton />
      <button type="button" onClick={scrollToTop} aria-label="Back to top" className={pill}>
        <ArrowUpIcon className="size-[18px]" />
      </button>
      <Divider />
      {newer ? (
        <Link href={`/notes/${newer.slug}`} className={pill} aria-label={`Next note: ${newer.title}`}>
          <ChevronRightIcon className="size-[18px]" />
        </Link>
      ) : (
        <span className={`${pill} pointer-events-none opacity-30`} aria-hidden>
          <ChevronRightIcon className="size-[18px]" />
        </span>
      )}
    </DockShell>
  );
}

/** Thin bar at the very top that fills as you read. */
export function ReadingProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        ref.current?.style.setProperty("--progress", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-0.5">
      <div ref={ref} className="progress-bar h-full bg-accent" />
    </div>
  );
}
