"""Node adapter against sandbox's preinstalled Python Chromium, no browser install."""
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--remote-debugging-address=127.0.0.1', '--remote-debugging-port=9222'])
    try:
        env = dict(os.environ, BLOG_SANITIZER_TEST_CDP='http://127.0.0.1:9222')
        subprocess.run(['node', '--test', '--test-concurrency=1', 'security/remaining-2026-12-05/blog-adapter.test.mjs', 'security/remaining-2026-12-05/prerender.test.mjs'], cwd=ROOT, env=env, check=True)
    finally:
        browser.close()