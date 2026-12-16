import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { crossing } from './intersections.mjs'

export function checkSteering(parts) {
  const issues = []
  const mesh = (id, name) =>
    parts.get(id).group.children.filter((m) => !name || m.userData.section?.name === name)
  function passage(label, p, d, length, drilled, pin) {
    const ray = new Raycaster(new Vector3(...p), new Vector3(...d), 0, length)
    if (!drilled.length || ray.intersectObjects(drilled).length) issues.push(label + ' blocked bore')
    if (!ray.intersectObjects(pin).length) issues.push(label + ' missing fastener')
  }
  function seated(label, p, d, a, b) {
    const v = new Vector3(...d)
    const ray = new Raycaster(new Vector3(...p).addScaledVector(v, -0.002), v, 0, 0.004)
    const x = ray.intersectObjects(a)[0]
    ray.ray.origin.addScaledVector(v, 0.004)
    ray.ray.direction.negate()
    const y = ray.intersectObjects(b)[0]
    if (!x || !y || Math.abs(x.distance + y.distance - 0.004) > 0.0001) issues.push(label + ' seat gap')
  }
  for (const s of [-1, 1]) {
    const code = s < 0 ? 'fl' : 'fr',
      kn = mesh('knuckle' + code),
      up = 'upper' + code
    for (const id of [up, 'rack'])
      for (const a of mesh(id)) {
        const hit = kn.find((b) => crossing(a.geometry, b.geometry))
        if (hit) issues.push(code + ' ' + id + ' ' + a.userData.section?.name + ' crosses upright')
      }
    for (const x of [0.298, 0.334])
      seated(
        code + ' steering rack',
        [s * x, 0.2805, -1.683],
        [0, 1, 0],
        mesh('rack', 'Rack housing'),
        mesh('frontSub'),
      )
    for (const x of [0.506, 0.566])
      for (const k of [-1, 1]) {
        const z = -1.503 + k * 0.144
        seated(code + ' tower', [s * x, 0.817, z + 0.009], [0, 1, 0], mesh('frame'), mesh(up, 'Upper mount'))
        passage(
          code + ' mount',
          [s * x, 0.784, z],
          [0, 1, 0],
          0.033,
          mesh(up, 'Upper mount'),
          mesh(up, 'Mount bolts'),
        )
      }
    // Sample around both cuffs. The clamp must not be suspended over an open annulus.
    const origin = new Vector3(s * 0.43, 0.325, -1.683),
      axis = new Vector3(s * 0.321, -0.018, 0.05).normalize()
    const normal = axis
      .clone()
      .cross(new Vector3(0, 1, 0))
      .normalize()
    const label = s < 0 ? 'Left' : 'Right'
    for (const distance of [0.009, 0.133]) {
      const seat = mesh('rack', distance < 0.01 ? 'Rack housing' : label + ' tie rod')
      for (let i = 0; i < 16; i++) {
        const ray = new Raycaster(
          origin.clone().addScaledVector(axis, distance),
          normal.clone().applyAxisAngle(axis, (i * Math.PI) / 8),
          0,
          0.04,
        )
        const inside = ray.intersectObjects(mesh('rack', label + ' gaiter'))[0]
        const outside = ray.intersectObjects(seat).at(-1)
        if (!inside || !outside || Math.abs(inside.distance - outside.distance) > 0.00015) {
          issues.push(label + ' open gaiter at ' + distance)
          break
        }
      }
    }
    // Check the narrow transition at the flat shoulder, before the axis tilts.
    for (let i = 0; i < 64; i++) {
      const angle = ((i + 0.5) * Math.PI) / 32
      const ray = new Raycaster(
        new Vector3(s * 0.4301, 0.325, -1.683),
        new Vector3(0, Math.sin(angle), Math.cos(angle)),
        0,
        0.04,
      )
      const rim = ray.intersectObjects(mesh('rack', 'Rack housing')).at(-1)
      if (!rim || Math.abs(rim.distance - 0.033) > 0.00015) issues.push(label + ' open rack shoulder at ' + i)
    }
    const bolts = mesh(up, 'Pivot bolts')
    for (const k of [-1, 1]) {
      const z = -1.503 + k * 0.144
      passage(
        code + ' pivot',
        [s * 0.536, 0.695, z - 0.052],
        [0, 0, 1],
        0.104,
        mesh(up, 'Pivot bushes'),
        bolts,
      )
      for (const t of [-1, 1])
        seated(
          code + ' pivot',
          [s * 0.546, 0.695, z + t * 0.026],
          [0, 0, t],
          mesh(up, 'Upper mount'),
          mesh(up, 'Pivot bushes'),
        )
    }
    passage(code + ' upper stud', [s * 0.635, 0.61, -1.503], [0, 1, 0], 0.047, kn, mesh(up, 'Ball stud'))
    passage(code + ' pinch bolt', [s * 0.66, 0.628, -1.545], [0, 0, 1], 0.084, kn, mesh(up, 'Pinch bolt'))
    const stud = mesh('rack', 'Outer studs')
    passage(code + ' steering stud', [s * 0.751, 0.315, -1.633], [0, 1, 0], 0.068, kn, stud)
    seated(code + ' tie nut', [s * 0.762, 0.367, -1.633], [0, 1, 0], stud, kn)
  }
  for (const id of ['upperfl', 'upperfr', 'rack']) {
    const parts = mesh(id)
    for (const [i, m] of parts.entries())
      for (const n of parts.slice(i + 1)) {
        const a = m.userData.section.name,
          b = n.userData.section.name
        if (a !== b && crossing(m.geometry, n.geometry)) issues.push(id + ' ' + a + ' strikes ' + b)
      }
  }
  assert.equal(issues.length, 0, issues.join('\n'))
}
