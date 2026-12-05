// Shared "Önemli Bilgilendirme" notice shown at the end of every blog post.
// Used by the web article, the mobile article and the prerendered crawler HTML
// so all three always carry the identical wording.

export const BLOG_NOTICE_TITLE = "Önemli Bilgilendirme";

export const BLOG_NOTICE_TEXT =
  "Site içerisinde bulunan bilgiler bilgilendirme amaçlıdır. Bu bilgilendirme kesinlikle hekimin hastasını tıbbi amaçla muayene etmesi veya tanı koyması yerine geçmez.";

/**
 * Escapes text for safe interpolation into the prerendered HTML template.
 * @param {string} value
 */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Standalone HTML block appended to the end of every prerendered blog post.
 * @returns {string}
 */
export function blogNoticeHtml() {
  return `<aside class="blog-notice"><h2>${escapeHtml(BLOG_NOTICE_TITLE)}</h2><p>${escapeHtml(BLOG_NOTICE_TEXT)}</p></aside>`;
}
