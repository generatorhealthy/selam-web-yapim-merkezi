import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOG_NOTICE_TEXT, BLOG_NOTICE_TITLE, blogNoticeHtml } from '../src/lib/blogNotice.js';

const webArticle = readFileSync('src/pages/BlogDetail.tsx', 'utf8');
const mobileArticle = readFileSync('src/pages/mobile/MobileBlogDetail.tsx', 'utf8');
const prerender = readFileSync('scripts/prerender-blog.mjs', 'utf8');

test('every blog post ends with the approved informational notice', () => {
  assert.equal(BLOG_NOTICE_TITLE, 'Önemli Bilgilendirme');
  assert.equal(
    BLOG_NOTICE_TEXT,
    'Site içerisinde bulunan bilgiler bilgilendirme amaçlıdır. Bu bilgilendirme kesinlikle hekimin hastasını tıbbi amaçla muayene etmesi veya tanı koyması yerine geçmez.',
  );
});

test('the notice renders after the article body on web, mobile and prerendered HTML', () => {
  assert.match(webArticle, /<SafeHtmlContent[\s\S]*?<BlogNotice \/>/);
  assert.match(mobileArticle, /<SafeHtmlContent[\s\S]*\{BLOG_NOTICE_TITLE\}/);
  assert.match(mobileArticle, /\{BLOG_NOTICE_TEXT\}/);
  assert.match(prerender, /\$\{cleanContents\[i\]\}\s*\n\s*\$\{blogNoticeHtml\(\)\}\s*\n\s*<\/article>/);
});

test('prerendered notice text is escaped but keeps the exact wording', () => {
  const html = blogNoticeHtml();
  assert.match(html, /^<aside class="blog-notice"><h2>Önemli Bilgilendirme<\/h2><p>.*<\/p><\/aside>$/);
  assert.ok(html.includes(BLOG_NOTICE_TEXT));
});
