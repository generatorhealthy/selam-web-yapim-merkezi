"""Offline candidate acceptance with the project's actual DOMPurify, no network."""
from pathlib import Path
import unittest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]


class BlogHtml(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.runner = sync_playwright().start()
        cls.browser = cls.runner.chromium.launch(headless=True)
        cls.page = cls.browser.new_page()
        cls.page.route('**/*', lambda route: route.abort())
        cls.page.add_script_tag(content=(ROOT / 'node_modules/dompurify/dist/purify.js').read_text())
        cls.page.add_script_tag(content=(ROOT / 'security/remaining-2026-12-05/blog-html.candidate.mjs').read_text().replace('export function', 'function'))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.runner.stop()

    def clean(self, html):
        return self.page.evaluate('(html) => cleanBlogHtml(html, DOMPurify)', html)

    def test_event_attributes_all_quote_forms(self):
        for payload in [
            '<img src=x onerror="window.compromised=1">',
            "<img src=x onerror='window.compromised=1'>",
            '<img src=x onerror=window.compromised=1>',
            '<div ONCLICK=window.compromised=1>content</div>',
        ]:
            with self.subTest(payload=payload):
                cleaned = self.clean(payload)
                self.assertNotIn('onerror', cleaned.lower())
                self.assertNotIn('onclick', cleaned.lower())

    def test_javascript_uri_entities_and_control_characters(self):
        for url in ['javascript:alert(1)', 'jav&#x61;script:alert(1)', 'java&#10;script:alert(1)']:
            with self.subTest(url=url):
                self.assertNotIn('href=', self.clean(f'<a href="{url}">link</a>'))

    def test_active_elements_removed(self):
        for payload in ['<script>window.compromised=1</script>', '<iframe srcdoc="bad"></iframe>', '<svg onload=alert(1)></svg>', '<object data=x></object>']:
            with self.subTest(payload=payload):
                self.assertEqual('', self.clean(payload))

    def test_formatting_and_checklists_preserved(self):
        html = '<h1>Başlık</h1><ul><li>✓ <strong>Açıklama</strong></li></ul><table><tbody><tr><td>Bilgi</td></tr></tbody></table>'
        cleaned = self.clean(html)
        self.assertIn('<h2>Başlık</h2>', cleaned)
        self.assertIn('<li>✓ <strong>Açıklama</strong></li>', cleaned)
        self.assertIn('<td>Bilgi</td>', cleaned)

    def test_sanitizer_missing_fails_closed(self):
        self.assertTrue(self.page.evaluate("() => { try { cleanBlogHtml('<p>data</p>', null); return false; } catch { return true; } }"))


if __name__ == '__main__':
    unittest.main()