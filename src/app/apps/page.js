import Link from "next/link";

import { ArrowRightIcon } from "@/components/site/icons";
import { AppsGrid, EmptyApps, FeaturedApp, SiteFooter } from "@/components/site/sections";
import { SiteHeader } from "@/components/site/site-header";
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
      <SiteHeader name={profile.name} />
      <main className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8 sm:pt-16">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowRightIcon className="size-4 rotate-180" /> Home
        </Link>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">Apps I&apos;ve shipped</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Everything I&apos;ve built and published, with links to each store.
        </p>

        <div className="mt-10 space-y-5">
          {featured ? (
            <>
              <FeaturedApp app={featured} />
              {rest.length ? <AppsGrid apps={rest} /> : null}
            </>
          ) : (
            <EmptyApps />
          )}
        </div>
      </main>
      <SiteFooter profile={profile} />
    </>
  );
}
