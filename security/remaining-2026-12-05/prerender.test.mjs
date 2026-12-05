import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { chromium } from '@playwright/test';
import { createBlogSanitizer } from '../../scripts/blog-sanitizer.mjs';

test('actual prerender emits only sanitized blog content through injected offline ports', async () => {
  const output = new Map();
  const html = '<html><head><title>fixture</title><meta name="description" content="fixture"><script type="module" crossorigin src="/assets/app-fixture.js"></script><link rel="stylesheet" crossorigin href="/assets/fixture.css"></head><body><div id="root"></div></body></html>';
  const posts = Array.from({ length: 60 }, (_, i) => ({ slug: `synthetic-${i}`, title: `Synthetic ${i}`, content: '<h1>Başlık</h1><ul><li>✓ <strong>Açıklama:</strong> Bilgi</li></ul><img src=x onerror=alert(1)><a href="javascript:alert(1)">link</a>', created_at: '2026-12-05T12:00:00Z' }));
  const specialist = { id: 'synthetic', slug: 'synthetic', name: 'Synthetic', specialty: 'Psikolog' };
  const ports = {
    readFileSync: path => {
      if (String(path).endsWith('src/integrations/supabase/client.ts')) return 'eyJsynthetic-public';
      if (String(path).endsWith('dist/index.html')) return html;
      if (String(path).endsWith('.js')) return 'window.fixture=true;';
      return '';
    },
    writeFileSync: (path, value) => output.set(String(path), value), mkdirSync: () => {}, resolve, dirname,
    buildLocalPages: () => [], localTitle: () => '', localHeading: () => '', localDescription: () => '', localFaq: () => [],
    authorDisplayName: value => value, blogShareImage: () => undefined,
    approvedLegalPages: () => [], staticLegalFiles: () => [],
    captureHomeOpening: async () => ({ html: '<main>synthetic</main>', css: '' }),
    releaseJson: async url => {
      if (url.includes('/rpc/get_public_specialists')) return [specialist];
      if (url.includes('/rpc/get_public_specialist_by_slug')) return [specialist];
      if (url.includes('/rpc/')) return [];
      if (url.includes('/blog_posts?')) return posts;
      if (url.includes('/blogs?')) return [];
      throw new Error('Unexpected transport: no external access permitted');
    },
    createBlogSanitizer: () => {
      const endpoint = process.env.BLOG_SANITIZER_TEST_CDP;
      if (endpoint) assert.equal(endpoint, 'http://127.0.0.1:9222');
      return createBlogSanitizer(endpoint ? { launchBrowser: () => chromium.connectOverCDP(endpoint) } : {});
    },
  };
  const raw = readFileSync('scripts/prerender-blog.mjs', 'utf8');
  const source = raw.slice(0, raw.lastIndexOf('main().catch(')).replace(/^import .*;\s*$/gm, '');
  await new Function(...Object.keys(ports), source + '\nreturn main();')(...Object.values(ports));
  const blogs = [...output].filter(([path]) => /\/blog\/synthetic-\d+\.html$/.test(path));
  assert.equal(blogs.length, 60);
  for (const [, value] of blogs) {
    assert.ok(!value.includes('onerror=alert(1)'));
    assert.ok(!value.includes('javascript:alert(1)'));
    assert.ok(value.includes('<li>✓ <strong>Açıklama:</strong> Bilgi</li>'));
    assert.ok(value.includes('<h2>Başlık</h2>'));
  }
  assert.ok(output.has(resolve('dist/sitemap.xml')));
});