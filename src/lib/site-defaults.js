// Content shown until it's set in the admin (Profile and Stack pages).
// Safe to import from both server and client code.

export const DEFAULT_PROFILE = {
  name: "Shahed Noor",
  role: "Flutter Developer",
  typingRoles: "Flutter Developer, Product Builder, AI Engineer, Software Engineer",
  location: "Bangladesh",
  headline: "I build apps that work everywhere: phone, desktop and web.",
  bio: "I design and ship cross-platform apps with Flutter, from the first sketch to the store listing. I care about apps that are calm, fast and work offline.",
  about:
    "I'm a Flutter developer who enjoys taking an idea all the way to a published app: architecture, UI, backend, store listings and the updates after launch.\n\nMost of my work is built with Flutter and Firebase, with Next.js for the websites around it.",
  avatarUrl: "/images/shahed_noor.png",
  available: true,
  availableText: "Open to freelance and full-time work",
  email: "",
  resumeUrl: "",
  githubUsername: "ShahedNoor",
  showGithubRepos: true,
  socials: {
    github: "https://github.com/ShahedNoor",
    linkedin: "",
    x: "",
    youtube: "",
    instagram: "",
    facebook: "",
  },
};

export const SOCIAL_LABELS = {
  github: "GitHub",
  linkedin: "LinkedIn",
  x: "X",
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
};

export const DEFAULT_STACK = {
  groups: [
    { title: "Mobile & desktop", items: ["Flutter", "Dart", "Bloc", "go_router", "Kotlin Multiplatform"] },
    { title: "Backend & data", items: ["Firebase", "Cloud Firestore", "Firebase Auth", "REST APIs", "Dio"] },
    { title: "Web", items: ["Next.js", "React", "TypeScript", "Tailwind CSS"] },
    { title: "Shipping", items: ["Google Play", "Microsoft Store", "GitHub Actions", "Vercel", "Git"] },
  ],
};

/** Merge a stored profile over the defaults, including the nested socials. */
export function withProfileDefaults(stored) {
  const data = stored ?? {};
  return {
    ...DEFAULT_PROFILE,
    ...data,
    socials: { ...DEFAULT_PROFILE.socials, ...(data.socials ?? {}) },
  };
}

/** The roles the intro types out, one after another. Falls back to the single role. */
export function typingRolesOf(profile) {
  const roles = String(profile.typingRoles ?? "")
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);
  return roles.length ? roles : [profile.role].filter(Boolean);
}

export function withStackDefaults(stored) {
  const groups = stored?.groups?.filter((g) => g?.title && g.items?.length);
  return groups?.length ? { groups } : DEFAULT_STACK;
}
