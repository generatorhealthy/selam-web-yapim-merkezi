import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBlogWhitespace } from '../src/lib/blogWhitespace.js';

test('blog editor spaces wrap normally, including double-encoded spaces', () => {
  assert.equal(normalizeBlogWhitespace('<h2>Duygusal&nbsp;Farkındalık&amp;nbsp;ve&#160;Zihinsel&#xA0;Denge</h2>'), '<h2>Duygusal Farkındalık ve Zihinsel Denge</h2>');
  assert.equal(normalizeBlogWhitespace('Bir\u00a0cümle'), 'Bir cümle');
});
test('checklist titles, wording and markup remain unchanged', () => {
  const html = '<ul><li><strong>Başlık:</strong> Açıklama</li></ul>';
  assert.equal(normalizeBlogWhitespace(html), html);
  assert.equal(normalizeBlogWhitespace(null), '');
});