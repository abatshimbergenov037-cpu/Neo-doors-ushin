// Renders the ad images from ads.html: node reklama/render.js
const path = require('path');
const { chromium } = require('playwright');

const OUT = [
  ['#p1', '1-lenta-sirtqi-esikler.jpg'],
  ['#p2', '2-lenta-ishki-esikler.jpg'],
  ['#s1', '3-story.jpg'],
  ['#p3', '4-lenta-bir-esik.jpg'],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'ads.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
  for (const [sel, file] of OUT) {
    await page.locator(sel).screenshot({ path: path.join(__dirname, file), type: 'jpeg', quality: 92 });
    console.log('saved', file);
  }
  await browser.close();
})();
