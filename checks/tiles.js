import { sectionModel } from '../src/sections.js'
import * as T from 'three'
import { buildCar, parts } from '../src/car.js'
import { positionOnPath } from '../src/travel.js'
import { light, shadows } from '../src/studio.js'
import { inspectionAngle } from '../src/inspection.js'
import { prepareBounds, frameFor } from '../src/framing.js'
window.ready = buildCar().then(() => {
  prepareBounds(parts)
  const rows = [...parts.values()].sort((a, b) => a.cat - b.cat || a.id.localeCompare(b.id))
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  document.body.append(renderer.domElement)
  renderer.setSize(1440, 1000)
  renderer.autoClear = false
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-0.6, 0.6, 0.5, -0.5, 0.001, 80)
  const focus = light(renderer, scene)
  window.renderPage = (start) => {
    document.querySelectorAll('div').forEach((d) => d.remove())
    renderer.clear()
    rows.slice(start, start + 30).forEach((p, j) => {
      const x = (j % 6) * 240,
        y = Math.floor(j / 6) * 200
      const label = document.createElement('div')
      label.style.left = x + 'px'
      label.style.top = y + 175 + 'px'
      label.textContent = p.name
      document.body.append(label)
      scene.add(p.group)
      const dir = inspectionAngle(p.id)
      const [target, span] = frameFor(new Map([[p.id, p]]), dir, { width: 209, height: 150 }, 200)
      camera.zoom = 1 / span
      camera.position.copy(target).addScaledVector(dir, 15)
      camera.lookAt(target)
      camera.updateProjectionMatrix()
      focus(target, span * 1.5, dir.y)
      renderer.shadowMap.needsUpdate = true
      renderer.setViewport(x, 810 - y, 240, 200)
      renderer.render(scene, camera)
      scene.remove(p.group)
    })
  }
  // Render directly from the same parts, without labels or inspector.
  // Reparenting is safe after all five inventory pages are complete.
  const floor = shadows(scene)
  floor.forEach((m) => (m.visible = false))
  window.photo = (name) => {
    document.querySelectorAll('div').forEach((d) => d.remove())
    renderer.setSize(1920, 1080)
    renderer.setViewport(0, 0, 1920, 1080)
    renderer.clear()
    const whole = ['bonnet', 'exterior', 'rear-view', 'exploded'].includes(name)
    const angle = {
      'rear-console': [-0.55, 0.94, -1],
      'front-console': [0.54, 1.3, -0.58],
      ports: [0.32, 0.03, 1],
      seat: [-0.76, 0.42, -1],
      controls: [-1, 0.19, -0.28],
      projectors: [-0.21, 0.32, -1],
      bonnet: [-0.24, 0.52, -1],
      exterior: [-0.86, 0.226, -0.77],
      'rear-view': [0.86, 0.29, 0.81],
      exploded: [-1, 0.53, -0.5],
      chassis: [-1, 0.66, -0.53],
      interior: [-0.76, 1.1, -0.42],
      console: [-0.88, 1.4, 0.88],
      harness: [-0.56, 0.63, -1],
      feed: [-0.28, -1, 0.14],
      frontCradle: [-0.52, 0.94, -1],
      crush: [-0.8, -0.62, -1],
      isolator: [-0.18, -1, 0.26],
      cradle: [-0.48, 0.94, -1],
      'rear-suspension': [0.38, 0.25, -1],
      'front-brake': [-1, 0.35, 0.61],
      'rear-brake': [1, 0.45, 0.67],
      hub: [-1, 0.45, 0.68],
      bearing: [-0.53, 0.66, 1],
      fan: [0.08, -1, 0.52],
      shutter: [-0.21, 1, -0.44],
      strut: [-0.64, 0.43, -1],
      stabiliser: [0.17, 0.76, 1],
      upper: [-0.74, 0.95, 0.12],
      pinch: [-1, 0.24, -0.49],
      tie: [0.22, 0.4, -1],
      gaiter: [0.4, 0.8, -1],
      links: [0, -1, -0.12],
      lateral: [0.07, 0.27, -1],
      compliance: [0.03, 1, -0.35],
      balljoint: [0.15, -1, 0.4],
      pan: [0.08, 1, -0.42],
      fore: [0.24, 0.62, -1],
      toe: [-0.13, 0.63, 1],
      aft: [-0.38, 0.61, 1],
      rearPivot: [-0.4, 0.28, -1],
      rib: [0.24, 0.86, -1],
      suspension: [-0.55, 0.47, -1],
      power: [-0.54, 1, -0.57],
      drive: [0.49, 0.56, -1],
      wipers: [0.15, 1, -0.52],
      adapter: [-0.35, 0.8, -1],
      steering: [-0.24, 0.37, 1],
      switches: [-0.18, 0.54, 1],
      glovebox: [0.32, 0.37, 1],
      pedals: [-0.42, 0.23, 1],
      climate: [0.59, 0.16, 1],
      display: [0.34, 0.31, 1],
      dashboard: [-0.49, 0.43, 1],
    }[name]
    const dir = new T.Vector3(...angle).normalize()
    const select = {
      'rear-console': (p) => p.id === 'bench',
      'front-console': (p) => p.id === 'console',
      ports: (p) => p.id === 'console',
      seat: (p) => p.id === 'seatL',
      controls: (p) => p.id === 'seatL',
      projectors: (p) => p.id === 'lampr',
      chassis: (p) => p.cat >= 3,
      interior: (p) => p.cat === 2 && !['mirror', 'cargo', 'frunk'].includes(p.id),
      console: (p) => p.id === 'console',
      harness: (p) => ['rearInverter', 'cables'].includes(p.id),
      feed: (p) => ['cables', 'ski'].includes(p.id),
      frontCradle: (p) => p.id === 'frontSub',
      crush: (p) => p.id === 'frontSub',
      isolator: (p) => p.id === 'frame',
      cradle: (p) => p.id === 'rearSub',
      'rear-suspension': (p) =>
        /rl$/.test(p.id) && /^(damper|spring|links|upper|toe|knuckle|fore)/.test(p.id),
      'front-brake': (p) => /^(cal|rotor|pads|hub)fl$/.test(p.id),
      'rear-brake': (p) => /^(cal|rotor|pads|hub)rl$/.test(p.id),
      hub: (p) => p.id === 'hubfl',
      bearing: (p) => p.id === 'hubfl',
      fan: (p) => p.id === 'fan',
      shutter: (p) => p.id === 'shutter',
      strut: (p) => /^(springfl|damperfl)$/.test(p.id),
      stabiliser: (p) => p.id === 'antir',
      upper: (p) => p.id === 'upperfl',
      pinch: (p) => ['knucklefl', 'upperfl'].includes(p.id),
      tie: (p) => ['knucklefl', 'rack'].includes(p.id),
      gaiter: (p) => p.id === 'rack',
      links: (p) => ['linksfl', 'aftfl', 'knucklefl', 'damperfl', 'frontSub'].includes(p.id),
      lateral: (p) => p.id === 'linksfl',
      compliance: (p) => p.id === 'aftfl',
      balljoint: (p) => ['linksfl', 'aftfl', 'knucklefl'].includes(p.id),
      pan: (p) => p.id === 'linksrl',
      fore: (p) => p.id === 'forerl',
      toe: (p) => p.id === 'toerl',
      aft: (p) => p.id === 'upperrl',
      rearPivot: (p) => ['knucklerl', 'upperForerl', 'upperrl'].includes(p.id),
      rib: (p) => p.id === 'upperForerl',
      suspension: (p) => /fl$/.test(p.id) && !/^(tyre|aero|cap|rim|liner)/.test(p.id),
      power: (p) => ['controller', 'pcs', 'pack', 'cover', 'coolant', 'ski'].includes(p.id),
      drive: (p) => /^rear(Motor|Gear|Cooler|Inverter)$/.test(p.id),
      wipers: (p) => ['wind', 'hood', 'wipers', 'rails'].includes(p.id),
      adapter: (p) => p.id === 'wipers',
      steering: (p) => p.id === 'wheel',
      switches: (p) => p.id === 'wheel',
      glovebox: (p) => p.id === 'dash',
      pedals: (p) => p.id === 'dash',
      climate: (p) => p.id === 'dash',
      display: (p) => p.id === 'dash',
      dashboard: (p) => ['dash', 'wheel', 'console'].includes(p.id),
    }[name]
    const subset = new Map()
    for (const p of rows) {
      scene.remove(p.group)
      if (!whole && !select(p)) continue
      subset.set(p.id, p)
      scene.add(p.group)
      positionOnPath(p, name === 'exploded' ? 0.74 : 0)
      if (name === 'feed' && p.id === 'ski') p.group.position.y = -0.14
      if (name === 'power' && p.id === 'cover') p.group.position.y = 0.39
      if (name === 'drive') p.group.position.x = { rearMotor: 0.145, rearInverter: -0.145 }[p.id] || 0
      if (name === 'drive' && p.id === 'rearCooler') p.group.position.y = 0.14
    }
    for (const m of parts.get('dash').group.children)
      m.visible = name !== 'climate' || /Blower|Climate|guard|ducts/.test(m.userData.section.name)
    for (const m of parts.get('hubfl').group.children)
      m.visible =
        name !== 'bearing' ||
        ['Rolling elements', 'Inner race', 'Bearing cage'].includes(m.userData.section?.name)
    for (const m of parts.get('lampr').group.children)
      m.visible = name !== 'projectors' || m.userData.section?.name === 'Projector study'
    const [target, span] = frameFor(subset, dir, { width: 1700, height: 900 }, 1080)
    let study
    const crop = {
      crush: [-0.52, 0.313, -1.964, 0.23],
      isolator: [-0.458, 0.386, -1.354, 0.2],
      harness: [-0.391, 0.416, 1.119, 0.15],
      feed: [-0.073, 0.173, 0.86, 0.32],
      upper: [-0.584, 0.74, -1.503, 0.293],
      pinch: [-0.64, 0.645, -1.503, 0.155],
      tie: [-0.69, 0.334, -1.645, 0.152],
      gaiter: [-0.55, 0.318, -1.666, 0.158],
      rearPivot: [-0.707, 0.502, 1.361, 0.163],
      links: [-0.529, 0.24, -1.421, 0.47],
      lateral: [-0.55, 0.239, -1.5, 0.247],
      compliance: [-0.606, 0.24, -1.41, 0.39],
      balljoint: [-0.735, 0.21, -1.5, 0.181],
      glovebox: [0.39, 0.833, -0.766, 0.345],
      wipers: [0, 1.1, -1.15, 0.79],
      adapter: [-0.303, 1.15, -1.16, 0.105],
      steering: [-0.396, 1.043, -0.474, 0.423],
      switches: [-0.515, 1.055, -0.454, 0.093],
      pedals: [-0.368, 0.62, -0.888, 0.356],
      climate: [0.007, 0.837, -0.87, 0.414],
      display: [0, 1, -0.578, 0.288],
      'front-console': [0, 0.7, -0.215, 0.68],
      'rear-console': [0, 0.852, 0.65, 0.52],
      bearing: [-0.75, 0.356, -1.503, 0.135],
      strut: [-0.535, 0.666, -1.494, 0.49],
      stabiliser: [-0.344, 0.356, 1.693, 0.169],
      ports: [0, 0.519, 0.26, 0.137],
      controls: [-0.66, 0.56, -0.177, 0.405],
      projectors: [0.741, 0.624, -2.148, 0.086],
      bonnet: [-0.315, 1.058, -1.367, 0.345],
    }[name]
    if (crop && (crop.length !== 4 || !(crop[3] > 0))) throw new Error('invalid crop ' + name)
    if (crop) target.fromArray(crop)
    if (name.endsWith('-console') || name === 'glovebox') {
      const [part] = subset.values()
      study = sectionModel({ part, parts })
      study.arrange(0.33)
      scene.remove(part.group)
      scene.add(study.root)
    }
    const onGround = whole && name !== 'exploded' && name !== 'bonnet'
    floor.forEach((m, i) => {
      m.visible = onGround
      if (i < 2) {
        m.position.set(0, -0.004, 0)
        m.scale.set(3.24 + i * 1.66, 6.58 + i, 1)
        m.material.opacity = i ? 0.23 : 0.86
      } else {
        m.position.copy(parts.get(['tyrefl', 'tyrefr', 'tyrerl', 'tyrerr'][i - 2]).center)
        m.position.y = -0.003
        m.scale.set(0.64, 0.84, 1)
        m.material.opacity = 0.98
      }
    })
    document.body.style.background = onGround
      ? 'radial-gradient(ellipse at 53% 55%,#768fa4,#263544 58%,#080e18)'
      : 'radial-gradient(ellipse at center,#fff,#dae3ed)'
    const cam = onGround
      ? new T.PerspectiveCamera(19, 16 / 9, 0.05, 80)
      : new T.OrthographicCamera(-8 / 9, 8 / 9, 0.5, -0.5, 0.001, 80)
    cam.position
      .copy(target)
      .addScaledVector(dir, onGround ? (1.17 * span) / (2 * Math.tan((19 * Math.PI) / 360)) : 15)
    if (onGround) cam.setViewOffset(1920, 1080, -78, 16, 1920, 1080)
    if (!onGround) cam.zoom = 1 / (crop?.[3] ?? span)
    cam.lookAt(target)
    cam.updateProjectionMatrix()
    focus(target, span, dir.y)
    renderer.shadowMap.needsUpdate = true
    renderer.render(scene, cam)
    study?.dispose()
  }
  return { count: rows.length, size: 30 }
})
