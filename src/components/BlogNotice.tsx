import { BLOG_NOTICE_TEXT, BLOG_NOTICE_TITLE } from "@/lib/blogNotice";

/**
 * "Önemli Bilgilendirme" block shown at the end of every blog post.
 * The wording lives in src/lib/blogNotice.js so the mobile article and the
 * prerendered crawler HTML stay identical.
 */
export const BlogNotice = () => (
  <aside className="bd-notice">
    <h2>{BLOG_NOTICE_TITLE}</h2>
    <p>{BLOG_NOTICE_TEXT}</p>
  </aside>
);
