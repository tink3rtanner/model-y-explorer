// Render a visual inventory from the same model and materials as the app.
// The orthographic tiles are fitted individually, not at a common scale.
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
const dir = process.env.CAPTURE_DIR || 'dist/review'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.BROWSER,
  args:
    process.platform === 'darwin' && !process.env.SOFTWARE_GL
      ? ['--use-angle=metal', '--enable-gpu']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-watchdog'],
})
try {
  const script = (
    await build({
      entryPoints: ['checks/tiles.js'],
      bundle: true,
      write: false,
      loader: { '.glb': 'binary' },
    })
  ).outputFiles[0].text
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  page.on('pageerror', console.error)
  await page.setContent(
    '<style>body{margin:0;background:#eff3f7;font:13px system-ui;color:#172d42}canvas,div{position:absolute}div{width:240px;text-align:center}</style>',
  )
  await page.addScriptTag({ content: script })
  const { count, size } = await page.evaluate(() => window.ready)
  for (let i = 0; i < count; i += size) {
    await page.evaluate((i) => window.renderPage(i), i)
    await page.screenshot({ path: dir + '/parts-' + (1 + i / size) + '.png' })
  }
  const photos = [
    'exterior',
    'rear-view',
    'bonnet',
    'upper',
    'pinch',
    'tie',
    'gaiter',
    'pan',
    'fore',
    'toe',
    'aft',
    'rearPivot',
    'rib',
    'links',
    'lateral',
    'compliance',
    'balljoint',
    'wipers',
    'adapter',
    'projectors',
    'seat',
    'controls',
    'rear-console',
    'front-console',
    'ports',
    'exploded',
    'chassis',
    'interior',
    'dashboard',
    'steering',
    'switches',
    'pedals',
    'glovebox',
    'climate',
    'display',
    'console',
    'front-brake',
    'rear-brake',
    'hub',
    'bearing',
    'fan',
    'shutter',
    'suspension',
    'strut',
    'stabiliser',
    'feed',
    'harness',
    'frontCradle',
    'crush',
    'isolator',
    'cradle',
    'rear-suspension',
    'drive',
    'power',
  ]
  await page.setViewportSize({ width: 1920, height: 1080 })
  for (const name of photos) {
    await page.evaluate((name) => window.photo(name), name)
    await page.screenshot({ path: dir + '/' + name + '.png' })
  }
  const plates = Array.from({ length: Math.ceil(count / size) }, (_, i) => 'parts-' + (i + 1))
  writeFileSync(
    dir + '/index.html',
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>model y • geometry studies</title>
 <style>body{background:#101923;color:#e1eaf6;font:16px system-ui;margin:4vw auto;width:92%;max-width:1440px}main{display:grid;gap:2vw;grid-template-columns:repeat(auto-fit,minmax(min(480px,100%),1fr))}figure{margin:0}figure:first-child{grid-column:1/-1}img{width:100%;border-radius:8px}figcaption{padding:.45em 0;color:#a8c7e7}a{color:inherit}</style>
 <h1>model y performance</h1><p>assembly studies · ${count} parts · select any image for full resolution</p><p>individual parts are fitted independently. shapes and separation paths are illustrative.</p>
 <main>${[...photos, ...plates].map((id) => `<figure><a href="${id}.png"><img src="${id}.png" alt="${id}"></a><figcaption>${id.replace('-', ' ')}</figcaption></figure>`).join('')}</main>
 <p>adapted from <a href="https://sketchfab.com/3d-models/2026-tesla-model-y-performance-8a0bc252f9da4015a02a7bd99efd4847">bloxbloger’s model</a> via <a href="https://github.com/jamesalmeida/Tesla-Infotainment">james almeida</a>. revised surfaces, materials and mechanical assemblies. <a href="https://creativecommons.org/licenses/by-nc/4.0/">cc by-nc 4.0</a>.</p></html>`,
  )
  console.log(count, 'parts rendered')
} finally {
  await browser.close()
}
