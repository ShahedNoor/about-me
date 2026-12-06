import { PageDock, TopBar } from "@/components/site/nav";
import { EmptyState, NotesList, PageIntro, SiteFooter } from "@/components/site/sections";
import { getNotes, getProfile } from "@/lib/portfolio";

export const revalidate = 600;

export const metadata = {
  title: "Notes",
  description: "Notes and write-ups by Shahed Noor on Flutter, building apps and shipping them.",
};

export default async function NotesPage() {
  const [profile, notes] = await Promise.all([getProfile(), getNotes()]);
  const tags = [...new Set(notes.flatMap((n) => n.tags))];

  return (
    <>
      <TopBar name={profile.name} />
      <main className="mx-auto max-w-3xl px-5 pt-32 sm:px-8 sm:pt-40">
        <PageIntro eyebrow={`Notes · ${notes.length} ${notes.length === 1 ? "note" : "notes"}`} title="Notes">
          What I learn while building and shipping apps, written down.
        </PageIntro>

        {tags.length ? (
          <ul className="rise mt-6 flex flex-wrap gap-1.5" style={{ "--d": "100ms" }}>
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="rise mt-10" style={{ "--d": "150ms" }}>
          {notes.length ? <NotesList notes={notes} /> : <EmptyState>The first note is being written.</EmptyState>}
        </div>
      </main>
      <SiteFooter profile={profile} />
      <PageDock />
    </>
  );
}
