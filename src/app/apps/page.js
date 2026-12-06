import { PageDock, TopBar } from "@/components/site/nav";
import { AppsGrid, EmptyState, FeaturedApp, PageIntro, SiteFooter } from "@/components/site/sections";
import { getApps, getProfile } from "@/lib/portfolio";

export const revalidate = 600;

export const metadata = {
  title: "Apps",
  description: "Apps built and shipped by Shahed Noor.",
};

export default async function AppsPage() {
  const [profile, apps] = await Promise.all([getProfile(), getApps()]);
  const [featured, ...rest] = apps;

  return (
    <>
      <TopBar name={profile.name} />
      <main className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
        <PageIntro eyebrow={`Apps · ${apps.length} shipped`} title="Apps I've shipped">
          Everything I&apos;ve built and published, with links to each store.
        </PageIntro>

        <div className="rise mt-12 space-y-5" style={{ "--d": "150ms" }}>
          {featured ? (
            <>
              <FeaturedApp app={featured} />
              {rest.length ? <AppsGrid apps={rest} /> : null}
            </>
          ) : (
            <EmptyState>New apps are on the way.</EmptyState>
          )}
        </div>
      </main>
      <SiteFooter profile={profile} />
      <PageDock />
    </>
  );
}
