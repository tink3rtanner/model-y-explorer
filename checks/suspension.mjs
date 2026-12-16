import assert from 'node:assert/strict'
import { crossing } from './intersections.mjs'
import { Box3, Vector3, Raycaster } from 'three'
export function checkSuspension(parts) {
  const issues = []
  const meshes = (id, name) =>
    parts.get(id).group.children.filter((m) => !name || m.userData.section?.name === name)
  function clear(a, b, sectionA, sectionB) {
    for (const m of meshes(a, sectionA))
      for (const n of meshes(b, sectionB)) {
        if (m === n) continue
        const hit = crossing(m.geometry, n.geometry)
        if (hit) {
          issues.push(
            [
              a,
              m.userData.section?.name,
              b,
              n.userData.section?.name,
              hit.toArray().map((v) => Math.round(v * 1000)),
            ].join(' '),
          )
          return
        }
      }
  }
  for (const axle of ['f', 'r']) {
    const bar = 'anti' + axle
    clear(bar, 'frame')
    if (axle === 'f') clear('rack', 'frontSub')
    clear(bar, axle === 'f' ? 'frontSub' : 'rearSub')
    for (const s of ['l', 'r']) {
      const code = axle + s,
        name = s === 'l' ? 'Left' : 'Right'
      if (axle === 'f') {
        const sign = s === 'l' ? -1 : 1
        // An inverted corner can triangulate a web across the recessed face.
        for (const k of [-1, 1])
          for (let x = 445; x <= 543; x += 2) {
            const height = 0.244 + 0.00008 * (x - 445)
            const face = new Raycaster(
              new Vector3(sign * x * 0.001, height, -1.494 + k * 0.028),
              new Vector3(0, 0, -k),
              0,
              0.01,
            )
            const hit = face.intersectObjects(meshes('links' + code, 'Lateral casting'))[0]
            assert(hit && Math.abs(hit.distance - 0.007) < 0.0001, code + ' folded rim at ' + x)
          }
        // Cast from inside each bush through its outer seat at three depths.
        for (const [name, x, y] of [
          ['Inner pivot', 0.393, 0.242],
          ['Fork eye', 0.598, 0.265],
        ]) {
          for (const dz of [-0.016, 0, 0.016])
            for (let i = 0; i < 32; i++) {
              const angle = ((i + 0.5) * Math.PI) / 16
              const probe = new Raycaster(
                new Vector3(sign * x, y, -1.494 + dz),
                new Vector3(Math.cos(angle), Math.sin(angle), 0),
                0,
                0.04,
              )
              const outer = probe.intersectObjects(meshes('links' + code, name)).at(-1)
              const bore = probe.intersectObjects(meshes('links' + code, 'Lateral casting'))[0]
              assert(
                outer && bore && Math.abs(bore.distance - outer.distance) < 0.0001,
                code + ' ' + name + ' radial clearance ' + (bore?.distance - outer?.distance) * 1000,
              )
            }
        }
        clear('aft' + code, 'links' + code)
        for (const id of ['aft' + code, 'links' + code]) {
          const names = [...new Set(meshes(id).map((m) => m.userData.section?.name))]
          for (const a of names) for (const b of names) if (a < b) clear(id, id, a, b)
        }
        for (const [id, x, z, y, d] of [
          ['links' + code, 0.393, -1.545, 0.235, 1],
          ['links' + code, 0.393, -1.443, 0.235, 1],
          ['aft' + code, 0.486, -1.322, 0.219, -1],
          ['aft' + code, 0.486, -1.322, 0.275, 1],
        ]) {
          const probe = new Raycaster(
            new Vector3(sign * (x + 0.01), y - d * 0.002, z),
            new Vector3(0, d, 0),
            0,
            0.004,
          )
          const pad = probe.intersectObjects(meshes('frontSub'))[0]
          probe.ray.origin.y = y + d * 0.002
          probe.ray.direction.y = -d
          const contact = probe.intersectObjects(meshes(id))[0]
          if (!pad || !contact || Math.abs(pad.distance + contact.distance - 0.004) > 0.0001)
            issues.push(id + ' floating cradle mount ' + z + ' ' + y)
        }
        for (const [id, x, z] of [
          ['links' + code, 0.718, -1.545],
          ['aft' + code, 0.748, -1.461],
        ]) {
          for (const other of ['pack', 'frontSub', 'knuckle' + code, 'damper' + code]) clear(id, other)
          // The nut seats below the upright, with its stud passing through a clear bore.
          const axis = new Raycaster(new Vector3(sign * x, 0.19, z), new Vector3(0, 1, 0), 0, 0.061)
          if (axis.intersectObjects(meshes('knuckle' + code)).length) issues.push(id + ' obstructed stud')
          const hardware = meshes(id, 'Stud and nut')
          if (!axis.intersectObjects(hardware).length) issues.push(id + ' missing stud')
          axis.ray.origin.x += 0.011
          const seat = axis.intersectObjects(meshes('knuckle' + code))[0]
          const nut = axis.intersectObjects(hardware).at(-1)
          if (!seat || !nut || Math.abs(seat.distance - nut.distance) > 0.0001)
            issues.push(id + ' unseated nut')
        }
        const pin = new Raycaster(new Vector3(sign * 0.598, 0.265, -1.532), new Vector3(0, 0, 1), 0, 0.076)
        if (pin.intersectObjects(meshes('links' + code)).length) issues.push(code + ' blocked fork sleeve')
        for (const k of [-1, 1]) {
          const ray = new Raycaster(
            new Vector3(sign * 0.598 + 0.009, 0.265, -1.494 + k * 0.033),
            new Vector3(0, 0, k),
            0,
            0.004,
          )
          const cheek = ray.intersectObjects(meshes('damper' + code, 'Lower fork'))[0]
          ray.ray.origin.z = -1.494 + k * 0.037
          ray.ray.direction.z = -k
          const sleeve = ray.intersectObjects(meshes('links' + code, 'Fork eye'))[0]
          if (!cheek || !sleeve || Math.abs(cheek.distance + sleeve.distance - 0.004) > 0.0001)
            issues.push(code + ' fork misses sleeve ' + k)
        }
      }
      clear(bar, bar, 'Torsion tube', name + ' clamp')
      // Clamp feet must land on actual subframe metal at each bolt.
      const frontBar = axle === 'f',
        sub = frontBar ? 'frontSub' : 'rearSub'
      for (const k of [-1, 1]) {
        const origin = new Vector3(
          (s === 'l' ? -1 : 1) * (frontBar ? 0.319 : 0.344),
          frontBar ? 0.45 : 0.37,
          (frontBar ? -1.616 : 1.693) + k * 0.047,
        )
        const ray = new Raycaster(origin, new Vector3(0, -1, 0))
        const foot = ray.intersectObjects(meshes(bar, name + ' clamp')).at(-1)
        const mount = ray.intersectObjects(meshes(sub))[0]
        if (!foot || !mount || Math.abs(foot.distance - mount.distance) > 0.0001)
          issues.push(code + ' floating saddle ' + k)
      }
      clear(bar, 'links' + code)
      clear(bar, 'knuckle' + code)
      const spring = 'spring' + code,
        damper = 'damper' + code
      for (const m of meshes(spring, 'Helical spring')) {
        const hit = crossing(m.geometry, m.geometry)
        if (hit)
          issues.push(
            code + ' winding penetrates itself at ' + hit.toArray().map((v) => Math.round(v * 1000)),
          )
      }
      for (const neighbour of [
        damper,
        'frame',
        'links' + code,
        'upper' + code,
        axle === 'f' ? 'frontSub' : 'rearSub',
      ])
        clear(spring, neighbour)
      for (const seat of ['Lower', 'Upper']) clear(spring, spring, 'Helical spring', seat + ' spring seat')
      for (const item of ['frame', 'upper' + code, 'links' + code]) clear(damper, item)
      for (const pair of [
        ['Damper body', 'Piston rod'],
        ['Dust boot', 'Damper body'],
        ['Upper mount', 'Dust boot'],
      ])
        clear(damper, damper, ...pair)
      clear('upper' + code, 'liner' + code)
      // Probe the load path through the actual seat and support surfaces.
      // Simple collision checks cannot distinguish a gap from a snug fit.
      for (const upper of [false, true]) {
        const front = axle === 'f',
          sign = upper ? 1 : -1
        const seat = meshes(spring, (upper ? 'Upper' : 'Lower') + ' spring seat')
        const coil = meshes(spring, 'Helical spring')
        const bounds = new Box3()
        for (const m of coil) bounds.expandByObject(m, true)
        const x = (s === 'l' ? -1 : 1) * (front ? 0.535 : 0.497),
          z = front ? -1.494 : 1.496
        const end = upper ? bounds.max.y : bounds.min.y
        const probe = new Raycaster(new Vector3(x, end - sign * 0.002, z + 0.056), new Vector3(0, sign, 0))
        const contact = probe.intersectObjects(seat)[0]
        if (!contact || Math.abs(contact.point.y - end) > 0.00015)
          issues.push(spring + ' not seated ' + upper)
        const support = front
          ? meshes(damper, upper ? 'Upper mount' : 'Damper body')
          : meshes(upper ? 'frame' : 'links' + code)
        probe.ray.origin.z = z + (front ? 0.046 : 0.052)
        const back = probe.intersectObjects(seat).at(-1),
          face = probe.intersectObjects(support)[0]
        if (!back || !face || Math.abs(face.point.y - back.point.y) > 0.00015)
          issues.push(
            spring + ' unsupported ' + (upper ? 'top' : 'bottom') + ' ' + [back?.point.y, face?.point.y],
          )
      }
      clear(bar, 'damper' + code)
      if (axle === 'r') {
        clear(bar, 'toe' + code)
        clear(damper, damper, 'Through bolt', 'Lower eye')
        const centre = new Vector3((s === 'l' ? -1 : 1) * 0.607, 0.313, 1.43)
        const axis = new Raycaster(centre, new Vector3(0, 0, 1), 0, 0.121)
        for (const m of [...meshes(damper, 'Lower eye'), ...meshes('links' + code)]) {
          if (axis.intersectObject(m).length) issues.push(code + ' rear eye bore blocked')
        }
      }
      const anchor = axle === 'f' ? 'damper' : 'knuckle'
      const link = meshes(bar, name + ' drop link')
      assert(link.length)
      // Probe the two opposing faces directly. The overall link bounds
      // can include the joint even when the pin falls short.
      const front = axle === 'f',
        side = s === 'l' ? -1 : 1
      const pivot = new Vector3(side * (front ? 0.549 : 0.706), front ? 0.389 : 0.443, front ? -1.568 : 1.477)
      function faceDistance(objects, direction) {
        const axis = new Vector3(direction * side, 0, 0)
        const origin = pivot.clone().addScaledVector(axis, -0.002)
        return new Raycaster(origin, axis, 0, 0.004).intersectObjects(objects)[0]?.distance
      }
      const pin = faceDistance(link, front ? 1 : -1)
      const boss = faceDistance(meshes(anchor + code), front ? -1 : 1)
      if (!pin || !boss || Math.abs(pin + boss - 0.004) > 0.0001)
        issues.push(code + ' drop link misses ' + anchor)
    }
  }
  assert.equal(issues.length, 0, issues.join('\n'))
}
