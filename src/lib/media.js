// Media for apps: uploaded files in Cloudflare R2, or pasted links (images, GIFs, video, YouTube).
// Safe to import from both server and client code.

/**
 * Uploaded files are saved as "r2:<key>" rather than a full URL, so moving them
 * to another address later (e.g. media.shahednoor.me) only means changing
 * NEXT_PUBLIC_MEDIA_BASE_URL.
 */
export const MEDIA_BASE_URL = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "").replace(/\/+$/, "");

export const UPLOAD_TYPES = {
  "image/png": { ext: "png", maxMb: 15 },
  "image/jpeg": { ext: "jpg", maxMb: 15 },
  "image/webp": { ext: "webp", maxMb: 15 },
  "image/avif": { ext: "avif", maxMb: 15 },
  "image/gif": { ext: "gif", maxMb: 40 },
  "video/mp4": { ext: "mp4", maxMb: 200 },
  "video/webm": { ext: "webm", maxMb: 200 },
};

export const UPLOAD_ACCEPT = Object.keys(UPLOAD_TYPES).join(",");

/** A stored media value ("r2:key" or a URL) as a URL the browser can load. */
export function mediaSrc(value) {
  if (!value) return "";
  if (value.startsWith("r2:")) return MEDIA_BASE_URL ? `${MEDIA_BASE_URL}/${value.slice(3)}` : "";
  return value;
}

/** The YouTube video id in a youtube.com or youtu.be link, or null. */
export function youtubeId(value) {
  if (!value) return null;
  const m = value.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/** "video", "youtube" or "image" (GIFs count as images), or null when empty. */
export function mediaKind(value) {
  if (!value) return null;
  if (youtubeId(value)) return "youtube";
  const path = value.split(/[?#]/)[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v)$/.test(path) ? "video" : "image";
}
