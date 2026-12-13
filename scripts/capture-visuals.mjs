import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const baseURL = process.env.APP_URL ?? 'http://127.0.0.1:5173'
const outDir = 'docs/screenshots'
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch()
const errors = []

const desktop = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
})
desktop.on('pageerror', (error) => errors.push(error.message))
desktop.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})

await desktop.goto(baseURL, { waitUntil: 'networkidle' })
await desktop.evaluate(() => document.fonts.ready)
await desktop.waitForTimeout(400)
await desktop.screenshot({
  path: `${outDir}/board-light.jpg`,
  type: 'jpeg',
  quality: 84,
  fullPage: true,
})

await desktop.getByRole('button', { name: 'Switch to dark mode' }).click()
await desktop.waitForTimeout(350)
await desktop.screenshot({
  path: `${outDir}/board-dark.jpg`,
  type: 'jpeg',
  quality: 84,
  fullPage: true,
})

await desktop.getByRole('button', { name: 'Switch to light mode' }).click()
await desktop.getByRole('button', { name: 'Overview', exact: true }).click()
await desktop.waitForTimeout(350)
await desktop.screenshot({
  path: `${outDir}/overview.jpg`,
  type: 'jpeg',
  quality: 84,
  fullPage: true,
})

const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
})
await mobile.goto(baseURL, { waitUntil: 'networkidle' })
await mobile.evaluate(() => document.fonts.ready)
await mobile.waitForTimeout(350)
await mobile.screenshot({
  path: `${outDir}/mobile.jpg`,
  type: 'jpeg',
  quality: 84,
  fullPage: true,
})

// Social preview / Open Graph cover
const cover = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
})
await cover.setContent(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 58px 64px 54px;
    background:
      radial-gradient(820px 460px at 12% -14%, rgba(124, 92, 255, 0.34), transparent 66%),
      radial-gradient(700px 420px at 96% 108%, rgba(74, 211, 162, 0.12), transparent 64%),
      #0a0b12;
    color: #f4f5fb;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .grid {
    position: absolute; inset: 0;
    background-image: radial-gradient(rgba(255,255,255,0.09) 0.7px, transparent 0.7px);
    background-size: 22px 22px;
    mask-image: linear-gradient(105deg, transparent 20%, #000 100%);
    opacity: 0.35;
  }
  .top { position: relative; display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 15px; }
  .mark {
    display: grid; place-items: center; width: 54px; height: 54px; border-radius: 15px;
    background: linear-gradient(145deg, #8874ff 0%, #5d43ed 62%, #4b2fd8 100%);
    box-shadow: 0 18px 40px -14px rgba(96, 76, 242, 0.8), inset 0 1px 0 rgba(255,255,255,0.28);
  }
  .mark svg { width: 30px; height: 30px; }
  .brand-name { font-size: 27px; font-weight: 750; letter-spacing: -0.04em; }
  .edition {
    margin-left: 6px; padding: 5px 10px; border: 1px solid rgba(155, 135, 255, 0.32);
    border-radius: 999px; background: rgba(124, 92, 255, 0.14); color: #c9beff;
    font-size: 12px; font-weight: 700; letter-spacing: 0.13em;
  }
  .pill {
    display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px;
    border: 1px solid rgba(255,255,255,0.11); border-radius: 999px;
    background: rgba(255,255,255,0.045); color: #b8bdcd; font-size: 13px; font-weight: 600;
  }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: #61e3b4; box-shadow: 0 0 0 4px rgba(97,227,180,0.12); }
  .hero { position: relative; margin-top: 54px; max-width: 660px; }
  .kicker {
    display: flex; align-items: center; gap: 10px;
    color: #a99bff; font-size: 13px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase;
  }
  .kicker::before { content: ''; width: 28px; height: 2px; border-radius: 2px; background: #8b7bff; }
  h1 {
    margin-top: 18px; font-size: 76px; line-height: 0.99; letter-spacing: -0.055em; font-weight: 760;
    background: linear-gradient(180deg, #ffffff 34%, #b9b2e8 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .sub { margin-top: 23px; max-width: 565px; color: #9ba1b5; font-size: 19px; line-height: 1.55; }
  .stack { display: flex; gap: 9px; margin-top: 28px; }
  .chip {
    padding: 7px 12px; border: 1px solid rgba(255,255,255,0.09); border-radius: 8px;
    background: rgba(255,255,255,0.045); color: #c4c9d8; font-size: 12.5px; font-weight: 600;
  }
  .board {
    position: absolute; right: -58px; bottom: -52px; display: flex; gap: 14px;
    width: 530px; height: 396px; padding: 22px; border: 1px solid rgba(255,255,255,0.1);
    border-radius: 30px 0 0 0; background: rgba(22, 24, 38, 0.72);
    box-shadow: -30px -24px 80px rgba(0,0,0,0.28); transform: rotate(-7deg);
    backdrop-filter: blur(10px);
  }
  .col { flex: 1; padding: 12px 10px; border-radius: 16px; background: rgba(255,255,255,0.035); }
  .col-head { display: flex; align-items: center; gap: 7px; padding: 3px 4px 12px; }
  .col-dot { width: 8px; height: 8px; border-radius: 50%; }
  .col-name { color: #c8ccda; font-size: 11px; font-weight: 700; }
  .count { margin-left: auto; color: #6f7589; font-size: 10px; }
  .card {
    margin-bottom: 9px; padding: 11px 10px; border: 1px solid rgba(255,255,255,0.08);
    border-radius: 11px; background: rgba(35, 38, 56, 0.9);
  }
  .tag { display: inline-block; width: 44px; height: 5px; margin-bottom: 8px; border-radius: 3px; }
  .line { height: 6px; margin-bottom: 6px; border-radius: 3px; background: rgba(226,228,242,0.62); }
  .line.short { width: 62%; background: rgba(226,228,242,0.27); }
  .line.tiny { width: 38%; height: 5px; background: rgba(226,228,242,0.14); }
  .foot { position: absolute; left: 64px; bottom: 46px; color: #6c7287; font-size: 12.5px; letter-spacing: 0.01em; }
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="top">
    <div class="brand">
      <span class="mark">
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="3" y="10" width="4.6" height="11" rx="2.3" fill="white" opacity=".7"/>
          <rect x="9.7" y="5" width="4.6" height="16" rx="2.3" fill="white" opacity=".92"/>
          <rect x="16.4" y="1.5" width="4.6" height="19.5" rx="2.3" fill="white"/>
        </svg>
      </span>
      <span class="brand-name">FlowBoard</span>
      <span class="edition">2027</span>
    </div>
    <span class="pill"><span class="dot"></span> Open source · MIT</span>
  </div>

  <div class="hero">
    <div class="kicker">Premium Kanban workspace</div>
    <h1>Where great<br/>work flows.</h1>
    <p class="sub">Plan projects, drag work to done, and see momentum at a glance — a calm, local-first board for teams who care about craft.</p>
    <div class="stack">
      <span class="chip">React 19</span>
      <span class="chip">TypeScript</span>
      <span class="chip">Vite 8</span>
      <span class="chip">Drag & drop</span>
    </div>
  </div>

  <div class="board">
    <div class="col">
      <div class="col-head"><span class="col-dot" style="background:#8d96ac"></span><span class="col-name">To Do</span><span class="count">3</span></div>
      <div class="card"><span class="tag" style="background:#8b7bff"></span><div class="line"></div><div class="line short"></div><div class="line tiny"></div></div>
      <div class="card"><span class="tag" style="background:#5a92ff"></span><div class="line"></div><div class="line short"></div><div class="line tiny"></div></div>
      <div class="card"><span class="tag" style="background:#8d96ac"></span><div class="line"></div><div class="line short"></div></div>
    </div>
    <div class="col">
      <div class="col-head"><span class="col-dot" style="background:#e2ac55"></span><span class="col-name">In Progress</span><span class="count">3</span></div>
      <div class="card"><span class="tag" style="background:#ff8490"></span><div class="line"></div><div class="line short"></div><div class="line tiny"></div></div>
      <div class="card"><span class="tag" style="background:#8bb6ff"></span><div class="line"></div><div class="line short"></div><div class="line tiny"></div></div>
      <div class="card"><span class="tag" style="background:#efc274"></span><div class="line"></div><div class="line short"></div></div>
    </div>
    <div class="col">
      <div class="col-head"><span class="col-dot" style="background:#4ad3a2"></span><span class="col-name">Done</span><span class="count">3</span></div>
      <div class="card"><span class="tag" style="background:#79d9a8"></span><div class="line"></div><div class="line short"></div><div class="line tiny"></div></div>
      <div class="card"><span class="tag" style="background:#a8afc1"></span><div class="line"></div><div class="line short"></div></div>
      <div class="card"><span class="tag" style="background:#79d9a8"></span><div class="line"></div><div class="line short"></div></div>
    </div>
  </div>

  <div class="foot">Local-first · Responsive · Dark mode · MIT licensed</div>
</body>
</html>`)
await cover.evaluate(() => document.fonts.ready)
await cover.waitForTimeout(250)
await cover.screenshot({ path: 'public/og-cover.png', type: 'png' })

console.log('Captured README screenshots and public/og-cover.png')
console.log('Runtime errors:', errors.length ? errors : 'none')
await browser.close()
