import { sliceAcross } from './surfaces.js'
import * as T from 'three'
import { turned } from './turned.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Local millimetres, outboard positive. The axle is the fore/aft datum.
// The two tapered studs occupy separate bores in one knuckle foot.
export function frontLinks(s, z, { section, add, alloy, steel, bright, rubber }) {
  const lateral = [718, -42],
    diagonal = [748, 42]
  function put(g, m) {
    g.scale(s * 0.001, 0.001, 0.001).translate(0, 0, z)
    if (s < 0) {
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      const ix = g.index.array
      for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]
    }
    add(g, m)
  }
  const ring = (axis, p, profile, m, n = 64) => put(turned(axis, p, profile, n), m)
  const block = (p, w, h, d, r, m) => put(new RoundedBoxGeometry(w, h, d, 3, r).translate(...p), m)
  const cyl = (x, v, a, b, r, m, n = 48) =>
    put(new T.CylinderGeometry(r, r, b - a, n).translate(x, (a + b) / 2, v), m)
  function hole(shape, x, y, r) {
    // ExtrudeGeometry expects counterclockwise holes even on clockwise outlines.
    const cut = new T.Path()
    cut.absarc(x, y, r, 0, Math.PI * 2, false)
    shape.holes.push(cut)
  }
  function cast(shape, axis, a, b, r, m = alloy, bend = false) {
    let g = new T.ExtrudeGeometry(shape, {
      depth: b - a - 2 * r,
      curveSegments: 32,
      bevelEnabled: r > 0,
      bevelSize: r,
      bevelThickness: r,
      bevelSegments: 5,
    })
    g.translate(0, 0, a + r)
    if (bend) {
      // Bend the whole forging after cutting the bores so the neck stays continuous.
      g = sliceAcross(g, 624)
      const { position, normal } = g.attributes
      const curve = (x) => T.MathUtils.smoothstep(x, 624, 708)
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i),
          offset = position.getZ(i) - 9,
          t = curve(x)
        const slope = (-(51 + 0.32 * offset) * (curve(x + 0.1) - curve(x - 0.1))) / 0.2
        const n = new T.Vector3().fromBufferAttribute(normal, i)
        n.z /= 1 - 0.32 * t
        n.x -= slope * n.z
        normal.setXYZ(i, ...n.normalize())
        position.setZ(i, 9 + offset - (51 + 0.32 * offset) * t)
      }
    }

    if (axis === 'y') {
      g.rotateX(-Math.PI / 2).scale(1, 1, -1)
      // Reflect the winding for the x,z sketch plane.
      const idx = []
      for (let i = 0; i < g.attributes.position.count; i += 3) idx.push(i, i + 2, i + 1)
      g.setIndex(idx)
    }
    put(g, m)
  }
  function foot() {
    const shape = new T.Shape()
    shape.moveTo(698, -38).bezierCurveTo(692, -66, 729, -77, 738, -48)
    shape.lineTo(768, 34).bezierCurveTo(780, 63, 739, 77, 728, 50).closePath()
    for (const [x, v] of [lateral, diagonal]) hole(shape, x, v, 10.8)
    cast(shape, 'y', 197, 218, 2)
  }
  function joint([x, v]) {
    section(x === 718 ? 'Lateral casting' : 'Curved casting', [0, 0, 0], 'The rolled shell retains the ball.')
    const p = [x, 0, v]
    ring(
      'y',
      p,
      [
        [234, 10],
        [234, 19],
        [235, 22],
        [238, 23],
        [254, 22],
        [257, 20],
        [258, 16],
        [258, 10],
      ],
      alloy,
    )
    ring(
      'y',
      p,
      [
        [256, 0],
        [256, 16],
        [258, 17],
        [260, 15],
        [261, 10],
        [261, 0],
      ],
      steel,
    )
    section(
      'Joint boot',
      [s * 0.045, 0.078, 0],
      'A double-lip boot and retaining rings seal the neck of the joint.',
    )
    ring(
      'y',
      p,
      [
        [218, 8],
        [218, 13],
        [219, 15],
        [222, 15],
        [223, 13],
        [225, 14],
        [228, 18],
        [230, 18],
        [231, 16],
        [234, 17],
        [234, 8],
      ],
      rubber,
    )
    for (const [h, r] of [
      [220, 15],
      [229, 18],
    ])
      ring(
        'y',
        p,
        [
          [h, r],
          [h, r + 0.6],
          [h + 1, r + 0.6],
          [h + 1, r],
        ],
        bright,
      )
    section(
      'Stud and nut',
      [s * 0.045, -0.095, 0],
      'The stud passes down through the upright. A flanged nut seats against the underside.',
    )
    cyl(x, v, 185, 246, 7.8, steel)
    // Six-lobed counterhold visible from below.
    const face = new T.Shape(),
      key = new T.Path()
    face.absarc(x, v, 7.55, 0, Math.PI * 2)
    for (let i = 0; i <= 96; i++) {
      const a = (Math.PI * i) / 48,
        r = 3.7 + 0.55 * Math.cos(6 * a)
      key[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), v + r * Math.sin(a))
    }
    face.holes.push(key)
    cast(face, 'y', 180, 185, 0.25, steel)
    cyl(x, v, 184.9, 185, 4.6, rubber)
    ring(
      'y',
      p,
      [
        [194, 8],
        [194, 14],
        [195, 15],
        [197, 15],
        [197, 8],
      ],
      bright,
    )
    ring(
      'y',
      p,
      [
        [183, 8],
        [183, 11.5],
        [184, 12.7],
        [193, 12.7],
        [194, 12],
        [194, 8],
      ],
      bright,
      6,
    )
    for (let i = 0; i < 3; i++)
      ring(
        'y',
        p,
        [
          [180 + i, 7.8],
          [180.45 + i, 8.3],
          [181 + i, 7.8],
        ],
        bright,
      )
  }
  function lateralArm() {
    section(
      'Lateral casting',
      [0, 0, 0],
      'A deep web surrounds the fork eye. A raised rim frames the lightened centre of the arm.',
    )
    const shape = new T.Shape()
    shape.moveTo(391, 277).bezierCurveTo(427, 271, 478, 265, 567, 289)
    shape
      .bezierCurveTo(602, 300, 619, 291, 636, 276)
      .bezierCurveTo(664, 255, 688, 256, 703, 255)
      .lineTo(703, 239)
    shape.bezierCurveTo(658, 238, 611, 222, 578, 225).lineTo(395, 207)
    shape.bezierCurveTo(348, 205, 346, 275, 391, 277).closePath()
    hole(shape, 393, 242, 30.04)
    hole(shape, 598, 265, 22.04)
    cast(shape, 'z', -12, 30, 3, alloy, true)
    for (const k of [-1, 1]) {
      const rim = new T.Shape()
      rim.moveTo(437.5, 230).lineTo(545.8, 239).quadraticCurveTo(564.8, 241, 561.3, 252)
      rim.lineTo(559.6, 261).quadraticCurveTo(557.9, 269, 540.7, 267).lineTo(439.2, 258)
      rim.quadraticCurveTo(420.3, 256, 422.0, 244).quadraticCurveTo(422.0, 229, 437.5, 230)
      const inside = new T.Path()
      inside
        .moveTo(439.2, 234)
        .quadraticCurveTo(428.9, 233, 428.9, 244)
        .quadraticCurveTo(428.9, 252, 440.9, 254)
      inside
        .lineTo(540.7, 263)
        .quadraticCurveTo(552.7, 264, 552.7, 257)
        .lineTo(554.4, 248)
        .quadraticCurveTo(554.4, 243, 542.4, 243)
        .closePath()
      rim.holes.push(inside)

      cast(rim, 'z', k < 0 ? -15 : 30, k < 0 ? -12 : 33, 0.85)
    }
    for (const [x, y, r, h, name] of [
      [393, 242, 27, 32, 'Inner pivot'],
      [598, 265, 19, 35, 'Fork eye'],
    ]) {
      section(
        name,
        [0, 0, name === 'Inner pivot' ? -0.129 : 0.132],
        'A bonded rubber annulus isolates a bored steel sleeve from the casting.',
      )
      const p = [x, y, 9]
      ring(
        'z',
        p,
        [
          [-24, 10],
          [-24, r - 2],
          [-21, r],
          [21, r],
          [24, r - 2],
          [24, 10],
          [20, 10],
          [19, 12],
          [-19, 12],
          [-20, 10],
        ],
        rubber,
      )
      ring(
        'z',
        p,
        [
          [-h, 7.5],
          [-h, 10],
          [-20, 10],
          [-19, 12],
          [19, 12],
          [20, 10],
          [h, 10],
          [h, 7.5],
          [h - 1, 6.7],
          [1 - h, 6.7],
        ],
        bright,
      )
    }
    section(
      'Pivot feet',
      [-s * 0.072, 0, 0],
      'The inner sleeve extends into two mounting ears beneath the subframe.',
    )
    for (const k of [-1, 1]) {
      const v = 9 + k * 51
      const pad = new T.Shape()
      pad
        .moveTo(377, v - 15)
        .lineTo(409, v - 15)
        .lineTo(409, v + 15)
        .lineTo(377, v + 15)
        .closePath()
      hole(pad, 393, v, 9)
      cast(pad, 'y', 221, 235, 1.6)
      block([393, 241, 9 + k * 34], 24, 24, 4, 1.4, alloy)
    }
    section(
      'Pivot bolts',
      [-s * 0.072, -0.072, 0],
      'Two bolts secure the lateral link to the front subframe.',
    )
    for (const v of [-42, 60]) {
      cyl(393, v, 208, 219, 12, steel, 6)
      cyl(393, v, 219, 221, 14, bright)
      cyl(393, v, 220, 235, 6.8, steel)
    }
    joint(lateral)
  }
  function compliance() {
    section(
      'Curved casting',
      [0, 0, 0],
      'The bowed forging sweeps around the damper and tapers into the rear socket.',
    )
    const shape = new T.Shape()
    shape.moveTo(471, 145).bezierCurveTo(504, 137, 520, 147, 560, 158)
    shape.bezierCurveTo(606, 171, 656, 157, 685, 100)
    shape.quadraticCurveTo(706, 56, 728, 41).lineTo(737, 55)
    shape.bezierCurveTo(696, 81, 719, 115, 677, 164)
    shape.bezierCurveTo(623, 222, 560, 196, 515, 216)
    shape.bezierCurveTo(451, 239, 421, 167, 471, 145).closePath()
    hole(shape, 486, 181, 35.1)
    cast(shape, 'y', 236, 254, 4)
    // A rolled ridge follows each flank of the arch. Blend the ends into
    // the flat around the pressed ring and the ball-joint shoulder.
    for (const y of [236, 254]) {
      const dir = y === 236 ? -1 : 1
      for (const points of [
        [
          [521, 159],
          [546, 163],
          [594, 171],
          [637, 161],
          [673, 131],
          [692, 98],
          [708, 68],
          [724, 53],
        ],
        [
          [527, 203],
          [571, 195],
          [621, 189],
          [665, 166],
          [691, 129],
          [707, 91],
          [722, 66],
        ],
      ]) {
        const line = new T.CatmullRomCurve3(
          points.map(
            ([x, v], i) => new T.Vector3(x, y - dir * (i === 0 || i === points.length - 1 ? 3 : 1.3), v),
          ),
        )
        put(new T.TubeGeometry(line, 96, 2.65, 16, false), alloy)
      }
      const h = y + dir * 0.65
      ring(
        'y',
        [524, h, 182],
        [
          [-0.75, 5],
          [-0.75, 7],
          [0.45, 6.6],
          [0.75, 6],
          [0.75, 5],
        ],
        alloy,
      )
    }

    section(
      'Isolation bush',
      [-s * 0.071, 0.094, 0],
      'A pressed outer sleeve surrounds a relief-cut rubber bush and a central mounting tube.',
    )
    const p = [486, 0, 181]
    ring(
      'y',
      p,
      [
        [227, 28],
        [227, 30],
        [229, 31],
        [265, 31],
        [267, 30],
        [267, 28],
      ],
      steel,
    )
    const bush = new T.Shape()
    bush.absarc(486, 181, 27.4, 0, Math.PI * 2)
    hole(bush, 486, 181, 13)
    for (let k = 0; k < 3; k++) {
      const a = (2 * Math.PI * k) / 3
      const slot = new T.Path()
      slot.absarc(486, 181, 23, a - 0.58, a + 0.58)
      slot.absarc(486, 181, 17, a + 0.58, a - 0.58, true)
      slot.closePath()
      bush.holes.push(slot)
    }
    cast(bush, 'y', 228, 266, 0.6, rubber)
    ring(
      'y',
      p,
      [
        [219, 8],
        [219, 12],
        [221, 12.4],
        [273, 12.4],
        [275, 12],
        [275, 8],
      ],
      bright,
    )
    section(
      'Pivot bolt',
      [-s * 0.071, -0.094, 0],
      'One vertical fastener clamps the inner sleeve between the cradle ears.',
    )
    cyl(486, 181, 204, 290, 7.2, steel)
    for (const [a, b] of [
      [198, 208],
      [286, 297],
    ]) {
      const h = a === 198 ? b - 1 : a + 1
      cyl(486, 181, a, b, 12, bright, 6)
      cyl(486, 181, h - 1, h + 1, 14, steel)
    }
    joint(diagonal)
  }
  return { foot, lateralArm, compliance }
}
