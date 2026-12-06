import Link from "next/link";

import {
  AboutContact,
  AppsGrid,
  EmptyApps,
  FeaturedApp,
  Hero,
  RepoGrid,
  SectionHeading,
  SiteFooter,
  StackGrid,
} from "@/components/site/sections";
import { ArrowRightIcon } from "@/components/site/icons";
import { SiteHeader } from "@/components/site/site-header";
import { getApps, getProfile, getRepos, getStack } from "@/lib/portfolio";

export const revalidate = 600;

export default async function Home() {
  const [profile, apps, stack] = await Promise.all([getProfile(), getApps(), getStack()]);
  // A section with one or two repos looks unfinished, so it needs at least three.
  const found = profile.showGithubRepos ? await getRepos(profile.githubUsername) : [];
  const repos = found.length >= 3 ? found : [];
  const [featured, ...rest] = apps;

  return (
    <>
      <SiteHeader name={profile.name} />
      <main>
        <Hero profile={profile} apps={apps} stack={stack} />

        <section id="work" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
          <SectionHeading
            eyebrow="Work"
            title="Apps I've shipped"
            action={
              apps.length > 1 ? (
                <Link
                  href="/apps"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
                >
                  All apps <ArrowRightIcon />
                </Link>
              ) : null
            }
          />
          {featured ? (
            <div className="space-y-5">
              <FeaturedApp app={featured} />
              {rest.length ? <AppsGrid apps={rest.slice(0, 3)} /> : null}
            </div>
          ) : (
            <EmptyApps />
          )}
        </section>

        {repos.length ? (
          <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <SectionHeading
              eyebrow="Open source"
              title="On GitHub"
              action={
                <a
                  href={`https://github.com/${profile.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
                >
                  All repositories <ArrowRightIcon />
                </a>
              }
            />
            <RepoGrid repos={repos} />
          </section>
        ) : null}

        <section id="stack" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
          <SectionHeading eyebrow="Stack" title="What I build with" />
          <StackGrid stack={stack} />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <AboutContact profile={profile} />
        </section>
      </main>
      <SiteFooter profile={profile} />
    </>
  );
}
