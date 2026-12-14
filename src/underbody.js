import { patch, profile } from './surfaces.js'

// Service photos establish counts and relative layout. Stations are fitted
// to our subframes and fascia openings, not extracted from factory CAD.
export function underbody({ component, attach, section, add, rod, beam, box, steel, rubber, dark, bright }) {
  const sides = [-1, 1]
  // Sweep two skins and a closed perimeter around a series of half-widths.
  function shell(sign, stations, height, depth) {
    const width = profile(stations),
      start = stations[0][0],
      end = stations.at(-1)[0]
    const point = (u, v, h) => {
      const z = start + (end - start) * v
      return [(2 * u - 1) * width(z), height(z) + depth * h, z * sign]
    }
    for (const side of [0, 1]) {
      add(
        patch(4, 56, (u, v) => point(side ? u : 1 - u, v, side)),
        rubber,
      )
      add(
        patch(2, 56, (u, v) => point(side, v, u)),
        rubber,
      )
      add(
        patch(4, 1, (u, v) => point(u, side, v)),
        rubber,
      )
      beam(
        dark,
        Array.from({ length: 57 }, (_, j) => point(side, j / 56, 0.5)),
        0.012,
        depth + 0.001,
      )
    }
  }
  function fastening(x, z, y, stud = false) {
    const r = stud ? 0.022 : 0.017
    rod(dark, [x, y + 0.001, z], [x, y - 0.003, z], r * 1.24, r)
    rod(steel, [x, y - 0.003, z], [x, y - 0.005, z], r * 0.8)
    rod(bright, [x, y - 0.005, z], [x, y - 0.009, z], stud ? 0.009 : 0.0065, stud ? 0.009 : 0.0065, 6)
    if (stud) rod(steel, [x, y - 0.009, z], [x, y - 0.01, z], 0.005)
  }
  component(
    'frontShield',
    0,
    'Front aero shield',
    [0, -0.832, -0.78],
    'A diamond pattern stiffens the panel beneath the front subframe. Two diagonal ribs run from the stud bosses to the central bolt. The orientation of the stud edge is inferred.',
    'valance frontSub pack ski',
  )
  section(
    'Embossed panel',
    [0, 0, 0],
    'The front panel ends at a separate curved valance. Its outline is estimated from the available space.',
  )
  const front = (z) => 0.166 + 0.016 * Math.max(0, (z - 1.64) / 0.262) ** 2
  shell(
    -1,
    [
      [1.16, 0.444],
      [1.21, 0.472],
      [1.84, 0.472],
      [1.902, 0.438],
    ],
    front,
    0.012,
  )
  // Clip both families of diagonal beads to a common inset rectangle.
  for (const s of sides) {
    for (let i = -7; i <= 7; i++) {
      const b = 1.53 + i * 0.093
      const l = Math.max(-0.424, 1.208 - b),
        r = Math.min(0.424, 1.852 - b)
      if (r - l < 0.01) continue
      beam(
        dark,
        Array.from({ length: 13 }, (_, k) => {
          const x = l + ((r - l) * k) / 12
          return [s * x, front(x + b) - 0.0004, -x - b]
        }),
        0.005,
        0.003,
      )
    }
    beam(
      rubber,
      [
        [s * 0.408, 0.164, -1.206],
        [s * 0.21, 0.164, -1.363],
        [0, 0.164, -1.53],
      ],
      0.027,
      0.008,
    )
  }
  section(
    'Seven panel bolts',
    [0, -0.145, 0],
    'Four bolts along one edge, two opposite and one at the centre. The two larger stud nuts form a separate pair.',
    'Fe',
  )
  for (const x of [-0.38, -0.13, 0.13, 0.38]) fastening(x, -1.85, front(1.85))
  for (const s of sides) fastening(s * 0.19, -1.206, front(1.206))
  fastening(0, -1.53, front(1.53))
  section('Two stud nuts', [0, -0.24, 0], 'The larger bosses sit at the ends of the reinforcing ribs.', 'Fe')
  for (const s of sides) fastening(s * 0.408, -1.206, front(1.206), true)

  component(
    'valance',
    0,
    'Front lower valance',
    [0, -0.58, -1.36],
    'This apron bridges the front shield and the fascia. The pedestrian warning speaker attaches to the upper face. The curved outline and speaker position are estimated.',
    'splitter bumper frontShield fan',
  )
  const nose = (z) => 0.182 + 0.034 * Math.sin((z - 1.903) * 4.65)
  section('Lower apron', [0, 0, 0], 'The apron widens toward the bumper before curving around the front lip.')
  shell(
    -1,
    [
      [1.911, 0.44],
      [1.96, 0.589],
      [2.045, 0.648],
      [2.114, 0.57],
      [2.184, 0.411],
      [2.218, 0.18],
    ],
    nose,
    0.009,
  )
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.101
    beam(
      dark,
      Array.from({ length: 14 }, (_, i) => {
        const z = 1.931 + i * (0.019 - 0.0016 * Math.abs(j))
        return [x, nose(z) - 0.001, -z]
      }),
      0.013,
      0.006,
    )
  }
  // OR-S03 steps 2–8. Separate the five interfaces. Coordinates are
  // fitted to the apron contour, not measured from an orthographic drawing.
  function torx(x, z) {
    const y = nose(-z)
    rod(dark, [x, y + 0.002, z], [x, y - 0.003, z], 0.014)
    rod(steel, [x, y - 0.003, z], [x, y - 0.007, z], 0.009, 0.008)
    for (let j = 0; j < 3; j++) {
      const a = (j * Math.PI) / 3,
        u = 0.003 * Math.cos(a),
        v = 0.003 * Math.sin(a)
      rod(rubber, [x - u, y - 0.007, z - v], [x + u, y - 0.007, z + v], 0.0012)
    }
  }
  section('Corner bolts', [0, -0.054, 0], 'Two fasteners sit at the outer corners behind the liners.', 'Fe')
  for (const s of sides) torx(s * 0.586, -2.063)
  section('Fascia bolts', [0, -0.102, 0], 'Three hex-head bolts secure the apron to the fascia.', 'Fe')
  for (const x of [-0.298, 0, 0.298]) fastening(x, -1.939, nose(1.939))
  section('Torx bolts', [0, -0.151, 0], 'A second set of four fasteners joins the apron and fascia.', 'Fe')
  for (const x of [-0.405, -0.144, 0.144, 0.405]) torx(x, -2.139)
  section('Liner clips', [0, 0.072, 0], 'Six push clips join the sides of the valance to the liners.')
  for (const s of sides)
    for (const [dx, z] of [
      [0.56, -1.964],
      [0.612, -2.015],
      [0.541, -2.112],
    ]) {
      const x = dx * s,
        y = nose(-z)
      rod(dark, [x, y - 0.003, z], [x, y + 0.014, z], 0.006)
      rod(rubber, [x, y - 0.003, z], [x, y - 0.006, z], 0.013)
      rod(steel, [x, y - 0.006, z], [x, y - 0.008, z], 0.005)
    }
  section('Locating tabs', [0, 0.105, -0.061], 'Six moulded tabs locate the apron on the fascia.')
  for (const s of sides)
    for (const [dx, z] of [
      [0.074, -2.151],
      [0.221, -2.147],
      [0.346, -2.137],
    ]) {
      const x = dx * s,
        y = nose(-z)
      box(dark, x, y + 0.012, z, 0.028, 0.017, 0.007, 0.002)
      box(dark, x, y + 0.02, z - 0.003, 0.028, 0.006, 0.012, 0.002)
    }
  section(
    'Pedestrian warning speaker',
    [0, 0.18, 0],
    'The speaker projects low-speed warning sounds through the lower front fascia. Three screws secure the housing.',
  )
  const cx = 0.482,
    cz = -2.001
  rod(dark, [cx, 0.221, cz], [cx, 0.27, cz], 0.061, 0.047)
  for (let j = -4; j <= 4; j++)
    box(steel, cx + j * 0.009, 0.27, cz, 0.004, 0.005, 0.079 - j * j * 0.003, 0.001)
  for (let i = 0; i < 3; i++) {
    const x = cx + 0.063 * Math.cos((i * Math.PI * 2) / 3),
      z = cz + 0.063 * Math.sin((i * Math.PI * 2) / 3)
    rod(rubber, [x, nose(-z) + 0.008, z], [x, 0.243, z], 0.013)
    rod(bright, [x, 0.243, z], [x, 0.248, z], 0.006, 0.006, 6)
  }

  component(
    'rearShield',
    0,
    'Rear aero shield',
    [0, -0.832, 0.78],
    'The mid panel shields the front of the rear subframe. Two fasteners at the trailing edge join it to the diffuser. The row of six is shown forward, an interpretation of the service image.',
    'diffuser rearSub pack ski',
  )
  section(
    'Mid panel',
    [0, 0, 0],
    'The wheel-side wings taper around the suspension. The longitudinal tunnel is shown schematically.',
  )
  shell(
    1,
    [
      [1.079, 0.605],
      [1.126, 0.623],
      [1.295, 0.505],
      [1.54, 0.498],
      [1.622, 0.511],
    ],
    () => 0.166,
    0.012,
  )
  box(dark, 0, 0.166, 1.35, 0.208, 0.012, 0.395, 0.006)
  for (const s of sides) {
    for (let i = 0; i < 4; i++)
      box(rubber, s * (0.143 + i * 0.089), 0.166, 1.355, 0.029, 0.012, 0.398 - i * 0.03, 0.006)
  }
  section(
    'Locating tabs',
    [0, 0.06, 0],
    'One wing tab per side. The outline is estimated from the service photo.',
  )
  for (const s of sides) box(dark, s * 0.612, 0.168, 1.112, 0.042, 0.01, 0.046, 0.004)
  section('Liner clips', [0, -0.09, 0], 'One push clip at each rear liner. Hole positions are estimated.')
  for (const s of sides) {
    const x = s * 0.62
    rod(rubber, [x, 0.163, 1.112], [x, 0.159, 1.112], 0.011)
    rod(dark, [x, 0.159, 1.112], [x, 0.157, 1.112], 0.005)
    rod(dark, [x, 0.163, 1.112], [x, 0.176, 1.112], 0.004)
  }
  section(
    'Eleven shield bolts',
    [0, -0.17, 0],
    'Six along the leading edge, three across the panel and two along the diffuser joint.',
    'Fe',
  )
  for (const x of [-0.565, -0.481, -0.085, 0.085, 0.481, 0.565]) fastening(x, 1.111, 0.166)
  for (const x of [-0.46, 0, 0.46]) fastening(x, 1.345, x === 0 ? 0.16 : 0.166)
  for (const x of [-0.161, 0.161]) fastening(x, 1.602, 0.166)

  // Continue the original mesh forward to the wheel cutouts. A short
  // raised tongue overlaps the mid panel without crossing its skin.
  attach('diffuser')
  const ramp = (z) => 0.181 + 0.066 * Math.max(0, (z - 1.625) / 0.327) ** 1.55
  shell(
    1,
    [
      [1.583, 0.31],
      [1.641, 0.506],
      [1.73, 0.535],
      [1.825, 0.619],
      [1.955, 0.694],
    ],
    ramp,
    0.009,
  )
  for (let i = -4; i <= 4; i++) {
    const pts = Array.from({ length: 19 }, (_, j) => {
      const z = 1.648 + j * 0.016
      return [i * (0.108 + (0.022 * j) / 18), ramp(z) + 0.009, z]
    })
    beam(dark, pts, 0.011, 0.012)
  }
}
