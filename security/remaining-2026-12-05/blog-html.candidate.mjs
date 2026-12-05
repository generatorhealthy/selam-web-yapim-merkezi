// Offline candidate. Supply the actual DOMPurify instance in the build adapter.
// No app/build imports until separate publication approval and adapter acceptance.
export function cleanBlogHtml(html, purify) {
  if (!purify || typeof purify.sanitize !== 'function') throw new Error('HTML sanitizer required');
  return purify.sanitize(String(html ?? ''), {
    ALLOWED_TAGS: ['p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'code', 'ul', 'ol', 'li',
      'a', 'img', 'figure', 'figcaption', 'span', 'div', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'title', 'class', 'style', 'width', 'height', 'data-list'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button'],
    ALLOW_DATA_ATTR: false,
  }).replace(/<h1(\s[^>]*)?>/gi, '<h2>').replace(/<\/h1>/gi, '</h2>');
}