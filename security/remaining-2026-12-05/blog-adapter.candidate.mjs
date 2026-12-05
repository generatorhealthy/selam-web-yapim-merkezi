// Offline candidate: uses the already installed CI browser, never a remote page.
import { chromium } from '@playwright/test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { cleanBlogHtml } from './blog-html.candidate.mjs';

export async function createBlogSanitizer({ launchBrowser = () => chromium.launch({ headless: true }) } = {}) {
  const require = createRequire(import.meta.url);
  const script = readFileSync(join(dirname(require.resolve('dompurify')), 'purify.min.js'), 'utf8');
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.abort());
    await page.addScriptTag({ content: script });
    await page.addScriptTag({ content: `window.cleanBlogHtml = ${cleanBlogHtml.toString()};` });
    return {
      async cleanMany(values) {
        const results = [];
        for (let offset = 0; offset < values.length; offset += 20) {
          const clean = await page.evaluate(batch => batch.map(value => window.cleanBlogHtml(value, window.DOMPurify)), values.slice(offset, offset + 20));
          results.push(...clean);
        }
        return results;
      },
      close: () => browser.close(),
    };
  } catch (error) {
    await browser.close();
    throw error;
  }
}