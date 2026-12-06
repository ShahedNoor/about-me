"use client";

import Link from "next/link";
import { useState } from "react";

import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from "./icons";

const NAV = [
  { href: "/#work", label: "Work" },
  { href: "/#stack", label: "Stack" },
  { href: "/#about", label: "About" },
];

function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", next);
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the choice just isn't remembered.
  }
}

function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch light or dark theme"
      className="flex size-9 items-center justify-center rounded-full text-ink-soft transition hover:bg-surface-muted hover:text-ink"
    >
      {/* The icon follows the theme attribute through CSS, so it is right on the first paint. */}
      <MoonIcon className="size-[18px] dark:hidden" />
      <SunIcon className="hidden size-[18px] dark:block" />
    </button>
  );
}

export function SiteHeader({ name }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight" onClick={close}>
          <span className="flex size-8 items-center justify-center rounded-lg bg-ink text-sm font-bold text-bg">
            {name.charAt(0)}
          </span>
          <span>{name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-surface-muted hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link
            href="/#contact"
            className="hidden rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg transition hover:opacity-90 md:inline-flex"
          >
            Contact
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-9 items-center justify-center rounded-full text-ink transition hover:bg-surface-muted md:hidden"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-line bg-bg px-5 pb-5 pt-2 md:hidden">
          {[...NAV, { href: "/#contact", label: "Contact" }].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className="block rounded-xl px-3 py-3 text-base font-medium text-ink transition hover:bg-surface-muted"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
