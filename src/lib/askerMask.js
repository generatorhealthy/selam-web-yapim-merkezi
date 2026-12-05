// Shared masking for the name of a person who asked a specialist a question.
// The full name stays in the database (it is needed to call the asker back),
// but every panel shows only the first letters of each word.

const HIDDEN = "…";

/**
 * Keeps the first two letters of every word in a name and hides the rest.
 * "Ayşe Yılmaz" -> "Ay… Y…"; an empty name becomes "—".
 * @param {string | null | undefined} name
 * @returns {string}
 */
export function maskAskerName(name) {
  const words = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "—";

  return words
    .map((word) => {
      const letters = Array.from(word);
      const kept = letters.slice(0, 2).join("");
      return letters.length > 2 ? `${kept}${HIDDEN}` : kept;
    })
    .join(" ");
}
