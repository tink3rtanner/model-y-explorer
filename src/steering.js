import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { turned } from './turned.js'
import { profile, patch, tau, finish, vec } from './surfaces.js'

// Local millimetres in the tilted wheel plane. The animation shares this
// datum so a point on the axis never moves when the wheel turns.
const tilt = -0.285
const origin = vec(-396, 1043, -474)
const pivot = origin.clone().multiplyScalar(0.001)
const normal = vec(0, 0, 1).applyAxisAngle(vec(1, 0, 0), tilt)
export function steer(item, amount) {
  if (!['Rim & spokes', 'Centre pad', 'Scroll rollers', 'Spoke switches'].includes(item.name)) return
  for (const mesh of item.group.children) {
    mesh.quaternion.setFromAxisAngle(normal, (amount * Math.PI) / 2)
    mesh.position.copy(pivot).negate().applyQuaternion(mesh.quaternion).add(pivot)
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
  const sides = [-1, 1]
  const add = (mat, g) => put(mat, g.rotateX(tilt), ...origin.toArray())
  const body = (mat, x, y, z, w, h, d, r) =>
    add(mat, new RoundedBoxGeometry(w, h, d, 4, r).translate(x, y, z))
  function wire(mat, r, points, n = 24) {
    const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)))
    add(mat, new T.TubeGeometry(curve, n, r, 10))
  }
  function pin(mat, x1, x2, y, z, r, n = 48) {
    add(mat, new T.CylinderGeometry(r, r, x2 - x1, n).rotateZ(-Math.PI / 2).translate((x1 + x2) / 2, y, z))
  }
  section(
    'Column mounts',
    [0, -135, -323],
    'Two saddle plates secure the column below the cross-car beam. The bracket profiles are estimated.',
  )
  for (const s of sides) {
    const x = -396 + s * 53
    box(frame, x, 866, -882, 31, 10, 108, 3)
    box(frame, x - s * 14, 845, -883, 6, 44, 91, 2)
    for (const z of [-914, -850]) rod(alloy, 10, [x, 871, z], [x, 877, z], 48)
  }
  box(frame, -396, 822, -882, 83, 8, 81, 3)
  section('Column nuts', [0, -238, -315], 'Four mounting nuts seat on washers beneath the column bracket.')
  for (const s of sides)
    for (const z of [-914, -850]) {
      const x = -396 + s * 53
      put(
        frame,
        turned(
          'y',
          [x, 0, z],
          [
            [858, 5],
            [858, 11],
            [861, 11],
            [861, 5],
          ],
        ),
      )
      put(
        alloy,
        turned(
          'y',
          [x, 0, z],
          [
            [850, 5],
            [850, 8],
            [851, 9.5],
            [858, 9.5],
            [858, 5],
          ],
          6,
        ),
      )
      rod(frame, 4.9, [x, 847, z], [x, 861, z])
    }
  section(
    'Steering column',
    [0, -56, -168],
    'A flexible boot closes around the upper shaft. A stepped collar supports the fixed switch housing.',
    'Fe',
  )
  rod(alloy, 19, [-396, 845, -935], [-396, 845, -768])
  rod(polymer, 15, [-396, 845, -768], [-396, 881, -684])
  rod(alloy, 18, [-396, 881, -684], [-396, 1002, -614])
  for (const [y, z] of [
    [845, -768],
    [881, -684],
    [1002, -614],
  ]) {
    rod(frame, 18, [-419, y, z], [-373, y, z])
    for (const s of sides) rod(black, 10, [-396 + s * 23, y, z], [-396 + s * 26, y, z], 6)
  }
  const pleats = [
    [-155, 23],
    [-155, 31],
  ]
  for (let j = 0; j < 9; j++) {
    const d = -154 + 8 * j
    pleats.push([d, 32], [d + 2, 41 + j * 0.5], [d + 4, 41 + j * 0.5], [d + 7, 32])
  }
  add(black, turned('z', [0, 0, 0], [...pleats, [-81, 32], [-81, 23]], 96))
  add(
    polymer,
    turned(
      'z',
      [0, 0, 0],
      [
        [-90, 17],
        [-90, 39],
        [-83, 49],
        [-75, 53],
        [-42, 54],
        [-34, 48],
        [-34, 17],
      ],
      96,
    ),
  )
  add(
    frame,
    turned(
      'z',
      [0, 0, 0],
      [
        [-39, 50],
        [-37, 53],
        [-34, 52],
        [-32, 47],
        [-34, 47],
      ],
      96,
    ),
  )
  add(
    alloy,
    turned(
      'z',
      [0, 0, 0],
      [
        [-148, 9],
        [-148, 18],
        [-41, 18],
        [-36, 25],
        [-25, 25],
        [-25, 9],
      ],
      72,
    ),
  )
  section(
    'Turn stalk',
    [-114, 14, -114],
    'A left-hand turn stalk stays fixed to the column as the rim turns.',
  )
  // Seat the switch housing tangent to the tapered collar. Keep the
  // inboard face flush across its length, including the two end radii.
  const socket = new RoundedBoxGeometry(22, 38, 44, 4, 8).translate(-65, 4, -65)
  const pos = socket.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const shift = 1 - (pos.getZ(i) + 75) / 33
    pos.setX(i, pos.getX(i) + shift)
  }
  add(polymer, socket)
  wire(
    polymer,
    8,
    [
      [-63, 4, -65],
      [-96, 8, -70],
      [-129, 12, -71],
      [-162, 12, -71],
    ],
    40,
  )
  for (let i = 0; i < 4; i++) pin(black, -82 + i * 4, -80 + i * 4, 6, -68, 10 + i)
  add(
    black,
    turned(
      'x',
      [0, 12, -71],
      [
        [-195, 0],
        [-195, 10],
        [-192, 13],
        [-175, 14],
        [-147, 12],
        [-137, 8],
        [-137, 0],
      ],
      64,
    ),
  )
  for (const x of [-192, -174, -171, -168]) pin(frame, x, x + 1, 12, -71, x === -192 ? 13.3 : 14)
  for (const k of sides)
    wire(seam, 0.65, [
      [-165, 12 + 4 * k, -58],
      [-161, 12 + 7 * k, -60],
      [-157, 12 + 4 * k, -58],
    ])
  wire(seam, 0.65, [
    [-161, 6, -59.5],
    [-161, 18, -59.5],
  ])
  section(
    'Rim & spokes',
    [0, 0, 0],
    'The stitched grip thickens at both thumb rests. Twin lower spokes meet the flattened lower arc.',
  )
  function grip(u, v) {
    const a = u * tau,
      b = v * tau,
      x = Math.sin(a),
      y = Math.cos(a)
    const thumb = Math.exp(-(((y - 0.34) / 0.19) ** 2))
    const r = 17.4 + thumb * 4.1 + 1.5 * x * x
    return [
      x * (170 + Math.cos(b) * r - 4 * thumb),
      163 * y + r * y * Math.cos(b) + 13 * T.MathUtils.smoothstep(-y, 0.72, 1),
      Math.sin(b) * (19 + 4 * thumb) + 2 * thumb,
    ]
  }
  putGrip()
  function putGrip() {
    add(leather, patch(320, 56, grip))
    for (const v of [0.392, 0.432])
      wire(
        black,
        0.54,
        Array.from({ length: 257 }, (_, i) => grip(i / 256, v)),
        384,
      )
    for (let i = 0; i < 152; i++) {
      const u = i / 152
      wire(seam, 0.38, [grip(u, 0.393), grip(u + 0.002, 0.411), grip(u + 0.004, 0.431)], 6)
    }
    for (const u of [0.156, 0.343, 0.657, 0.844]) {
      wire(
        black,
        0.57,
        Array.from({ length: 65 }, (_, i) => grip(u, i / 64)),
        72,
      )
    }
  }
  for (const s of sides) {
    const spoke = profile([
      [0, 61, 33, 4, 3],
      [0.36, 106, 32, 7, 3],
      [0.78, 142, 26, 11, 0],
      [1, 169, 17, 16, -3],
    ])
    add(
      polymer,
      patch(40, 40, (u, v) => {
        const [x, h, y, z] = spoke(u)
        return [s * x, y + h * Math.sin(v * tau), Math.min(12, z + 13 * Math.cos(v * tau))]
      }),
    )
    const fork = profile([
      [0, 29, -34, 14, 7],
      [0.34, 43, -72, 10, 7],
      [0.75, 34, -116, 9, 7],
      [1, 17, -148, 14, 0],
    ])
    add(
      black,
      patch(42, 32, (u, v) => {
        const [x, y, r, z] = fork(u)
        return [s * (x + r * Math.cos(tau * v)), y, z + 10 * Math.sin(tau * v)]
      }),
    )
    wire(
      frame,
      3.4,
      Array.from({ length: 41 }, (_, i) => {
        const [x, y, r, z] = fork(i / 40)
        return [s * (x + 0.45 * r), y, z + 8]
      }),
      60,
    )
  }
  const sq = (t) => Math.sign(t) * Math.abs(t) ** 0.77
  function pad(u, k, z) {
    const c = Math.cos(tau * u),
      s = Math.sin(tau * u)
    return [85 * sq(c) * k * (1 + 0.09 * s), 63 * sq(s) * k, Math.max(-25, z)]
  }
  // A separate rear hub carries the spokes. Both parts terminate on
  // the same flat mating plane underneath the horn pad.
  const rear = profile([
    [0, 0, -25],
    [0.24, 0.79, -25],
    [0.45, 0.97, -12],
    [0.72, 0.99, 14],
    [0.78, 0.96, 19],
    [1, 0, 19],
  ])
  add(
    polymer,
    patch(144, 60, (u, v) => {
      const [k, z] = rear(v)
      return pad(u, k, Math.min(19, z))
    }),
  )
  switches({ section, add, body, wire, pin, black, alloy, frame, piano })
  section(
    'Centre pad',
    [0, 30, 215],
    'A softly crowned horn pad with inset perimeter and raised metal lettering.',
  )
  const crown = profile([
    [0, 0, 19],
    [0.16, 0.95, 19],
    [0.24, 1, 25],
    [0.5, 0.965, 40],
    [0.7, 0.84, 52],
    [0.9, 0.38, 58],
    [1, 0, 59],
  ])
  add(
    leather,
    patch(144, 68, (u, v) => {
      const [k, z] = crown(v)
      return pad(u, k, Math.max(19, z))
    }),
  )
  for (const v of [0.24, 0.5])
    wire(
      v === 0.24 ? black : polymer,
      v === 0.24 ? 1.1 : 0.54,
      Array.from({ length: 145 }, (_, i) => pad(i / 144, ...crown(v))),
      192,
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
        const pts = path.slice(j - 1, j + 1).map(([x, y]) => {
          const dx = (i - 2) * 18 + x
          return [dx, y, 59.25 - 0.0009 * dx * dx]
        })
        wire(alloy, 0.84, pts, 4)
      }
    }),
  )
}
function switches({ section, add, body, wire, pin, black, alloy, frame, piano }) {
  const mark = finish(0xe3edf2, 0.14, 0.37, { emissive: 0x899398, emissiveIntensity: 0.35 })
  section(
    'Spoke switches',
    [0, 58, 99],
    'Wiper and high beam buttons on the left. Camera and voice buttons on the right. The lower icons identify the scroll functions.',
  )
  for (const s of [-1, 1]) {
    const x = s * 119
    const shape = new T.Shape()
    shape.moveTo(-23, -27)
    shape.lineTo(23, -27)
    shape.quadraticCurveTo(28, -27, 28, -19)
    shape.lineTo(28, 20)
    shape.quadraticCurveTo(28, 27, 23, 27)
    shape.lineTo(-23, 27)
    shape.quadraticCurveTo(-28, 27, -28, 20)
    shape.lineTo(-28, -19)
    shape.quadraticCurveTo(-28, -27, -23, -27)
    const slot = new T.Path()
    slot.absarc(-6.8, 0, 9.9, -Math.PI / 2, Math.PI / 2, true)
    slot.absarc(6.8, 0, 9.9, Math.PI / 2, -Math.PI / 2, true)
    slot.closePath()
    shape.holes.push(slot)
    add(
      piano,
      new T.ExtrudeGeometry(shape, {
        depth: 7,
        bevelThickness: 1,
        bevelSize: 1,
        bevelSegments: 4,
        curveSegments: 20,
      }).translate(x, 9, 17),
    )
    body(black, x, 9, 14, 55, 44, 4, 2)
    pin(frame, x - 17, x - 11, 9, 24, 2.6)
    pin(frame, x + 11, x + 17, 9, 24, 2.6)
    const stroke = (pts, d = 25.35, r = 0.53) =>
      wire(
        mark,
        r,
        pts.map(([a, b]) => [x + a, 9 + b, d]),
        Math.max(8, pts.length * 2),
      )
    const arc = (a, b, r, start = 0, end = tau, d = 27.15) =>
      stroke(
        Array.from({ length: 23 }, (_, i) => [
          a + r * Math.cos(start + ((end - start) * i) / 22),
          b + r * Math.sin(start + ((end - start) * i) / 22),
        ]),
        d,
      )
    for (const k of [-1, 1]) {
      body(frame, x + k * 14, 26, 25, 25, 15, 2, 1)
      body(black, x + k * 14, 26, 26, 24.5, 14.4, 1.7, 0.8)
      stroke([
        [19 * k, -3.2],
        [22 * k, 0],
        [19 * k, 3.2],
      ])
    }
    if (s < 0) {
      // Headlamp rays and a swept windscreen.
      stroke(
        [
          [-13, 21],
          [-9, 19],
          [-9, 15],
          [-13, 13],
          [-13, 21],
        ],
        27.15,
      )
      for (const h of [14, 17, 20])
        stroke(
          [
            [-20, h],
            [-15, h],
          ],
          27.15,
        )
      stroke(
        [
          [8, 19],
          [14, 21],
          [20, 19],
          [17, 14],
          [14, 15],
          [11, 14],
          [8, 19],
        ],
        27.15,
      )
      stroke(
        [
          [14, 13],
          [17, 18],
        ],
        27.15,
      )
      for (let i = 0; i < 6; i++)
        stroke([
          [0, -17],
          [4 * Math.sin((i * tau) / 6), -17 + 4 * Math.cos((i * tau) / 6)],
        ])
    } else {
      stroke(
        [
          [-20, 14],
          [-20, 20],
          [-9, 20],
          [-9, 14],
          [-20, 14],
        ],
        27.15,
      )
      arc(-14.5, 17, 1.7)
      stroke(
        [
          [13, 13],
          [10, 17],
          [10, 20],
        ],
        27.15,
      )
      stroke(
        [
          [15, 13],
          [18, 17],
          [18, 20],
        ],
        27.15,
      )
      stroke(
        [
          [14, 16],
          [14, 21],
        ],
        27.15,
        1.4,
      )
      arc(0, -19, 5, 0, Math.PI, 25.35)
      stroke([
        [0, -19],
        [3, -15],
      ])
    }
  }
  section(
    'Scroll rollers',
    [0, 97, 163],
    'Two horizontal rollers sit inside open switch bezels. Fine axial ribs and chamfered end bands form the grip.',
  )
  for (const s of [-1, 1]) {
    const x = s * 119
    pin(frame, x - 11, x + 11, 9, 24, 6.7, 80)
    for (const k of [-1, 1]) pin(alloy, x + k * 10 - 0.75, x + k * 10 + 0.75, 9, 24, 7, 80)
    for (let j = 0; j < 36; j++) {
      const a = (tau * j) / 36
      add(
        alloy,
        new RoundedBoxGeometry(17.8, 0.85, 0.85, 1, 0.28).translate(0, 6.8, 0).rotateX(a).translate(x, 9, 24),
      )
    }
  }
}
