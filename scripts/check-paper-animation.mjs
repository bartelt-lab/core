/**
 * Checks the animation of a paper on /core-tab the way a visitor meets it:
 * opened from the list, in its window, at laptop, tablet and phone sizes, and
 * once more with the system's setting for less motion. A paper that is not on
 * /core-tab is opened on its own page, /paper-animations/<paper id>.
 *
 *   npm run dev                                          (in another terminal)
 *   node scripts/check-paper-animation.mjs <paper id> [address, default http://localhost:5173]
 *
 * It fails when the window has to scroll on a laptop, the height changes while
 * the story plays, text is smaller than 12 px or lies on other text, the page is
 * wider than the screen, nothing moves for long, or a caption is gone before it
 * can be read. It writes captures to a temporary folder: look at them, in both
 * languages and themes. It cannot tell whether what the animation says is true.
 * Rules and reasons: wiki/paper-animations.md. Takes about a minute.
 */
import { mkdtempSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright'
import { coreTabPapers } from '../src/data/coreTabPapers.js'
import { routes } from '../src/routes.js'

const [id, base = 'http://localhost:5173'] = process.argv.slice(2)
const listed = coreTabPapers[id]
if (!listed && !routes.some(({ path: address }) => address === `/paper-animations/${id}`)) {
  console.error(`Usage: node scripts/check-paper-animation.mjs <paper id> [address]\nPapers: ${Object.keys(coreTabPapers).join(', ')}, or one with its own page in src/routes.js`)
  process.exit(1)
}
const out = mkdtempSync(path.join(os.tmpdir(), `${id}-`))

// 1280 x 600 is what a browser leaves of a 720 px high screen, 1366 x 641 of 768.
const VIEWS = [
  { width: 1280, height: 600, language: 'DE', theme: 'light', follow: true },
  { width: 1280, height: 600, language: 'EN', theme: 'dark', follow: true },
  { width: 1366, height: 641, language: 'DE', theme: 'dark' },
  { width: 1536, height: 730, language: 'EN', theme: 'light' },
  { width: 768, height: 1000, language: 'DE', theme: 'light' },
  { width: 390, height: 844, language: 'EN', theme: 'dark' },
  { width: 390, height: 844, language: 'DE', theme: 'light' },
  { width: 320, height: 568, language: 'DE', theme: 'light' },
  { width: 1280, height: 600, language: 'DE', theme: 'light', still: true },
  { width: 1280, height: 600, language: 'EN', theme: 'light', still: true },
]
const LAPTOP = 1024
const FASTEST_CAPTION = 21 // characters per second; 15 to 20 read comfortably
const LONGEST_STILL = 1.2 // seconds without movement in the first five

const browser = await chromium.launch()

const open = async ({ width, height, language, theme, still }) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: still ? 'reduce' : 'no-preference' })
  await context.addInitScript((value) => localStorage.setItem('core-theme', value), theme)
  const page = await context.newPage()
  const errors = []
  const failed = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('requestfailed', (request) => failed.push(`${request.url()} ${request.failure()?.errorText}`))
  await page.goto(`${base}${listed ? '/core-tab' : `/paper-animations/${id}`}`, { waitUntil: 'networkidle' })
  const button = page.locator('button', { hasText: new RegExp(`^${language}$`) }).first()
  await button.waitFor({ state: 'attached', timeout: 10000 }).catch(async () => {
    const shown = await page.evaluate(() => document.body.innerText.trim().slice(0, 200))
    throw new Error(`the page did not come up: ${[...errors, ...failed].join('; ') || 'no error reported'}; it shows "${shown}"`)
  })
  await button.evaluate((element) => element.click())
  if (listed) {
    const row = page.getByRole('button').filter({ hasText: listed.name }).first()
    await row.scrollIntoViewIfNeeded()
    await row.click()
  }
  const preview = page.locator(`${listed ? '[role=dialog] ' : ''}[data-paper-visual=${id}]`)
  await preview.locator('[data-stage]').waitFor({ timeout: 8000 })
  return { page, preview, errors }
}

// Follows the story to its end: when something moved, and how long each caption
// stood there. The last caption stays, so it may be long. Time is counted the
// way useStory.js counts it, so that a busy computer does not change the result.
const follow = (preview) => preview.evaluate(async (root) => {
  const stage = root.querySelector('[data-stage]')
  const progress = () => Number(root.querySelector('[data-progress]').style.transform.slice('scaleX('.length, -1))
  const begun = progress()
  const started = performance.now()
  const captions = []
  let before = stage.outerHTML
  let last = started
  let time = 0
  let moved = 0
  let still = 0
  while (performance.now() - started < 90000) {
    const now = await new Promise((resolve) => requestAnimationFrame(resolve))
    time += Math.min(Math.max(now - last, 0), 64)
    last = now
    if (time < 5000) {
      const after = stage.outerHTML
      if (after !== before) {
        moved = time
        before = after
      }
      still = Math.max(still, time - moved)
    }
    const at = progress()
    const text = root.querySelector('[data-caption]')?.textContent
    if (text && captions.at(-1)?.text !== text) captions.push({ text, from: captions.length ? at : 0 })
    if (at === 1) break
  }
  const length = time / (1 - begun) / 1000
  return {
    still: still / 1000,
    length,
    captions: captions.slice(0, -1).map(({ text, from }, index) => ({ text, seconds: (captions[index + 1].from - from) * length })),
  }
})

const measure = (preview) => preview.evaluate((root) => {
  let smallest = 99
  for (const element of root.querySelectorAll('*')) {
    if ([...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim()) && !element.classList.contains('sr-only')) {
      smallest = Math.min(smallest, parseFloat(getComputedStyle(element).fontSize))
    }
  }
  // Lines of text that lie on top of each other, leaving out what is not shown.
  const shown = (element) => {
    for (let at = element; at !== root; at = at.parentElement) if (getComputedStyle(at).opacity < 0.05 || getComputedStyle(at).visibility === 'hidden') return false
    return true
  }
  // The part of a line that the boxes around it do not cut off.
  const cut = (element, { left, right, top, bottom }) => {
    const box = { left, right, top: top + 3, bottom: bottom - 3 }
    for (let at = element; at !== root; at = at.parentElement) {
      if (getComputedStyle(at).overflow === 'visible') continue
      const edge = at.getBoundingClientRect()
      box.left = Math.max(box.left, edge.left)
      box.right = Math.min(box.right, edge.right)
      box.top = Math.max(box.top, edge.top)
      box.bottom = Math.min(box.bottom, edge.bottom)
    }
    return box
  }
  const lines = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    const element = node.parentElement
    if (!node.data.trim() || element.closest('svg, .sr-only, p[aria-hidden=true]') || !shown(element)) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const line of range.getClientRects()) lines.push({ text: node.data.trim(), ...cut(element, line) })
  }
  const covered = new Set()
  lines.forEach((a, index) => lines.slice(index + 1).forEach((b) => {
    if (a.text !== b.text && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) covered.add(`"${a.text}" and "${b.text}"`)
  }))
  const scroller = root.closest('.overflow-y-auto')
  return { covered: [...covered], smallest, scrolls: scroller ? scroller.scrollHeight - scroller.clientHeight : root.offsetHeight - window.innerHeight, wider: document.documentElement.scrollWidth - window.innerWidth }
})

const nameOf = ({ width, height, language, theme, still }) => `${width}x${height}-${language}-${theme}${still ? '-less-motion' : ''}`

const check = async (view) => {
  const { page, preview, errors } = await open(view)
  const problems = []
  const heights = new Set()
  const height = async () => heights.add(Math.round((await preview.boundingBox()).height))
  const name = nameOf(view)
  let report = ''
  if (view.follow) {
    // Pictures of the whole story beside the measuring.
    let going = true
    const pictures = (async () => {
      await page.waitForTimeout(300)
      for (let number = 1; going; number += 1) {
        await height()
        await page.screenshot({ path: path.join(out, `${name}-story-${String(number).padStart(2, '0')}.png`) })
        await page.waitForTimeout(2500)
      }
    })()
    const { still, length, captions } = await follow(preview)
    going = false
    await pictures
    if (!(length > 0)) problems.push('the length of the story could not be measured')
    if (still > LONGEST_STILL) problems.push(`nothing moves for ${still.toFixed(1)} s in the first 5 s`)
    captions.forEach(({ text, seconds }) => {
      const speed = text.length / seconds
      if (speed > FASTEST_CAPTION) problems.push(`caption too fast, ${speed.toFixed(0)} characters per second (${seconds.toFixed(1)} s): ${text}`)
    })
    report = `, story ${length.toFixed(0)} s, ${captions.length + 1} captions`
  } else if (!view.still) {
    for (const second of [1, 6, 12]) {
      await page.waitForTimeout(second === 1 ? 1000 : 5500)
      await height()
      await page.screenshot({ path: path.join(out, `${name}-${second}s.png`) })
    }
  }
  await height()
  await page.screenshot({ path: path.join(out, `${name}-last.png`) })
  const { covered, smallest, scrolls, wider } = await measure(preview)
  if (view.width >= LAPTOP && scrolls > 0) problems.push(`does not fit the window, ${scrolls} px too tall`)
  if (heights.size > 1) problems.push(`height changes: ${[...heights].join(', ')} px`)
  if (smallest < 12) problems.push(`text of ${smallest} px`)
  if (wider > 0) problems.push(`page ${wider} px wider than the screen`)
  covered.slice(0, 3).forEach((pair) => problems.push(`text on top of text: ${pair}`))
  errors.forEach((error) => problems.push(`error: ${error}`))
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${name}${report}${problems.map((problem) => `\n       ${problem}`).join('')}`)
  await page.context().close()
  return problems.length
}

// One visit first, so that the dev server has everything ready.
const warm = await browser.newPage()
await warm.goto(`${base}/core-tab`, { waitUntil: 'networkidle' })
await warm.close()

const waiting = [...VIEWS]
const counts = []
await Promise.all(Array.from({ length: 4 }, async () => {
  while (waiting.length) {
    const view = waiting.shift()
    counts.push(await check(view).catch((error) => {
      console.log(`FAIL ${nameOf(view)}\n       ${error.message}`)
      return 1
    }))
  }
}))
await browser.close()
console.log(`Captures: ${out}`)
process.exit(counts.some(Boolean) ? 1 : 0)
