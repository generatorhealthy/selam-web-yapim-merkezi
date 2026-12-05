import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBlogSanitizer } from '../../scripts/blog-sanitizer.mjs';
import { chromium } from '@playwright/test';

test('actual Node build adapter sanitizes every batch and preserves checklist order', async () => {
  const localCdp = process.env.BLOG_SANITIZER_TEST_CDP;
  if (localCdp) assert.equal(localCdp, 'http://127.0.0.1:9222');
  const sanitizer = await createBlogSanitizer(localCdp ? { launchBrowser: () => chromium.connectOverCDP(localCdp) } : {});
  try {
    const html = Array.from({ length: 43 }, (_, i) => `<h1>Başlık ${i}</h1><ul><li>✓ <strong>Başlık:</strong> Açıklama</li></ul><img src=x onerror=alert(1)><a href="java&#10;script:alert(1)">link</a>`);
    const output = await sanitizer.cleanMany(html);
    assert.equal(output.length, 43);
    for (const [i, value] of output.entries()) {
      assert.ok(value.includes(`<h2>Başlık ${i}</h2>`));
      assert.ok(value.includes('<li>✓ <strong>Başlık:</strong> Açıklama</li>'));
      assert.ok(!value.includes('onerror'));
      assert.ok(!value.includes('href='));
    }
  } finally {
    await sanitizer.close();
  }
});