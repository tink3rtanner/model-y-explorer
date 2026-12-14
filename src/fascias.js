import { projector, cameraLens } from './optics.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { batch, finish, patch, profile } from './surfaces.js'

// Small surface details in millimetres, mounted to the same bodies as the
// original light housings, bumper covers and liftgate.
export function fascias(parts) {
  const { push, flush } = batch(parts)
  const sheets = new Map()
  const rubber = finish(0x0d1015, 0.09, 0.55),
    piano = finish(0x111318, 0.43, 0.19),
    al = finish(0xadb3b8, 0.74, 0.29)
  const red = finish(0x990011, 0.22, 0.23, { emissive: 0xfc0610, emissiveIntensity: 0.66 })
  const white = finish(0xe3f7ff, 0.05, 0.15, { emissive: 0xd3ecff, emissiveIntensity: 2 })
  const edge = finish(0x46484e, 0.55, 0.33)
  const tag = (id, name, delta, description, material) => {
    flush()
    for (const m of parts.get(id).group.children)
      m.userData.section ??= { name, description, delta, material }
  }
  const put = (id, m, g) => push(id, m, g.scale(0.001, 0.001, 0.001))
  function block(id, m, x, y, z, w, h, d, r = 1, angle = 0) {
    put(id, m, new RoundedBoxGeometry(w, h, d, 2, r).rotateX(angle).translate(x, y, z))
  }
  function circle(id, m, x, y, z, r, l) {
    put(id, m, new T.CylinderGeometry(r, r, l, 36).rotateX(Math.PI / 2).translate(x, y, z))
  }
  tag(
    'bumper',
    'Bumper cover & ducts',
    [0, 0, 0],
    'The painted surface wraps around the front corners. The lower opening directs air toward the cooling stack.',
  )
  block('bumper', rubber, 0, 325, -2183, 1164, 195, 18, 6)
  for (let j = -45; j <= 45; j++) {
    const x = j * 12
    block('bumper', piano, x, 337, -2197, 3, 143, 13)
  }
  for (let j = -3; j <= 3; j++) block('bumper', rubber, 0, 334 + j * 19, -2214, 1114, 3, 14)
  tag(
    'bumper',
    'Intake grille',
    [0, -0.108, 0.227],
    'The narrow ribs span the opening ahead of the shutter and cooling stack.',
  )
  cameraLens((m, g) => put('bumper', m, g.translate(0, 412, -2354)))
  tag(
    'bumper',
    'Front camera',
    [0, 0.072, -0.182],
    'The front camera looks through a small aperture above the air intake.',
  )

  tag(
    'bar',
    'Lamp housing',
    [0, 0, 0],
    'The long lens follows the leading edge of the bonnet and wraps onto each wing.',
  )
  const path = profile([
    [0, 738, -2318],
    [162, 738, -2316],
    [319, 742, -2309],
    [426, 744, -2298],
    [506, 747, -2283],
    [555, 754, -2263],
    [615, 758, -2233],
    [670, 765, -2197],
    [734, 775, -2142],
    [795, 786, -2076],
    [840, 796, -2013],
    [867, 818, -1923],
  ])
  // Sweep along the lamp rather than across its width. The outer ends
  // turn steeply back, so the last few mm need more cross sections.
  for (const side of [-1, 1]) {
    put(
      'bar',
      white,
      patch(216, 12, (u, v) => {
        const x = 861 * Math.sin(u * 1.525),
          [y, z] = path(x)
        const flare = T.MathUtils.smoothstep(x, 480, 789)
        const half = (6 + 9 * flare) * (1 - 0.96 * T.MathUtils.smoothstep(x, 837, 861))
        const dy = (2 * v - 1) * half
        return [x * side, y + dy, z - 3.2 + dy * 0.33 - 1.8 * Math.sin(v * Math.PI)]
      }),
    )
  }
  tag(
    'bar',
    'Daytime light guide',
    [0, 0.092, -0.096],
    'A slim continuous guide carries the white light across the nose.',
  )
  tag(
    'rear',
    'Rear fascia',
    [0, 0, 0],
    'The outer fascia carries the rear reflectors and meets the lower diffuser.',
  )
  block('rear', piano, 0, 444, 2311, 335, 170, 14, 7, 0.431)
  block('rear', rubber, 0, 441, 2319, 316, 153, 5, 2, 0.431)
  for (const s of [-1, 1])
    for (const y of [-1, 1]) {
      circle('rear', edge, 89 * s, 441 + 55 * y, 2324 + 25 * y, 7, 5)
      circle('rear', rubber, 89 * s, 441 + 55 * y, 2327 + 25 * y, 3, 3)
    }
  tag(
    'rear',
    'Plate carrier',
    [0, 0, 0.199],
    'The licence plate fits over a sloped carrier between the two reflectors.',
  )

  tag(
    'tail',
    'Reflector & lens',
    [0, 0, 0],
    'The centre panel uses an indirect light reflected from the upper edge.',
  )
  put(
    'tail',
    red,
    patch(108, 4, (u, v) => {
      const x = (u - 0.5) * 1344,
        y = 1061 + 8 * v
      return [x, y, 2142 - 1.55 * (y - 1061) - 0.00014 * x * x]
    }),
  )
  tag(
    'tail',
    'Indirect light strip',
    [0, 0.129, 0.075],
    'A continuous strip illuminates the recessed panel below the lip.',
  )
  // The five glyphs lie on a curved, steeply raked reflector.
  const paths = [
    [
      [-15, 9, 15, 9],
      [0, 6, 0, -9],
    ],
    [
      [-14, 9, 14, 9],
      [-14, 0, 14, 0],
      [-14, -9, 14, -9],
    ],
    [
      [14, 9, -13, 9],
      [-13, 9, -13, 0],
      [-13, 0, 13, 0],
      [13, 0, 13, -9],
      [13, -9, -14, -9],
    ],
    [
      [-13, 9, -13, -9],
      [-13, -9, 14, -9],
    ],
    [
      [-14, 9, 14, 9],
      [-12, -9, -12, 1],
      [-12, 1, 12, 1],
      [12, 1, 12, -9],
    ],
  ]
  for (const [i, segments] of paths.entries())
    for (const [a, b, c, d] of segments) {
      const x = (i - 2) * 118 + (a + c) / 2,
        y = 1034 + (b + d) * 0.5
      block(
        'tail',
        piano,
        x,
        y,
        2186 - (y - 1034) * 1.62 - 0.000155 * x * x,
        Math.abs(a - c) + 3,
        (Math.abs(b - d) + 3) * 1.9,
        5,
        1,
        -1.02,
      )
    }
  tag('tail', 'Liftgate lettering', [0, 0.04, 0.214], 'The dark letters sit on the curved light panel.')
  tag('hatch', 'Liftgate panels', [0, 0, 0], 'The outer liftgate panels frame the rear light assembly.')
  function badge(m, x, y, w, h, depth) {
    put(
      'hatch',
      m,
      new RoundedBoxGeometry(w, h, 2, 1, 0.8)
        .rotateX(-0.245)
        .rotateY(0.137)
        .translate(x, y, 2270 - 0.245 * (y - 782) - 0.137 * (x - 487) + depth),
    )
  }
  badge(al, 487, 782, 111, 46, 3)
  badge(piano, 487, 782, 107, 42, 5)
  for (let i = -4; i <= 4; i++) {
    const w = 89 - Math.abs(i) * 8
    badge(i < 0 ? al : red, 487 + i * 2, 782 + i * 4, w, 2.25, 7)
  }
  tag(
    'hatch',
    'Performance emblem',
    [0.107, 0, 0.12],
    'The liftgate carries the model-specific accent badge. The relief here is illustrative.',
  )
  // Project the folded channels onto the actual paint surface. The old
  // interpolated crown overshot the skin near the cowl and outer corners.
  tag('hood', 'Outer panel', [0, 0.2, 0], 'The painted outer sheet defines the bonnet crown.')
  function channel(x0, z0, x1, z1, width) {
    const length = Math.hypot(x1 - x0, z1 - z0)
    const offsets = [
      [-1, 1],
      [-0.8, 3],
      [-0.64, 14],
      [-0.5, 17],
      [0.5, 17],
      [0.64, 14],
      [0.8, 3],
      [1, 1],
    ]
    put(
      'hood',
      edge,
      patch(40, 7, (u, v) => {
        const [k, h] = offsets[Math.round(v * 7)]
        const x = x0 + u * (x1 - x0) + (width * k * (z1 - z0)) / length
        const z = z0 + u * (z1 - z0) - (width * k * (x1 - x0)) / length
        return [x, surface('hood', x, z).y - h - 3, z]
      }),
    )
  }
  for (const side of [-1, 1]) {
    channel(0, -2170, side * 448, -2120, 31)
    channel(side * 448, -2120, side * 537, -1340, 35)
    channel(side * 537, -1340, 0, -1340, 32)
    channel(side * 479, -1815, 0, -2156, 32)
    channel(side * 479, -1815, 0, -1352, 31)
    channel(side * 482, -1815, 0, -1815, 21)
    block('hood', al, side * 515, 1031, -1354, 62, 8, 92, 4, -0.2)
    for (const i of [-1, 1])
      put(
        'hood',
        piano,
        new T.CylinderGeometry(10, 10, 9, 6).translate(side * 515, 1024 + i * 5, -1354 + i * 26),
      )
  }
  tag(
    'hood',
    'Inner reinforcement',
    [0, 0, 0],
    'The folded channels brace the underside. Rib paths and hinge plates are estimated.',
  )
  block('hood', edge, 0, 798, -2170, 143, 13, 65, 6, -0.43)
  put(
    'hood',
    al,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [
          [-26, 805],
          [-25, 773],
          [-17, 768],
          [17, 768],
          [25, 773],
          [26, 805],
        ].map(([x, y]) => new T.Vector3(x, y, -2170)),
      ),
      32,
      5,
      12,
    ),
  )
  tag('hood', 'Latch loop', [0, -0.14, 0], 'The striker sits on the centreline near the leading edge.')

  const inner = profile([
    [650, 2321],
    [700, 2303],
    [800, 2265],
    [925, 2235],
    [990, 2155],
    [1060, 2099],
    [1110, 2176],
    [1150, 2260],
    [1195, 2272],
  ])
  // The shoulder turns forward faster above the light bar. Carry
  // that return into the backing panel and its pressed ribs together.
  const carrier = (x, y) =>
    inner(y) -
    0.00015 * x * x -
    8 * Math.cos(x * 0.022) * Math.sin(((y - 678) / 503) * Math.PI) -
    20 * T.MathUtils.smoothstep(Math.abs(x), 420, 536) * T.MathUtils.smoothstep(y, 1050, 1160)
  put(
    'hatch',
    edge,
    patch(84, 68, (u, v) => {
      const y = 678 + v * 503,
        x = (2 * u - 1) * 536
      return [x, y, carrier(x, y)]
    }),
  )
  for (const side of [-1, 1]) {
    for (const x of [212, 483]) {
      put(
        'hatch',
        rubber,
        patch(12, 52, (u, v) => {
          const y = 698 + v * 457,
            dx = side * (x + (u - 0.5) * 58)
          return [dx, y, carrier(dx, y) - 18 * Math.sin(u * Math.PI)]
        }),
      )
    }
    block('hatch', piano, side * 371, 798, 2234, 132, 52, 33, 14, -0.24)
    block('hatch', edge, side * 371, 801, 2216, 99, 25, 8, 4, -0.24)
  }
  block('hatch', rubber, 0, 697, 2303, 105, 61, 41, 11)
  block('hatch', al, 0, 686, 2280, 44, 31, 11, 5)
  tag(
    'hatch',
    'Inner carrier & latch',
    [0, 0, -0.28],
    'The inner panel spans the opening behind the light bar. Its stamped ribs and lower latch are illustrative.',
  )

  tag('mirror', 'Shell & stem', [0, 0, 0], 'The mirror housing hangs from a short windscreen mount.')
  put(
    'mirror',
    finish(0xc1d5e1, 0.83, 0.105),
    patch(96, 12, (u, v) => {
      const a = u * Math.PI * 2,
        f = (t) => Math.sign(t) * Math.pow(Math.abs(t), 0.48) * v
      const x = f(Math.cos(a)),
        y = f(Math.sin(a))
      return [5 + 114 * x, 1375 + 25 * y, -412 - 7 * y + 4 * x * x + 1.2 * (1 - v)]
    }),
  )
  tag('mirror', 'Reflective glass', [0, 0, 0.067], 'A thin reflective surface sits inside the raised bezel.')
  for (const side of [-1, 1]) {
    const lamp = 'lamp' + (side < 0 ? 'l' : 'r'),
      corner = 'corner' + (side < 0 ? 'l' : 'r')
    tag(
      lamp,
      'Lens & surround',
      [0, 0, -0.11],
      'The dark lens sits low in the fascia below the running light.',
    )
    for (const [x, y, z] of [
      [696, 622, -2172],
      [738, 624, -2141],
      [777, 625, -2108],
    ]) {
      projector((m, g) => put(lamp, m, g.rotateY(-side * 0.58).translate(side * x, y, z)))
    }
    tag(
      lamp,
      'Projector study',
      [0, 0, 0.089],
      'Curved glass, retaining rings, segmented reflectors and cooling fins. Internal layout, dimensions and module count are illustrative.',
    )
    // The supplier mesh includes a detached end face inside the rear bar.
    // Keep it with that bar so the body-mounted lens isolates cleanly.
    const strip = parts.get(corner).group.children.at(-1)
    const pos = strip.geometry.attributes.position
    const idx = strip.geometry.index?.array || Array.from({ length: pos.count }, (_, i) => i)
    const keep = [],
      end = []
    for (let i = 0; i < idx.length; i += 3) {
      const tri = [idx[i], idx[i + 1], idx[i + 2]]
      ;(tri.every((j) => pos.getZ(j) > 2.065) ? end : keep).push(...tri)
    }
    if (end.length) {
      const compact = (indices) => {
        const g = strip.geometry.clone().setIndex(indices).toNonIndexed()
        g.computeBoundingBox()
        return g
      }
      const piece = new T.Mesh(compact(end), strip.material)
      piece.userData.section = parts.get('tail').group.children[0].userData.section
      parts.get('tail').group.add(piece)
      strip.geometry = compact(keep)
    }
  }
  // Locate fine details on the curved outer sheets. Cast against the
  // original panel alone so a neighbouring trim piece cannot catch a ray.
  function surface(id, x, z) {
    // Thousands of rays follow the bonnet channels. Bin each triangle
    // by its footprint once, then probe just the local 50 mm cell.
    const cell = (v) => Math.floor(v * 20)
    if (!sheets.has(id)) {
      const bins = new Map()
      const { index, attributes } = parts.get(id).group.children[0].geometry
      const vertices = Array.from({ length: attributes.position.count }, (_, i) =>
        new T.Vector3().fromBufferAttribute(attributes.position, i),
      )
      for (let i = 0; i < index.count; i += 3) {
        const tri = [vertices[index.getX(i)], vertices[index.getX(i + 1)], vertices[index.getX(i + 2)]]
        const { min, max } = new T.Box3().setFromPoints(tri)
        for (let u = cell(min.x); u <= cell(max.x); u++)
          for (let v = cell(min.z); v <= cell(max.z); v++) {
            const key = u + ',' + v
            if (!bins.has(key)) bins.set(key, [])
            bins.get(key).push(tri)
          }
      }
      sheets.set(id, bins)
    }
    const ray = new T.Ray(new T.Vector3(x * 0.001, 2, z * 0.001), new T.Vector3(0, -1, 0))
    const hit = new T.Vector3()
    let top = -Infinity
    for (const tri of sheets.get(id).get(cell(ray.origin.x) + ',' + cell(ray.origin.z)) || []) {
      if (ray.intersectTriangle(...tri, false, hit)) top = Math.max(top, hit.y)
    }
    if (!Number.isFinite(top)) throw Error('Missing surface ' + id + ' ' + x + ' ' + z)
    return new T.Vector3(x, top * 1000, z)
  }
  function trace(id, m, r, points) {
    put(id, m, new T.TubeGeometry(new T.CatmullRomCurve3(points), points.length * 2, r, 8))
  }
  // Keep the imported skins distinct from the hardware added behind them.
  for (const id of ['fenderl', 'fenderr', 'quarterl', 'quarterr', 'roof', 'wind']) {
    const [outer, ...trim] = parts.get(id).group.children
    outer.userData.section = { name: 'Outer skin', delta: [0, 0, 0], description: parts.get(id).description }
    for (const m of trim)
      m.userData.section = {
        name: 'Edge trim',
        delta: [0, 0.09, 0],
        description: 'The perimeter trim follows the edge of the outer sheet.',
      }
  }
  // Rear defogger conductors, bus strips and their two connector pads.
  const copper = finish(0x664339, 0.42, 0.38)
  for (let j = 0; j < 15; j++) {
    const z = 1410 + 44 * j
    trace(
      'rearGlass',
      copper,
      0.51,
      Array.from({ length: 21 }, (_, i) => surface('rearGlass', 45 * (i - 10), z)),
    )
  }
  for (const s of [-1, 1]) {
    trace(
      'rearGlass',
      edge,
      1.8,
      Array.from({ length: 15 }, (_, i) => surface('rearGlass', 450 * s, 1410 + i * 44)),
    )
    const q = surface('rearGlass', 450 * s, 1542)
    block('rearGlass', rubber, q.x, q.y - 4, q.z, 17, 9, 30, 3, 0.25)
    // Bonding strips under the fixed roof glass.
    trace(
      'roof',
      rubber,
      4,
      Array.from({ length: 32 }, (_, i) => {
        const p = surface('roof', s * (596 - i * 1.69), -155 + i * 43)
        p.y -= 10
        return p
      }),
    )
    for (const isFront of [true, false]) {
      const id = (isFront ? 'fender' : 'quarter') + (s < 0 ? 'l' : 'r')
      const pts = []
      for (let j = 0; j <= 22; j++) {
        const z = isFront ? -1750 + 24 * j : 1320 + 21 * j
        const y = isFront ? 892 + j * 1.8 : 994 - j * 1.7
        const ray = new T.Raycaster(new T.Vector3(2 * s, y * 0.001, z * 0.001), new T.Vector3(-s, 0, 0))
        const p = ray.intersectObject(parts.get(id).group.children[0])[0].point.multiplyScalar(1000)
        pts.push(p)
      }
      // The light-bar ends leave a narrow sight line into the front
      // compartment. Follow the wing's rolled seam with a recessed seal.
      if (isFront) {
        trace(
          id,
          rubber,
          6,
          [
            [511, 766, -2241],
            [524, 789, -2198],
            [546, 829, -2132],
            [565, 860, -2064],
            [585, 892, -1985],
          ].map(([x, y, z]) => new T.Vector3(s * x, y, z)),
        )
        tag(id, 'Edge trim', [0, 0.09, 0], 'The recessed seal closes the joint beside the front light bar.')
      }
      // Return flange on the reverse of each side panel.
      put(
        id,
        edge,
        patch(22, 6, (u, v) => {
          const p = pts[Math.round(22 * u)]
          return [p.x - s * (2 + 17 * Math.sin(v * Math.PI)), p.y - 28 * v, p.z]
        }),
      )
      for (const j of [2, 11, 20]) {
        const p = pts[j]
        put(
          id,
          rubber,
          new T.CylinderGeometry(7, 7, 6, 12).rotateZ(Math.PI / 2).translate(p.x - s * 19, p.y - 14, p.z),
        )
      }
    }
  }
  // Small retainers on the curved wiper rails.
  for (const [x, y, z] of [
    [-570, 1069, -1122],
    [-150, 1097, -1186],
    [150, 1096, -1204],
    [660, 1070, -1102],
  ]) {
    block('wipers', rubber, x, y, z, 21, 10, 14, 4)
    put('wipers', edge, new T.CylinderGeometry(3, 3, 4, 12).translate(x, y + 5, z))
  }
  // Three optical apertures behind the top band of the windscreen.
  block('wind', rubber, 0, 1475, -389, 181, 33, 83, 12, -0.32)
  for (let i = -1; i <= 1; i++) {
    cameraLens((m, g) => put('wind', m, g.translate(i * 46, 1466, -433)))
  }
  flush()
  for (const s of [-1, 1])
    for (const panel of ['fender', 'quarter']) {
      tag(
        panel + (s < 0 ? 'l' : 'r'),
        'Inner flange',
        [-s * 0.12, 0, 0],
        'The folded return and fasteners sit inboard of the painted skin. Locations are estimated.',
      )
    }
  tag('roof', 'Bonding strips', [0, -0.12, 0], 'The two strips follow the underside of the curved roof.')
  tag(
    'wind',
    'Camera shroud',
    [0, -0.1, 0.15],
    'The camera housing and apertures sit behind the windscreen. Their positions are illustrative.',
  )
}
