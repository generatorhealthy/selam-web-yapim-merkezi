/// <reference lib="es2022.intl" />

/** Keep the opening three sentences of a specialist's own biography. */
export function expertBioPreview(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return "";
  const segments = new Intl.Segmenter("tr", { granularity: "sentence" }).segment(normalized);
  return Array.from(segments).slice(0, 3).map(({ segment }) => segment).join("").trim();
}