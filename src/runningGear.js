import { turned } from './turned.js'
import * as T from 'three'

// Distinct link topologies per the 2025+ suspension component tables.
// Angles and centre lines illustrate the interfaces, not alignment values.
export function runningGear({
  section,
  component,
  attach,
  box,
  rod,
  pipe,
  bolt,
  beam,
  add,
  alloy,
  steel,
  bright,
  dark,
  rubber,
}) {
  const both = [-1, 1]
  // Rolled washer, chamfered hex and recessed stud. Preserve the
  // centre opening through the head and the washer in close-up.
  function fixing(x, y, z, nut = true) {
    const base = [x, y, z]
    const washer = turned(
      'y',
      base,
      [
        [0, 0.0053],
        [0, 0.011],
        [0.00045, 0.0115],
        [0.002, 0.0115],
        [0.0025, 0.011],
        [0.0025, 0.0053],
      ],
      56,
    )
    add(washer, steel)
    const face = new T.Shape()
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      face[i ? 'lineTo' : 'moveTo'](0.009 * Math.cos(a), 0.009 * Math.sin(a))
    }
    face.closePath()
    const bore = new T.Path()
    if (nut) bore.absarc(0, 0, 0.0054, 0, 2 * Math.PI, true)
    else
      for (let i = 0; i <= 6; i++) {
        const a = (-i * Math.PI) / 3
        bore[i ? 'lineTo' : 'moveTo'](0.0036 * Math.cos(a), 0.0036 * Math.sin(a))
      }
    face.holes.push(bore)
    const head = new T.ExtrudeGeometry(face, {
      depth: 0.008,
      bevelSize: 0.00045,
      bevelThickness: 0.0006,
      bevelSegments: 3,
      curveSegments: 20,
    })
    add(head.rotateX(Math.PI / 2).translate(x, y + 0.0111, z), alloy)
    rod(dark, [x, y, z], [x, y + (nut ? 0.015 : 0.005), z], 0.0047, 0.0047, 40)
    if (nut)
      for (let j = 0; j < 3; j++) {
        const h = 0.0118 + 0.00115 * j
        add(
          turned(
            'y',
            base,
            [
              [h, 0.00468],
              [h + 0.0004, 0.005],
              [h + 0.00085, 0.00468],
            ],
            48,
          ),
          steel,
        )
      }
  }
  function bushing([x, y, z], r = 0.032, m = alloy) {
    // Pressed shell, bonded rubber and a chamfered through sleeve.
    for (const [l, out, inside, mat] of [
      [0.028, 1, 0.78, m],
      [0.031, 0.78, 0.42, rubber],
      [0.035, 0.42, 0.21, bright],
    ]) {
      const a = out * r,
        b = inside * r,
        e = 0.04 * r
      add(
        turned(
          'z',
          [x, y, z],
          [
            [-l, b + e],
            [-l + e, b],
            [l - e, b],
            [l, b + e],
            [l, a - e],
            [l - e, a],
            [-l + e, a],
            [-l, a - e],
          ],
          32,
        ),
        mat,
      )
    }
    for (const sign of both)
      add(new T.TorusGeometry(0.62 * r, 0.047 * r, 8, 32).translate(x, y, z + sign * 0.031), rubber)
  }
  function joint([x, y, z], sign = 1) {
    for (const [start, end, r, m] of [
      [-0.021, 0.012, 0.028, alloy],
      [0.012, 0.033, 0.023, rubber],
      [0.033, 0.039, 0.022, steel],
      [0.039, 0.06, 0.011, bright],
      [0.06, 0.071, 0.014, steel],
    ])
      rod(m, [x, y + start * sign, z], [x, y + end * sign, z], r, r, start === 0.06 ? 6 : 18)
  }
  for (const f of [true, false]) {
    const a = f ? 'f' : 'r',
      base = f ? 'front' : 'rear',
      z = f ? -1.503 : 1.387,
      y = f ? 0.356 : 0.363,
      d = f ? -1 : 1
    component(
      'anti' + a,
      4,
      (f ? 'Front' : 'Rear') + ' stabiliser bar',
      [0, -0.45, d * 0.93],
      'A bent torsion bar runs across the subframe. Short drop links connect it to the suspension on each side. Opposite wheel movements twist the bar and resist body roll.',
      f ? 'frontSub damperfl damperfr' : 'rearSub knucklerl knucklerr',
    )
    // The front bar must pass behind the cooling stack. Keep the
    // centre return over the steering rack, below the luggage tub.
    const reach = f ? 0.113 : 0.306,
      barY = f ? 0.443 : 0.369
    const path = f
      ? [
          [0.627, 0.373, 0.114],
          [0.588, 0.372, 0.112],
          [0.496, 0.366, 0.104],
          [0.435, 0.369, 0.093],
          [0.362, barY, reach],
          [0.352, barY, reach],
          [0.286, barY, reach],
          [0.267, barY, reach],
          [0.163, 0.485, 0.161],
        ]
      : [
          [0.652, 0.395, 0.182],
          [0.615, 0.399, 0.213],
          [0.564, 0.393, 0.261],
          [0.471, 0.396, 0.27],
          [0.397, barY, reach],
          [0.379, barY, reach],
          [0.312, barY, reach],
          [0.284, barY, reach],
          [0.176, barY, 0.316],
        ]
    section(
      'Torsion tube',
      [0, 0, 0],
      'The hollow centre section twists when the two wheels move in opposite directions.',
      'Fe',
    )
    const curve = new T.CatmullRomCurve3([
      ...path.map(([x, h, l]) => new T.Vector3(-x, h, z + d * l)),
      ...path
        .slice()
        .reverse()
        .map(([x, h, l]) => new T.Vector3(x, h, z + d * l)),
    ])
    const outer = f ? 0.0155 : 0.0121,
      inner = outer - (f ? 0.0047 : 0.0042)
    add(new T.TubeGeometry(curve, 260, outer, 48), dark)
    add(new T.TubeGeometry(curve, 260, inner, 48), steel)
    for (const t of [0, 1]) {
      const rim = new T.RingGeometry(inner, outer, 48)
      rim.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), curve.getTangent(t)))
      add(rim.translate(...curve.getPoint(t).toArray()), bright)
    }
    const strutX = f ? 0.535 : 0.607,
      strutZ = f ? 0.009 : 0.104,
      clampX = f ? 0.319 : 0.344
    for (const s of both) {
      section(
        (s < 0 ? 'Left' : 'Right') + ' clamp',
        [s * 0.086, 0.117, 0],
        'An elastomer seat isolates the tube from the mounting saddle.',
      )
      add(
        turned(
          'x',
          [s * clampX, barY, z + d * reach],
          [
            [-0.023, 0.031],
            [0.023, 0.031],
            [0.023, 0.036],
            [-0.023, 0.036],
          ],
        ),
        alloy,
      )
      // A bored rubber bush, rolled edges and a pressed saddle sit
      // around the tube. Keep the saddle base below the bore.
      const axis = [s * clampX, barY, z + d * reach]
      const bore = outer + 0.0008
      add(
        turned(
          'x',
          axis,
          [
            [-0.028, bore],
            [0.028, bore],
            [0.028, 0.03],
            [0.027, 0.033],
            [0.024, 0.033],
            [0.023, 0.0308],
            [-0.023, 0.0308],
            [-0.024, 0.033],
            [-0.027, 0.033],
            [-0.028, 0.03],
          ],
          80,
        ),
        rubber,
      )
      box(steel, s * clampX, barY - 0.041, z + d * reach, 0.046, 0.01, 0.118, 0.004)
      for (const k of both) {
        box(alloy, s * clampX, barY - 0.024, z + d * reach + k * 0.029, 0.043, 0.032, 0.006, 0.002)
      }
      section(
        'Clamp fasteners',
        [0, 0.203, 0],
        'Two mounting fasteners per saddle. Positions are estimated.',
        'Fe',
      )
      for (const k of both) {
        const lx = s * clampX,
          lz = z + d * reach + k * 0.047
        fixing(lx, barY - 0.036, lz, f)
      }
      section(
        (s < 0 ? 'Left' : 'Right') + ' drop link',
        [s * 0.16, -0.115, 0],
        'The short link transfers suspension travel to the bar end.',
      )
      // The front link terminates at the strut fork, the rear
      // at the knuckle. Both pins face their respective mating boss.
      const u = path[0].map((v, i) => (i === 0 ? s * v : i === 2 ? z + d * v : v))
      const v = f ? [s * 0.573, 0.389, -1.568] : [s * 0.679, 0.443, 1.477]
      rod(steel, u, v, 0.0075)
      for (const [i, p] of [u, v].entries()) {
        const [x, y, h] = p
        const sign = i === 0 ? s : f ? -s : s
        const end = i === 0 ? 0.033 : f ? 0.024 : 0.027
        add(new T.SphereGeometry(0.016, 40, 24).scale(0.86, 1, 1).translate(...p), dark)
        const stem = (m, a, b, r, r2 = r, n = 40) =>
          rod(m, [x + sign * a, y, h], [x + sign * b, y, h], r, r2, n)
        stem(alloy, -0.014, -0.009, 0.013, 0.016)
        stem(rubber, 0.006, 0.017, 0.015, 0.011)
        stem(steel, 0.015, 0.017, 0.012)
        // The rear boss rises 2 mm over its 22 mm span in plan.
        // Match its face normal so both sides of the pin land flush.
        if (!f && i === 1)
          rod(bright, [x + sign * 0.016, y, h - 0.001], [x + sign * end, y, h], 0.0065)
        else stem(bright, 0.017, end, 0.0065)
        stem(steel, -0.02, -0.014, 0.009, 0.009, 6)
      }
    }
    for (const s of both) {
      const code = a + (s < 0 ? 'l' : 'r'),
        loc = (f ? 'Front' : 'Rear') + (s < 0 ? ' left' : ' right')
      const pt = (x, h, l) => [x * s, h, z + l],
        kn = 'knuckle' + code,
        lower = 'links' + code,
        up = 'upper' + code,
        spring = 'spring' + code,
        damper = 'damper' + code
      const L = pt(0.74, y - 0.108, 0.047),
        U = pt(f ? 0.643 : 0.714, y + (f ? 0.266 : 0.16), 0)
      component(
        kn,
        4,
        loc + ' knuckle',
        [s * 0.61, -0.069, d * 0.234],
        'This upright holds the wheel bearing and the caliper mounts. ' +
          (f
            ? 'The steering tie rod pulls its forward arm.'
            : 'The toe link positions the rear of the upright.'),
        'hub' + code + ' ' + lower + ' ' + up + ' cal' + code + (f ? ' rack' : ' toe' + code),
      )
      const upright = [pt(0.734, y + 0.082, 0)]
      if (f) upright.push(pt(0.674, y + 0.164, 0), pt(0.644, y + 0.207, 0))
      upright.push(U)
      const sweep = (pts) =>
        new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))).getPoints(36).map((p) => p.toArray())
      beam(alloy, sweep(upright), 0.079, 0.049, [0, 0, 1])
      // Land every web on the outside of the annulus. Running a beam
      // through the wheel centre would close the bore behind the bearing.
      beam(alloy, [L, pt(0.734, y - 0.08, 0.031)], 0.062, 0.04, [0, 0, 1])
      for (const k of both)
        beam(
          alloy,
          [pt(0.741, y + k * 0.08, 0.092), pt(0.743, y + k * 0.069, 0.059)],
          0.036,
          0.036,
          [1, 0, 0],
        )
      beam(alloy, [pt(0.736, y - 0.073, -0.049), pt(0.727, y - 0.099, -0.047), L], 0.047, 0.034, [1, 0, 0])
      beam(
        steel,
        [pt(0.749, y, f ? -0.085 : 0.085), pt(0.751, y, f ? -0.125 : 0.126)],
        0.033,
        0.031,
        [0, 1, 0],
      )
      for (const k of both) {
        rod(alloy, pt(0.718, y + k * 0.08, 0.092), pt(0.816, y + k * 0.08, 0.107), 0.021)
        rod(steel, pt(0.706, y + k * 0.08, 0.09), pt(0.728, y + k * 0.08, 0.092), 0.013, 0.013, 6)
      }
      const collar = (m, profile) =>
        add(
          turned(
            'x',
            [0, y, z],
            profile.map(([x, r]) => [x * s, r]),
            64,
          ),
          m,
        )
      collar(alloy, [
        [0.718, 0.062],
        [0.774, 0.062],
        [0.774, 0.085],
        [0.768, 0.09],
        [0.722, 0.094],
        [0.718, 0.09],
      ])
      collar(steel, [
        [0.767, 0.06],
        [0.776, 0.06],
        [0.776, 0.067],
        [0.767, 0.067],
      ])
      for (const k of both)
        for (const n of both) {
          const a = pt(0.761, y + k * 0.058, n * 0.054),
            b = pt(0.782, y + k * 0.058, n * 0.054)
          rod(alloy, a, b, 0.016, 0.013)
          rod(steel, b, pt(0.788, y + k * 0.058, n * 0.054), 0.009, 0.009, 6)
        }
      for (let j = 0; j < 8; j++) {
        const c = Math.cos((Math.PI * j) / 4),
          n = Math.sin((Math.PI * j) / 4)
        rod(alloy, pt(0.775, y + 0.066 * c, 0.066 * n), pt(0.753, y + 0.096 * c, 0.096 * n), 0.009)
      }
      component(
        'hub' + code,
        4,
        loc + ' hub & bearing',
        [s * 0.794, -0.122, d * 0.31],
        'The bearing sits in the knuckle. The splined half-shaft drives the wheel flange through its centre. Five studs locate the wheel and disc.',
        kn + ' shaft' + code + ' rotor' + code + ' rim' + code,
      )
      for (const [x1, x2, r, mat] of [
        [0.715, 0.79, 0.0595, steel],
        [0.79, 0.801, 0.073, rubber],
        [0.796, 0.835, 0.059, alloy],
        [0.831, 0.848, 0.087, steel],
        [0.848, 0.872, 0.033, bright],
        [0.871, 0.88, 0.025, dark],
      ]) {
        const bore = 0.0195
        collar(mat, [
          [x1, bore],
          [x2, bore],
          [x2, r - 0.002],
          [x2 - 0.002, r],
          [x1 + 0.002, r],
          [x1, r - 0.002],
        ])
      }
      for (const radius of [0.041, 0.075, 0.083])
        add(new T.TorusGeometry(radius, 0.0012, 8, 64).rotateY(Math.PI / 2).translate(s * 0.848, y, z), alloy)
      for (let j = 0; j < 5; j++) {
        const q = j * Math.PI * 0.4,
          h = y + 0.057 * Math.cos(q),
          l = 0.057 * Math.sin(q)
        rod(bright, pt(0.826, h, l), pt(0.894, h, l), 0.007)
        rod(steel, pt(0.822, h, l), pt(0.832, h, l), 0.013, 0.013, 6)
        for (let k = 0; k < 5; k++)
          rod(steel, pt(0.875 + k * 0.004, h, l), pt(0.876 + k * 0.004, h, l), 0.0078)
      }
      function clevis(start, end, m, curved = false) {
        const at = (t) => start.map((v, i) => v + (end[i] - v) * t)
        const shoulder = at(0.769)
        if (curved) {
          const mid = at(0.39)
          mid[1] += 0.016
          beam(m, [start, mid, shoulder], 0.047, 0.021, [0, 0, 1])
          for (const k of both)
            beam(
              m,
              [start, mid, shoulder].map(([x, y, z]) => [x, y + 0.008, z + k * 0.019]),
              0.008,
              0.017,
              [0, 0, 1],
            )
        } else rod(m, start, shoulder, 0.017, 0.018)
        bushing(start, 0.035, m)
        for (const k of both) {
          const off = (p) => [p[0], p[1], p[2] + k * 0.033]
          beam(m, [shoulder, off(at(0.84)), off(end)], 0.009, 0.038, [0, 0, 1])
        }
        bushing(end, 0.024, steel)
        const [x, y, z] = end
        rod(bright, [x, y, z - 0.048], [x, y, z + 0.048], 0.009)
        rod(steel, [x, y, z - 0.049], [x, y, z - 0.039], 0.014, 0.014, 6)
      }
      function link(id, label, delta, desc, start, end, m = alloy) {
        component(id + code, 4, loc + ' ' + label, delta, desc, base + 'Sub ' + kn + ' ' + lower)
        if (!f) return clevis(start, end, id === 'upperFore' ? alloy : dark, id === 'upperFore')
        const mid = start.map((v, i) => (v + end[i]) * 0.5)
        mid[1] += 0.019
        beam(m, [start, mid, end], 0.052, 0.031, [0, 0, 1])
        rod(steel, [start[0], start[1] + 0.012, start[2]], [mid[0], mid[1] + 0.015, mid[2]], 0.006)
        for (const [r, h, mat] of [
          [0.05, 0.032, alloy],
          [0.038, 0.035, rubber],
          [0.016, 0.043, bright],
        ]) {
          const [x, y, z] = start
          rod(mat, [x, y - h, z], [x, y + h, z], r, r, 24)
        }
        joint(end, -1)
      }
      component(
        lower,
        4,
        loc + (f ? ' lateral link' : ' lower aft link'),
        [s * 0.448, -0.559, d * 0.19],
        f
          ? 'The lateral link locates the bottom of the front knuckle and carries the damper fork. Its outer ball joint sits beside the compliance link joint.'
          : 'This wide lower arm carries the separate rear spring and damper. Its inner end pivots on the subframe.',
        base + 'Sub ' + kn + ' ' + damper + ' ' + spring + ' anti' + a,
      )
      const A = pt(0.39, 0.244, 0.109)
      beam(
        f ? alloy : dark,
        f
          ? [A, pt(0.48, 0.244, 0.016), pt(0.535, 0.226, 0.009), pt(0.586, 0.234, 0.013), L]
          : [A, pt(0.491, 0.234, 0.115), pt(0.593, 0.224, 0.106), L],
        f ? 0.052 : 0.135,
        0.047,
        [0, 0, 1],
      )
      bushing(A, 0.043)
      if (f) {
        joint(L, -1)
        bushing(pt(0.535, 0.265, 0.009))
      } else bushing(L, 0.04, dark)
      for (const k of both)
        beam(
          f ? alloy : dark,
          f
            ? [
                pt(0.423, 0.257, 0.086 + k * 0.018),
                pt(0.482, 0.26, 0.016 + k * 0.021),
                pt(0.535, 0.236, 0.009 + k * 0.019),
                pt(0.595, 0.25, 0.015 + k * 0.021),
                pt(0.703, 0.263, 0.041 + k * 0.021),
              ]
            : [
                pt(0.423, 0.265, 0.116 + k * 0.036),
                pt(0.549, 0.264, 0.108 + k * 0.057),
                pt(0.703, 0.269, 0.062 + k * 0.025),
              ],
          0.012,
          0.034,
          [0, 0, 1],
        )
      if (!f) {
        const centre = [s * 0.497, 0, z + 0.109]
        add(
          turned(
            'y',
            centre,
            [
              [0.244, 0.032],
              [0.244, 0.073],
              [0.294, 0.075],
              [0.298, 0.072],
              [0.298, 0.032],
            ],
            88,
          ),
          dark,
        )
        for (const k of both) {
          const pin = z + 0.104 + k * 0.041
          beam(
            dark,
            [
              [s * 0.607, 0.232, pin],
              [s * 0.607, 0.305, pin],
            ],
            0.036,
            0.01,
            [1, 0, 0],
          )
          add(
            turned(
              'z',
              [s * 0.607, 0.313, pin],
              [
                [-0.005, 0.007],
                [-0.005, 0.021],
                [0.005, 0.021],
                [0.005, 0.007],
              ],
            ),
            dark,
          )
        }
      }
      component(
        up,
        4,
        loc + (f ? ' upper wishbone' : ' upper aft link'),
        [s * 0.542, 0.301, d * 0.13],
        f
          ? 'Two inner pivots on the upper mount let the wishbone swing around the coil spring. Its outer ball joint guides the top of the knuckle.'
          : 'The upper aft link locates the top of the knuckle in conjunction with the upper fore link.',
        kn + ' ' + damper + (f ? ' frame' : ' rearSub upperFore' + code),
      )
      for (const k of f ? both : []) {
        const p = pt(0.49, U[1] + 0.011, k * 0.152)
        beam(
          dark,
          sweep([p, pt(0.578, U[1] + 0.027, k * 0.144), pt(0.638, U[1] + 0.016, k * 0.087), U]),
          0.045,
          0.029,
          [0, 1, 0],
        )
        bushing(p, 0.034, dark)
      }
      if (f) joint(U, -1)
      else {
        const pivot = pt(0.49, U[1] + 0.011, 0.214)
        bushing(pivot, 0.035, dark)
        beam(
          dark,
          sweep([
            pivot,
            pt(0.557, 0.523, 0.172),
            pt(0.609, 0.497, 0.168),
            pt(0.652, 0.479, 0.141),
            pt(0.689, 0.498, 0.072),
            U,
          ]),
          0.035,
          0.03,
          [0, 1, 0],
        )
        bushing(U, 0.024, steel)
      }
      if (f) {
        link(
          'aft',
          'compliance link',
          [s * 0.338, -0.362, 0.18],
          'This second lower link runs diagonally from its large inboard bushing to the front knuckle. It reacts fore and aft loads.',
          pt(0.446, 0.267, 0.287),
          pt(0.735, 0.248, -0.043),
        )
      } else {
        link(
          'fore',
          'lower fore link',
          [s * 0.326, -0.412, -0.213],
          'The lower fore link reaches forward from the bottom of the rear knuckle to the subframe.',
          pt(0.436, 0.277, -0.284),
          pt(0.73, 0.258, -0.066),
        )
        link(
          'toe',
          'toe link',
          [s * 0.532, -0.201, 0.59],
          'The toe link controls the angle of the rear wheel when viewed from above.',
          pt(0.419, 0.359, 0.238),
          pt(0.746, 0.351, 0.119),
          dark,
        )
        link(
          'upperFore',
          'upper fore link',
          [s * 0.382, 0.151, -0.227],
          'The forward upper link and its rear counterpart constrain the top of the wheel carrier as the suspension travels.',
          pt(0.453, 0.46, -0.212),
          pt(0.723, 0.494, -0.048),
          dark,
        )
      }
      const x = strutX * s,
        l = z + strutZ
      component(
        damper,
        4,
        loc + ' adaptive damper',
        [s * 0.625, 0.492, d * 0.552],
        'An electronically controlled valve varies the damping force. ' +
          (f
            ? 'The front damper runs through the coil. Its fork bridges the half-shaft.'
            : 'The rear damper stands outboard of the separate spring on the lower aft link.'),
        lower + ' ' + spring + ' ' + up + ' frame',
      )
      section(
        f ? 'Lower fork' : 'Lower eye',
        [0, -0.222, 0],
        'The lower mounting point transfers damper force to the suspension link.',
        'Fe',
      )
      const shaft = (y1, y2, r, m, r2 = r) => rod(m, [x, y1, l], [x, y2, l], r, r2, 24)
      if (f) {
        for (const k of both)
          beam(
            alloy,
            [
              [x, 0.282, l + k * 0.069],
              [x, 0.401, l + k * 0.076],
              [x, 0.457, l],
            ],
            0.028,
            0.029,
            [1, 0, 0],
          )
        rod(steel, [x, 0.265, l - 0.079], [x, 0.265, l + 0.079], 0.006)
        for (const k of both)
          rod(bright, [x, 0.265, l + k * 0.076], [x, 0.265, l + k * 0.087], 0.011, 0.011, 6)
        for (const k of both) {
          const p = l + k * 0.053
          add(
            turned(
              'z',
              [x, 0.265, p],
              [
                [-0.018, 0.007],
                [0.018, 0.007],
                [0.018, 0.022],
                [-0.018, 0.022],
              ],
              64,
            ),
            alloy,
          )
        }
      } else {
        bushing([x, 0.313, l], 0.029)
        section(
          'Through bolt',
          [0, -0.21, 0.164],
          'A single bolt passes through the two lower arm ears and the damper eye.',
          'Fe',
        )
        rod(steel, [x, 0.313, l - 0.049], [x, 0.313, l + 0.055], 0.0058)
        for (const k of both) {
          rod(bright, [x, 0.313, l + k * 0.046], [x, 0.313, l + k * 0.048], 0.012)
          rod(steel, [x, 0.313, l + k * 0.048], [x, 0.313, l + k * 0.058], 0.0095, 0.0095, 6)
        }
      }
      section(
        'Damper body',
        [0, -0.082, 0],
        'The cylinder contains the hydraulic fluid. Damping resists the velocity of the suspension movement.',
        'Fe',
      )
      // A bored cylinder with separate gland, wiper and retaining bands.
      const sleeve = (m, profile) => add(turned('y', [x, 0, l], profile, 88), m)
      const foot = f ? 0.441 : 0.341
      sleeve(dark, [
        [foot, 0],
        [foot, 0.029],
        [foot + 0.006, 0.032],
        [0.592, 0.032],
        [0.592, 0.026],
        [foot + 0.024, 0.026],
        [foot + 0.024, 0],
      ])
      if (f)
        sleeve(steel, [
          [0.474, 0.032],
          [0.474, 0.035],
          [0.482, 0.05],
          [0.488, 0.052],
          [0.488, 0.032],
        ])
      sleeve(steel, [
        [0.592, 0.0154],
        [0.592, 0.036],
        [0.595, 0.037],
        [0.614, 0.037],
        [0.62, 0.033],
        [0.622, 0.026],
        [0.622, 0.0154],
      ])
      sleeve(bright, [
        [0.622, 0.016],
        [0.622, 0.026],
        [0.624, 0.026],
        [0.628, 0.023],
        [0.628, 0.016],
      ])
      sleeve(rubber, [
        [0.628, 0.0153],
        [0.628, 0.021],
        [0.631, 0.02],
        [0.632, 0.0153],
      ])
      for (const h of [0.584, 0.597, 0.606]) {
        const r = h < 0.59 ? 0.032 : 0.037
        sleeve(alloy, [
          [h, r],
          [h + 0.0004, r + 0.001],
          [h + 0.002, r + 0.001],
          [h + 0.0024, r],
        ])
      }
      section(
        'Piston rod',
        [0, 0.061, 0],
        'The polished rod moves through the seal at the upper end of the cylinder.',
        'Fe',
      )
      sleeve(bright, [
        [0.552, 0],
        [0.552, 0.014],
        [0.553, 0.015],
        [0.819, 0.015],
        [0.82, 0.013],
        [0.82, 0],
      ])
      section(
        'Dust boot',
        [s * 0.14, 0.089, 0],
        'The pleated boot shields the exposed rod and seal from road debris.',
      )
      // The inner contour follows the pleats rather than tapering
      // through the gland. Form a small rolled lip at each crest.
      const folds = [
        [0.61, 0.041],
        [0.619, 0.041],
        [0.626, 0.037],
      ]
      for (let i = 0; i < 13; i++) {
        const t = 0.626 + i * 0.013,
          r = 0.037 - 0.00055 * i
        for (const [dy, dr] of [
          [0.001, 0],
          [0.004, 0.0045],
          [0.005, 0.005],
          [0.007, 0.005],
          [0.008, 0.0045],
          [0.012, -0.00055],
        ])
          folds.push([t + dy, r + dr])
      }
      folds.push([0.799, 0.029], [0.802, 0.029])
      sleeve(rubber, [
        ...folds,
        ...folds
          .slice()
          .reverse()
          .map(([h, r]) => [h, r - 0.0018]),
      ])
      section(
        'Upper mount',
        [0, 0.252, 0],
        'An elastomer isolator limits the vibration passing into the body.',
      )
      sleeve(rubber, [
        [0.802, 0.0155],
        [0.802, 0.034],
        [0.807, 0.037],
        [0.812, 0.037],
        [0.812, 0.05],
        [0.831, 0.05],
        [0.831, 0.0155],
      ])
      sleeve(alloy, [
        [0.831, 0.017],
        [0.831, 0.07],
        [0.834, 0.075],
        [0.847, 0.075],
        [0.85, 0.07],
        [0.85, 0.017],
      ])
      sleeve(steel, [
        [0.85, 0.016],
        [0.85, 0.033],
        [0.854, 0.034],
        [0.859, 0.024],
        [0.859, 0.016],
      ])
      shaft(0.82, 0.867, 0.012, bright)
      if (!f)
        section(
          'Mount bolts',
          [0, 0.315, 0],
          'Two bolts attach the rear damper to the body. Their spacing is illustrative.',
          'Fe',
        )
      if (f)
        section(
          'Mount nuts',
          [0, 0.315, 0],
          'Three nuts secure the front strut to the upper arm mount.',
          'Fe',
        )
      for (let j = 0; j < (f ? 3 : 2); j++) {
        const a = j * Math.PI * (f ? 2 / 3 : 1) + (f ? 0 : Math.PI / 2)
        const dx = x + 0.058 * Math.cos(a),
          dz = l + 0.058 * Math.sin(a)
        fixing(dx, 0.85, dz, f)
      }
      section(
        'Valve & lead',
        [-s * 0.167, 0, 0],
        'An electrical signal changes the restriction to fluid flow and therefore the damping force.',
      )
      const h = f ? 0.464 : 0.422
      // Route the pigtail below the front perch and away from the
      // separate rear spring. Connector and valve shapes are illustrative.
      for (const [lo, hi, r, m] of [
        [0.026, 0.04, 0.018, steel],
        [0.04, 0.057, 0.016, dark],
        [0.057, 0.061, 0.015, bright],
        [0.061, 0.073, 0.013, rubber],
      ])
        rod(m, [x, h, l - lo], [x, h, l - hi], r)
      const plug = [x + s * (f ? 0.08 : 0), h + 0.089, l - 0.107]
      pipe(
        rubber,
        0.004,
        [x, h, l - 0.073],
        [x, h, l - 0.105],
        [x + s * (f ? 0.06 : 0), h + 0.025, l - 0.122],
        plug,
      )
      box(dark, ...plug, 0.021, 0.033, 0.022, 0.004)
      box(steel, plug[0], plug[1] + 0.013, plug[2], 0.024, 0.006, 0.025, 0.002)
      component(
        spring,
        4,
        loc + ' coil spring',
        [s * (f ? 0.814 : 0.286), f ? 0.694 : 0.211, d * (f ? 0.664 : 0.34)],
        f
          ? 'The front spring sits concentrically around the damper between its lower perch and the top mount.'
          : 'The rear spring sits inboard of the damper. Its lower seat is formed into the wide aft link.',
        damper + ' ' + lower + ' frame',
      )
      section(
        'Helical spring',
        [0, 0, 0],
        'The coil stores energy as the suspension compresses. Spring steel is an iron-based alloy.',
        'Fe',
      )
      const sx = f ? x : s * 0.497,
        sz = f ? l : z + 0.109,
        b = f ? 0.501 : 0.311,
        t = f ? 0.799 : 0.476,
        r = f ? 0.06 : 0.059
      const wire = f ? 0.009 : 0.008
      const pts = []
      for (let j = 0; j <= 240; j++) {
        const q = j / 240,
          ang = q * Math.PI * (f ? 12.5 : 9.75)
        // Close the end turns gradually, with a level tangent where
        // the wire touches the isolator. Pitch and turns are estimates.
        // Use a short cosine ramp at each end. Easing the whole
        // helix compresses adjacent turns into the same space.
        const ramp = 0.15,
          u = Math.min(q, 1 - q)
        const distance = u < ramp ? (u - (ramp * Math.sin((Math.PI * u) / ramp)) / Math.PI) / 2 : u - ramp / 2
        const rise = q > 0.5 ? 1 - distance / (1 - ramp) : distance / (1 - ramp)
        const radius = r * (0.94 + 0.06 * Math.sin(Math.PI * q))
        pts.push(
          new T.Vector3(
            sx + s * radius * Math.cos(ang),
            b + wire + (t - b - 2 * wire) * rise,
            sz + radius * Math.sin(ang),
          ),
        )
      }
      const coil = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 512, wire, 28)
      // Seal the cut ends of the wire instead of leaving an open pipe.
      for (const end of [0, 512]) {
        const p = pts[end ? 240 : 0]
        const cap = new T.CircleGeometry(wire, 28)
        cap.applyQuaternion(
          new T.Quaternion().setFromUnitVectors(
            new T.Vector3(0, 0, 1),
            coil.tangents[end].clone().multiplyScalar(end ? 1 : -1),
          ),
        )
        add(cap.translate(...p.toArray()), steel)
      }
      add(coil, dark)
      for (const yy of [b, t]) {
        const sign = yy === b ? -1 : 1
        section(
          (yy === b ? 'Lower' : 'Upper') + ' spring seat',
          [0, sign * 0.127, 0],
          'A rubber pad supports the end turn inside a rolled steel perch.',
        )
        const seat = (mat, p) =>
          add(
            turned(
              'y',
              [sx, yy, sz],
              p.map(([v, r]) => [v * sign, r]),
              112,
            ),
            mat,
          )
        const hole = f ? 0.038 : 0.026
        seat(steel, [
          [0.005, hole],
          [0.005, 0.069],
          [-0.003, 0.071],
          [-0.003, 0.074],
          [0.008, 0.074],
          [0.013, 0.064],
          [0.013, hole],
        ])
        seat(rubber, [
          [0, 0.043],
          [0, 0.068],
          [0.005, 0.068],
          [0.005, 0.042],
          [0.002, 0.042],
        ])
        for (const rad of [0.071, 0.073])
          add(
            new T.TorusGeometry(rad, 0.0014, 10, 96)
              .rotateX(Math.PI / 2)
              .translate(sx, yy + sign * 0.006, sz),
            steel,
          )
      }
    }
  }
}
