import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { crossing } from './intersections.mjs'

// Trace the lowest edge of each actual rubber extrusion in installed coordinates.
export function bladeLengths(parts) {
  const meshes = parts.get('wipers').group.children
  const glass = parts.get('wind').group.children.find((m) => m.userData.section?.name === 'Outer skin')
  const measured = {}
  for (const side of ['Driver', 'Passenger']) {
    const lip = meshes.find((m) => m.userData.section?.name === side + ' lip')
    assert(lip, side + ' missing wiping lip')
    const pos = lip.geometry.attributes.position,
      edge = new Map()
    for (let i = 0; i < pos.count; i++) {
      const p = new Vector3().fromBufferAttribute(pos, i)
      if (!edge.has(p.x) || p.y < edge.get(p.x).y) edge.set(p.x, p)
    }
    const path = [...edge.values()].sort((a, b) => a.x - b.x)
    assert(path.length >= 64)
    let length = 0
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i]
      length += p.distanceTo(q)
      for (const t of [0, 0.5, 1]) {
        const at = p.clone().lerp(q, t)
        const hit = new Raycaster(
          at.clone().add(new Vector3(0, 0.01, 0)),
          new Vector3(0, -1, 0),
        ).intersectObject(glass)[0]
        const gap = 1000 * (hit?.distance - 0.01)
        assert(gap >= 0 && gap < 0.45, side + ' gap ' + gap + ' mm at ' + at.x)
      }
    }
    measured[side] = 1000 * length
  }
  for (const [i, m] of meshes.entries())
    for (const n of meshes.slice(i + 1)) {
      const a = m.userData.section.name,
        b = n.userData.section.name
      if (a !== b) assert(!crossing(m.geometry, n.geometry), a + ' crosses ' + b)
    }
  for (const id of ['hood', 'wind', 'rails', 'filter'])
    for (const m of meshes)
      for (const n of parts.get(id).group.children)
        assert(!crossing(m.geometry, n.geometry), m.userData.section.name + ' crosses ' + id)
  return measured
}
