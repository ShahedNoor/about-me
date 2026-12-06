import { revalidateTag } from "next/cache";

import { PORTFOLIO_TAG } from "@/lib/portfolio";
import { requireAdmin } from "@/lib/verify-admin";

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

  const denied = await requireAdmin(idToken);
  if (denied) return denied;

  revalidateTag(PORTFOLIO_TAG, { expire: 0 });
  return Response.json({ refreshed: true });
}
