import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const output = new URL('../verification/', import.meta.url)
mkdirSync(output, { recursive: true })
const baseURL = process.env.SITE_URL ?? 'http://127.0.0.1:7100'
const origin = new URL(baseURL).origin

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})

const errors = []
const failedRequests = []
const checks = {}

function watch(page) {
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`)
  })
}

async function waitForAudio(page, file) {
  await page.waitForFunction((expected) => {
    const audio = [...document.querySelectorAll('audio')].find((element) => element.src.endsWith(expected))
    return audio && !audio.paused && audio.currentTime > 0.05
  }, file)
}

async function waitForVideo(page, file) {
  await page.waitForFunction((expected) => {
    const video = document.querySelector(`video[src$="${expected}"]`)
    return video && !video.paused && video.currentTime > 0.1
  }, file)
}

const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin })
const page = await context.newPage()
watch(page)
await page.goto(baseURL, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: fileURLToPath(new URL('desktop.png', output)), fullPage: true })
checks.desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
checks.defaultRussian = await page.evaluate(() => document.documentElement.lang === 'ru')
checks.capitalizedUi = await page.evaluate(() => document.querySelector('h1')?.textContent === 'Sound-designPortfolio' && document.querySelector('#about-title')?.textContent === 'Обо мне' && document.querySelector('#music-title')?.textContent === 'Музыкальное портфолио')
checks.heroBylineRemoved = !await page.locator('.masthead-content p').count()
checks.aboutContent = await page.evaluate(() => document.querySelector('.about-intro p')?.textContent?.includes('1SPEED') && document.querySelectorAll('.about-offer li').length === 2 && document.querySelectorAll('.about-details p').length === 2 && !document.querySelector('.skills-block'))
checks.blueskyContact = await page.locator('.about-contact a[href="https://bsky.app/profile/ogukanba.bsky.social"] img[src="./icons/bluesky.svg"]').count() === 1
checks.updatedEmail = await page.locator('.about-contact a[href="mailto:pink.reverb@gmail.com"]').count() === 1
checks.unusedSubtitleRemoved = await page.locator('.music-project').nth(2).locator('.music-project-title p').count() === 0
checks.imagesLoad = await page.locator('img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))
checks.newImages = await page.evaluate(() => ({
  header: document.querySelector('.masthead-image')?.getAttribute('src') === './media/images/night-city.webp',
  avatar: document.querySelector('.about-photo img')?.getAttribute('src') === './media/images/ogukanba.webp',
  unused: document.querySelectorAll('.music-cover img')[2]?.getAttribute('src') === './media/images/unused-music.webp',
}))
checks.heroFullWidth = await page.locator('.masthead').evaluate((element) => Math.abs(element.getBoundingClientRect().width - innerWidth) < 1)
checks.coversUncropped = await page.locator('.music-cover img').evaluateAll((images) => images.every((image) => {
  const rect = image.getBoundingClientRect()
  return getComputedStyle(image).objectFit === 'contain' && Math.abs(rect.width / rect.height - image.naturalWidth / image.naturalHeight) < 0.01
}))
checks.localFonts = await page.evaluate(() => [...document.fonts].filter((font) => ['Kiyosuna Sans', 'Ithaca'].includes(font.family)).every((font) => font.status === 'loaded'))
checks.inlineVideoCount = await page.locator('.inline-video').count() === 3
checks.noVideoDialog = await page.locator('dialog[open]').count() === 0
checks.equalVideoSizes = await page.locator('.inline-video').evaluateAll((videos) => {
  const sizes = videos.map((video) => {
    const rect = video.getBoundingClientRect()
    return { width: rect.width, height: rect.height }
  })
  return sizes.every((size) => Math.abs(size.width - sizes[0].width) < 1 && Math.abs(size.height - sizes[0].height) < 1 && Math.abs(size.width / size.height - 16 / 9) < 0.01)
})
checks.performance = await page.evaluate(() => {
  const resources = performance.getEntriesByType('resource')
  return {
    requests: resources.length,
    encodedBytes: resources.reduce((sum, entry) => sum + (entry.encodedBodySize || 0), 0),
    domContentLoadedMs: Math.round(performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd ?? 0),
  }
})

await page.getByRole('button', { name: 'EN', exact: true }).click()
checks.englishSwitch = await page.evaluate(() => document.documentElement.lang === 'en' && document.querySelector('#about-title')?.textContent === 'About me' && document.querySelector('#sound-title')?.textContent === 'Sound portfolio')
checks.englishAria = await page.getByRole('navigation', { name: 'Portfolio navigation' }).isVisible()
await page.reload({ waitUntil: 'networkidle' })
checks.languagePersists = await page.evaluate(() => document.documentElement.lang === 'en' && localStorage.getItem('ogukanba-language') === 'en')
await page.screenshot({ path: fileURLToPath(new URL('english.png', output)), fullPage: false })

await page.getByRole('button', { name: 'Listen: Clouds passing by', exact: true }).click()
await waitForAudio(page, 'clouds-passing-by.mp3')
checks.firstTrackPlays = true
checks.playerAppears = await page.getByRole('region', { name: 'Audio player' }).isVisible()
checks.englishPlayerSubtitle = await page.locator('.player-track span').textContent() === 'Deus Mantle · Examples of music from the game. Part of the full soundtrack.'

for (const [title, file] of [
  ['Bloom', 'bloom.mp3'],
  ['Frozen flowers', 'frozen-flowers.mp3'],
  ['Lost', 'lost.mp3'],
  ['Sands', 'sands.mp3'],
]) {
  await page.getByRole('button', { name: `Listen: ${title}`, exact: true }).click()
  await waitForAudio(page, file)
}
checks.allDeusTracksPlay = true
await page.screenshot({ path: fileURLToPath(new URL('desktop-player.png', output)), fullPage: false })

const seek = page.getByRole('slider', { name: 'Playback position' })
const box = await seek.boundingBox()
if (!box) throw new Error('Seek control has no bounding box')
await seek.click({ position: { x: box.width * 0.6, y: box.height / 2 } })
await page.waitForFunction(() => (document.querySelector('.portfolio-audio')?.currentTime ?? 0) > 5)
checks.seeking = true
await page.getByRole('button', { name: 'Mute', exact: true }).click()
checks.mute = await page.evaluate(() => document.querySelector('.portfolio-audio')?.muted === true)
await page.getByRole('button', { name: 'Close player', exact: true }).click()
checks.closePlayer = (await page.getByRole('region', { name: 'Audio player' }).count()) === 0

for (const [file, name] of [
  ['inscryption.mp4', 'Inscryption'],
  ['deus.mp4', 'Deus Mantle'],
  ['pillow.mp4', '3D Pillow 2D Blanket'],
]) {
  const video = page.locator(`video[src$="${file}"]`)
  await video.scrollIntoViewIfNeeded()
  await video.evaluate((element) => element.play())
  await waitForVideo(page, file)
  checks[`${name}VideoPlays`] = true
  checks[`${name}StaysInline`] = await video.isVisible() && await page.locator('dialog[open]').count() === 0
}
checks.onlyOneVideoPlays = await page.locator('.inline-video').evaluateAll((videos) => videos.filter((video) => !video.paused).length === 1)
await page.screenshot({ path: fileURLToPath(new URL('desktop-video.png', output)), fullPage: false })

for (const [title, file] of [
  ['Main hall', 'croaking-main-hall.mp3'],
  ['Sister theme', 'croaking-sister-theme.mp3'],
  ['Father theme', 'croaking-father-theme.mp3'],
  ['Ending', 'croaking-ending.mp3'],
  ['Track 1 · WIP', 'totem-track-1.mp3'],
  ['Track 2 · WIP', 'totem-track-2.mp3'],
]) {
  await page.getByRole('button', { name: `Listen: ${title}`, exact: true }).click()
  await waitForAudio(page, file)
}
checks.remainingTracksPlay = true
checks.audioPausesVideos = await page.locator('.inline-video').evaluateAll((videos) => videos.every((video) => video.paused))
await page.getByRole('button', { name: 'Close player', exact: true }).click()

await page.getByRole('button', { name: 'RU', exact: true }).click()
checks.russianSwitchBack = await page.evaluate(() => document.documentElement.lang === 'ru' && document.querySelector('#sound-title')?.textContent === 'Звуковое портфолио')
await page.locator('.main-nav a[href="#about"]').click()
checks.aboutAnchor = await page.evaluate(() => location.hash === '#about')
await page.locator('.main-nav a[href="#sound"]').click()
checks.soundAnchor = await page.evaluate(() => location.hash === '#sound')
await page.locator('.main-nav a[href="#music"]').click()
checks.musicAnchor = await page.evaluate(() => location.hash === '#music')
await page.getByRole('button', { name: 'Скопировать адрес электронной почты' }).click()
await page.waitForFunction(() => document.querySelector('[role="status"]')?.textContent === 'Адрес скопирован')
checks.copyFeedback = true
checks.copiedEmail = await page.evaluate(() => navigator.clipboard.readText())

const mobileContext = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
const mobile = await mobileContext.newPage()
watch(mobile)
await mobile.goto(baseURL, { waitUntil: 'networkidle' })
await mobile.evaluate(() => document.fonts.ready)
await mobile.screenshot({ path: fileURLToPath(new URL('mobile.png', output)), fullPage: true })
checks.mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
checks.mobileEqualVideoSizes = await mobile.locator('.inline-video').evaluateAll((videos) => {
  const sizes = videos.map((video) => {
    const rect = video.getBoundingClientRect()
    return { width: rect.width, height: rect.height }
  })
  return sizes.every((size) => Math.abs(size.width - sizes[0].width) < 1 && Math.abs(size.height - sizes[0].height) < 1)
})
const smallTargets = await mobile.evaluate(() => {
  const visibleControls = [...document.querySelectorAll('button, a')].filter((element) => {
    const style = getComputedStyle(element)
    const rect = element.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
  })
  return visibleControls.filter((element) => element.getBoundingClientRect().height < 44).map((element) => ({
    text: element.textContent?.trim(),
    className: element.className,
    height: element.getBoundingClientRect().height,
  }))
})
checks.mobileTouchTargets = smallTargets.length === 0
if (smallTargets.length) console.log('Small mobile targets:', smallTargets)

await mobile.getByRole('button', { name: 'EN', exact: true }).click()
checks.mobileLanguageSwitch = await mobile.evaluate(() => document.documentElement.lang === 'en')
await mobile.getByRole('button', { name: 'RU', exact: true }).click()
await mobile.getByRole('button', { name: 'Слушать: Track 1 · WIP', exact: true }).click()
await waitForAudio(mobile, 'totem-track-1.mp3')
checks.mobileAudio = true
checks.mobilePlayer = await mobile.getByRole('region', { name: 'Аудиоплеер' }).isVisible()
await mobile.waitForTimeout(250)
await mobile.screenshot({ path: fileURLToPath(new URL('mobile-player.png', output)), fullPage: false })
const seekMetrics = await mobile.getByRole('slider', { name: 'Позиция воспроизведения' }).evaluate((element) => ({
  height: element.getBoundingClientRect().height,
}))
checks.mobilePlayerTargets = seekMetrics.height >= 44

const mobileVideo = mobile.locator('video[src$="inscryption.mp4"]')
await mobileVideo.scrollIntoViewIfNeeded()
await mobileVideo.evaluate((element) => element.play())
await waitForVideo(mobile, 'inscryption.mp4')
checks.mobileVideo = true
checks.mobileVideoFits = await mobileVideo.evaluate((element) => {
  const rect = element.getBoundingClientRect()
  return rect.left >= 0 && rect.right <= innerWidth && Math.abs(rect.width / rect.height - 16 / 9) < 0.01
})
checks.mobileAudioPaused = await mobile.evaluate(() => document.querySelector('.portfolio-audio')?.paused === true)
await mobile.screenshot({ path: fileURLToPath(new URL('mobile-video.png', output)), fullPage: false })

const report = { checks, errors, failedRequests }
writeFileSync(new URL('report.json', output), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))

await browser.close()

if (errors.length || failedRequests.length || Object.entries(checks).some(([key, value]) => {
  if (key === 'performance' || key === 'copiedEmail') return false
  if (key === 'newImages') return Object.values(value).some((item) => item !== true)
  return value !== true
})) {
  process.exit(1)
}
