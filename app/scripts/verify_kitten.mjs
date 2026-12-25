import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

await page.goto('http://127.0.0.1:7100', { waitUntil: 'networkidle' });
const kitten = page.locator('.kitten-sleep');
await kitten.waitFor();
const initial = await kitten.boundingBox();
await page.waitForTimeout(1100);
const later = await kitten.boundingBox();
const loaded = await kitten.locator('img').evaluate((image) => image.complete && image.naturalWidth === 90);
const viewportWidth = await page.evaluate(() => window.innerWidth);
await kitten.click();
await page.waitForTimeout(250);
const soundPlayed = await page.locator('audio[src="./media/audio/kitten.mp3"]').evaluate((audio) => !audio.paused && audio.currentTime > 0);
await page.locator('.masthead').screenshot({ path: 'verification/kitten-desktop.png' });

await page.setViewportSize({ width: 375, height: 800 });
await page.reload({ waitUntil: 'networkidle' });
await page.locator('.masthead').screenshot({ path: 'verification/kitten-mobile.png' });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

console.log(JSON.stringify({
  loaded,
  soundPlayed,
  staysInPlace: Boolean(initial && later && initial.x === later.x && initial.y === later.y),
  onRightSide: Boolean(initial && initial.x > viewportWidth / 2),
  noMobileOverflow: !overflow,
  errors,
}, null, 2));

await browser.close();
