import { AwsClient } from "aws4fetch";

import { UPLOAD_TYPES } from "@/lib/media";
import { requireAdmin } from "@/lib/verify-admin";

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;

const r2 =
  R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET
    ? new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: "s3", region: "auto" })
    : null;

/** "Memorial Keeper demo.mp4" -> "memorial-keeper-demo" */
const safeName = (name) =>
  String(name)
    .replace(/\.[^.]*$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "file";

/**
 * Gives the signed-in admin a short-lived link to upload one file straight to
 * Cloudflare R2, so large videos don't pass through this server.
 * Body: { idToken, name, type, size }. Returns { uploadUrl, value }, where value
 * ("r2:<key>") is what gets saved with the app.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const denied = await requireAdmin(body.idToken);
  if (denied) return denied;

  if (!r2) {
    return Response.json({ error: "Uploads aren't set up yet: the R2 settings are missing on the server." }, { status: 503 });
  }

  const rule = UPLOAD_TYPES[body.type];
  if (!rule) {
    return Response.json({ error: "Use a PNG, JPG, WebP, AVIF, GIF, MP4 or WebM file." }, { status: 415 });
  }
  if (!(body.size > 0) || body.size > rule.maxMb * 1024 * 1024) {
    return Response.json({ error: `That file is too big. The limit for this type is ${rule.maxMb} MB.` }, { status: 413 });
  }

  const now = new Date();
  const key = `apps/${now.getUTCFullYear()}/${now.getTime().toString(36)}-${safeName(body.name)}.${rule.ext}`;
  const url = new URL(`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${key}`);
  url.searchParams.set("X-Amz-Expires", "900");

  const signed = await r2.sign(new Request(url, { method: "PUT" }), { aws: { signQuery: true } });
  return Response.json({ uploadUrl: signed.url, value: `r2:${key}` });
}
