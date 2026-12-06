import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon } from "@/components/site/icons";
import { ReadingProgress, ShareButton, TopBar } from "@/components/site/nav";
import { Eyebrow, SiteFooter, SocialLinks, formatDate } from "@/components/site/sections";
import { renderMarkdown } from "@/lib/markdown";
import { getNote, getNotes, getProfile } from "@/lib/portfolio";

export const revalidate = 600;

export async function generateStaticParams() {
  const notes = await getNotes();
  return notes.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const found = await getNote(slug);
  if (!found) return { title: "Note not found" };
  const { note } = found;
  return {
    title: note.title,
    description: note.summary || undefined,
    openGraph: { type: "article", title: note.title, description: note.summary || undefined, publishedTime: note.publishedAt },
  };
}

function NeighbourCard({ note, direction }) {
  const older = direction === "older";
  return (
    <Link
      href={`/notes/${note.slug}`}
      className={`card group flex flex-col rounded-3xl p-5 sm:p-6 ${older ? "" : "sm:items-end sm:text-right"}`}
    >
      <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        {older ? <ArrowLeftIcon className="size-3.5" /> : null}
        {older ? "Previous" : "Next"}
        {older ? null : <ArrowRightIcon className="size-3.5" />}
      </span>
      <span className="mt-2 font-semibold tracking-tight transition group-hover:text-accent">{note.title}</span>
    </Link>
  );
}

export default async function NotePage({ params }) {
  const { slug } = await params;
  const [found, profile] = await Promise.all([getNote(slug), getProfile()]);
  if (!found) notFound();

  const { note, newer, older, index, total } = found;
  const { html, headings } = renderMarkdown(note.body);

  return (
    <>
      <ReadingProgress />
      <TopBar name={profile.name} />

      <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-12 px-5 pt-32 sm:px-8 sm:pt-40 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="mx-auto w-full min-w-0 max-w-3xl">
          <header className="rise">
            <Eyebrow>
              <Link href="/notes" className="hover:text-ink">
                Notes
              </Link>{" "}
              · {String(total - index).padStart(2, "0")}
            </Eyebrow>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-[-0.025em] sm:text-5xl">{note.title}</h1>
            {note.summary ? <p className="mt-5 text-xl leading-8 text-ink-soft">{note.summary}</p> : null}

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-line py-4">
              <span className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- avatar can be any URL set in the admin */}
                <img src={profile.avatarUrl} alt="" width={28} height={28} className="size-7 rounded-full object-cover" />
                <span className="text-sm font-medium">{profile.name}</span>
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                {formatDate(note.publishedAt)} · {note.minutes} min read
              </span>
              <span className="sm:ml-auto">
                <ShareButton />
              </span>
              {note.tags.length ? (
                <ul className="flex w-full flex-wrap gap-1.5">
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
          </header>

          {headings.length ? (
            <details className="card group rise mt-8 rounded-2xl lg:hidden" style={{ "--d": "100ms" }}>
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted [&::-webkit-details-marker]:hidden">
                On this page
                <ChevronRightIcon className="size-4 transition group-open:rotate-90" />
              </summary>
              <ul className="space-y-1 border-t border-line px-3 py-3">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className={`block rounded-xl px-2 py-1.5 text-sm text-ink-soft transition hover:bg-[var(--hover-bg)] hover:text-ink ${
                        h.depth === 3 ? "pl-6" : "font-medium"
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          <div className="prose-note rise mt-10" style={{ "--d": "120ms" }} dangerouslySetInnerHTML={{ __html: html }} />

          <footer className="mt-16 space-y-5">
            <div className="card flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- avatar can be any URL set in the admin */}
              <img src={profile.avatarUrl} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
              <div className="flex-1">
                <p className="font-semibold">Written by {profile.name}</p>
                <p className="mt-1 text-sm text-ink-soft">{profile.bio}</p>
              </div>
              <SocialLinks profile={profile} />
            </div>
            {newer || older ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {older ? <NeighbourCard note={older} direction="older" /> : <span className="hidden sm:block" />}
                {newer ? <NeighbourCard note={newer} direction="newer" /> : null}
              </div>
            ) : null}
          </footer>
        </article>

        {headings.length ? (
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="sticky top-32">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">On this page</p>
              <ul className="mt-4 space-y-2.5 border-l border-line">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className={`-ml-px block border-l border-transparent text-sm text-ink-soft transition hover:border-accent hover:text-ink ${
                        h.depth === 3 ? "pl-7" : "pl-4"
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        ) : null}
      </main>

      <SiteFooter profile={profile} />
    </>
  );
}
