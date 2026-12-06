"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  ArrowLeftIcon,
  ArrowUpIcon,
  CheckIcon,
  HomeIcon,
  LinkIcon,
  MoonIcon,
  NotebookIcon,
  PhoneIcon,
  SunIcon,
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

/** The home page's only control: a round glass theme button in the corner. */
export function FloatingThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch between light and dark"
      className="glass-bar fixed right-4 top-4 z-50 flex size-10 items-center justify-center rounded-full text-ink-soft transition hover:text-ink sm:right-6 sm:top-6"
    >
      <MoonIcon className="size-4 dark:hidden" />
      <SunIcon className="hidden size-4 dark:block" />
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
      <div className="pointer-events-auto">
        <BackToTop />
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Back to top: a small glass button once you've scrolled a long way
// ---------------------------------------------------------------------------

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const update = () => setShow(window.scrollY > window.innerHeight * 1.5);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      className={`glass-bar fixed bottom-5 right-5 z-50 flex size-12 items-center justify-center rounded-full text-ink-soft transition duration-300 hover:text-ink sm:bottom-8 sm:right-8 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUpIcon className="size-[18px]" />
    </button>
  );
}

/** Copies the page's link, e.g. to share a note. */
export function ShareButton() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const url = window.location.href.split("#")[0];
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-soft transition hover:border-line-strong hover:text-ink"
    >
      {copied ? <CheckIcon className="size-3.5 text-emerald-500" /> : <LinkIcon className="size-3.5" />}
      {copied ? "Link copied" : "Copy link"}
    </button>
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
