import assert from 'node:assert/strict'
import { crossing } from './intersections.mjs'
// The first third is normal use. Later separation is an exploded diagram.
export function checkConsoleTravel(study) {
  const sections = new Map([...study.items.values()].map((p) => [p.name, p.group]))
  const problems = new Set()
  for (let i = 0; i <= 12; i++) {
    study.arrange((0.33 * i) / 12)
    const baked = new Map()
    function world(m) {
      if (!baked.has(m)) baked.set(m, m.geometry.clone().applyMatrix4(m.matrixWorld))
      return baked.get(m)
    }
    for (const [moving, obstacles] of [
      [
        'Sliding cover',
        ['Wireless charging cradle', 'Front storage bin', 'Cupholder cassette', 'Console carrier'],
      ],
      ['Padded armrest', ['Armrest bin', 'Rear touchscreen', 'Console carrier', 'Cupholder cassette']],
    ]) {
      for (const name of obstacles) {
        const key = moving + ' / ' + name
        if (problems.has(key)) continue
        for (const m of sections.get(moving).children)
          for (const n of sections.get(name).children) if (crossing(world(m), world(n))) problems.add(key)
      }
    }
    for (const g of baked.values()) g.dispose()
  }
  study.arrange(0)
  assert.equal(problems.size, 0, [...problems].join('\n'))
}

import { Raycaster, Vector3 } from 'three'
export function checkRearConsole(study) {
  const sections = new Map([...study.items.values()].map((p) => [p.name, p.group]))
  const arm = sections.get('Folding centre armrest')
  study.arrange(0.33)
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  const depth = (x) => {
    ray.ray.origin.set(x, 1.15, 0.606)
    return ray.intersectObject(arm)[0]?.point.y
  }
  for (const s of [-1, 1]) {
    const lip = depth(s * 0.108),
      floor = depth(s * 0.052)
    assert(lip - floor > 0.05 && lip - floor < 0.1, 'missing rear cup recess ' + s)
  }
  for (let i = 0; i <= 12; i++) {
    study.arrange((0.33 * i) / 12)
    for (const mesh of arm.children) {
      const g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
      for (const name of ['Centre seatback', 'Centre head restraint', 'Rear cushion']) {
        for (const other of sections.get(name).children) {
          const hit = crossing(g, other.geometry)
          assert(
            !hit,
            'armrest crosses ' +
              name +
              ' at ' +
              hit?.toArray().map((x) => Math.round(x * 1000)) +
              ' step ' +
              i,
          )
        }
      }
      g.dispose()
    }
  }
  study.arrange(0)
  assert.equal(arm.children[0].rotation.x, 0)
}

export function checkSockets(parts) {
  const consolePart = parts.get('console').group
  // Measure the actual wall, opening and tongue, in mm. A painted decal
  // cannot pass the same depth test as a hollow connector.
  function depth(x, y, z, sign) {
    const ray = new Raycaster(new Vector3(x, y, z).multiplyScalar(0.001), new Vector3(0, 0, sign))
    return ray.intersectObject(consolePart)[0]?.distance * 1000
  }
  for (const [x, y, z, s] of [
    [-19, 497, 300, -1],
    [19, 497, 300, -1],
    [0, 674, 120, 1],
  ]) {
    const face = depth(x + 4.8, y, z, s),
      inside = depth(x + 3.6, y + 1, z, s),
      tongue = depth(x, y, z, s)
    assert(
      inside - face > 3 && tongue - face > 0.4 && inside - tongue > 1,
      'USB-C recess missing at ' + [x, y, z],
    )
  }
  assert(depth(0, 636, -367, -1) - depth(13, 636, -367, -1) > 12, 'missing accessory socket')
}
