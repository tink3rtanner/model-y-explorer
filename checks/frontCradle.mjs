import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { crossing } from './intersections.mjs'
export function checkFrontCradle(parts) {
  const issues = []
  const meshes = (id, name) =>
    parts.get(id).group.children.filter((m) => !name || m.userData.section?.name === name)
  for (const id of [
    'pack',
    'frame',
    'frontMotor',
    'frontGear',
    'frontInverter',
    'beam',
    'rack',
    'cables',
    'frontShield',
    'valance',
    'fan',
    'radiator',
    'antif',
  ]) {
    if (meshes('frontSub').some((a) => meshes(id).some((b) => crossing(a.geometry, b.geometry))))
      issues.push('front cradle intersects ' + id)
  }
  function seat(id, section, other, p, d) {
    const ray = new Raycaster(new Vector3(...p), new Vector3(...d))
    const target = ray.intersectObjects(meshes(other))[0]
    if (
      !target ||
      !ray.intersectObjects(meshes(id, section)).some((h) => Math.abs(h.distance - target.distance) < 0.0001)
    )
      issues.push(section + ' misses ' + other + ' at ' + p)
  }
  for (const s of [-1, 1]) {
    for (const [x, z] of [
      [0.508, -1.866],
      [0.469, -1.754],
      [0.488, -1.18],
      [0.54, -1.18],
    ])
      seat('frontSub', 'Body seats', 'frame', [s * x + 0.009, 0.18, z], [0, 1, 0])
    seat('frontSub', 'Crush cans', 'beam', [s * 0.562, 0.313, -1.8], [0, 0, -1])
    seat(
      'frame',
      'Drive isolators',
      s < 0 ? 'frontInverter' : 'frontMotor',
      [s * 0.49, 0.388, s < 0 ? -1.34 : -1.31],
      [-s, 0, 0],
    )
  }
  seat(
    'frontSub',
    'Front drive mount',
    'frontGear',
    [0, 0.356 - 0.2 * 0.8660254, -1.603],
    [0, 0.8660254, 0.5],
  )
  // The lower plate has a through window flanked by two fasteners.
  for (const s of [-1, 1]) {
    const probe = (x, v) => new Raycaster(new Vector3(s * x, 0.33, v), new Vector3(0, 1, 0), 0, 0.075)
    if (probe(0.468, -1.354).intersectObjects(meshes('frame', 'Drive isolators')).length)
      issues.push('blocked isolator window')
    for (const v of [-1.394, -1.314]) {
      const r = probe(0.503, v)
      if (
        !r.intersectObjects(meshes('frame', 'Drive isolators')).length ||
        !r.intersectObjects(meshes('frame', 'Isolator bolts')).length
      )
        issues.push('missing lower bolt ' + s + ' ' + v)
    }
  }
  // An open extrusion must have a clear interior until its receiver.
  for (const s of [-1, 1]) {
    const ray = (x, y, z, length) => new Raycaster(new Vector3(s * x, y, z), new Vector3(0, 0, -1), 0, length)
    if (ray(0.521, 0.315, -1.9, 0.15).intersectObjects(meshes('frontSub')).length)
      issues.push('blocked crush can ' + s)
    // Both retaining bolts must reach the lower wall of the extrusion.
    for (const k of [-1, 1]) {
      const bolt = new Raycaster(new Vector3(s * 0.521 + 0.019 * k, 0.25, -1.92), new Vector3(0, 1, 0))
      bolt.far = 0.05
      for (const section of ['Crush cans', 'Can receivers']) {
        const wall = meshes('frontSub', section)
        if (bolt.intersectObjects(wall).length) issues.push('blocked insert bolt bore ' + section)
        const shoulder = new Raycaster(bolt.ray.origin.clone(), bolt.ray.direction, 0, 0.05)
        shoulder.ray.origin.x += 0.007
        if (!shoulder.intersectObjects(wall).length) issues.push('unsupported insert bolt ' + section)
      }
      const hits = bolt.intersectObjects(meshes('frontSub', 'Crush can bolts'))
      if (!hits.some((h) => h.point.y >= 0.28599)) issues.push('short can bolt ' + s + ' ' + k)
    }
    for (const y of [0.291, 0.339]) {
      const hole = ray(0.477, y, -2.049, 0.014)
      const wall = ray(0.487, y, -2.049, 0.014)
      if (
        hole.intersectObjects(meshes('frontSub')).length ||
        !wall.intersectObjects(meshes('frontSub', 'Crush cans')).length
      )
        issues.push('missing flange hole ' + s + ' ' + y)
    }
  }
  for (const a of meshes('frontSub', 'Crush cans'))
    for (const b of meshes('frontSub', 'Body bolts')) {
      if (crossing(a.geometry, b.geometry)) issues.push('body pin in crush can')
    }
  // Require visible head clearance even when two end faces are coplanar.
  for (const s of [-1, 1]) {
    const ray = new Raycaster(new Vector3(0.508 * s, 0.25, -1.866), new Vector3(0, 1, 0))
    const cover = ray.intersectObjects(meshes('frontSub', 'Can receivers'))[0]
    const bolt = ray.intersectObjects(meshes('frontSub', 'Body bolts'))[0]
    if (!bolt || (cover && cover.distance <= bolt.distance + 0.001)) issues.push('obscured front bolt ' + s)
  }
  assert.deepEqual(issues, [])
}
