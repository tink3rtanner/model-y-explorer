import { inspectionAngle } from './inspection.js'
import { evidence, partNumbers } from './evidence.js'
import { dimensions } from './dimensions.js'
import { finishingPass } from './finish.js'
import { faded, far, near, layer, overlay, locate, hideReplaced, shadeAssembly } from './context.js'
import { positionOnPath, guides } from './travel.js'
import { materialFor } from './materials.js'
import { buildDetail, detailFor } from './detailModels.js'
import { partSource, reference, sources } from './references.js'
import { prepareBounds, frameFor } from './framing.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildCar, car, parts, categories } from './car.js'
import { light, shadows } from './studio.js'
import {
  createElement,
  Box,
  Layers,
  Scan,
  Info,
  Aperture,
  Maximize,
  Minimize,
  ListTree,
  Plus,
  Minus,
  Focus,
  Rotate3d,
  Cuboid,
  ChevronDown,
  Play,
  Pause,
  RotateCcw,
  Tags,
  X,
  Eye,
  EyeOff,
  ChevronRight,
  Search,
  ScanSearch,
  ArrowLeft,
} from 'lucide'
const icons = {
  Box,
  Layers,
  Scan,
  Info,
  Aperture,
  Maximize,
  Minimize,
  ListTree,
  Plus,
  Minus,
  Focus,
  Rotate3d,
  Cuboid,
  ChevronDown,
  Play,
  Pause,
  RotateCcw,
  Tags,
  X,
  Eye,
  EyeOff,
  ChevronRight,
  Search,
  ScanSearch,
  ArrowLeft,
}
const $ = (id) => document.getElementById(id),
  vec = (...p) => new T.Vector3(...p),
  icon = (n) => createElement(icons[n])
function initIcons(root = document) {
  root.querySelectorAll('[data-ico]').forEach((el) => {
    el.prepend(icon(el.dataset.ico))
    if (el.ariaLabel) el.title = el.ariaLabel
  })
}
initIcons()
const stage = $('stage'),
  scene = new T.Scene(),
  camera = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 120)
const renderer = new T.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' })
let focusLight
const finish = finishingPass(renderer, camera)
const canvas = renderer.domElement
stage.prepend(canvas)
canvas.addEventListener('webglcontextrestored', () => {
  dirty = renderer.shadowMap.needsUpdate = true
})
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.dampingFactor = 0.12
controls.minZoom = 0.015
controls.maxZoom = 1000
controls.zoomToCursor = true

controls.autoRotateSpeed = 1.1
controls.zoomSpeed = 1.25
const floor = shadows(scene)
const guideLines = guides(scene)
const defaultSpread = 0.44
let t = 0,
  dirty = true,
  w,
  h,
  mode = 'assembled',
  selected = null,
  hover = null,
  isolated = false,
  showLabels = true,
  playing = false,
  motion = null,
  flight = null,
  prev = 0
const home = vec(-0.907, 0.235, -0.61).normalize()
function layout() {
  w = stage.clientWidth
  h = stage.clientHeight
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(w, h, false)
  camera.left = -w / (2 * h)
  camera.right = -camera.left
  camera.updateProjectionMatrix()
  dirty = true
}
function cameraHome() {
  jump(t === 0 ? portrait(home) : framing(home), home)
  controls.update()
  dirty = true
}
function arrange(v) {
  t = v

  $('phase').textContent = deep
    ? deep.short
    : v === 0
      ? 'Assembled'
      : v < 0.3
        ? 'Outer panels'
        : v < 0.65
          ? 'Assemblies'
          : 'Components'
  $('amount').value = Math.round(t * 100)
  $('amount').style.setProperty('--value', Math.round(t * 100) + '%')
  $('percent').value = Math.round(t * 100) + '%'
  if (deep) {
    deep.arrange(t)
    renderer.shadowMap.needsUpdate = dirty = true
    return
  }
  for (const p of parts.values()) positionOnPath(p, t)
  const y = -0.003 + Math.min(parts.get('ski').group.position.y + 0.147, parts.get('tyrefl').group.position.y)
  floor.forEach((m, i) => {
    m.position.set(0, y, 0)
    m.visible = !isolated && !fitting
    if (i < 2) {
      m.scale.set(2.98 + t * 2 + i * 1.55, 6.1 + t * 3 + i * 1.3, 1)
      m.material.opacity = (i ? 0.18 : 0.56) * (1 - t * 0.48)
    } else {
      const a = i < 4 ? -1 : 1,
        s = i % 2 ? 1 : -1
      const wheel = parts.get('tyre' + (a < 0 ? 'f' : 'r') + (s < 0 ? 'l' : 'r'))
      m.position.copy(wheel.center).add(wheel.group.position)
      m.position.y = y + 0.001
      m.scale.set(0.58 + t * 1.3, 0.78 + t * 1.2, 1)
      m.material.opacity = 0.95 * (1 - t * 0.83)
    }
  })
  renderer.shadowMap.needsUpdate = dirty = true
}
controls.addEventListener('change', () => (dirty = true))
function tick(now) {
  requestAnimationFrame(tick)
  const dt = Math.min(0.32, (now - prev) / 1000)
  prev = now
  const blend = 1 - Math.exp(-dt * 14)
  if (Math.abs(offsetX - room.x) + Math.abs(offsetY - room.y) > 0.02) {
    offsetX += (room.x - offsetX) * blend
    offsetY += (room.y - offsetY) * blend
    offset()
    dirty = true
  }
  if (deep?.running) {
    if (!motion) deep.engaging = false
    const turns = deep.advance(deep.engaging && t > 0 ? 0 : dt)
    if (t === 0) deep.engaging = false
    $('turns').textContent =
      deep.config.type !== 'gear'
        ? turns.toFixed(2) + ' turns'
        : turns.toFixed(2) + ' in  /  ' + (turns / 9).toFixed(2) + ' out'
    renderer.shadowMap.needsUpdate = dirty = true
  }
  step(dt)
  controls.update(dt)
  if (!dirty) return
  dirty = false
  if (deep) {
    const cutoff = 1 / camera.zoom
    car.visible = path.length <= 2 || cutoff > 0.89
    for (let i = 0; i < path.length; i++) path[i].model.root.visible = i >= path.length - 2 || cutoff > 0.8
  }
  guideLines({
    focus: deep ? inspecting || highlight : selected || hover,
    deep,
    show: showLabels && !isolated && !fitting,
    t,
    zoom: camera.zoom,
  })
  draw()
  labels()
  ruler()
}
async function init() {
  layout()
  await buildCar()
  prepareBounds(parts)
  scene.add(car)
  focusLight = light(renderer, scene)
  arrange(t)
  $('loading').remove()
  $('parts').querySelector('span').textContent = parts.size
  syncView(true)
  cameraHome()
  start()
  requestAnimationFrame(tick)
}
init().catch((err) => {
  $('loading').textContent = err.message
  console.error(err)
})
const panel = $('panel'),
  ray = new T.Raycaster(),
  pointer = new T.Vector2(),
  openGroups = new Set()
const presets = {
  'Three-quarter': home,
  Front: vec(0, 0.001, -1),
  Rear: vec(0, 0.001, 1),
  Left: vec(-1, 0.001, 0),
  Right: vec(1, 0.001, 0),
  Top: vec(0, 1, 0.0001),
  Underbody: vec(0, -1, 0.0001),
}
let fitting = false,
  fitMotion = null
let detailedOnly = false,
  query = '',
  history = [],
  lastSpread = defaultSpread,
  down = null,
  drag = false
const refs = [
  ['Performance design', 'https://www.tesla.com/en_gb/blog/introducing-new-model-y-performance'],
  ...[
    ['Dimensions', '1E76B638-7B12-4D9A-8767-94B7F1E92A0E'],
    ['Wheels & tyres', 'FDDB10EF-FFA9-46EB-B8CC-03614AE92B6B'],
    ['Motors, brakes & suspension', 'E414862C-CFA1-4A0B-9548-BE21C32CAA58'],
  ].map(([n, k]) => [n, 'https://www.tesla.com/ownersmanual/modely/en_us/GUID-' + k + '.html']),
  ...[
    ['Rear inverter', '1DF3069E-07BF-40FE-9947-69EC69D7D5A9'],
    ['Front inverter', 'AC496426-AFD4-49FD-AEA3-066131581F1A'],
    ['Charge port', 'A965DF71-69AF-49DB-895B-88B27B3BD829'],
    ['Paint codes', '769C9625-76EE-467B-B756-C9032AC2B99A'],
    ['AWD battery', '0D709989-B5D5-4CAC-ACCD-B6A1450394E0'],
    ['Power conversion', 'BDE1BE54-57EB-4FBD-934C-DC047B6142F8'],
    ['Suspension layout', 'BA800B7D-F837-4F86-9D4B-DC0CC96B13E4'],
    ['Heat pump', 'D2B8014D-B077-436A-B6F0-943EB05E8A78'],
  ].map(([n, k]) => [
    n,
    'https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-' + k + '.html',
  ]),
]
let room,
  offsetX = 0,
  offsetY = 0,
  locked = false,
  focusPart = null,
  savedSpread = null
const look = () => camera.position.clone().sub(controls.target).normalize()
const offset = () => camera.setViewOffset(w, h, offsetX, offsetY, w, h)
function syncView(snap = false) {
  document.body.classList.toggle('open', !panel.hidden)
  const sheet = matchMedia('(max-width: 850px) and (min-height: 621px), (max-width:650px)').matches
  const pr = panel.getBoundingClientRect()
  const header = Math.max(
    document.querySelector('nav').getBoundingClientRect().bottom,
    document.querySelector('header').getBoundingClientRect().bottom,
  )
  const bottom = $('bottom').getBoundingClientRect().top
  const xEnd = !panel.hidden && !sheet ? pr.left : w
  const yEnd = !panel.hidden && sheet ? pr.top - 66 : bottom
  const top = header + 7
  const width = xEnd * (panel.hidden ? (w > 650 ? 0.92 : 0.97) : 0.898)
  const height = Math.max(110, yEnd - top - 10) * (panel.hidden ? 0.975 : 0.883)
  room = { width, height, x: (w - xEnd) / 2, y: (h - yEnd - top) / 2 }
  if (snap) {
    offsetX = room.x
    offsetY = room.y
    offset()
  }
  dirty = true
}
// Frame the assembled silhouette for the landing shot. Explicit Fit
// retains its full-travel window and manual scrubbing never changes scale.
function portrait(dir) {
  const [aim, span] = frameFor(parts, dir, room, h)
  return [aim, span * (w <= 650 ? 1.12 : 1.35)]
}
function framing(dir, part = focusPart) {
  if (deep) {
    const [target, height] = frameFor(deep.items, dir, room, h, part, !part)
    return [
      target.multiplyScalar(deep.factor).add(deep.root.position),
      height * deep.factor * (part ? 1.17 : 1.09),
    ]
  }
  const targets = fitting ? new Map([selected.id, ...selected.links].map((k) => [k, parts.get(k)])) : parts
  return frameFor(targets, dir, room, h, part, !part)
}
function fly(target, dist, dir = look()) {
  flight = {
    age: 0,
    from: controls.target.clone(),
    start: look(),
    was: 1 / camera.zoom,
    dir: dir.clone().normalize(),
    target,
    dist,
  }
}
function jump([aim, dist], dir) {
  controls.target.copy(aim)
  camera.position.copy(dir).multiplyScalar(30).add(aim)
  camera.zoom = 1 / dist
  camera.updateProjectionMatrix()
  dirty = true
}
function fit(dir = look()) {
  focusPart = isolated ? selected : null
  fly(...framing(dir), dir)
}
function focus(p, dir = look()) {
  focusPart = p
  fly(...framing(dir), dir)
}
function resizeView() {
  // Keep the user's pan, viewing angle and relative zoom when the viewport,
  // side inspector or bottom sheet changes dimensions.
  const dir = look(),
    [a, d] = framing(dir)
  const scale = 1 / camera.zoom / d
  const pan = controls.target.clone().sub(a)
  layout()
  syncView(true)
  const [b, e] = framing(dir)
  if (flight) jump(framing(flight.dir), flight.dir)
  else jump([b.add(pan), e * scale], dir)
  flight = null
}
function moveTo(v) {
  const tracked = focusPart
  const old = tracked ? tracked.group.position.clone() : null
  arrange(v)
  if (tracked) {
    const delta = tracked.group.position.clone().sub(old)
    if (deep) delta.multiplyScalar(deep.factor)
    if (flight) {
      flight.from.add(delta)
      flight.target.add(delta)
    }
    controls.target.add(delta)
    camera.position.add(delta)
  }
}
function setLocked(value) {
  locked = value
}
// Scale in the image plane. The winding model exaggerates its thickness.
function ruler() {
  const bar = $('scale')
  bar.hidden = deep?.config.type === 'roll' || (!panel.hidden && w <= 850) || h < 480
  if (bar.hidden) return
  const nano = deep?.config.type === 'lattice'
  const pixels = camera.zoom * h * (deep?.scale ?? 0.001) * (deep?.factor ?? 1)
  const target = (w < 651 ? 60 : 90) / pixels
  const base = 10 ** Math.floor(Math.log10(target))
  const length = [5, 2, 1].find((n) => n * base <= target) * base
  bar.style.width = length * pixels + 'px'
  bar.textContent = nano
    ? +length.toPrecision(3) + ' nm'
    : length >= 1000
      ? length / 1000 + ' m'
      : +length.toPrecision(3) + ' mm'
  bar.dataset.pixelsPerMm = (pixels * (nano ? 1e6 : 1)).toFixed(6)
}
function restoreSpread() {
  if (savedSpread === null) return
  mode = savedSpread.mode
  arrange(savedSpread.t)
  savedSpread = null
  buttons()
}
function buttons() {
  for (const key of ['assembled', 'exploded', 'xray']) {
    $(key).classList.toggle('active', key === mode)
    $(key).setAttribute('aria-pressed', key === mode)
  }
  const btn = $('play')
  btn.replaceChildren(icon(playing ? 'Pause' : 'Play'))
  btn.ariaLabel = btn.title = playing ? 'Pause animation' : 'Play assembly animation'
}
function stop() {
  fitMotion = null
  if ($('assemble')) $('assemble').textContent = 'Replay fit'
  playing = false
  motion = null
  buttons()
}
function animateTo(v, duration) {
  motion = { age: 0, start: t, v, duration }
}
function play() {
  if (deep) deep.engaging = false
  if (playing) return stop()
  if (isolated || fitting) {
    closePanel()
    flight = null
    cameraHome()
  }
  if (!deep && !locked && !t) fit()
  playing = true
  const end = t > 0.005 ? 0 : 1
  if (mode !== 'xray') mode = 'exploded'
  animateTo(end, Math.max(0.65, Math.abs(t - end) * 4.7))
  buttons()
}
function step(dt) {
  if (fitMotion) {
    const f = fitMotion
    f.age += dt
    if (f.age > 0.66) {
      const q = Math.min(1, (f.age - 0.66) / 3.4)
      moveTo(f.start * (1 - q * q * (3 - 2 * q)))
      if (q === 1) {
        mode = 'assembled'
        stop()
      }
    }
  }
  if (motion) {
    motion.age += dt
    const q = Math.min(1, motion.age / motion.duration),
      v = q * q * (3 - 2 * q)
    moveTo(T.MathUtils.lerp(motion.start, motion.v, v))
    if (q === 1) {
      motion = null
      if (playing && t === 0) {
        animateTo(1, 5)
      } else {
        if (mode !== 'xray') mode = t === 0 ? 'assembled' : 'exploded'
        stop()
      }
    }
  }
  if (flight) {
    const f = flight,
      q = Math.min(1, (f.age += dt) / 0.58),
      v = q * q * (3 - 2 * q)
    const from = new T.Spherical().setFromVector3(f.start),
      to = new T.Spherical().setFromVector3(f.dir)
    const delta = to.theta - from.theta
    // Orbit around the car when changing sides. Keep the horizon level.
    const direction = vec().setFromSphericalCoords(
      1,
      T.MathUtils.lerp(from.phi, to.phi, v),
      from.theta + v * Math.atan2(Math.sin(delta), Math.cos(delta)),
    )
    // Blend in projected space, especially when one click crosses several
    // orders of magnitude. A linear world pan would leave the subject offscreen.
    const span = f.was * (f.dist / f.was) ** v
    const pan = f.was > f.dist ? 1 - ((1 - v) * span) / f.was : (v * span) / f.dist
    controls.target.lerpVectors(f.from, f.target, pan)
    camera.position.copy(direction).multiplyScalar(30).add(controls.target)
    camera.zoom = 1 / span
    camera.updateProjectionMatrix()
    dirty = true
    if (q === 1) flight = null
  }
}
const ghost = new T.MeshStandardMaterial({
  color: 0x6984ab,
  transparent: true,
  depthWrite: false,
  opacity: 0.17,
  roughness: 0.54,
})
const dim = faded
function draw() {
  const nearFocus = !!deep || !!isolated || !!focusPart
  focusLight(
    nearFocus ? controls.target : vec(0, 0.54, 0),
    nearFocus ? Math.max(w / h, 1) / camera.zoom : 7,
    look().y,
  )
  // Shadow cards are a ground-plane cue, never a translucent undertray.
  for (const shadow of floor) shadow.visible = !deep && !isolated && !fitting && look().y > 0
  finish(() => overlay(renderer, scene, camera, !!deep || (!!selected && !isolated)))
}
function context() {
  const first = path[0].model
  for (const p of parts.values()) {
    p.group.visible = !p.hidden && !hideReplaced(first, selected, p)
    p.group.traverse((m) => {
      if (m.isMesh) layer(m, path.length === 1 ? faded : far)
    })
  }
  for (let i = 0; i < path.length - 1; i++) {
    const { model } = path[i]
    const next = path[i + 1].from
    for (const p of model.items.values()) {
      p.group.visible = p !== next
      p.group.traverse((m) => {
        if (m.isMesh) layer(m, i === path.length - 2 ? near : far)
      })
    }
  }
  shadeAssembly(deep, inspecting, near, mode === 'xray')
}
const cache = new Map()
function accent(m, preview) {
  const key = preview ? 'preview' + m.uuid : m.uuid
  if (!cache.has(key)) {
    const high = m.clone()
    high.color.lerp(new T.Color(0x227bff), preview ? 0.14 : 0.29)
    high.emissive.setHex(0x065aff)
    high.emissiveIntensity = preview ? 0.045 : 0.2
    high.opacity = m.name?.endsWith('glass') ? m.opacity : 1
    high.transparent = true
    high.forceSinglePass = true
    high.depthWrite = true
    cache.set(key, high)
  }
  return cache.get(key)
}
function refresh() {
  if (deep) return
  for (const p of parts.values()) {
    const related = fitting && (p === selected || selected.links.includes(p.id))
    p.group.visible = isolated ? p === selected : related || !p.hidden
    p.group.traverse((o) => {
      if (!o.isMesh) return
      const m = o.userData.mat
      const xr = mode === 'xray' && (p.cat <= 2 || p.id.startsWith('tyre'))
      o.material =
        (hover === p || selected === p) && !isolated
          ? accent(m, p !== selected)
          : isolated || related
            ? m
            : selected
              ? dim
              : xr
                ? ghost
                : m
      o.renderOrder = p === selected && !isolated ? 3 : p === hover && !isolated ? 2 : 0
      o.layers.set(o.material === dim ? 1 : 0)
      o.castShadow = o.material.opacity === 1
    })
  }
  for (const m of floor) m.visible = !isolated && !fitting
  renderer.shadowMap.needsUpdate = dirty = true
}
function hoverPart(p, e) {
  if (deep) outline(e && inspecting && p !== inspecting ? null : p)
  else if ((e && selected ? null : p) !== hover) {
    hover = e && selected ? null : p
    refresh()
  }
  $('tip').hidden = !p || !e || down !== null || isolated || (!!selected && !deep)
  if (!$('tip').hidden) {
    $('tip').textContent =
      p.name +
      (p.next?.type === 'roll'
        ? '  ·  Open layers'
        : (deep ? p.next : detailFor(p.id, parts))
          ? '  ·  Click to explore'
          : '')
    $('tip').style.left = Math.max(95, Math.min(w - 95, e.clientX)) + 'px'
    $('tip').style.top = (e.clientY > h - 60 ? e.clientY - 42 : e.clientY + 18) + 'px'
  }
  canvas.style.cursor = down ? 'grabbing' : p && !isolated ? 'pointer' : 'grab'
}
function pick(e) {
  pointer.set((2 * e.clientX) / w - 1, 1 - (2 * e.clientY) / h)
  ray.setFromCamera(pointer, camera)
  if (deep) {
    const hits = ray
      .intersectObjects(
        [...deep.items.values()].filter((p) => p.group.visible).map((p) => p.group),
        true,
      )
      .filter((h) => h.object.visible)
    return (hits.find((h) => h.object.layers.mask === 1) || hits[0])?.object.userData.item || null
  }
  const hits = ray.intersectObject(car, true).filter((hit) => hit.object.parent.visible)
  return (
    (hits.find((hit) => hit.object.material !== ghost && hit.object.material !== dim) || hits[0])?.object
      .userData.part || null
  )
}
let deep = null,
  path = [],
  returnView = null,
  inspecting = null,
  highlight = null
const viewState = () => ({
  t,
  mode,
  dir: look(),
  target: controls.target.clone(),
  distance: 1 / camera.zoom,
  locked,
  w,
  h,
  view: $('view').querySelector('span').textContent,
})
function clearDetail() {
  if (!deep) return
  outline(null)
  for (const e of path) e.model.dispose()
  focusPart = inspecting = deep = null
  flight = null
  $('tip').hidden = true
}
function exitDetail(keep = false) {
  if (!deep) return
  stop()
  clearDetail()
  car.visible = true
  path = []
  document.body.classList.remove('deep')
  $('guideLabel').textContent = 'Labels'
  $('trail')?.remove()
  mode = returnView.mode
  setLocked(returnView.locked)
  $('view').querySelector('span').textContent = returnView.view
  arrange(returnView.t)
  if (!keep) fly(returnView.target, returnView.distance, returnView.dir)
  buttons()
}
function previousLevel(index = path.length - 2, keep = false) {
  if (index < 0) {
    exitDetail(keep)
    isolated = returnView.isolated
    select(selected, true)
    if (keep) {
      flight = focusPart = null
      setLocked(true)
      return
    }
    if (w === returnView.w && h === returnView.h && !returnView.transition) {
      flight = null
      fly(returnView.target, returnView.distance, returnView.dir)
      focusPart = returnView.focus
    }
    return
  }
  outline(null)
  for (const e of path.splice(index + 1)) e.model.dispose()
  showDetail(path[index], keep)
}
function enterDetail(config, source = inspecting) {
  if (!deep) {
    stop()
    restoreSpread()
    hoverPart(null)
    returnView = { ...viewState(), mode, isolated, focus: focusPart, transition: !!flight || fitting }
    isolated = fitting = false
    car.visible = true
    document.body.classList.add('deep')
    $('guideLabel').textContent = 'Guides'
  } else path.at(-1).saved = { ...viewState(), piece: inspecting?.id, scroll: panel.scrollTop }
  const entry = { config, model: buildDetail(config), from: source || selected }
  locate(entry.model, entry.from, deep)
  path.push(entry)
  showDetail(entry)
}
function showDetail(entry, keep = false) {
  stop()
  rotation(false)
  outline(null)
  $('tip').hidden = true
  inspecting = null
  deep = entry.model
  mode = entry.saved?.mode ?? (deep.spread ? 'exploded' : 'assembled')
  buttons()
  entry.short = deep.short
  if (!deep.root.parent) scene.add(deep.root)
  context()
  floor.forEach((m) => (m.visible = false))
  focusPart = flight = null
  const saved = entry.saved
  setLocked(saved?.locked ?? false)
  if (!keep && saved) $('view').querySelector('span').textContent = saved.view
  const trail = document.createElement('div')
  trail.id = 'trail'
  trail.innerHTML =
    '<button data-index="-1" aria-label="Return to car" data-ico="Box"></button>' +
    path
      .map(
        ({ short }, i) =>
          '<i data-ico="ChevronRight"></i><button data-index="' +
          i +
          '" class="' +
          (i === path.length - 1 ? 'active' : '') +
          '">' +
          short +
          '</button>',
      )
      .join('')

  for (const el of trail.querySelectorAll('button')) el.onclick = () => previousLevel(+el.dataset.index)
  const group = ['group', 'module'].includes(entry.config.type)
  const rows = [...deep.items.values()]
  const link = (p) =>
    '<button class="link piece" data-piece="' +
    p.id +
    '">' +
    p.name +
    '<i data-ico="' +
    (p.next ? 'ChevronRight' : materialFor(p) ? 'Layers' : 'ScanSearch') +
    '"></i></button>'
  const grid = group
    ? '<h3>' +
      (entry.config.type === 'group' ? 'Choose a cell' : 'Choose a group') +
      '</h3><div class="numberGrid">' +
      rows
        .filter((p) => p.next)
        .map(
          (p) =>
            '<button data-piece="' + p.id + '" aria-label="' + p.name + '">' + p.name.slice(-2) + '</button>',
        )
        .join('') +
      '</div>'
    : ''
  const motor = deep.config.type === 'motor'
  const fan = deep.config.part?.id === 'fan'
  const brake = deep.short === 'Brake'
  const runLabel = brake ? 'Spin hub' : fan ? 'Spin fan' : motor ? 'Spin rotor' : 'Run drive'
  deep.running = false
  panel.innerHTML =
    '<div class="row"><button id="back" class="back" data-ico="ArrowLeft">' +
    (path.at(-2)?.short || 'Back to car') +
    '</button><button class="icon" id="dismiss" data-ico="X" aria-label="Close"></button></div>' +
    '<h2>' +
    deep.title +
    '</h2><div class="meta"><span class="eyebrow">' +
    deep.meta +
    '</span> · Study</div>' +
    '<p>' +
    deep.text +
    '</p>' +
    (deep.advance
      ? '<div class="drive"><button id="drive" class="solid" data-ico="Play">' +
        runLabel +
        '</button><output id="turns">' +
        (brake || motor || fan ? '0 turns' : '0 in / 0 out') +
        '</output></div>'
      : '') +
    '<div class="row"><h3>Components</h3><button class="fit-action" id="refit" data-ico="Focus">Fit view</button></div>' +
    '<div id="inspect" hidden></div>' +
    (group
      ? ''
      : rows
          .filter((p) => p.next)
          .map(link)
          .join('')) +
    grid +
    rows
      .filter((p) => !p.next)
      .map(link)
      .join('') +
    reference(deep.refs)
  panel.querySelector('h2').before(trail)
  openPanel()
  trail.scrollLeft = trail.scrollWidth
  if (deep.advance)
    $('drive').onclick = () => {
      deep.running = !deep.running
      if (deep.running) {
        // A quick click can arrive before the first explosion frame (t=0).
        // Cancel the pending spread as well as any motion in progress.
        stop()
        deep.engaging = t > 0
        if (deep.engaging) animateTo(0, 0.7)
        else if (mode !== 'xray') {
          mode = 'assembled'
          buttons()
        }
      } else if (deep.engaging) {
        stop()
        deep.engaging = false
      }
      $('drive').replaceChildren(icon(deep.running ? 'Pause' : 'Play'), deep.running ? 'Pause' : runLabel)
    }
  $('back').onclick = () => previousLevel()
  $('refit').onclick = () => {
    inspect(null)
    setLocked(false)
  }
  for (const el of panel.querySelectorAll('[data-piece]')) {
    const p = deep.items.get(el.dataset.piece)
    el.onpointerenter = () => outline(p)
    el.onpointerleave = () => outline(null)
    el.onclick = () => chooseDetail(p)
  }
  syncView()
  const dir =
    !keep &&
    !saved &&
    /^(console|wheel|dash|bench|seatL|seatR|valance|frontShield|rearShield)$/.test(deep.config.part?.id)
      ? deep.dir
      : look()
  // Keep the same bearing and focal plane as we cross assembly boundaries.
  // The fit button and the projection menu are explicit camera actions.
  const [aim, distance] = framing(dir)
  if (keep) {
    arrange(saved?.t ?? 0)
    setLocked(true)
    // Put the orbit pivot at the depth of the selected part, retaining
    // the exact screen coordinates under the cursor.
    const shift = dir.clone().multiplyScalar(aim.clone().sub(controls.target).dot(dir))
    controls.target.add(shift)
    camera.position.add(shift)
  } else if (saved) {
    arrange(saved.t)
    if (saved.piece) inspect(deep.items.get(saved.piece))
    else if (saved.w === w && saved.h === h) fly(saved.target, saved.distance, saved.dir)
    else fit()
  } else {
    arrange(0)
    if (deep.spread) animateTo(deep.spread, 0.74)
    fly(aim, distance, dir)
  }
  panel.scrollTop = saved?.scroll ?? 0
  controls.update()
}
function outline(p) {
  if (p === highlight) return
  if (highlight) {
    highlight.group.traverse((m) => {
      const prev = m.userData.base
      if (prev) {
        m.material.dispose()
        if (m.userData.wasGhost) m.layers.set(1)
        m.material = prev
        delete m.userData.base
      }
    })
    panel.querySelector('[data-piece="' + highlight.id + '"]')?.classList.remove('over')
  }
  highlight = p
  if (p) {
    panel.querySelector('[data-piece="' + p.id + '"]')?.classList.add('over')
    p.group.traverse((m) => {
      if (!m.isMesh) return
      m.userData.base = m.material
      m.userData.wasGhost = m.layers.mask === 2
      m.layers.set(0)
      m.material = m.userData.finish.material.clone()
      m.material.color.lerp(new T.Color(0x1968f4), 0.52)
      m.material.emissive.setHex(0x0934aa)
      m.material.emissiveIntensity = 0.48
    })
  }
  dirty = true
}
function chooseDetail(p) {
  if (p?.next) return enterDetail(p.next, p)
  inspect(p === inspecting ? null : p)
}
function inspect(p) {
  stop()
  outline(null)
  inspecting = p
  const div = $('inspect')
  div.hidden = !p
  div.innerHTML = p
    ? '<div class="row"><strong>' +
      p.name +
      '</strong><button id="done" class="icon" data-ico="X" aria-label="Show assembly"></button></div>' +
      p.description
    : ''
  if (p) {
    const material = materialFor(p)
    if (material) {
      div.insertAdjacentHTML(
        'beforeend',
        '<button id="material" data-ico="Layers">' +
          material.label +
          '<i data-ico="ChevronRight"></i></button>',
      )
      $('material').onclick = () => enterDetail(material)
    }
    initIcons(div)
    $('done').onclick = () => inspect(null)
    panel.scrollTop = 0
  }
  panel
    .querySelectorAll('[data-piece]')
    .forEach((b) => b.classList.toggle('inspecting', b.dataset.piece === p?.id))
  shadeAssembly(deep, p, near, mode === 'xray')
  deep.arrange(t)
  renderer.shadowMap.needsUpdate = dirty = true
  syncView()
  if (p) focus(p)
  else fit()
}

function closePanel() {
  exitDetail()
  if (panel.hidden) return
  selected = hover = null
  history = []
  isolated = false
  fitting = false
  restoreSpread()
  stop()
  panel.hidden = true
  syncView()
  refresh()
  fit()
}
function openPanel() {
  panel.insertAdjacentHTML('afterbegin', '<div class="grip" title="Drag to resize"></div>')
  panel.onscroll = () => {
    panel.querySelector('.grip').style.transform = 'translateY(' + panel.scrollTop + 'px)'
  }
  panel.hidden = false
  panel.scrollTop = 0
  initIcons(panel)
  syncView()
  refresh()
  $('dismiss').onclick = closePanel
}
function select(p, back = false) {
  if (!p) return
  stop()
  hoverPart(null)
  rotation(false)
  if (selected && !back && selected !== p) history.push(selected)
  const first = panel.hidden || fitting || focusPart
  restoreSpread()
  fitting = false
  selected = p
  p.hidden = false
  panel.innerHTML =
    '<div class="row"><button id="back" class="back" data-ico="ArrowLeft">' +
    (history.length ? 'Back' : 'All parts') +
    '</button><button id="dismiss" class="icon" data-ico="X" aria-label="Close"></button></div>' +
    '<h2>' +
    p.name +
    '</h2><div class="meta"><span class="eyebrow">' +
    categories[p.cat] +
    '</span> · ' +
    (p.source === 'mesh' ? 'Surface model' : 'Illustrative') +
    '</div><p>' +
    p.description +
    '</p>' +
    evidence(p) +
    '<div class="detail-buttons"><button id="isolate" class="solid" data-ico="ScanSearch">' +
    (isolated ? 'Show all' : 'Isolate') +
    '</button><button id="focus" data-ico="Focus">Focus</button><button id="hide" data-ico="EyeOff">Hide</button></div><div class="row"><h3>Related parts</h3><button class="fit-action" id="together" data-ico="Layers">See how they fit</button></div>' +
    p.links
      .map(
        (k) =>
          '<button class="link" data-link="' +
          k +
          '">' +
          parts.get(k).name +
          '<i data-ico="ChevronRight"></i></button>',
      )
      .join('')
  const detail = detailFor(p.id, parts)
  if (detail) {
    panel
      .querySelector('.detail-buttons')
      .insertAdjacentHTML(
        'beforebegin',
        '<button class="explore" id="inside" data-ico="Layers">' +
          detail.label +
          '<i data-ico="ChevronRight"></i></button>',
      )
    $('inside').onclick = () => enterDetail(detail)
  }
  panel.insertAdjacentHTML('beforeend', partSource(p))
  openPanel()
  $('back').onclick = goBack
  $('together').onclick = () => {
    stop()
    isolated = false
    fitting = true
    savedSpread = { t, mode }
    panel.querySelector('.detail-buttons').innerHTML =
      '<button class="solid" id="assemble">Pause fit</button><button id="return">Full car</button>'
    $('together').remove()
    $('return').onclick = () => select(p, true)
    $('assemble').onclick = () => (fitMotion ? stop() : assemble())
    function assemble() {
      mode = 'exploded'
      buttons()
      arrange(1)
      refresh()
      syncView()
      fit()
      $('assemble').textContent = 'Pause fit'
      fitMotion = { age: 0, start: 1 }
    }
    assemble()
  }
  for (const el of panel.querySelectorAll('[data-link]')) {
    el.onpointerenter = () => {
      if (!isolated) hoverPart(parts.get(el.dataset.link))
    }
    el.onpointerleave = () => hoverPart(null)
  }
  $('focus').onclick = () => focus(p)
  $('isolate').onclick = () => {
    isolated = !isolated
    select(p, true)
    if (!isolated) fit()
  }
  $('hide').onclick = () => {
    p.hidden = true
    closePanel()
  }
  for (const el of panel.querySelectorAll('[data-link]'))
    el.onclick = () => select(parts.get(el.dataset.link))
  if (isolated) focus(p, inspectionAngle(p.id))
  else if (first || back || history.length) {
    if (!locked || focusPart || back) fit()
  }
}
function goBack() {
  if (deep) return inspecting ? inspect(null) : previousLevel()
  if (selected) {
    if (history.length) select(history.pop(), true)
    else list()
  } else closePanel()
}
function list() {
  exitDetail()
  restoreSpread()
  const refit = panel.hidden || selected
  stop()
  history = []
  selected = hover = null
  isolated = fitting = false
  panel.innerHTML =
    '<div class="row"><h2>Parts <span class="eyebrow">' +
    parts.size +
    '</span></h2><button class="icon" data-ico="X" id="dismiss" aria-label="Close"></button></div><label class="search"><i data-ico="Search"></i><input type="search" placeholder="Search parts or catalogue numbers" aria-label="Search parts"></label><div id="results"></div><button id="restore" data-ico="Eye">Show all parts</button>'
  $('results').insertAdjacentHTML(
    'beforebegin',
    '<div class="shortcuts">' +
      [
        ['pack', 'Battery'],
        ['rearMotor', 'Motor'],
        ['rotorfl', 'Brake'],
        ['rearGear', 'Gears'],
        ['console', 'Console'],
      ]
        .map(([id, name]) => '<button data-inside="' + id + '" data-ico="Layers">' + name + '</button>')
        .join('') +
      '</div>',
  )
  for (const b of panel.querySelectorAll('[data-inside]'))
    b.onclick = () => {
      const id = b.dataset.inside
      select(parts.get(id))
      enterDetail(detailFor(id, parts))
    }
  $('results').insertAdjacentHTML(
    'beforebegin',
    '<button id="detailFilter" aria-pressed="' +
      detailedOnly +
      '" data-ico="ScanSearch">Only parts with a deeper view</button>',
  )
  $('detailFilter').onclick = () => {
    detailedOnly = !detailedOnly
    $('detailFilter').setAttribute('aria-pressed', detailedOnly)
    results()
  }
  const input = panel.querySelector('input')
  input.value = query
  input.oninput = () => {
    query = input.value
    results()
  }
  $('restore').onclick = () => {
    parts.forEach((p) => (p.hidden = false))
    results()
    refresh()
  }
  openPanel()
  results()
  if (refit) fit()
}
function results() {
  const root = $('results'),
    scroll = root.scrollTop
  const q = query
    .toLowerCase()
    .trim()
    .replace('tire', 'tyre')
    .replace('center', 'centre')
    .replace('hood', 'bonnet')
    .replace('brake rotor', 'disc')
  const all = [...parts.values()]
  const eye = (off, title) =>
    '<button class="icon ' +
    (off ? 'off' : '') +
    '" data-ico="' +
    (off ? 'EyeOff' : 'Eye') +
    '" aria-label="' +
    (off ? 'Show ' : 'Hide ') +
    title +
    '"></button>'
  root.innerHTML =
    categories
      .map((cat, i) => {
        const rows = all.filter(
          (p) =>
            p.cat === i &&
            (!detailedOnly || detailFor(p.id, parts)) &&
            (
              p.name +
              ' ' +
              cat +
              ' ' +
              p.id +
              ' ' +
              partNumbers(p.id) +
              (p.id.startsWith('rim')
                ? ' arachnid'
                : p.id === 'pack'
                  ? ' battery cells module pack cell 2170 electrodes group'
                  : p.id.endsWith('Motor')
                    ? ' stator rotor bearings windings'
                    : p.id.endsWith('Gear')
                      ? ' gear gearbox transmission differential'
                      : p.id.startsWith('rotor')
                        ? ' brake disc'
                        : '')
            )
              .toLowerCase()
              .includes(q),
        )
        if (!rows.length) return ''
        const open = q || openGroups.has(i),
          off = rows.every((p) => p.hidden)
        return (
          '<div class="row group ' +
          (open ? 'expanded' : '') +
          '" data-cat="' +
          i +
          '"><button data-ico="ChevronRight">' +
          cat +
          '<b>' +
          rows.length +
          '</b></button>' +
          eye(off, cat) +
          '</div>' +
          (open
            ? rows
                .map(
                  (p) =>
                    '<div class="row item" data-id="' +
                    p.id +
                    '"><button class="' +
                    (p.hidden ? 'off' : '') +
                    '">' +
                    p.name +
                    (detailFor(p.id, parts) ? '<i title="Explore components" data-ico="Layers"></i>' : '') +
                    '</button>' +
                    eye(p.hidden, p.name) +
                    '</div>',
                )
                .join('')
            : '')
        )
      })
      .join('') || '<p>No matching parts</p>'
  initIcons(root)
  root.scrollTop = scroll
  $('restore').hidden = !all.some((p) => p.hidden)
  root.querySelectorAll('.row').forEach((el) => {
    const i = Number(el.dataset.cat),
      p = parts.get(el.dataset.id)
    el.firstElementChild.onclick = () => {
      if (p) return select(p)
      if (query) {
        query = ''
        panel.querySelector('input').value = ''
        openGroups.add(i)
      } else if (openGroups.has(i)) openGroups.delete(i)
      else openGroups.add(i)
      results()
    }
    el.lastElementChild.onclick = () => {
      if (p) p.hidden = !p.hidden
      else {
        const group = all.filter((x) => x.cat === i),
          hide = group.some((x) => !x.hidden)
        group.forEach((x) => (x.hidden = hide))
      }
      hoverPart(null)
      refresh()
      results()
    }
    if (p) {
      el.onpointerenter = () => {
        if (!p.hidden) hoverPart(p)
      }
      el.onpointerleave = () => hoverPart(null)
    }
  })
  syncView()
}
function rotation(value) {
  controls.autoRotate = value
  $('orbit').classList.toggle('active', value)
  $('orbit').setAttribute('aria-pressed', value)
  dirty = true
}
function setLabels(value) {
  showLabels = value
  $('toggle').setAttribute('aria-pressed', value)
  dirty = true
}
function setView(name) {
  $('view').querySelector('span').textContent = name
  $('views').hidden = true
  rotation(false)
  if (!deep && panel.hidden && !t && name !== 'Three-quarter') {
    focusPart = null
    fly(...portrait(presets[name]), presets[name])
  } else fit(deep && name === 'Three-quarter' ? deep.dir : presets[name])
}
function changeMode(key) {
  if (deep) {
    stop()
    outline(null)
    mode = key
    if (inspecting) {
      inspect(null)
      flight = null
    }
    shadeAssembly(deep, null, near, mode === 'xray')
    if (key !== 'xray') animateTo(key === 'assembled' ? 0 : deep.spread || 1, 0.86)
    renderer.shadowMap.needsUpdate = dirty = true
    buttons()
    return
  }
  if (mode === key && mode === 'exploded' && panel.hidden) return
  if (key === 'xray') {
    mode = key
    stop()
    hoverPart(null)
    refresh()
    buttons()
    return
  }
  const reassembling = mode === 'assembled'
  stop()
  closePanel()
  rotation(false)
  mode = key
  hoverPart(null)
  if (key === 'exploded' && !locked && !t) fit()
  if (key === 'exploded') animateTo(!reassembling && t > 0.04 ? t : lastSpread, 0.85)
  else {
    if (!reassembling && t > 0.06) lastSpread = t
    animateTo(0, 0.84)
  }
  focusPart = null
  refresh()
  buttons()
}
function reset() {
  hoverPart(null)
  stop()
  closePanel()
  rotation(false)
  setLocked(false)
  setLabels(true)
  if (document.body.classList.contains('studio')) $('studio').click()
  query = ''
  detailedOnly = false
  panel.style.removeProperty('--sheet')
  panel.style.removeProperty('--inspector')
  syncView()
  openGroups.clear()
  parts.forEach((p) => (p.hidden = false))
  mode = 'assembled'
  lastSpread = defaultSpread
  arrange(0)
  setView('Three-quarter')
  refresh()
  buttons()
}
function start() {
  $('about').querySelector('.refs').innerHTML = [
    ...refs,
    ...Object.values(sources).filter(([, url]) => !refs.some((r) => r[1] === url)),
  ]
    .map(([n, href]) => '<a href="' + href + '">' + n + '</a>')
    .join('')
  document.querySelectorAll('a').forEach((a) => {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  })
  $('studio').onclick = () => {
    const active = document.body.classList.toggle('studio')
    $('studio').setAttribute('aria-pressed', active)
    scene.environmentIntensity = active ? 0.48 : 0.72
    renderer.toneMappingExposure = active ? 1.06 : 0.95
    dirty = true
  }
  $('info').onclick = () => $('about').showModal()
  $('close').onclick = () => $('about').close()
  $('full').onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
  if (!document.fullscreenEnabled) $('full').hidden = true
  document.onfullscreenchange = () =>
    $('full').replaceChildren(icon(document.fullscreenElement ? 'Minimize' : 'Maximize'))
  $('parts').onclick = () => (panel.hidden || selected ? list() : closePanel())
  $('toggle').onclick = () => setLabels(!showLabels)
  $('reset').onclick = reset
  $('play').onclick = play
  $('refitMobile').onclick = () => $('fit').click()
  setLocked(false)
  $('fit').onclick = () => {
    setLocked(false)
    if (deep) inspect(null)
    else fit()
  }
  $('orbit').onclick = () => rotation(!controls.autoRotate)
  for (const key of ['plus', 'minus'])
    $(key).onclick = () => {
      setLocked(true)
      fly(
        controls.target.clone(),
        T.MathUtils.clamp(
          (1 / camera.zoom) * (key === 'plus' ? 0.77 : 1.3),
          1 / controls.maxZoom,
          1 / controls.minZoom,
        ),
      )
    }
  for (const key of ['assembled', 'exploded', 'xray']) $(key).onclick = () => changeMode(key)
  $('amount').oninput = (e) => {
    stop()
    // The first slider input freezes the current projection, even mid-flight.
    flight = null
    if (deep) deep.engaging = false
    const v = Number(e.target.value) / 100
    if (mode !== 'xray') mode = v ? 'exploded' : 'assembled'
    if (!deep && v > 0.05) lastSpread = v
    moveTo(v)
    buttons()
  }
  for (const name in presets) {
    const btn = document.createElement('button')
    btn.textContent = name
    btn.onclick = () => setView(name)
    $('views').append(btn)
  }
  $('view').onclick = () => ($('views').hidden = !$('views').hidden)
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.view-wrap')) $('views').hidden = true
  })
  document.addEventListener('keydown', (e) => {
    if ($('about').open || (e.target.tagName === 'INPUT' && e.key !== 'Escape')) return
    if (e.key === 'Escape') {
      if (!$('views').hidden) $('views').hidden = true
      else goBack()
    }
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
      e.preventDefault()
      play()
    }
  })
  controls.addEventListener('start', () => {
    flight = null
    rotation(false)
    hoverPart(null)
  })
  let zoomAnchor = null
  canvas.onpointerdown = (e) => {
    zoomAnchor = null
    drag = !!down
    down = [e.clientX, e.clientY]
    hoverPart(null)
  }
  canvas.onpointermove = (e) => {
    if (down) {
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) drag = true
      return
    }
    // A trackpad can send pointer moves at the same spot while scrolling.
    if (zoomAnchor) {
      if (Math.hypot(e.clientX - zoomAnchor[0], e.clientY - zoomAnchor[1]) < 4) return
      zoomAnchor = null
    }
    if (e.pointerType === 'mouse' && !playing && !flight && !motion && !controls.autoRotate)
      hoverPart(pick(e), e)
  }
  canvas.onpointerup = (e) => {
    const click = down && !drag && e.button === 0
    down = null
    hoverPart(null)
    if (!click) return
    const p = pick(e)
    if (deep) {
      if (p || inspecting) chooseDetail(p)
      else {
        // Ghosted neighbours are live targets in the same scene.
        for (let i = path.length - 2; i >= 0; i--) {
          if (!path[i].model.root.visible) continue
          const targets = [...path[i].model.items.values()].filter((q) => q.group.visible)
          const q = ray.intersectObjects(
            targets.map((q) => q.group),
            true,
          )[0]?.object.userData.item
          if (q) {
            previousLevel(i, true)
            chooseDetail(q)
            return
          }
        }
        const other = ray.intersectObject(car, true).find((h) => h.object.parent.visible)?.object
          .userData.part
        if (other && car.visible) {
          exitDetail(true)
          select(other)
          focus(other)
        } else previousLevel()
      }
      return
    }
    if (!p) closePanel()
    else if (p === selected && detailFor(p.id, parts) && !fitting) enterDetail(detailFor(p.id, parts))
    else if (!isolated && !fitting) select(p)
  }
  canvas.onpointercancel = () => {
    down = null
    hoverPart(null)
  }
  canvas.onpointerleave = () => hoverPart(null)
  canvas.ondblclick = (e) => {
    if (deep) return
    const p = pick(e)
    if (p) {
      isolated = true
      select(p, true)
    }
  }
  window.addEventListener('resize', resizeView)
  // OrbitControls handles zoom. No hit testing or assembly changes on zoom.
  canvas.addEventListener(
    'wheel',
    (e) => {
      setLocked(true)
      zoomAnchor = [e.clientX, e.clientY]
    },
    { passive: true },
  )
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button === 2) setLocked(true)
  })
  panel.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('.grip')
    if (!grip) return
    e.preventDefault()
    grip.setPointerCapture(e.pointerId)
    const r = panel.getBoundingClientRect(),
      x = e.clientX,
      y = e.clientY
    grip.onpointermove = (ev) => {
      if (!grip.hasPointerCapture(ev.pointerId)) return
      if (grip.offsetWidth > grip.offsetHeight)
        panel.style.setProperty('--sheet', r.height + y - ev.clientY + 'px')
      else panel.style.setProperty('--inspector', r.width + x - ev.clientX + 'px')
      resizeView()
    }
    grip.onlostpointercapture = () => (grip.onpointermove = null)
  })
  buttons()
  makeLabels()
}
const marks = [
  ['hood', 'Bonnet', [-0.32, 0.99, -1.77], -0.34, -0.21],
  ['bumper', 'Front fascia', [-0.39, 0.5, -2.32], -0.41, 0.042],
  ['rimfl', '21″ Arachnid', [-0.951, 0.356, -1.503], -0.217, 0.32],
  ['roof', 'Glass roof', [-0.11, 1.602, 0.3], 0.24, -0.343],
  ['rlDoorl', 'Rear door', [-0.935, 0.816, 0.727], 0.395, -0.143],
  ['pack', 'Battery pack', [-0.622, 0.292, 0.213], 0.31, 0.266],
  ['hatch', 'Liftgate', [-0.34, 0.868, 2.245], 0.33, -0.2],
  ['rear', 'Rear fascia', [0.446, 0.647, 2.31], 0.41, 0.08],
  ['frontShield', 'Front aero shield', [-0.18, 0.16, -1.68], -0.32, -0.17],
  ['rearShield', 'Rear aero shield', [0.14, 0.17, 1.52], 0.32, 0.16],
  ['ski', 'Centre ski', [0, 0.151, -0.04], -0.36, 0.12],
]
const annotations = []
function makeLabels() {
  const svg = (tag) => document.createElementNS('http://www.w3.org/2000/svg', tag)
  marks.forEach(([id, name, point, x, y], i) => {
    const el = document.createElement('button'),
      path = svg('path'),
      dot = svg('circle'),
      p = parts.get(id)
    el.className = 'tag'
    el.innerHTML = '<span>' + String(i + 1).padStart(2, '0') + '</span>' + name
    if (id === 'pack') {
      el.title = 'Explore the battery, from pack to electrode'
      el.append(icon('Layers'))
    }
    dot.setAttribute('r', '4.2')
    $('lines').append(path, dot)
    $('labels').append(el)
    el.onclick = () => select(annotations[i].p)
    el.onpointerenter = () => hoverPart(annotations[i].p)
    el.onpointerleave = () => hoverPart(null)
    annotations.push({ p, el, path, dot, point: vec(...point), x, y })
  })
}
function labels() {
  const mobile = w <= 650
  const bound = Math.min(w, h * 1.58)
  const dir = look(),
    other = dir.x > 0,
    vertical = Math.abs(dir.y) > 0.76
  const below = dir.y < -0.28,
    end = Math.abs(dir.x) < 0.32 && !vertical
  const rear = dir.z > 0.36 && !vertical
  const measured = dimensions(
    $('dimensions'),
    camera,
    dir,
    w,
    h,
    showLabels &&
      !deep &&
      !t &&
      !flight &&
      panel.hidden &&
      !controls.autoRotate &&
      mode === 'assembled' &&
      ![...parts.values()].some((p) => p.hidden),
  )
  const clear =
    !measured &&
    showLabels &&
    panel.hidden &&
    mode !== 'xray' &&
    !controls.autoRotate &&
    h >= 520 &&
    camera.zoom * h < Math.min(w / (end ? 2.45 : 4.45), h / 1.99)
  const tools = $('tools').getBoundingClientRect()
  const top = Math.max(101, document.querySelector('nav').getBoundingClientRect().bottom + 25)
  const bottom = mobile ? tools.top - 25 : h - 119
  const placed = []
  annotations.forEach(({ el, path, dot, point, x, y }, i) => {
    const mark = annotations[i]
    if (i === 2 || i === 4)
      mark.p = parts.get((i === 2 ? (rear ? 'rimr' : 'rimf') : 'rlDoor') + (other ? 'r' : 'l'))
    const p = mark.p
    const a = point.clone()
    if (other) a.x *= -1
    if (end && i === 0) a.x = 0.32
    if (end && i === 1) a.x = -0.39
    if (i === 2 && rear) a.set(a.x, 0.363, 1.387)
    a.add(p.group.position).project(camera)
    const px = ((a.x + 1) * w) / 2,
      py = ((1 - a.y) * h) / 2
    const enabled = [
      !below && !rear,
      !below && !rear && !mobile,
      !below && !end && !vertical,
      !below && !end,
      !below && !end && !vertical && !mobile,
      t > 0.19 && !vertical && !below,
      rear && !below,
      rear && !below && !mobile,
      below,
      below,
      below,
    ]
    const hide = () => {
      el.hidden = true
      path.style.display = dot.style.display = 'none'
    }
    if (
      !clear ||
      !enabled[i] ||
      !p.group.visible ||
      Math.abs(a.x) > 0.98 ||
      Math.abs(a.y) > 0.93 ||
      Math.abs(a.z) > 1
    )
      return hide()
    el.hidden = false
    if (mobile && !below) {
      x = [-0.31, 0, -0.29, 0.24, 0, 0.28, 0.31, 0][i]
      y = [-0.345, 0, 0.36, -0.38, 0, 0.315, -0.345, 0][i]
    }
    if (rear && (i === 2 || i === 3 || i === 4)) x *= -1
    if (other) x *= -1
    if (end) x = (i === 0 || i === 6 ? -1 : 1) * 0.33
    if (vertical || below) {
      x = ([0, 8, 10].includes(i) ? -1 : 1) * (mobile ? 0.32 : 0.31)
      if (!below && i === 1) x = 0.31
      if (!below && i === 3) x = -0.32
      y = T.MathUtils.clamp(-a.y * 0.51, -0.32, 0.32)
    }
    const half = el.offsetWidth / 2
    const ty0 = T.MathUtils.clamp(h / 2 + y * (mobile ? bound : h), top, bottom)
    let tx,
      ty,
      found = false
    const gap = mobile ? 33 : 41
    // Try nearby rows in the same column before dropping a label.
    for (const delta of [0, -1, 1, -2, 2, -3, 3]) {
      ty = ty0 + delta * gap
      if (ty < top || ty > bottom) continue
      const right = !mobile && ty > tools.top - 24 && ty < tools.bottom + 24 ? tools.left : w
      tx = T.MathUtils.clamp(w / 2 + x * bound, half + 12, right - half - 12)
      if (placed.some((m) => Math.abs(tx - m.tx) < half + m.half + 8 && Math.abs(ty - m.ty) < gap)) continue
      found = true
      placed.push({ tx, ty, half })
      break
    }
    if (!found) return hide()
    path.style.display = dot.style.display = ''
    el.style.left = tx + 'px'
    el.style.top = ty + 'px'
    el.classList.toggle('over', hover === p)
    const endX = tx + (px < tx ? -1 : 1) * half * 0.86
    const bend = endX + (px - endX) * 0.38
    path.setAttribute('d', 'M' + px + ',' + py + 'L' + bend + ',' + ty + 'H' + endX)
    dot.setAttribute('cx', px)
    dot.setAttribute('cy', py)
  })
}
