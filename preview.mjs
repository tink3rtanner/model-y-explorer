import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
const dir = process.env.CAPTURE_DIR || 'dist/review'
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.BROWSER,
  args:
    process.platform === 'darwin' && !process.env.SOFTWARE_GL
      ? ['--use-angle=metal', '--enable-gpu']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-watchdog'],
})
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: Number(process.env.DPR || 1),
  })
  p.on('pageerror', console.error)
  await p.goto(pathToFileURL('model-y.html').href)
  await p.waitForSelector('.tag')
  const shot = async (name) => {
    await p.evaluate(async () => {
      for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame)
    })
    await p.waitForTimeout(1300)
    await p.screenshot({ path: dir + '/' + name + '.png' })
    console.log(name)
  }
  const click = async (s) =>
    p
      .locator(s)
      .first()
      .evaluate((el) => el.click())
  const part = async (id) => {
    await click('#parts')
    await p.fill('input[type=search]', id)
    await click('[data-id="' + id + '"] button')
    await click('#isolate')
  }
  for (const id of process.argv.slice(2)) {
    await click('#reset')
    await p.waitForTimeout(850)
    if (id === 'studio') {
      await click('#studio')
      await click('#toggle')
    } else if (id === 'profile' || id === 'underbody') {
      await click('#views button:nth-child(' + (id === 'profile' ? 4 : 7) + ')')
    } else if (id === 'openConsole') {
      await click('#parts')
      await click('[data-inside=console]')
    } else if (id !== 'hero') await part(id)
    await shot(id)
  }
} finally {
  await b.close()
}
