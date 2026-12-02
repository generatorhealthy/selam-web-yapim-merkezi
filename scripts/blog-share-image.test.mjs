import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blogShareImage } from '../src/lib/blogShareImage.js';

test('article cover uses a bounded social rendition of the same image', () => {
  const original = 'https://irnfwewabogveofwemvg.supabase.co/storage/v1/object/public/blog-images/specialist/cover.jpg';
  assert.equal(blogShareImage(original), 'https://irnfwewabogveofwemvg.supabase.co/storage/v1/render/image/public/blog-images/specialist/cover.jpg?width=1200&height=630&resize=cover&quality=80');
});
test('missing article images never fall back to the homepage logo', () => {
  assert.equal(blogShareImage(null), undefined);
  assert.equal(blogShareImage('javascript:alert(1)'), undefined);
});
test('existing site covers keep their real public address', () => {
  assert.equal(blogShareImage('/blog-images/article.webp'), 'https://doktorumol.com.tr/blog-images/article.webp');
});