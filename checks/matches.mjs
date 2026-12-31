import { bladeLengths } from './wipers.mjs'
import assert from 'node:assert/strict'
import { Box3, Raycaster, Vector3 } from 'three'
import { links } from './sources.mjs'

// Count physical sites after material batching, not the strings in the
// inspector. A washer, screw body and head can occupy one fastener site.
function sites(meshes, axis = 'x', other = 'z', minSpan = 0) {
  const found = []
  for (const { geometry } of meshes) {
    const ids =
        geometry.index?.array ?? Array.from({ length: geometry.attributes.position.count }, (_, i) => i),
      pos = geometry.attributes.position
    const parent = Array.from({ length: pos.count }, (_, i) => i)
    function root(i) {
      while (parent[i] !== i) i = parent[i]
      return i
    }
    // Join split normals at equal positions before counting connected islands.
    const seen = new Map()
    for (let i = 0; i < pos.count; i++) {
      const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((v) => Math.round(v * 1e6)).join(',')
      if (seen.has(key)) parent[i] = seen.get(key)
      else seen.set(key, i)
    }
    for (let i = 0; i < ids.length; i += 3) {
      const a = root(ids[i])
      parent[root(ids[i + 1])] = a
      parent[root(ids[i + 2])] = a
    }
    const boxes = new Map()
    for (let i = 0; i < pos.count; i++) {
      const id = root(i)
      if (!boxes.has(id)) boxes.set(id, new Box3())
      boxes.get(id).expandByPoint(new Vector3().fromBufferAttribute(pos, i))
    }
    for (const box of boxes.values()) {
      if (minSpan && Math.max(...box.getSize(new Vector3())) < minSpan) continue
      const c = box.getCenter(new Vector3())
      if (!found.some((p) => Math.hypot(c[axis] - p[axis], c[other] - p[other]) < 0.012)) found.push(c)
    }
  }
  return found
}
export function checkMatches(parts) {
  const problems = [],
    report = {}
  const section = (id, name) => parts.get(id).group.children.filter((m) => m.userData.section?.name === name)
  function expect(id, feature, actual, nominal, ref, tolerance = 0) {
    assert(links[ref], ref)
    ;(report[id] ??= []).push({
      feature,
      actual: Number(actual.toFixed(2)),
      nominal,
      ref,
      unit: tolerance ? 'mm' : 'count',
    })
    if (!Number.isFinite(actual) || Math.abs(actual - nominal) > tolerance)
      problems.push(id + ' ' + feature + ' expected ' + nominal + ', found ' + actual + ' (' + ref + ')')
  }
  // Pins run on two different axes. Count the long through-shanks alone,
  // excluding the nuts and washers batched into other materials.
  expect(
    'rearSub',
    'Drive bolts',
    sites(section('rearSub', 'Drive bolts'), 'x', 'y', 0.06).length,
    3,
    'RR-S13',
  )
  expect(
    'frontSub',
    'Front mount bolt',
    sites(section('frontSub', 'Front mount bolt'), 'y', 'z', 0.06).length,
    1,
    'FR-S27',
  )
  const lengths = bladeLengths(parts)
  for (const [side, nominal] of [
    ['Driver', 650],
    ['Passenger', 500],
  ])
    expect('wipers', side + ' blade', lengths[side], nominal, 'blades', 0.2)
  for (const [id, label, n] of [
    ['dash', 'Front touchscreen', 16],
    ['console', 'Rear touchscreen', 8],
  ]) {
    const pixels = section(id, label).filter((m) => m.material.name === 'Display pixels')
    const bounds = new Box3()
    for (const m of pixels) bounds.expandByObject(m, true)
    expect(id, 'Display diagonal', bounds.getSize(new Vector3()).length() * 1000, n * 25.4, 'screens', 0.05)
  }
  for (const [id, label, n, ref, axis] of [
    ...['l', 'r'].flatMap((s) => [
      ...[
        ['links', 'rearLowerAft'],
        ['fore', 'rearLowerFore'],
        ['upper', 'rearUpperAft'],
        ['upperFore', 'rearLinks'],
        ['toe', 'rearToe'],
      ].flatMap(([id, ref]) => [
        [id + 'r' + s, 'Inner bolt', 1, ref, 'y'],
        [id + 'r' + s, 'Outer bolt', 1, id === 'links' ? 'rearKnuckle' : ref, 'y'],
      ]),
      ['upperf' + s, 'Mount bolts', 4, 'upperArm', 'z'],
      ['upperf' + s, 'Pinch bolt', 1, 'upperArm', 'y'],
      ['linksf' + s, 'Pivot bolts', 2, 'lateralLink', 'z'],
      ['linksf' + s, 'Stud and nut', 1, 'lateralLink', 'z'],
      ['aftf' + s, 'Pivot bolt', 1, 'complianceLink', 'z'],
      ['aftf' + s, 'Stud and nut', 1, 'complianceLink', 'z'],
    ]),
    ['ski', 'Centre bolts', 4, 'PK-S22', 'z'],
    ['ski', 'End bolts', 2, 'PK-S22', 'z'],
    ['cables', 'Front bracket bolt', 1, 'PK-S22', 'z'],
    ['cables', 'Rear bracket bolt', 1, 'PK-S23', 'z'],
    ['cables', 'Battery bracket nut', 1, 'PK-S23', 'y'],
    ['frontSub', 'Body bolts', 8, 'FR-S27', 'z'],
    ['frontSub', 'Crush can bolts', 4, 'FR-S27', 'z'],
    ['frame', 'Isolator bolts', 6, 'DU-S03', 'z'],
    ['rearSub', 'Body bolts', 4, 'RR-S15', 'z'],
    ['rearSub', 'Shear plate bolts', 4, 'RR-S16', 'y'],
    ['rack', 'Rack bolts', 4, 'steeringGear', 'z'],
    ['rack', 'Outer studs', 2, 'tieRod', 'z'],
    ['rack', 'Locknuts', 2, 'steeringGear', 'z'],
    ['wheel', 'Scroll rollers', 2, 'controls', 'y'],
    ['wheel', 'Column nuts', 4, 'BD-S10', 'z'],
    ['dash', 'Climate bolts', 5, 'BD-S10', 'y'],
    ['dash', 'Pillar bolts', 4, 'BD-S10', 'y'],
  ])
    expect(id, label, sites(section(id, label), 'x', axis).length, n, ref)
  for (const [label, n] of [
    ['Corner bolts', 2],
    ['Fascia bolts', 3],
    ['Torx bolts', 4],
    ['Liner clips', 6],
    ['Locating tabs', 6],
  ])
    expect('valance', label, sites(section('valance', label)).length, n, 'OR-S03')
  for (const [end, offset, width] of [
    ['f', 40, 241.3],
    ['r', 48, 266.7],
  ])
    for (const side of ['l', 'r']) {
      const code = end + side,
        id = 'rim' + code,
        sign = side === 'l' ? -1 : 1
      const c = parts.get('tyre' + code).center
      const group = parts.get(id).group
      // Start inside the rim, away from the five stud holes. Measure
      // the actual mounting surface from the tyre centre plane.
      const origin = c.clone()
      origin.y += 0.044
      const hit = new Raycaster(origin, new Vector3(sign, 0, 0)).intersectObject(group)[0]
      expect(id, 'Offset', hit?.distance * 1000, offset, 'PF-S09', 0.1)
      const rings = new Map()
      for (const { geometry: g } of group.children) {
        const pos = g.attributes.position
        for (let i = 0; i < pos.count; i++) {
          const r = Math.hypot(pos.getY(i) - c.y, pos.getZ(i) - c.z)
          // Group circumferential loops by axial station and radius. Skip
          // isolated spoke vertices which pass near the nominal diameter.
          const x = 1000 * (pos.getX(i) - c.x)
          if (Math.abs(r - 0.2667) > 0.001) continue
          const key = Math.round(x * 100) + ',' + Math.round(r * 1e5)
          if (!rings.has(key)) rings.set(key, { x, d: [] })
          rings.get(key).d.push(2000 * r)
        }
      }
      const loops = [...rings.values()].filter((row) => row.d.length >= 64)
      const seat = loops.map((row) => row.x),
        diameters = loops.flatMap((row) => row.d)
      const left = seat.filter((x) => x < 0),
        right = seat.filter((x) => x > 0)
      const average = (xs) => xs.reduce((sum, x) => sum + x, 0) / xs.length
      expect(id, 'Seat width', average(right) - average(left), width, 'PF-S09', 0.1)
      expect(id, 'Seat diameter', loops.length === 2 ? average(diameters) : NaN, 533.4, 'PF-S09', 0.1)
      const span = (objects, axis) => {
        const bounds = new Box3()
        for (const m of objects) bounds.expandByObject(m, true)
        return bounds.getSize(new Vector3())[axis] * 1000
      }
      const front = end === 'f',
        shaft = 'shaft' + code
      const bar = section(shaft, 'Shaft')
      expect(shaft, 'Bar length', span(bar, 'x'), front ? 565 : 580, front ? 'DU-S16' : 'DU-S15', 0.1)
      expect(shaft, 'Bar diameter', span(bar, 'y'), front ? 25 : 28, front ? 'DU-S16' : 'DU-S15', 0.1)
      const tyre = 'tyre' + code
      expect(
        tyre,
        'Section width',
        span(parts.get(tyre).group.children, 'x'),
        front ? 255 : 275,
        'PF-S01',
        0.15,
      )
      expect(
        tyre,
        'Nominal diameter',
        span(parts.get(tyre).group.children, 'y'),
        front ? 711.9 : 725.9,
        'PF-S01',
        0.2,
      )
      const cal = 'cal' + code
      expect(cal, 'Mounting bolts', sites(section(cal, 'Mounting bolts'), 'y', 'z').length, 2, 'PF-S14')
      if (!front) expect(cal, 'Plate bolt', sites(section(cal, 'Plate bolt'), 'y', 'z').length, 1, 'PF-S13')
      const rotor = 'rotor' + code
      expect(
        rotor,
        'Disc diameter',
        span(parts.get(rotor).group.children, 'y'),
        front ? 355 : 335,
        'PF-S02',
        0.1,
      )
      // Measure both friction surfaces through the working band. The centre
      // of the hat and the backing plates are excluded from the specs.
      const ray = new Raycaster(new Vector3(0, c.y + 0.025, c.z + 0.137), new Vector3(sign, 0, 0))
      const hits = ray.intersectObject(parts.get(rotor).group)
      expect(
        rotor,
        'Disc thickness',
        (hits.at(-1).distance - hits[0].distance) * 1000,
        front ? 25 : 20,
        'PF-S02',
        0.15,
      )
      const pads = 'pads' + code
      const blocks = parts
        .get(pads)
        .group.children.filter((m) => ray.intersectObject(m).length && span([m], 'x') > 4)
      expect(pads, 'Friction blocks at probe', blocks.length, 2, 'PF-S02')
      blocks.sort((a, b) => ray.intersectObject(a)[0].distance - ray.intersectObject(b)[0].distance)
      for (const [i, m] of blocks.entries())
        expect(pads, i ? 'Outer lining' : 'Inner lining', span([m], 'x'), front ? 10 : 9, 'PF-S02', 0.1)
      const aero = 'aero' + code
      expect(aero, 'Window inserts', parts.get(aero).group.children.length, 10, 'PF-S15')
      // The exposed face of each output seal is an annulus. Probe along
      // the input axis at both published radii instead of trusting its label.
      const gear = (front ? 'front' : 'rear') + 'Gear'
      const sealRadii = []
      for (const m of parts.get(gear).group.children) {
        const pos = m.geometry.attributes.position
        for (let i = 0; i < pos.count; i++) {
          if (pos.getX(i) * sign < (sign === 1 ? 0.074 : 0.129)) continue
          const r = Math.hypot(pos.getY(i) - c.y, pos.getZ(i) - c.z)
          if (r < 0.036) sealRadii.push(r * 2000)
        }
      }
      expect(
        gear,
        side === 'l' ? 'Left seal bore' : 'Right seal bore',
        Math.min(...sealRadii),
        40,
        front ? 'DU-S16' : 'DU-S15',
        0.1,
      )
      expect(
        gear,
        side === 'l' ? 'Left seal OD' : 'Right seal OD',
        Math.max(...sealRadii),
        67,
        front ? 'DU-S16' : 'DU-S15',
        0.1,
      )
    }
  for (const [id, name, n, ref] of [
    ['frontShield', 'Seven panel bolts', 7, 'OR-S01'],
    ['frontShield', 'Two stud nuts', 2, 'OR-S01'],
    ['rearShield', 'Eleven shield bolts', 11, 'RR-S18'],
    ['rearShield', 'Liner clips', 2, 'RR-S18'],
    ['rearShield', 'Locating tabs', 2, 'RR-S18'],
    ['spoiler', 'Four bolts', 4, 'PF-S06'],
    ['spoiler', 'Five tabs', 5, 'PF-S06'],
  ])
    expect(id, name, sites(section(id, name)).length, n, ref)
  for (const id of ['seatL', 'seatR']) {
    expect(id, 'Body bolts', sites(section(id, 'Mounting bolts')).length, 4, 'ST-S01')
    expect(
      id,
      'Extension switch screws',
      sites(section(id, 'Extension switch screws'), 'y').length,
      2,
      'ST-S02',
    )
    expect(id, 'Shield clips', sites(section(id, 'Upper shield clips'), 'y').length, 3, 'ST-S02')
  }
  for (const [id, label, n, ref] of [
    ['shutter', 'Side clips', 8, 'FR-S12'],
    ['shutter', 'Bottom tabs', 6, 'FR-S25'],
    ['fan', 'Support bolts', 3, 'FR-S32'],
    ['fan', 'Retaining tabs', 3, 'FR-S32'],
  ])
    expect(id, label, sites(section(id, label)).length, n, ref)
  for (const [id, x, z, od, wall, ref] of [
    ['antif', 0.319, -1.616, 31, 4.7, 'PF-S38'],
    ['antir', 0.344, 1.693, 24.2, 4.2, 'PF-S39'],
  ]) {
    const tube = section(id, 'Torsion tube')
    const hits = new Raycaster(new Vector3(x, 1, z), new Vector3(0, -1, 0)).intersectObjects(tube)
    const levels = hits.map((h) => h.point.y * 1000).filter((y, i, a) => !i || Math.abs(y - a[i - 1]) > 0.01)
    assert.equal(levels.length, 4, id + ' tube walls')
    expect(id, 'Outside diameter', levels[0] - levels[3], od, ref, 0.1)
    expect(id, 'Wall thickness', levels[0] - levels[1], wall, ref, 0.1)
    expect(id, 'Clamp fasteners', sites(section(id, 'Clamp fasteners')).length, 4, 'SU-S01')
  }
  for (const side of ['l', 'r']) {
    const front = 'damperf' + side,
      rear = 'damperr' + side
    expect(front, 'Mount nuts', sites(section(front, 'Mount nuts')).length, 3, 'SU-S01')
    expect(rear, 'Mount bolts', sites(section(rear, 'Mount bolts')).length, 2, 'SU-S02')
    expect(rear, 'Through bolt', sites(section(rear, 'Through bolt'), 'x', 'y').length, 1, 'SU-S02')
  }
  assert.equal(problems.length, 0, problems.join('\n'))
  return report
}
