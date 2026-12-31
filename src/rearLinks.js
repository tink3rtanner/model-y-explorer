import * as T from 'three'
import { linkTools } from './linkTools.js'

// Millimetres outboard, above ground and aft of the axle. These stations
// are reconstruction coordinates, not alignment or manufacturing data.
const stations = {
  links: [
    [352, 244, 109],
    [704, 221, 64],
  ],
  fore: [
    [450, 281, -192],
    [705, 237, -65],
  ],
  upper: [
    [448, 478, -12],
    [703, 503, 33],
  ],
  upperFore: [
    [445, 436, -150],
    [703, 497, -58],
  ],
  toe: [
    [443, 350, 226],
    [702, 346, 161],
  ],
}
export function rearLinks(s, z, tools) {
  const { section, add, beam, rod, alloy, steel, dark, rubber, bright } = tools
  const { ring, put, block, hole, cast } = linkTools(s, z, tools)
  const sides = [-1, 1]
  const world = ([x, y, v]) => [s * x * 0.001, y * 0.001, z + v * 0.001]
  const bar = (m, points, w, h) => beam(m, points.map(world), w * 0.001, h * 0.001, [0, 0, 1])
  function pin(m, [x, y, v], a, b, r, n = 48) {
    rod(m, world([x, y, v + a]), world([x, y, v + b]), r * 0.001, r * 0.001, n)
  }
  function bolt(p, outer) {
    section(
      outer ? 'Outer bolt' : 'Inner bolt',
      [0, outer ? 0.047 : -0.052, outer ? 0.135 : -0.135],
      outer
        ? 'A through bolt locates the fork on the wheel carrier.'
        : 'A through bolt attaches the inboard pivot to the cradle.',
    )
    // Differentiate the flanged bolt head, nut, washer and exposed last threads.
    pin(steel, p, -40, 40, 5.7)
    for (const k of sides) {
      ring(
        'z',
        p,
        [
          [28, 6],
          [28, 11.6],
          [28.5, 12],
          [30, 12],
          [31, 11],
          [31, 6],
        ].map(([d, r]) => [k * d, r]),
        bright,
      )
    }
    ring(
      'z',
      p,
      [
        [-40, 0],
        [-40, 7],
        [-39.5, 8],
        [-39.5, 9.4],
        [-38, 10.8],
        [-32, 10.8],
        [-31, 10],
        [-31, 0],
      ],
      steel,
      6,
    )
    ring(
      'z',
      p,
      [
        [31, 6],
        [31, 10],
        [32, 10.8],
        [36, 10.8],
        [37, 9.2],
        [37, 6],
      ],
      steel,
      6,
    )
    for (let i = 0; i < 3; i++)
      ring(
        'z',
        p,
        [
          [37 + i, 5.7],
          [37.5 + i, 6.2],
          [38 + i, 5.7],
        ],
        bright,
      )
  }
  function bush(p, m, split = false) {
    ring(
      'z',
      p,
      [
        [-16, 16.6],
        [-16, 20],
        [-14, 22],
        [14, 22],
        [16, 20],
        [16, 16.6],
      ],
      m,
    )
    if (split)
      section(
        'Inner eye',
        [-s * 0.069, 0.03, 0],
        'The rubber pivot surrounds a hollow steel sleeve clamped between the subframe ears.',
      )
    ring(
      'z',
      p,
      [
        [-18, 10],
        [-18, 15],
        [-16, 16.55],
        [16, 16.55],
        [18, 15],
        [18, 10],
      ],
      rubber,
    )
    ring(
      'z',
      p,
      [
        [-20, 6.7],
        [-20, 10],
        [20, 10],
        [20, 6.7],
        [19, 6.3],
        [-19, 6.3],
      ],
      bright,
    )
  }
  // Each punched cheek stops on the sleeve face. Extend the shank
  // toward the root without closing the centre drilling.
  function fork([x, y, v], dir, m, reach = 50) {
    for (const k of sides) {
      const cheek = new T.Shape()
      const point = (a, b) => [x + dir * a, y + b]
      cheek
        .moveTo(...point(reach, -12))
        .bezierCurveTo(...point(reach * 0.6, -10), ...point(20, -15), ...point(1, -15))
      cheek.bezierCurveTo(...point(-20, -15), ...point(-20, 15), ...point(1, 15))
      cheek.bezierCurveTo(...point(20, 15), ...point(reach * 0.6, 10), ...point(reach, 12)).closePath()
      hole(cheek, x, y, 7.9)
      cast(cheek, 'z', v + k * 24 - 4, v + k * 24 + 4, 1.4, m)
    }
    // Curved return from the cheeks into the shank.
    const root = new T.Shape()
    const at = (a, b) => [x + dir * (reach + a), v + b]
    root.moveTo(...at(-14, -26)).quadraticCurveTo(...at(1, -26), ...at(2, -12))
    root.lineTo(...at(2, 12)).quadraticCurveTo(...at(1, 26), ...at(-14, 26))
    root.lineTo(...at(-14, 21)).quadraticCurveTo(...at(-6, 19), ...at(-6, 10))
    root
      .lineTo(...at(-6, -10))
      .quadraticCurveTo(...at(-6, -19), ...at(-14, -21))
      .closePath()
    cast(root, 'y', y - 12, y + 12, 2, m)
  }
  function carrier() {
    for (const [key, [, p]] of Object.entries(stations)) {
      const [x, y, v] = p
      bush(p, alloy)
      // The web meets the outboard side of the eye, leaving both fork faces free.
      const anchor = key === 'toe' ? [744, 359, 85] : [745, y > 360 ? 438 : 288, Math.sign(v) * 42]
      const line = new T.CatmullRomCurve3(
        [[x + 17, y, v], [739, y, v], anchor].map((a) => new T.Vector3(...a)),
      ).getPoints(20)
      bar(alloy, line, 27, 24)
      for (const side of sides)
        bar(
          alloy,
          line.map((q) => [q.x, q.y, q.z + side * 11]),
          6,
          29,
        )
    }
  }
  function cradle() {
    section(
      'Rear link mounts',
      [0, -0.116, 0.076],
      'Four forked brackets and a lower bearing eye on each side locate the suspension arms.',
    )
    for (const [key, [p]] of Object.entries(stations)) {
      const [x, y, v] = p
      if (key === 'links') {
        bush(p, steel)
        bar(
          steel,
          [
            [x - 18, y, v],
            [283, 245, v],
          ],
          26,
          23,
        )
      } else {
        fork(p, -1, steel, 43)
        const anchor =
          key === 'fore'
            ? [372, 216, -182]
            : key === 'upperFore'
              ? [393, 303, -161]
              : key === 'upper'
                ? [407, 436, -150]
                : [354, 281, 277]
        bar(
          steel,
          [
            [x - 43, y, v],
            ...(key === 'upper' ? [[399, 469, -103]] : []),
            anchor,
            ...(key === 'upperFore' ? [[371, 216, -182]] : []),
          ],
          26,
          27,
        )
      }
    }
  }
  function lower() {
    const [inner, outer] = stations.links
    section(
      'Pressed pan',
      [0, 0, 0],
      'The shaped lower web spans two open forks. Its centre opening continues through the spring seat.',
    )
    const pan = new T.Shape()
    pan.moveTo(395, 77).bezierCurveTo(451, 77, 455, 21, 504, 23)
    pan.bezierCurveTo(557, 24, 569, 43, 654, 37).lineTo(654, 91)
    pan.bezierCurveTo(614, 143, 583, 176, 516, 191)
    pan.bezierCurveTo(452, 205, 452, 142, 395, 141).closePath()
    hole(pan, 497, 109, 35)
    hole(pan, 586, 95, 11)
    hole(pan, 624, 69, 8)
    cast(pan, 'y', 222, 231, 2, dark)
    // Turned-up outer flanges and rolled hems on the stamping.
    for (const c of [pan.curves[0], pan.curves[1], pan.curves[3], pan.curves[4]]) {
      const pts = c.getPoints(20).map(({ x, y }) => [x, 243, y])
      bar(dark, pts, 6, 39)
      put(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(pts.map(([x, , v]) => new T.Vector3(x, 262, v))),
          40,
          4,
          14,
          false,
        ),
        dark,
      )
    }
    // Rolled drain collars and a pressed bead around the underside of the spring pocket.
    for (const [x, v, r] of [
      [586, 95, 9.1],
      [624, 69, 6.1],
      [497, 109, 33.1],
    ]) {
      ring(
        'y',
        [x, 0, v],
        [
          [219, r],
          [219, r + 2],
          [221, r + 4],
          [223, r + 4],
          [223, r],
        ],
        dark,
      )
    }
    for (const r of [44, 57])
      put(new T.TorusGeometry(r, 2.3, 16, 96).rotateX(Math.PI / 2).translate(497, 222, 109), dark)
    fork(inner, 1, dark, 48)
    fork(outer, -1, dark, 53)
    for (const k of sides) {
      const v = 104 + k * 41
      const ear = new T.Shape()
      ear.moveTo(589, 230).lineTo(625, 230).lineTo(625, 313)
      ear.bezierCurveTo(625, 339, 589, 339, 589, 313).closePath()
      hole(ear, 607, 313, 8.5)
      cast(ear, 'z', v - 5, v + 5, 1.5, dark)
    }
    section(
      'Spring perch',
      [0, 0.092, 0],
      'A raised annular seat carries the lower spring isolator. The centre remains open.',
    )
    ring(
      'y',
      [497, 0, 109],
      [
        [231, 34],
        [231, 60],
        [235, 62],
        [254, 63],
        [264, 64],
        [284, 69],
        [287, 72],
        [292, 72],
        [294, 74],
        [298, 72],
        [298, 47],
        [295, 45],
        [295, 42],
        [298, 40],
        [298, 33],
        [294, 32],
        [239, 32],
      ],
      dark,
      96,
    )
  }
  function build(key) {
    const [a, b] = stations[key]
    const [x, y, v] = a,
      [u, h, w] = b
    if (key === 'links') lower()
    else {
      const forged = key === 'upperFore',
        m = forged ? alloy : dark
      section(
        forged ? 'Ribbed arm' : 'Tubular arm',
        [0, 0, 0],
        forged
          ? 'Raised edges reinforce the curved alloy web between the pivot and fork.'
          : 'A tubular shank widens into a fork around the outer bearing.',
      )
      block([x + 25, y, v], 15, 21, 25, 4, m)
      const start = [x + 30, y, v],
        end = [u - 51, h, w]
      if (forged) {
        const line = new T.CatmullRomCurve3(
          [start, [506, 437, -140], [587, 451, -109], [631, 487, -66], end].map((p) => new T.Vector3(...p)),
        ).getPoints(42)
        bar(alloy, line, 37, 16)
        for (const k of sides)
          bar(
            alloy,
            line.map((p) => [p.x, p.y + 5, p.z + k * 15]),
            6,
            15,
          )
      } else {
        const points = [start, end]
        const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
        put(new T.TubeGeometry(curve, 64, 11.5, 40, false), dark)
        for (const t of [0.025, 0.975]) {
          const pos = curve.getPoint(t),
            axis = curve.getTangent(t)
          const g = new T.CylinderGeometry(13, 13, 14, 44)
          g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis))
          put(g.translate(...pos), steel)
        }
      }
      fork(b, -1, m, 53)
      bush(a, m, true)
    }
    bolt(a, false)
    bolt(b, true)
  }
  return { carrier, cradle, build }
}
