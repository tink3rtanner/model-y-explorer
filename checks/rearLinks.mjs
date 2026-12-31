import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { crossing } from './intersections.mjs'

export function checkRearLinks(parts) {
  const issues = []
  const meshes = (id, name) =>
    parts.get(id).group.children.filter((m) => !name || m.userData.section?.name === name)
  const ray = (x, y, z, dx, dy, dz, range) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz), 0, range)
  for (const s of [-1, 1]) {
    const code = s < 0 ? 'rl' : 'rr'
    for (const m of meshes('rearSub', 'Rear link mounts'))
      for (const n of meshes('shaft' + code)) {
        if (crossing(m.geometry, n.geometry)) issues.push(code + ' mount strikes half-shaft')
      }
    const names = ['links', 'fore', 'upper', 'upperFore', 'toe'].map((prefix) => prefix + code)
    for (const [i, id] of names.entries()) {
      for (const other of [
        ...names.slice(i + 1),
        'frame',
        'rearSub',
        'knuckle' + code,
        'spring' + code,
        'damper' + code,
        'antir',
      ]) {
        const hit = meshes(id).some((a) => meshes(other).some((b) => crossing(a.geometry, b.geometry)))
        if (hit) issues.push(id + ' intersects ' + other)
      }
      const pieces = meshes(id)
      for (const [j, m] of pieces.entries())
        for (const n of pieces.slice(j + 1)) {
          const a = m.userData.section?.name,
            b = n.userData.section?.name
          if (a !== b && crossing(m.geometry, n.geometry)) issues.push(id + ' ' + a + ' crosses ' + b)
        }
      // Check the bolt axis, then both faces of each joint in the assembled model.
      for (const [end, neighbour] of [
        ['Outer bolt', 'knuckle' + code],
        ['Inner bolt', 'rearSub'],
      ]) {
        const bolt = meshes(id, end)
        if (!bolt.length) {
          issues.push(id + ' missing ' + end)
          continue
        }
        bolt[0].geometry.computeBoundingBox()
        const p = bolt[0].geometry.boundingBox
        const mid = p.getCenter(new Vector3())
        const { x, y, z } = mid
        const axis = ray(x, y, z - 0.05, 0, 0, 1, 0.1)
        const body = meshes(id).filter((m) => m.userData.section.name !== end)
        if (axis.intersectObjects([...body, ...meshes(neighbour)]).length) issues.push(id + ' blocked ' + end)
        for (const side of [-1, 1]) {
          const probe = ray(x, y + 0.009, z, 0, 0, side, 0.04)
          const a = probe.intersectObjects(body),
            b = probe.intersectObjects(meshes(neighbour))
          if (!a.some((h) => b.some((k) => Math.abs(h.distance - k.distance) < 0.00012)))
            issues.push(id + ' unsupported ' + end + ' ' + side)
        }
      }
    }
    const arm = meshes('links' + code)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      const bore = ray(s * 0.497 + 0.028 * Math.cos(a), 0.18, 1.496 + 0.028 * Math.sin(a), 0, 1, 0, 0.124)
      if (bore.intersectObjects(arm).length) {
        issues.push(code + ' closed spring opening')
        break
      }
    }
  }
  assert.equal(issues.length, 0, issues.join('\n'))
}
