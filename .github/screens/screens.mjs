// Takes desktop + mobile screenshots of each "name=path" in PAGES against BASE. Optional "!menu" suffix opens the language menu first.
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.env.BASE || 'http://localhost:4173';
const pages = (process.env.PAGES || '/').split(/\s+/).filter(Boolean);
fs.mkdirSync('screens', { recursive: true });
const browser = await chromium.launch();
for (const entry of pages) {
  const [name, rest] = entry.split('=');
  const [path, flag] = rest.split('!');
  for (const [tag, viewport] of [['desktop', { width: 1280, height: 860 }], ['mobile', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important}' });
    if (flag === 'menu') {
      const sel = process.env.MENU_SELECTOR || 'details summary';
      const el = page.locator(sel).first();
      if (await el.isVisible().catch(() => false)) await el.click();
    }
    await page.waitForTimeout(600);
    await page.screenshot({ path: `screens/${name}-${tag}.jpg`, type: 'jpeg', quality: 80 });
    await page.close();
  }
  console.log('shot', name);
}
await browser.close();
