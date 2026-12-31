import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  executablePath: process.env.BROWSER,
  args:
    process.platform === 'darwin' && !process.env.SOFTWARE_GL
      ? ['--use-angle=metal', '--enable-gpu']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-watchdog'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  // Sample the actual multisample framebuffer while a drag is held.
  // Ignore shadow maps and the single-sample screen composite.
  await page.addInitScript(() => {
    const api = WebGL2RenderingContext.prototype
    const clear = api.clear
    api.clear = function (mask) {
      if (
        window.frameProbe &&
        mask & this.COLOR_BUFFER_BIT &&
        this.getParameter(this.DRAW_FRAMEBUFFER_BINDING)
      ) {
        const [, , w, h] = this.getParameter(this.VIEWPORT)
        if (w !== h) window.frameProbe.push([w, h, this.getParameter(this.SAMPLES)])
      }
      return clear.call(this, mask)
    }
  })
  const errors = []
  page.on('pageerror', (err) => {
    console.error(err)
    errors.push(err.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(pathToFileURL('model-y.html').href)
  const click = async (s) =>
    page
      .locator(s)
      .first()
      .evaluate((b) => b.click())
  const wait = (ms) => page.waitForTimeout(ms)
  const shot = async (name) => {
    if (process.env.CAPTURE) await page.screenshot({ path: '/tmp/' + name + '.png' })
  }
  const slide = async (v) =>
    page.locator('#amount').evaluate((s, val) => {
      s.value = val
      s.dispatchEvent(new Event('input'))
    }, v)
  await page.waitForSelector('.tag')
  await wait(800)
  assert.equal(await page.locator('#parts span').innerText(), '148')
  const checkAssembled = async () => {
    assert.equal(await page.inputValue('#amount'), '0')
    assert.equal(await page.getAttribute('#assembled', 'aria-pressed'), 'true')
    assert.equal(await page.getAttribute('#exploded', 'aria-pressed'), 'false')
  }
  await checkAssembled()
  await shot('initial')
  await click('#studio')
  await click('#views button:nth-child(4)')
  await page.waitForFunction(() => document.querySelector('#dimensions').textContent.includes('2,890'))
  await shot('profile')
  await click('#views button:nth-child(2)')
  await page.waitForFunction(() => document.querySelector('#dimensions').textContent.includes('1,636'))
  await click('#parts')
  await page.fill('[type=search]', '2188229')
  assert.equal(await page.locator('.item').count(), 2)
  await click('[data-id=rimrl] button')
  await click('.evidence summary')
  assert.match(await page.innerText('.evidence'), /52 mm/)
  assert.equal(await page.locator('.evidence a').count(), 3)
  const dimensions = await page.locator('.evidence tbody tr').allTextContents()
  assert.deepEqual(dimensions, ['Offset4848', 'Seat width266.7266.7', 'Seat diameter533.4533.4'])
  await click('#reset')
  await page.waitForFunction(() => document.querySelector('#studio').ariaPressed === 'false')
  await wait(1200)
  await page.mouse.move(456, 349)
  await page.mouse.down()
  await page.evaluate(() => {
    window.frameProbe = []
  })
  await page.mouse.move(514, 376, { steps: 3 })
  await page.waitForFunction(() => window.frameProbe.length > 0)
  const frames = await page.evaluate(() => {
    const result = window.frameProbe
    window.frameProbe = null
    return result
  })
  await page.mouse.up()
  for (const [w, h, samples] of frames) {
    assert.deepEqual([w, h], [1280, 800])
    assert(samples >= 2, 'Camera motion disabled multisampling')
  }
  console.log('Drag render target checked', frames.at(-1))
  await click('#reset')
  await wait(1800)
  const px = () => page.locator('#scale').getAttribute('data-pixels-per-mm')
  const initialScale = await px()
  for (const n of [0, 50, 100, 44]) {
    await slide(n)
    await wait(430)
    assert.equal(await px(), initialScale)
  }
  // Zoom through the wheel with nothing selected. It must not open the inspector.
  const wheel = await page.locator('#lines circle').nth(2).boundingBox()
  await page.mouse.move(wheel.x + 4, wheel.y + 4)
  for (let i = 0; i < 4; i++) {
    await page.mouse.wheel(0, -1000)
    await wait(400)
  }
  assert(Number(await px()) > Number(initialScale) * 6)
  assert(await page.locator('#panel').isHidden())
  assert(await page.locator('#tip').isHidden())
  await click('#reset')
  await page.waitForFunction((n) => document.querySelector('#scale').dataset.pixelsPerMm === n, initialScale)
  await checkAssembled()
  const bonnet = await page.locator('#lines circle').first().boundingBox()
  await page.mouse.click(bonnet.x + 4, bonnet.y + 4)
  await page.waitForSelector('#together')
  await wait(1600)
  await shot('detail')
  await click('[data-link="frunk"]')
  assert.equal(await page.innerText('#panel h2'), 'Front luggage tub')
  await click('#isolate')
  await wait(1500)
  await shot('isolate')
  await click('#back')
  assert.equal(await page.innerText('#panel h2'), 'Bonnet')
  await click('#dismiss')
  await click('#parts')
  await page.fill('[type=search]', 'motor')
  assert.equal(await page.locator('.item').count(), 2)
  await click('.item .icon')
  await page.waitForSelector('#restore')
  await click('#restore')
  await page.fill('[type=search]', '')
  await click('[data-cat="5"] button')
  await click('[data-id="rearMotor"] button')
  await click('#isolate')
  await wait(1600)
  await shot('motor')
  await click('#together')
  await wait(1500)
  await shot('fit')
  await page.waitForFunction(() => document.querySelector('#assemble').textContent === 'Replay fit')
  await shot('fitDone')
  await click('#return')
  await click('#dismiss')
  const spreadBeforeXray = await page.inputValue('#amount')
  await click('#xray')
  assert.equal(await page.inputValue('#amount'), spreadBeforeXray)
  assert.equal(await page.getAttribute('#xray', 'aria-pressed'), 'true')
  await wait(400)
  await shot('xray')
  await click('#assembled')
  await page.waitForFunction(() => document.querySelector('#amount').value === '0')
  await shot('assembled')
  await click('#exploded')
  await page.waitForFunction(() => Number(document.querySelector('#amount').value) > 30)
  await slide(100)
  await wait(400)
  await shot('full')
  await click('#play')
  await page.waitForFunction(() => Number(document.querySelector('#amount').value) < 90)
  await click('#play')
  await click('#view')
  await click('#views button:nth-child(6)')
  await wait(1700)
  await shot('top')
  await click('#reset')
  await click('#toggle')
  assert.equal(await page.locator('#toggle').getAttribute('aria-pressed'), 'false')
  await click('#info')
  await page.waitForSelector('dialog[open]')
  await click('#close')
  await click('#reset')
  await page.setViewportSize({ width: 390, height: 844 })
  await wait(1800)
  await shot('mobile')
  await click('.tag')
  await wait(1800)
  await shot('mobileDetail')
  await click('#dismiss')
  await page.setViewportSize({ width: 1440, height: 900 })
  await click('#reset')
  await wait(1700)
  await shot('desktop')
  await click('#parts')
  await click('[data-inside=pack]')
  await page.waitForFunction(() => document.querySelector('#amount').value === '100')
  await slide(66)
  const packScale = await px()
  await click('#xray')
  assert.equal(await page.inputValue('#amount'), '66')
  assert.equal(await px(), packScale)
  assert.equal(await page.innerText('#panel h2'), 'Battery pack')
  await click('#exploded')
  const piece = (id) => click('[data-piece="' + id + '"]')
  await piece('m4')
  await piece('g23')
  await piece('c46')
  assert.equal(await page.innerText('#panel h2'), 'Cell 46')
  await page.waitForFunction(() => document.querySelector('#percent').value === '92%')
  const cellScale = await px()
  await slide(0)
  await wait(400)
  assert.equal(await px(), cellScale)
  await slide(82)
  await piece('wind')
  await piece('layer2')
  await click('#material')
  assert.equal(await page.innerText('#panel h2'), 'Copper crystal')
  await click('#back')
  await piece('layer1')
  await click('#material')
  assert.equal(await page.innerText('#panel h2'), 'Lithium in graphite')
  await click('#trail button:nth-of-type(5)')
  assert.equal(await page.innerText('#panel h2'), 'Cell 46')
  assert.equal(await page.inputValue('#amount'), '82')
  // Zoom changes magnification without changing the active cell.
  await wait(1400)
  await page.mouse.move(522, 429)
  const beforeOut = Number(await px())
  await page.mouse.wheel(0, 1200)
  await page.waitForFunction(
    (n) => Number(document.querySelector('#scale').dataset.pixelsPerMm) < n,
    beforeOut,
  )
  assert.equal(await page.innerText('#panel h2'), 'Cell 46')
  assert.equal(await page.inputValue('#amount'), '82')
  await click('#back')
  assert.equal(await page.innerText('#panel h2'), 'Parallel group 23')
  await click('#parts')
  await click('[data-inside=console]')
  await page.waitForFunction(() => document.querySelector('#amount').value === '32')
  assert.equal(await page.locator('[data-piece]').count(), 9)
  await click('#parts')
  for (const [id, query, name] of [
    ['wheel', 'steering wheel', 'Scroll rollers'],
    ['dash', 'dashboard', 'Accelerator pedal'],
  ]) {
    await page.fill('[type=search]', query)
    await click('[data-id=' + id + '] button')
    await click('#inside')
    await page.waitForFunction(() => document.querySelector('#amount').value === '32')
    assert((await page.innerText('#panel')).includes(name))
    await click('#assembled')
    await page.waitForFunction(() => document.querySelector('#amount').value === '0')
    await click('#parts')
  }
  for (const [id, query, name, count] of [
    ['linksrl', 'lower aft link', 'Spring perch', 4],
    ['upperForerr', 'upper fore link', 'Ribbed arm', 4],
    ['toerl', 'toe link', 'Outer bolt', 4],
    ['upperfl', 'upper wishbone', 'Pinch bolt', 8],
    ['ski', 'centre ski cover', 'End bolts', 4],
    ['cables', 'high-voltage harness', 'Battery bracket nut', 8],
    ['frontSub', 'front subframe', 'Crush can bolts', 11],
    ['rearSub', 'rear subframe', 'Shear plate bolts', 10],
    ['rack', 'steering rack', 'Outer studs', 10],
    ['linksfl', 'lateral link', 'Fork eye', 7],
    ['aftfr', 'compliance link', 'Isolation bush', 5],
  ]) {
    await page.fill('[type=search]', query)
    await click('[data-id=' + id + '] button')
    await click('#inside')
    assert.equal(await page.locator('[data-piece]').count(), count)
    assert((await page.innerText('#panel')).includes(name))
    await click('#parts')
  }
  await page.fill('[type=search]', 'cooling fan')
  await click('[data-id=fan] button')
  await click('#inside')
  assert.match(await page.innerText('#drive'), /Spin fan/)
  await click('#drive')
  await page.waitForFunction(() => parseFloat(document.querySelector('#turns').textContent) > 0.05)
  await click('#drive')
  assert.match(await page.innerText('#turns'), /turns/)
  await click('#parts')
  await page.fill('[type=search]', 'rear seats')
  await click('[data-id=bench] button')
  await click('#inside')
  await page.waitForFunction(() => document.querySelector('#amount').value === '32')
  assert.match(await page.innerText('#panel'), /Folding centre armrest/i)
  await click('#parts')
  await page.fill('[type=search]', '')
  await click('[data-inside=rearMotor]')
  await click('#drive')
  await page.waitForFunction(() => parseFloat(document.querySelector('#turns').textContent) > 0.05)
  await click('#drive')
  await click('#parts')
  await click('[data-inside=rearGear]')
  await click('#drive')
  await page.waitForFunction(() => parseFloat(document.querySelector('#turns').textContent) > 0.05)
  await click('#drive')
  await click('#parts')
  await click('#detailFilter')
  await page.fill('[type=search]', 'left front door')
  await click('[data-id=flDoorl] button')
  await click('#inside')
  assert.equal(await page.locator('[data-piece]').count(), 9)
  await click('#parts')
  await click('#detailFilter')
  await page.fill('[type=search]', '')
  const label = await page.evaluate(() => {
    document.querySelector('[data-inside=rotorfl]').click()
    const drive = document.querySelector('#drive')
    const label = drive.textContent
    drive.click()
    return label
  })
  assert.match(label, /Spin hub/)
  await page.waitForFunction(() => parseFloat(document.querySelector('#turns').textContent) > 0.05)
  await click('#drive')
  assert.equal(await page.inputValue('#amount'), '0')
  assert.equal(await page.getAttribute('#assembled', 'aria-pressed'), 'true')
  assert.match(await page.innerText('#panel'), /Bearing cage/)
  await piece('disc')
  await click('#done')
  await click('#parts')
  await click('[data-inside=rearMotor]')
  await piece('rotor')
  assert.equal(await page.innerText('#panel h2'), 'Permanent magnet rotor')
  await click('#dismiss')
  await checkAssembled()
  await click('#parts')
  await page.fill('[type=search]', 'body structure')
  await click('[data-id=frame] button')
  await click('#inside')
  assert.equal(await page.locator('[data-piece]').count(), 13)
  assert((await page.innerText('#panel')).includes('Isolator bolts'))
  await click('#parts')
  await page.fill('[type=search]', 'sport seat')
  await click('[data-id=seatL] button')
  await wait(1300)
  const beforeIn = Number(await px())
  const seatName = await page.innerText('#panel h2')
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, -680)
    await wait(600)
  }
  assert(Number(await px()) > beforeIn * 2)
  assert.equal(await page.locator('#trail').count(), 0)
  assert.equal(await page.innerText('#panel h2'), seatName)
  await click('#inside')
  assert.equal(await page.locator('[data-piece]').count(), 15)
  await page.waitForFunction(() => document.querySelector('#amount').value === '32')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('#parts')
  await click('[data-inside=pack]')
  await piece('m1')
  await piece('g19')
  await piece('c16')
  await wait(400)
  await shot('cellMobile')
  const transport = await page.locator('.transport').boundingBox()
  const inspector = await page.locator('#panel').boundingBox()
  assert(transport.y + transport.height < inspector.y)
  await page.keyboard.press('Escape')
  assert.equal(await page.innerText('#panel h2'), 'Parallel group 19')
  assert.deepEqual(errors, [])
  console.log('Passed viewer tests.')
} finally {
  await browser.close()
}
