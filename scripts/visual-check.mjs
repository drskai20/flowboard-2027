import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const outDir = process.env.SHOT_DIR ?? '.screenshots'
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
const errors = []

page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`)
})
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))

await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(500)
console.log('title:', await page.title())
console.log('h1:', await page.locator('h1').first().innerText())
console.log('cards:', await page.locator('.task-card').count())
console.log(
  'horizontal overflow:',
  await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
)
await page.screenshot({ path: `${outDir}/01-board-light.png`, fullPage: true })

await page.getByRole('button', { name: 'Overview', exact: true }).click()
await page.waitForTimeout(300)
await page.screenshot({ path: `${outDir}/02-overview-light.png`, fullPage: true })

await page.getByRole('button', { name: /Open Website Redesign board/ }).click()
await page.waitForTimeout(250)
await page.getByRole('button', { name: 'Open task: Build new pricing page layout' }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: `${outDir}/03-task-panel.png`, fullPage: false })

await page.getByRole('button', { name: 'Close task panel' }).click()
await page.getByRole('button', { name: 'Switch to dark mode' }).click()
await page.waitForTimeout(300)
await page.screenshot({ path: `${outDir}/04-board-dark.png`, fullPage: true })

await page.getByRole('button', { name: 'Overview', exact: true }).click()
await page.waitForTimeout(300)
await page.screenshot({ path: `${outDir}/05-overview-dark.png`, fullPage: true })

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
mobile.on('console', (message) => {
  if (message.type() === 'error') errors.push(`mobile console: ${message.text()}`)
})
mobile.on('pageerror', (error) => errors.push(`mobile pageerror: ${error.message}`))
await mobile.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' })
await mobile.evaluate(() => document.fonts.ready)
await mobile.waitForTimeout(300)
await mobile.screenshot({ path: `${outDir}/06-mobile-board.png`, fullPage: true })
await mobile.getByRole('button', { name: 'Open navigation' }).click()
await mobile.waitForTimeout(350)
await mobile.screenshot({ path: `${outDir}/07-mobile-nav.png`, fullPage: false })
await mobile.getByRole('button', { name: 'Close navigation' }).click()
await mobile.getByRole('button', { name: 'New task' }).click()
await mobile.waitForTimeout(300)
await mobile.screenshot({ path: `${outDir}/08-mobile-new-task.png`, fullPage: false })

const tablet = await browser.newPage({ viewport: { width: 820, height: 1000 }, deviceScaleFactor: 1 })
await tablet.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' })
await tablet.evaluate(() => document.fonts.ready)
await tablet.waitForTimeout(300)
await tablet.screenshot({ path: `${outDir}/09-tablet-board.png`, fullPage: true })

console.log('errors:', errors.length ? errors : 'none')
await browser.close()
