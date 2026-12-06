import { FloatingThemeToggle } from "@/components/site/nav";
import { HomeCards, HomeFooter, HomeIntro } from "@/components/site/home";
import { getApps, getNotes, getProfile, getRepos } from "@/lib/portfolio";

export const revalidate = 600;

export default async function Home() {
  const [profile, apps, notes] = await Promise.all([getProfile(), getApps(), getNotes()]);
  const repos = profile.showGithubRepos
    ? await getRepos(profile.githubUsername, 100, { described: false })
    : [];

  return (
    <>
      <FloatingThemeToggle />
      <main className="mk-home">
        <HomeIntro profile={profile} />
        <HomeCards
          apps={apps}
          repos={repos.slice(0, 2)}
          repoTotal={repos.length}
          notes={notes}
          username={profile.githubUsername}
        />
        <HomeFooter profile={profile} />
      </main>
    </>
  );
}
