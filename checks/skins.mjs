import assert from 'node:assert/strict'
import { DoubleSide, Raycaster, Ray, Vector3 } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { crossing } from './intersections.mjs'

// Inspect the real assembled meshes from outside. A detached component can
// be on the wrong side without any triangles actually crossing the skin.
export function checkSkins(parts) {
  // Only the entry surface of a closed pane should contribute tint, from either side.
  for (const id of ['wind', 'roof', 'rearGlass']) {
    const part = parts.get(id)
    const pane = part.group.children.find((m) => m.material.transparent)
    for (const sign of [-1, 1])
      for (const x of [-0.4, 0, 0.4]) {
        const origin = part.center.clone()
        origin.x = x
        origin.y += sign * 0.65
        const ray = new Raycaster(origin, new Vector3(0, -sign, 0))
        assert.equal(ray.intersectObject(pane).length, 1, id + ' tint passes')
      }
  }
  const problems = []
  function check(id, outer, inside, axis, sign, requireCoverage = true) {
    const meshes = parts.get(id).group.children
    const skin = meshes.filter((m) => m.userData.section?.name === outer)
    assert(skin.length, id + ' missing ' + outer)
    const faces = skin.map((m) => new MeshBVH(m.geometry, { indirect: true }))
    const ray = new Ray(new Vector3(), new Vector3())
    ray.direction[axis] = -sign
    for (const name of inside) {
      const pieces = meshes.filter((m) => m.userData.section?.name === name)
      assert(pieces.length, id + ' missing ' + name)
      let worst = Infinity,
        miss = 0,
        where
      for (const { geometry: g } of pieces) {
        for (const m of skin) {
          const hit = crossing(g, m.geometry)
          if (hit) problems.push(id + ' ' + name + ' crosses ' + outer + ' at ' + mm(hit) + ' mm')
        }
        const pos = g.attributes.position
        for (let i = 0; i < pos.count; i++) {
          ray.origin.fromBufferAttribute(pos, i)
          const distance = 4 - sign * ray.origin[axis]
          ray.origin[axis] = 4 * sign
          let depth = Infinity
          for (const face of faces)
            depth = Math.min(depth, face.raycastFirst(ray, DoubleSide)?.distance ?? Infinity)
          if (!Number.isFinite(depth)) {
            miss++
            continue
          }
          const gap = distance - depth
          if (gap < worst) {
            worst = gap
            where = mm(ray.at(distance, new Vector3()))
          }
        }
      }
      if (requireCoverage && miss)
        problems.push(id + ' ' + name + ' outside panel outline: ' + miss + ' vertices')
      if (!Number.isFinite(worst) || worst < 0.001)
        problems.push(
          id +
            ' ' +
            name +
            ' clearance ' +
            (worst * 1000).toFixed(2) +
            ' mm at ' +
            where +
            ' mm (minimum 1 mm)',
        )
    }
  }
  const mm = (v) =>
    v
      .toArray()
      .map((x) => Math.round(x * 1000))
      .join(',')
  check('hood', 'Outer panel', ['Inner reinforcement', 'Latch loop'], 'y', 1)
  // The light bar occupies a deliberate opening between the hatch skins.
  check('hatch', 'Liftgate panels', ['Inner carrier & latch'], 'z', 1, false)
  for (const lamp of ['lampl', 'lampr']) check(lamp, 'Lens & surround', ['Projector study'], 'z', -1)
  for (const side of ['l', 'r'])
    for (const panel of ['fender', 'quarter'])
      check(panel + side, 'Outer skin', ['Inner flange'], 'x', side === 'l' ? -1 : 1)
  check('roof', 'Outer skin', ['Bonding strips'], 'y', 1)
  check('wind', 'Outer skin', ['Camera shroud'], 'y', 1)
  assert.equal(problems.length, 0, problems.join('\n'))
}
