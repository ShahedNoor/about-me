import { auth } from "./firebase";

/**
 * Ask the server to show the latest content on the public site now.
 * Returns false if it couldn't; the site then updates within 10 minutes.
 */
export async function refreshSite() {
  try {
    const idToken = await auth.currentUser?.getIdToken();
    if (!idToken) return false;
    const res = await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    return res.ok;
  } catch (error) {
    console.error("Refreshing the site failed:", error);
    return false;
  }
}
