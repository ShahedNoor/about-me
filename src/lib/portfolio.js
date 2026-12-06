import "server-only";

import { withProfileDefaults, withStackDefaults } from "./site-defaults";

/**
 * Server-side reads for the public site. Firestore is read over REST so pages
 * can be cached and refreshed by tag: admin saves call /api/revalidate.
 */
export const PORTFOLIO_TAG = "portfolio";
const REVALIDATE_SECONDS = 600;

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function decodeValue(value) {
  if (!value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(decodeValue);
  if ("mapValue" in value) return decodeFields(value.mapValue.fields);
  return null;
}

function decodeFields(fields) {
  return Object.fromEntries(Object.entries(fields ?? {}).map(([k, v]) => [k, decodeValue(v)]));
}

async function firestoreGet(path, params = {}) {
  const query = new URLSearchParams({ ...params, key: API_KEY });
  const res = await fetch(`${BASE}/${path}?${query}`, {
    next: { revalidate: REVALIDATE_SECONDS, tags: [PORTFOLIO_TAG] },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore ${path}: ${res.status}`);
  return res.json();
}

/** Published apps, in display order. */
export async function getApps() {
  try {
    const body = await firestoreGet("apps", { pageSize: "100" });
    const apps = (body?.documents ?? []).map((doc) => ({
      id: doc.name.split("/").pop(),
      ...decodeFields(doc.fields),
    }));
    return apps
      .filter((app) => app.published !== false && app.title)
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  } catch (error) {
    console.error("Loading apps failed:", error);
    return [];
  }
}

export async function getProfile() {
  try {
    const doc = await firestoreGet("site/profile");
    return withProfileDefaults(doc ? decodeFields(doc.fields) : null);
  } catch (error) {
    console.error("Loading profile failed:", error);
    return withProfileDefaults(null);
  }
}

export async function getStack() {
  try {
    const doc = await firestoreGet("site/stack");
    return withStackDefaults(doc ? decodeFields(doc.fields) : null);
  } catch (error) {
    console.error("Loading stack failed:", error);
    return withStackDefaults(null);
  }
}

/** Public, non-fork GitHub repos with a description, most recently pushed first. */
export async function getRepos(username, limit = 6) {
  if (!username) return [];
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
      {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 3600, tags: [PORTFOLIO_TAG] },
      },
    );
    if (!res.ok) return [];
    const repos = await res.json();
    return repos
      .filter((r) => !r.fork && !r.archived && r.description)
      .slice(0, limit)
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        homepage: r.homepage || "",
        language: r.language || "",
        stars: r.stargazers_count,
      }));
  } catch (error) {
    console.error("Loading GitHub repos failed:", error);
    return [];
  }
}
