import { turned } from './turned.js'
import * as T from 'three'
import { profile, patch, tau } from './surfaces.js'

// Sweep the pad, vent and lower blade around a shared cockpit datum.
// The sweep tightens at the outer ends to return into the door openings.
export function instruments({
  section,
  put,
  box,
  line,
  rod,
  leather,
  black,
  polymer,
  alloy,
  frame,
  carbon,
  led,
  planar,
}) {
  section(
    'Dashboard carrier',
    [0, 0, -154],
    'The carrier follows the lower edge of the windscreen. The centre beam connects the sides of the cabin behind the vents.',
  )
  const brow = profile([
    [0, 0, 0],
    [240, 1, 4],
    [490, 6, 16],
    [621, 15, 32],
    [681, 18, 50],
    [708, 13, 76],
  ])
  const cross = profile([
    [0, -1016, 982],
    [0.075, -1017, 1020],
    [0.16, -990, 1044],
    [0.44, -851, 1056],
    [0.66, -762, 1046],
    [0.8, -727, 1029],
    [0.85, -723, 1017],
    [0.9, -741, 1007],
    [1, -998, 982],
  ])
  function face(u, v) {
    const x = (u - 0.5) * 1416,
      [y, z] = brow(Math.abs(x)),
      [f, h] = cross(v)
    return [x, h + y, f + z]
  }
  put(leather, patch(128, 40, face))
  for (const edge of [0, 1])
    put(
      polymer,
      patch(1, 40, (u, v) => {
        const [x, y, z] = face(edge, v)
        return [x, 1009 + (y - 1009) * u, -813 + (z + 813) * u]
      }),
    )
  for (const v of [0.68, 0.7, 0.86])
    line(
      v === 0.86 ? black : frame,
      v === 0.86 ? 2 : 0.65,
      Array.from({ length: 64 }, (_, i) => face(i / 63, v)),
      100,
    )
  // Defroster slots follow the crown so the grilles never float above it.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 49; j++) {
      const u = 0.5 + s * (0.04 + j * 0.0067)
      line(black, 1.18, [face(u, 0.21), face(u, 0.25), face(u, 0.295)], 6)
    }
    for (let j = 0; j < 9; j++) {
      const u = 0.5 + s * (0.415 + j * 0.0064)
      line(black, 2, [face(u, 0.32), face(u, 0.39), face(u, 0.47)], 9)
    }
  }
  rod(frame, 33, [-667, 932, -916], [667, 932, -916])
  for (const s of [-1, 1]) {
    box(polymer, s * 622, 946, -873, 58, 117, 177, 17)
    for (const x of [174, 521]) box(frame, s * x, 970, -921, 32, 78, 91, 11)
  }
  // Cross-car beam end plates and two lugs over each column saddle.
  for (const s of [-1, 1]) {
    box(frame, s * 663, 937, -916, 12, 113, 72, 5)
    for (const j of [-1, 1])
      rod(polymer, 15, [s * 643, 937 + j * 39, -916], [s * 657, 937 + j * 39, -916], 48)
    const x = -396 + s * 53
    box(frame, x, 882, -882, 32, 10, 106, 3)
    box(frame, x, 901, -911, 31, 35, 22, 3)
    box(frame, x, 898, -871, 12, 26, 65, 3)
  }
  section('Pillar bolts', [0, 95, -224], 'Two bolts per end plate secure the beam to the front pillars.')
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const y = 937 + j * 39
      rod(alloy, 11, [s * 669, y, -916], [s * 671, y, -916])
      rod(frame, 8, [s * 678, y, -916], [s * 671, y, -916], 6)
    }
  section(
    'Vent & carbon trim',
    [0, 90, 43],
    'The recessed air slot sits below the stitched upper pad. A thin light guide follows the carbon trim.',
  )
  const strip = (mat, y, z, h, d) => {
    const shape = profile([
      [0, -h / 2, -d],
      [0.17, -h / 2, -2],
      [0.28, -h / 2 + 1.5, 0],
      [0.71, h / 2 - 1.5, 0],
      [0.83, h / 2, -2],
      [1, h / 2, -d],
    ])
    const g = patch(128, 14, (u, v) => {
      const x = (u - 0.5) * 1416,
        [a, b] = brow(Math.abs(x)),
        [dy, dz] = shape(v)
      return [x, y + a + dy, z + b + dz]
    })
    if (mat.map) planar(g, 'y', 13)
    put(mat, g)
  }
  strip(black, 984, -751, 59, 66)
  for (const y of [964, 978, 1002]) strip(polymer, y, -739, 5, 14)
  strip(carbon, 938, -714, 46, 98)
  strip(frame, 914, -721, 5, 58)
  strip(led, 962, -718, 3.4, 13)
  for (const s of [-1, 1]) box(black, s * 695, 987, -688, 21, 95, 73, 10)
  section(
    'Glove compartment',
    [176, -131, 82],
    'The passenger-side compartment has a separate inner liner, hinge barrels and a curved front panel.',
  )
  box(polymer, 391, 838, -895, 510, 12, 118, 6)
  box(black, 391, 878, -945, 518, 93, 13, 6)
  for (const s of [-1, 1]) box(polymer, 391 + s * 251, 859, -853, 14, 135, 184, 7)
  const glove = (u, v) => {
    const x = 126 + u * 532
    return [x, 791 + v * 121 + 15 * u * u, -844 + v * 102 + 31 * u * u + 11 * Math.sin(v * Math.PI)]
  }
  put(leather, patch(56, 16, glove))
  for (const side of [0, 1])
    put(
      polymer,
      patch(6, 20, (u, v) => {
        const [x, y, z] = glove(side, v)
        return [x, y, z + u * (-875 - z)]
      }),
    )
  put(
    polymer,
    patch(44, 4, (u, v) => {
      const [x, y, z] = glove(u, 0)
      return [x, y, z + v * (-945 - z)]
    }),
  )
  for (const v of [0, 0.97])
    line(
      black,
      2.1,
      Array.from({ length: 25 }, (_, i) => glove(i / 24, v)),
    )
  for (const x of [177, 561]) rod(frame, 9, [x, 795, -856], [x + 53, 795, -856])
  section(
    'Climate module',
    [0, -225, -55],
    'The blower and distribution case mount behind the lower dash. Housing shape and duct routing are estimates.',
  )
  // The inlet side of the blower is open behind the guard.
  box(polymer, 2, 783, -940, 246, 229, 83, 20)
  box(black, 2, 785, -903, 239, 212, 18, 8)
  for (const s of [-1, 1]) {
    box(polymer, 7 + s * 101, 782, -862, 18, 198, 88, 7)
    for (let j = 0; j < 4; j++) box(frame, 7 + s * 101, 717 + j * 44, -853, 22, 4, 75, 1)
  }
  box(polymer, 2, 882, -863, 232, 18, 89, 7)
  for (let j = 0; j < 5; j++) {
    const x = j * 44 - 86
    box(frame, x, 892, -879, 26, 36, 62, 6)
    rod(black, 11, [x, 885, -853], [x, 885, -816])
  }
  section(
    'Climate bolts',
    [0, -160, 94],
    'Five fasteners attach the climate case to the beam. Their locations are estimates.',
  )
  for (let i = 0; i < 5; i++) {
    rod(alloy, 9, [i * 44 - 86, 885, -816], [i * 44 - 86, 885, -814])
    rod(frame, 6, [i * 44 - 86, 885, -814], [i * 44 - 86, 885, -807], 6)
  }
  section(
    'Blower wheel',
    [0, -322, 35],
    'A centrifugal impeller sits inside the cylindrical inlet. Blade count and motor dimensions are schematic.',
  )
  const ring = (m, points) => put(m, turned('z', [7, 785, 0], points, 128))
  ring(black, [
    [-894, 80],
    [-894, 88],
    [-819, 88],
    [-812, 85],
    [-812, 80],
  ])
  ring(frame, [
    [-894, 10],
    [-894, 79],
    [-888, 79],
    [-888, 10],
  ])
  ring(polymer, [
    [-835, 70],
    [-835, 78],
    [-831, 78],
    [-831, 70],
  ])
  for (let j = 0; j < 40; j++) {
    const a = (tau * j) / 40
    put(
      frame,
      patch(10, 4, (u, v) => {
        const r = 60 + u * 18,
          t = a + 0.11 * u * u
        return [7 + r * Math.cos(t), 785 + r * Math.sin(t), -888 + 53 * v]
      }),
    )
  }
  rod(polymer, 31, [7, 785, -893], [7, 785, -826], 64)
  rod(frame, 18, [7, 785, -826], [7, 785, -822], 64)
  rod(alloy, 7, [7, 785, -822], [7, 785, -817], 6)
  section('Inlet guard', [0, -291, 157], 'Radial supports and concentric rings protect the blower opening.')
  for (let r = 14; r <= 84; r += 10) put(black, new T.TorusGeometry(r, 1.6, 10, 104), 7, 785, -809.8)
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8
    rod(
      polymer,
      2.2,
      [7 + 14 * Math.cos(a), 785 + 14 * Math.sin(a), -809.8],
      [7 + 84 * Math.cos(a), 785 + 84 * Math.sin(a), -809.8],
    )
  }
  section('Air ducts', [0, -63, -204], 'The duct branches lead up to the cross-car vent.')
  for (const side of [-1, 1]) {
    // A hollow riser changes from a round outlet to a flat vent throat.
    const duct = profile([
      [0, 53, 890, -867, 19, 16, 0],
      [0.36, 65, 933, -857, 20, 18, 0.25],
      [0.69, 96, 975, -843, 25, 15, 0.92],
      [0.88, 111, 985, -813, 34, 13, 1.47],
      [1, 111, 985, -773, 35, 13, Math.PI / 2],
    ])
    function throat(u, v, inset = 0) {
      const [x, y, z, w, h, a] = duct(u)
      const power = 1 - 0.54 * T.MathUtils.smoothstep(u, 0.52, 1)
      const rounded = (x) => Math.sign(x) * Math.pow(Math.abs(x), power)
      const dy = (h - inset) * rounded(Math.sin(v * tau))
      return [side * x + (w - inset) * rounded(Math.cos(v * tau)), y - dy * Math.sin(a), z + dy * Math.cos(a)]
    }
    for (const inset of [0, 2])
      put(
        black,
        patch(64, 48, (u, v) => throat(u, v, inset)),
      )
    for (const t of [0, 1])
      put(
        polymer,
        patch(1, 48, (u, v) => throat(t, v, 2 * u)),
      )
    for (const t of [0.12, 0.18, 0.82, 0.96])
      line(
        frame,
        1.5,
        Array.from({ length: 49 }, (_, i) => throat(t, i / 48)),
        64,
      )
    for (let k = -2; k <= 2; k++) box(polymer, side * 111 + k * 12, 985, -782, 1.7, 23, 16, 0.75)
  }
  section(
    'Pedal support',
    [-170, -20, -91],
    'A bracket carries the suspended brake pedal and accelerator below the driver side of the carrier. The pivot locations are illustrative.',
  )
  for (const x of [-436, -300]) {
    const upper = x === -436 ? -514 : -263
    // A dogleg clears the steering column saddle and its nuts.
    for (const side of [-1, 1]) {
      const d = side * 22
      line(
        frame,
        6,
        [
          [upper + d, 920, -916],
          [upper + d, 830, -917],
          [x + d, 767, -918],
          [x + d, 707, -910],
        ],
        48,
      )
      box(frame, upper + d, 903, -918, 18, 42, 28, 5)
      put(
        frame,
        turned(
          'x',
          [x + d, 692, -910],
          [
            [-4, 8],
            [-4, 16],
            [4, 16],
            [4, 8],
          ],
        ),
      )
    }
    rod(alloy, 7.8, [x - 29, 692, -910], [x + 29, 692, -910])
    for (const side of [-1, 1]) rod(black, 10, [x + side * 26, 692, -910], [x + side * 32, 692, -910], 6)
    box(frame, x, 756, -917, 46, 20, 12, 5)
  }
}
