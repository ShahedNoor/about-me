import {
  AboutContact,
  AppsGrid,
  EmptyState,
  FeaturedApp,
  Hero,
  NotesList,
  RepoGrid,
  SectionHeading,
  SiteFooter,
  StackGrid,
  TextLink,
} from "@/components/site/sections";
import { SectionDock, TopBar } from "@/components/site/nav";
import { getApps, getNotes, getProfile, getRepos, getStack } from "@/lib/portfolio";

export const revalidate = 600;

export default async function Home() {
  const [profile, apps, stack, notes] = await Promise.all([getProfile(), getApps(), getStack(), getNotes()]);
  // A section with one or two repos looks unfinished, so it needs at least three.
  const found = profile.showGithubRepos ? await getRepos(profile.githubUsername) : [];
  const repos = found.length >= 3 ? found : [];
  const [featured, ...rest] = apps;

  const sections = [
    { id: "work", label: "Work", icon: "phone" },
    ...(notes.length ? [{ id: "notes", label: "Notes", icon: "notes" }] : []),
    { id: "stack", label: "Stack", icon: "stack" },
    { id: "about", label: "About", icon: "user" },
    { id: "contact", label: "Contact", icon: "mail" },
  ];
  let n = 0;
  const next = () => String(++n).padStart(2, "0");

  return (
    <>
      <TopBar name={profile.name} />
      <main>
        <Hero profile={profile} apps={apps} stack={stack} noteCount={notes.length} />

        <section id="work" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-12 sm:px-8 sm:py-16">
          <SectionHeading
            index={next()}
            eyebrow="Work"
            title="Apps I've shipped"
            action={apps.length > 1 ? <TextLink href="/apps">All apps</TextLink> : null}
          />
          {featured ? (
            <div className="space-y-5">
              <FeaturedApp app={featured} />
              {rest.length ? <AppsGrid apps={rest.slice(0, 3)} /> : null}
            </div>
          ) : (
            <EmptyState>New apps are on the way.</EmptyState>
          )}
        </section>

        {notes.length ? (
          <section id="notes" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-12 sm:px-8 sm:py-16">
            <SectionHeading
              index={next()}
              eyebrow="Notes"
              title="Writing"
              action={<TextLink href="/notes">All notes</TextLink>}
            />
            <NotesList notes={notes.slice(0, 4)} total={notes.length} />
          </section>
        ) : null}

        {repos.length ? (
          <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <SectionHeading
              index={next()}
              eyebrow="Open source"
              title="On GitHub"
              action={
                <TextLink href={`https://github.com/${profile.githubUsername}`} external>
                  All repositories
                </TextLink>
              }
            />
            <RepoGrid repos={repos} />
          </section>
        ) : null}

        <section id="stack" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-12 sm:px-8 sm:py-16">
          <SectionHeading index={next()} eyebrow="Stack" title="What I build with" />
          <StackGrid stack={stack} />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <AboutContact profile={profile} />
        </section>
      </main>
      <SiteFooter profile={profile} />
      <SectionDock sections={sections} />
    </>
  );
}
