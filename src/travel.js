import * as T from 'three'
const v = (...args) => new T.Vector3(...args)
const zero = v()
const progress = (t, a, b) => T.MathUtils.smoothstep(t, a, b)
// Stage 1 opens major closures. Stage 2 moves intact assemblies along
// their mounting axes. Stage 3 separates individual pieces locally.
export function planTravel(parts) {
  for (const p of parts.values()) {
    const id = p.id,
      side = p.center.x < 0 ? -1 : 1,
      fore = p.center.z < 0 ? -1 : 1
    const steps = []
    const phase = (a, b, x, y, z) => steps.push({ a, b, d: v(x, y, z) })
    const extra = (a, b, k = 1) => phase(a, b, ...p.delta.clone().multiplyScalar(k).toArray())
    if (id === 'frame') {
    } else if (/^(flDoor|rlDoor|fg[lr]|rg[lr])/.test(id)) {
      const front = id.startsWith('f')
      phase(0.01, 0.54, 0.79 * side, 0.19, front ? -0.19 : 0.28)
      phase(0.54, 1, 0.54 * side, 0.13, front ? -0.23 : 0.36)
      if (id.length === 3) phase(0.58, 1, 0.12 * side, 0.6, front ? -0.032 : 0.06)
    } else if (/^(fender|quarter|qGlass)/.test(id)) {
      const front = id.startsWith('fender')
      phase(0.14, 0.62, side * 0.44, 0.16, front ? -0.29 : 0.33)
      phase(0.62, 1, side * 0.36, 0.21, front ? -0.29 : 0.4)
      if (id.startsWith('qGlass')) phase(0.62, 1, 0.09 * side, 0.368, 0.062)
    } else if (/^(bumper|splitter|lamp|bar|beam$)/.test(id)) {
      phase(0.015, 0.56, 0, 0, -0.902)
      if (id === 'beam') phase(0.015, 0.56, 0, 0, 0.63)
      phase(0.56, 1, 0, 0, id === 'beam' ? -0.53 : -0.736)
      if (id === 'splitter') phase(0.56, 1, 0, -0.29, -0.09)
      if (id === 'bar') phase(0.56, 1, 0, 0.37, -0.097)
      if (id.startsWith('lamp')) phase(0.56, 1, side * 0.277, 0.109, -0.152)
    } else if (/^(hatch|tail|rearGlass|spoiler|corner)/.test(id)) {
      phase(0.045, 0.58, 0, 0.42, 0.746)
      phase(0.58, 1, 0, 0.27, 0.49)
      if (id === 'rearGlass') phase(0.58, 1, 0, 0.545, -0.11)
      if (id === 'spoiler') phase(0.61, 1, 0, 0.46, 0.29)
      if (id === 'tail') phase(0.61, 1, 0, 0.09, 0.448)
      if (id.startsWith('corner')) phase(0.61, 1, side * 0.294, 0.086, 0.357)
    } else if (id === 'rear' || id === 'diffuser' || id === 'rearBeam') {
      phase(0.09, 0.58, 0, 0, id === 'rearBeam' ? 0.28 : 0.76)
      phase(0.58, 1, 0, id === 'diffuser' ? -0.24 : 0, id === 'rearBeam' ? 0.33 : 0.82)
    } else if (/^(rim|tyre|aero|cap)/.test(id)) {
      phase(0.045, 0.569, side * 0.919, -0.071, fore * 0.176)
      phase(0.569, 1, side * 0.73, -0.068, fore * 0.13)
      if (id.startsWith('tyre')) phase(0.698, 1, side * 0.49, 0, 0)
      if (id.startsWith('aero')) phase(0.685, 1, side * 0.776, 0, 0)
      if (id.startsWith('cap')) phase(0.68, 1, side * 0.99, 0, 0)
    } else if (/^(pads|cal[fr]|rotor|hub)/.test(id)) {
      phase(0.25, 0.68, side * 0.515, -0.088, fore * 0.169)
      phase(0.68, 1, side * (id.startsWith('hub') ? 0.246 : 0.608), 0, fore * 0.094)
      if (id.startsWith('cal')) phase(0.699, 1, 0, 0.298, 0.032)
      if (id.startsWith('pads')) phase(0.72, 1, side * 0.134, 0.164, 0.056)
    } else if (/^(pack|cover|controller|pcs|coolant|ski)$/.test(id)) {
      phase(0.05, 0.61, 0, -0.732, 0)
      phase(0.61, 1, 0, -0.434, 0)
      if (id === 'ski') phase(0.7, 1, 0, -0.24, 0)
      if (id === 'cover') phase(0.61, 1, 0, 0.66, 0.116)
      if (id === 'controller' || id === 'pcs') phase(0.61, 1, side * 0.135, 0.327, 0.04)
      if (id === 'coolant') phase(0.64, 1, 0, 0.197, -0.14)
    } else if (/^(front|rear)(Sub|Motor|Gear|Cooler|Inverter)$/.test(id)) {
      phase(0.24, 0.7, 0, -0.244, fore * 0.341)
      phase(0.7, 1, 0, id.endsWith('Sub') ? -0.46 : -0.099, fore * 0.242)
      if (id.endsWith('Inverter')) phase(0.7, 1, -0.402, 0.091, 0)
      if (id.endsWith('Motor')) phase(0.7, 1, 0.402, 0.091, 0)
      if (id.endsWith('Cooler')) phase(0.7, 1, 0.195, 0.42, 0)
    } else if (/^(radiator|fan|shutter)$/.test(id)) {
      phase(0.31, 0.7, 0, -0.082, -0.452)
      phase(0.7, 1, 0, id === 'fan' ? -0.28 : id === 'shutter' ? 0.26 : 0, -0.82)
    } else if (/^(wind|roof|rails|wipers|mirror)$/.test(id)) {
      phase(0.012, 0.56, 0, 0.59, 0)
      if (id === 'roof') phase(0.56, 1, 0, 0.952, 0)
      if (id === 'rails') phase(0.56, 1, 0, 0.43, 0)
      if (id === 'wind') phase(0.56, 1, 0, 0.635, -0.615)
      if (id === 'wipers') phase(0.56, 1, 0, 0.177, -0.466)
      if (id === 'mirror') phase(0.56, 1, 0, 0.29, -0.414)
    } else if (id === 'hood') {
      phase(0.001, 0.54, 0, 0.674, -0.273)
      phase(0.54, 1, 0, 0.45, -0.88)
    } else if (id === 'frunk') {
      phase(0.29, 0.67, 0, 0.36, -0.267)
      phase(0.67, 1, 0, 0.188, -0.82)
    } else if (id === 'frontShield' || id === 'rearShield') phase(0.125, 0.93, 0, -1.028, fore * 0.664)
    else if (p.cat === 2) extra(0.41, 1)
    else if (p.cat === 4 || p.cat === 5) extra(0.36, 1)
    else extra(0.29, 1)
    p.steps = steps
    const times = [0, ...steps.flatMap(({ a, b }) => [a, b]), 1]
    p.route = times.map((t) => positionOnPath(p, t, v()))
    p.delta.copy(p.route.at(-1))
  }
}
export function positionOnPath(p, t, out = p.group.position) {
  out.copy(zero)
  for (const { a, b, d } of p.steps) out.addScaledVector(d, progress(t, a, b))
  return out
}
export function guides(scene) {
  const positions = new Float32Array(3 * 2 * 160)
  const geometry = new T.BufferGeometry()
  const attr = new T.BufferAttribute(positions, 3)
  geometry.setAttribute('position', attr)
  const mesh = new T.LineSegments(
    geometry,
    new T.LineDashedMaterial({
      color: 0x55789a,
      dashSize: 0.033,
      gapSize: 0.027,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
  )
  mesh.frustumCulled = false
  scene.add(mesh)
  const distances = new T.BufferAttribute(new Float32Array(320), 1)
  geometry.setAttribute('lineDistance', distances)
  return function update({ focus, deep, show, t, zoom }) {
    mesh.visible = show && t > 0.045
    if (!mesh.visible) return
    let i = 0
    const add = (from, to) => {
      distances.setX(i, 0)
      from.toArray(positions, i++ * 3)
      distances.setX(i, from.distanceTo(to))
      to.toArray(positions, i++ * 3)
    }
    mesh.material.dashSize = 0.007 / zoom
    mesh.material.gapSize = 0.005 / zoom
    if (deep) {
      for (const p of focus ? [focus] : deep.items.values()) {
        if (!focus && (deep.items.size > 14 || deep.config.type === 'lattice')) continue
        const a = new T.Box3()
          .setFromPoints(p.support)
          .getCenter(v())
          .multiplyScalar(deep.factor)
          .add(deep.root.position)
        const b = a.clone().addScaledVector(p.group.position, deep.factor)
        if (a.distanceTo(b) * zoom > 0.025) add(a, b)
      }
    } else if (focus) {
      const a = focus.center,
        b = a.clone().add(focus.group.position)
      if (a.distanceTo(b) > 0.045) add(a, b)
    } else {
      for (const id of [
        'rimfl',
        'rimfr',
        'rimrl',
        'rimrr',
        'hood',
        'bumper',
        'hatch',
        'pack',
        'roof',
        'flDoorl',
        'flDoorr',
        'rlDoorl',
        'rlDoorr',
      ]) {
        const p = scene.getObjectByName(id)?.children[0]?.userData.part
        if (p && p.group.visible) add(p.center, p.center.clone().add(p.group.position))
      }
    }
    attr.needsUpdate = true
    geometry.setDrawRange(0, i)
    mesh.material.opacity = focus ? 0.9 : 0.53
    distances.needsUpdate = true
  }
}
