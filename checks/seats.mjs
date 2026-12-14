import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { crossing } from './intersections.mjs'
export function checkSeats(parts) {
  const pieces = (id, name) => parts.get(id).group.children.filter((m) => m.userData.section?.name === name)
  const problems = []
  // A swept cushion must close without zero-area triangles or open seams.
  // Test the actual indexed topology after material batching.
  for (const id of ['seatL', 'seatR', 'bench']) {
    for (const m of parts.get(id).group.children.filter((m) => m.material.bumpMap)) {
      const {
        index,
        attributes: { position: p },
      } = m.geometry
      const mask = m.geometry.attributes.perforation
      assert(mask, 'missing perforation boundary at ' + id)
      const normal = m.geometry.attributes.normal
      const horizontal = ['Seat cushion', 'Rear cushion', 'Thigh extension'].includes(m.userData.section.name)
      let covered = 0
      for (let i = 0; i < p.count; i++) {
        if (mask.getX(i) > 0.5) covered++
        if (Math.abs(horizontal ? normal.getY(i) : normal.getZ(i)) < 0.38)
          assert.equal(mask.getX(i), 0, 'stretched holes on edge')
      }
      assert(covered > p.count * 0.05, 'no vented face')
      const edges = new Map()
      const a = new Vector3(),
        b = new Vector3(),
        c = new Vector3()
      let flat = 0
      for (let i = 0; i < index.count; i += 3) {
        const u = index.getX(i),
          v = index.getX(i + 1),
          w = index.getX(i + 2)
        a.fromBufferAttribute(p, u)
        b.fromBufferAttribute(p, v).sub(a)
        c.fromBufferAttribute(p, w).sub(a)
        if (b.cross(c).length() < 1e-12) flat++
        for (const [x, y] of [
          [u, v],
          [v, w],
          [w, u],
        ]) {
          const key = Math.min(x, y) * p.count + Math.max(x, y)
          edges.set(key, (edges.get(key) || 0) + 1)
        }
      }
      if (flat || [...edges.values()].some((n) => n !== 2))
        problems.push(id + ' ' + m.userData.section.name + ' open seam or collapsed faces: ' + flat)
    }
  }
  // A dark split line is expected, daylight straight through is not.
  for (const side of [-1, 1]) {
    const ray = new Raycaster(new Vector3(), new Vector3(0, 0, 1))
    for (let y = 0.78; y <= 1.11; y += 0.05) {
      for (let x = 0.206; x < 0.25; x += 0.004) {
        ray.ray.origin.set(x * side, y, 0.4)
        if (!ray.intersectObject(parts.get('bench').group).length) {
          problems.push('bench daylight at ' + [side * x, y])
          break
        }
      }
    }
  }
  const frame = pieces('frame', 'Seat crossmembers')
  for (const [id, side] of [
    ['seatL', -1],
    ['seatR', 1],
  ]) {
    const rails = pieces(id, 'Slide rails')
    const bolts = pieces(id, 'Mounting bolts')
    for (const rail of rails)
      for (const member of frame) {
        const hit = crossing(rail.geometry, member.geometry)
        if (hit)
          problems.push(id + ' rail crosses frame at ' + hit.toArray().map((x) => Math.round(x * 1000)))
      }
    for (const x of [0.184 * side, 0.608 * side])
      for (const z of [-0.437, 0.141]) {
        const ray = new Raycaster(new Vector3(x, 0.49, z), new Vector3(0, -1, 0), 0, 0.058)
        if (ray.intersectObjects(rails).length || ray.intersectObjects(frame).length)
          problems.push(id + ' blocked mounting hole ' + [x, z])
        if (!ray.intersectObjects(bolts).length) problems.push(id + ' missing fastener ' + [x, z])
        // Contact on either side of the clearance hole, with no floating base.
        for (const dx of [-0.013, 0.013]) {
          ray.ray.origin.x = x + dx
          const bottom = ray.intersectObjects(rails).at(-1)?.point.y
          const top = ray.intersectObjects(frame)[0]?.point.y
          if (!(Math.abs(bottom - top) < 0.0001)) problems.push(id + ' unsupported rail ' + [x, z])
        }
      }
  }
  for (const lower of pieces('bench', 'Rear cushion'))
    for (const cast of pieces('frame', 'Rear underbody'))
      if (crossing(lower.geometry, cast.geometry)) problems.push('bench overlaps casting')
  assert.equal(problems.length, 0, problems.join('\n'))
}

export function checkExtension(study) {
  const group = (name) => [...study.items.values()].find((p) => p.name === name)?.group
  const pad = group('Thigh extension')
  const base = group('Seat cushion')
  const carriage = group('Sliding carriage')
  assert(carriage, 'no sliding carriage')
  for (const travel of [0, 0.1, 0.2, 0.33, 0]) {
    study.arrange(travel)
    assert.equal(Math.abs(base.position.z), 0, 'cushion moves during extension')
    assert.equal(pad.position.z, carriage.position.z, 'pad detached from guides')
    if (travel === 0.33) assert(pad.position.z < -0.04, 'support did not extend')
    if (!travel) assert.equal(Math.abs(pad.position.z), 0)
    for (const m of pad.children) {
      const g = m.geometry.clone().applyMatrix4(m.matrixWorld)
      for (const n of base.children) {
        const hit = crossing(g, n.geometry)
        assert(!hit, 'thigh pad intersects cushion at ' + hit?.toArray().map((v) => Math.round(v * 1000)))
      }
      g.dispose()
    }
  }
}
