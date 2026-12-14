import * as T from 'three'
import { profile, patch, tau, finish } from './surfaces.js'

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
  box(polymer, 2, 781, -909, 246, 236, 151, 33)
  rod(black, 87, [7, 785, -856], [7, 785, -811], 84)
  for (let i = 0; i < 5; i++) rod(frame, 5, [i * 44 - 86, 884, -844], [i * 44 - 86, 884, -834], 6)
  for (let i = -5; i <= 5; i++) {
    const half = Math.sqrt(76 ** 2 - (i * 13) ** 2)
    box(frame, 7 + i * 13, 785, -809, 4, half * 2, 6, 2)
  }
  for (const s of [-1, 1])
    line(
      black,
      26,
      [
        [s * 54, 851, -927],
        [s * 91, 902, -924],
        [s * 132, 947, -866],
        [s * 244, 963, -819],
      ],
      24,
    )
  section(
    'Pedal support',
    [-170, -20, -91],
    'A bracket carries the suspended brake pedal and accelerator below the driver side of the carrier. The pivot locations are illustrative.',
  )
  for (const x of [-436, -300]) {
    box(frame, x, 787, -913, 35, 275, 31, 7)
    rod(alloy, 16, [x - 28, 692, -910], [x + 28, 692, -910])
    for (const s of [-1, 1]) rod(black, 7, [x + s * 28, 692, -910], [x + s * 32, 692, -910], 6)
  }
}

export function steering({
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
  piano,
  seam,
}) {
  section(
    'Steering column',
    [0, -135, -246],
    'A telescoping column joins the hub to the steering shaft. The visible bellows and collar are illustrative.',
    'Fe',
  )
  const axis = (z) => [-396, 1044 + Math.max(-205, (z + 479) * 0.9), z]
  for (const [z0, z1, r, m] of [
    [-856, -755, 23, alloy],
    [-757, -671, 32, polymer],
    [-671, -619, 37, polymer],
    [-621, -527, 46, black],
    [-527, -471, 56, polymer],
  ])
    rod(m, r, axis(z0), axis(z1), 64)
  for (let j = 0; j < 9; j++) rod(frame, 52, axis(-616 + 9 * j), axis(-613 + 9 * j), 56)
  line(polymer, 9, [axis(-596), [-462, 972, -591], [-522, 986, -585], [-557, 993, -577]], 24)
  rod(black, 16, [-525, 986, -585], [-574, 998, -573], 48)
  rod(frame, 14, [-573, 998, -573], [-578, 999, -572], 48)
  section(
    'Rim & spokes',
    [0, 0, 0],
    'The grip thickens at the thumb rests. A lower fork returns to the flatter bottom of the rim.',
  )
  function grip(u, v) {
    const a = u * tau,
      b = v * tau,
      x = Math.sin(a),
      y = Math.cos(a)
    const radius = 17.6 + 5 * Math.exp(-((Math.abs(y - 0.29) / 0.18) ** 2))
    const yy = 164 * y + radius * y * Math.cos(b) + 13 * T.MathUtils.smoothstep(-y, 0.72, 1)
    return [-396 + x * (171 + radius * Math.cos(b)), 1043 + yy, -474 - 0.295 * yy + radius * Math.sin(b)]
  }
  put(leather, patch(180, 32, grip))
  for (const v of [0.342, 0.37])
    line(
      seam,
      0.52,
      Array.from({ length: 161 }, (_, j) => grip(j / 160, v)),
      224,
    )
  for (const s of [-1, 1]) {
    const blade = profile([
      [0, 72, 28, -460],
      [0.45, 111, 26, -463],
      [0.81, 143, 20, -470],
      [1, 169, 17, -480],
    ])
    put(
      polymer,
      patch(32, 32, (u, v) => {
        const [w, h, z] = blade(u)
        return [
          -396 + s * w,
          1046 + 16 * u + h * Math.sin(v * tau),
          z + 16 * Math.cos(v * tau) - h * 0.23 * Math.sin(v * tau),
        ]
      }),
    )
    const fork = [
      [31, 1007, -436],
      [44, 967, -429],
      [35, 924, -418],
      [18, 896, -421],
    ]
    line(
      black,
      12,
      fork.map(([x, y, z]) => [-396 + s * x, y, z]),
    )
    line(
      frame,
      5,
      fork.map(([x, y, z]) => [-396 + s * x, y, z + 10]),
    )
  }
  section(
    'Scroll controls',
    [0, 96, 100],
    'Two knurled thumb wheels sit in recessed bezels on the spoke switches. Markings are representative.',
  )
  for (const s of [-1, 1]) {
    const x = -396 + s * 117
    box(piano, x, 1054, -452, 62, 50, 16, 8, -0.26)
    box(black, x, 1053, -442, 30, 21, 6, 3, -0.26)
    rod(alloy, 7.7, [x - 11, 1053, -440], [x + 11, 1053, -440])
    for (let i = -6; i <= 6; i++) rod(black, 8, [x + i * 1.5, 1053, -440], [x + i * 1.5 + 0.65, 1053, -440])
    for (const a of [-1, 1])
      line(seam, 0.87, [
        [x + a * 19, 1050, -442],
        [x + a * 23, 1054, -443],
        [x + a * 19, 1058, -444],
      ])
  }
  section(
    'Centre pad',
    [0, 21, 222],
    'A contoured pad closes over the hub. A recessed perimeter marks the split between the cover and the rear housing.',
  )
  const rim = (u, k, z) => {
    const a = tau * u,
      cs = Math.cos(a),
      sn = Math.sin(a),
      sq = (t) => Math.sign(t) * Math.pow(Math.abs(t), 0.75)
    const h = 62 * sq(sn) * k
    return [-396 + 92 * sq(cs) * k * (1 + 0.1 * sn), 1043 + h, z - 0.28 * h]
  }
  const crown = profile([
    [0, 0, -500],
    [0.1, 0.81, -493],
    [0.31, 0.99, -471],
    [0.6, 1, -436],
    [0.78, 0.88, -421],
    [1, 0, -411],
  ])
  put(
    leather,
    patch(100, 40, (u, v) => rim(u, ...crown(v))),
  )
  line(
    black,
    1.3,
    Array.from({ length: 97 }, (_, i) => rim(i / 96, 1, -442)),
    128,
  )
  // Embossed badge, made from strokes so the edge catches the studio strip.
  const glyphs = [
    [
      [
        [-6, 5],
        [6, 5],
      ],
      [
        [0, 2],
        [0, -5],
      ],
    ],
    [
      [
        [-6, 5],
        [6, 5],
      ],
      [
        [-6, 0],
        [4, 0],
      ],
      [
        [-6, -5],
        [6, -5],
      ],
    ],
    [
      [
        [6, 5],
        [-5, 5],
        [-5, 0],
        [5, 0],
        [5, -5],
        [-6, -5],
      ],
    ],
    [
      [
        [-5, 5],
        [-5, -5],
        [6, -5],
      ],
    ],
    [
      [
        [-6, 5],
        [6, 5],
      ],
      [
        [-5, -5],
        [-5, 0],
        [5, 0],
        [5, -5],
      ],
    ],
  ]
  glyphs.forEach((letter, i) =>
    letter.forEach((path) => {
      for (let j = 1; j < path.length; j++) {
        const pts = path
          .slice(j - 1, j + 1)
          .map(([x, y]) => [
            -396 + (i - 2) * 18 + x,
            1043 + y,
            -410 - y * 0.28 - 0.0011 * ((i - 2) * 18 + x) ** 2,
          ])
        rod(alloy, 0.83, ...pts, 10)
      }
    }),
  )
}
