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
await page.locator('.credits-open').click();
const dialog = page.locator('.credits-dialog');
const russianContent = await dialog.innerText();
await page.screenshot({ path: 'verification/credits-desktop.png' });
await page.keyboard.press('Escape');
const escapeCloses = !(await dialog.evaluate((element) => element.open));

await page.locator('.language-switch button[lang="en"]').click();
await page.locator('.credits-open').click();
const englishContent = await dialog.innerText();
await page.locator('.credits-close').click();
const buttonCloses = !(await dialog.evaluate((element) => element.open));

await page.setViewportSize({ width: 375, height: 800 });
await page.locator('.credits-open').click();
await page.waitForTimeout(250);
await page.screenshot({ path: 'verification/credits-mobile.png' });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

console.log(JSON.stringify({
  russianCredits: ['Фото и графика', 'Hanna Lazar', 'Namroud Gorguis', '1SPEED', 'Шрифты', 'Ithaca', 'KiyosunaSans', 'Звук кота', 'Noisecreations'].every((item) => russianContent.includes(item)),
  englishCredits: ['Photos and graphics', 'Fonts', 'Cat sound'].every((item) => englishContent.includes(item)),
  escapeCloses,
  buttonCloses,
  noMobileOverflow: !overflow,
  errors,
}, null, 2));

await browser.close();
