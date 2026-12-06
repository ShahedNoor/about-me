import { revalidateTag } from "next/cache";

import { ADMIN_EMAIL } from "@/lib/admin";
import { PORTFOLIO_TAG } from "@/lib/portfolio";

const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

/** The verified email of a Firebase ID token, or null if the token is not valid. */
async function verifiedEmail(idToken) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const user = (await res.json()).users?.[0];
  return user?.emailVerified ? user.email : null;
}

/**
 * Lets the admin show content changes on the public site right away instead
 * of after the cache period. Body: { idToken }.
 */
export async function POST(request) {
  let idToken;
  try {
    ({ idToken } = await request.json());
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof idToken !== "string" || !idToken) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }

  const email = await verifiedEmail(idToken);
  if (email !== ADMIN_EMAIL) {
    return Response.json({ error: "Admins only." }, { status: 403 });
  }

  revalidateTag(PORTFOLIO_TAG, { expire: 0 });
  return Response.json({ refreshed: true });
}
