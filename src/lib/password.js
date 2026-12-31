/**
 * Joins words into a password. Letters alternate capital and small, starting
 * with a capital in every word, then come the special characters and the number.
 * "good bad", "@", "47" → "GoOdBaD@47"
 */
export function buildPassword({ words, special, number }) {
  const joined = words
    .split(/\s+/)
    .map((word) => [...word].map((c, i) => (i % 2 ? c.toLowerCase() : c.toUpperCase())).join(""))
    .join("");
  return joined + special + number;
}
