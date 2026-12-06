import "server-only";

import { ADMIN_EMAIL } from "./admin";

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
 * Checks the Firebase ID token sent by the admin pages.
 * Returns null when it belongs to the admin, otherwise the error Response to send.
 */
export async function requireAdmin(idToken) {
  if (typeof idToken !== "string" || !idToken) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  if ((await verifiedEmail(idToken)) !== ADMIN_EMAIL) {
    return Response.json({ error: "Admins only." }, { status: 403 });
  }
  return null;
}
