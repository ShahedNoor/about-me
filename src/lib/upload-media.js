import { auth } from "./firebase";

/**
 * Uploads a file to Cloudflare R2 through a one-time link from /api/upload.
 * Resolves to the value to save with the app ("r2:<key>").
 * onProgress gets a number from 0 to 1.
 */
export async function uploadMedia(file, onProgress = () => {}) {
  const idToken = await auth.currentUser?.getIdToken();
  if (!idToken) throw new Error("Sign in again, then retry.");

  const res = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken, name: file.name, type: file.type, size: file.size }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Couldn't start the upload.");

  // XMLHttpRequest rather than fetch, because it reports upload progress.
  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", data.uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`The upload was refused (${xhr.status}). Check the R2 bucket's CORS settings.`));
    xhr.onerror = () => reject(new Error("The upload failed. Check your connection and the R2 bucket's CORS settings."));
    xhr.send(file);
  });
  onProgress(1);
  return data.value;
}
