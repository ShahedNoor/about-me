/**
 * Joins words into a password: the 1st, 3rd, 5th… word starts with a capital,
 * the ones between stay lowercase, then the special characters, then the number.
 * "blue river stone", "@", "47" → "BlueriverStone@47"
 */
export function buildPassword({ words, special, number }) {
  const joined = words
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) => {
      if (i % 2) return word;
      const [first, ...rest] = word;
      return first.toUpperCase() + rest.join("");
    })
    .join("");
  return joined + special + number;
}
