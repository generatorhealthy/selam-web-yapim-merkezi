/** Editor nonbreaking spaces must not turn a whole paragraph into one unbreakable line. */
export function normalizeBlogWhitespace(html) {
  return String(html ?? '').replace(/&(?:amp;)*nbsp;|&#0*160;|&#x0*a0;|\u00a0/gi, ' ');
}