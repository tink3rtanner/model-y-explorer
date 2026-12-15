import { hub } from './coolingGeometry.js'
import { turned } from './turned.js'
import { patch } from './surfaces.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export function buildThermal({
  section,
  component,
  box,
  rod,
  pipe,
  bolt,
  beam,
  add,
  metal,
  alloy,
  steel,
  dark,
  rubber,
  bright,
  blue,
  orange,
  red,
}) {
  const sides = [-1, 1],
    plastic = metal(0x242832, 0.12, 0.44)
  // Loft a rounded lip around the flared storage tub, with an open centre.
  const tub = (x, z, r, y, h) => {
    const path = new T.Shape()
    path.moveTo(-x + r, -z)
    path.lineTo(x - r, -z)
    path.absarc(x - r, -z + r, r, -Math.PI / 2, 0)
    path.lineTo(x, z - r)
    path.absarc(x - r, z - r, r, 0, Math.PI / 2)
    path.lineTo(-x + r, z)
    path.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI)
    path.lineTo(-x, -z + r)
    path.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5)
    return path.getSpacedPoints(192).map((p) => new T.Vector3(p.x, y + p.y * h, p.y - 1.743))
  }
  component(
    'frunk',
    2,
    'Front luggage tub',
    [0, 0.72, -0.95],
    'A moulded storage tub drops between the front wheelhouses. Its flared lip sits ahead of the air filter. The reinforcement below spans the cooling module.',
    'hood filter thermal brace',
  )
  const rings = [
    tub(0.369, 0.183, 0.069, 0.559, 0),
    tub(0.408, 0.213, 0.078, 0.593, 0.06),
    tub(0.424, 0.24, 0.077, 0.746, 0.13),
    tub(0.466, 0.277, 0.083, 0.831, 0.195),
    tub(0.492, 0.288, 0.094, 0.84, 0.195),
    tub(0.563, 0.307, 0.109, 0.836, 0.195),
  ]
  const vertices = [],
    push = (...pts) => pts.forEach((p) => vertices.push(p.x, p.y, p.z))
  for (let i = 1; i < rings[0].length; i++) {
    push(new T.Vector3(0, 0.559, -1.743), rings[0][i - 1], rings[0][i])
    for (let k = 1; k < rings.length; k++) {
      const a = rings[k - 1],
        b = rings[k]
      push(a[i - 1], b[i - 1], a[i], b[i - 1], a[i], b[i])
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2))
  g.computeVertexNormals()
  add(g, plastic)
  for (const k of [3, 4, 5])
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(rings[k].slice(0, -1), true),
        208,
        k === 4 ? 0.009 : 0.005,
        16,
        true,
      ),
      rubber,
    )
  for (let j = -8; j <= 8; j++) box(dark, j * 0.039, 0.561, -1.743, 0.017, 0.009, 0.302, 0.004)
  box(rubber, 0, 0.721, -1.979, 0.139, 0.061, 0.027)
  box(bright, 0, 0.735, -1.959, 0.064, 0.027, 0.014)
  for (const s of sides) {
    for (const k of sides) bolt(s * 0.508, 0.838 + 0.04 * k, -1.743 + k * 0.173)
    rod(rubber, [s * 0.424, 0.75, -1.706], [s * 0.415, 0.75, -1.706], 0.025)
  }
  component(
    'brace',
    0,
    'Front tub reinforcement',
    [0, 0.221, -1.21],
    'A cross-car bracket supports the luggage tub above the cooling fan module. The steering gear harness clips along it.',
    'frame frunk fan',
  )
  // FR-C16. The tub support is distinct from the thermal rail.
  box(alloy, 0, 0.523, -1.807, 1.184, 0.042, 0.056, 0.007)
  for (const s of sides) {
    box(steel, 0.578 * s, 0.54, -1.807, 0.078, 0.016, 0.092, 0.004)
    bolt(0.578 * s, 0.548, -1.807)
    for (const x of [0.19, 0.346]) {
      box(steel, s * x, 0.484, -1.807, 0.04, 0.059, 0.027, 0.006)
      rod(rubber, [s * x, 0.445, -1.807], [s * x, 0.462, -1.807], 0.023)
      bolt(s * x, 0.544, -1.807)
    }
  }
  component(
    'radiator',
    7,
    'Radiator core',
    [0, -0.206, -0.962],
    'Horizontal coolant passages and thin fins exchange heat with air from the nose. The active shutter mounts on the inlet side and a single fan draws air through the core.',
    'fan shutter coolant thermal',
  )
  section(
    'Radiator core',
    [0, 0, 0],
    'A broad flat core spreads coolant across the incoming air stream.',
    'Al',
  )
  // Leave open air passages between the flattened coolant tubes.
  for (let j = 0; j < 18; j++) box(steel, 0, 0.211 + 0.02384 * j, -2.019, 0.74, 0.005, 0.043, 0.002)
  section(
    'Cooling fins',
    [0, 0.186, 0],
    'Thin metal fins increase the surface area for heat exchange. The spacing is enlarged.',
    'Al',
  )
  for (let j = 0; j < 17; j++)
    add(
      patch(184, 1, (u, v) => [
        (u - 0.5) * 0.737,
        0.213 + j * 0.02384 + 0.02 * (Math.round(184 * u) % 2),
        -2.045 + 0.052 * v,
      ]),
      alloy,
    )
  for (const s of sides) {
    section(
      (s < 0 ? 'Left' : 'Right') + ' side tank',
      [s * 0.189, 0, 0],
      'The side tank distributes coolant between the passages in the core.',
    )
    box(rubber, s * 0.384, 0.413, -2.019, 0.041, 0.439, 0.071)
    const center = [s * 0.402, 0.419, -2.019]
    // Rolled hose bead and open bore at the tank outlet.
    const port = [
      [0, 0.021],
      [0.005, 0.024],
      [0.009, 0.024],
      [0.011, 0.019],
      [0.026, 0.019],
      [0.027, 0.021],
      [0.03, 0.021],
      [0.032, 0.018],
      [0.032, 0.015],
      [0, 0.015],
    ]
    add(
      turned(
        'x',
        center,
        port.map(([d, r]) => [s * d, r]),
      ),
      dark,
    )
    add(
      turned(
        'x',
        center,
        [
          [0.016, 0.019],
          [0.016, 0.02],
          [0.022, 0.02],
          [0.022, 0.019],
        ].map(([d, r]) => [s * d, r]),
      ),
      steel,
    )
    for (let j = 0; j < 9; j++) box(dark, s * 0.383, 0.215 + 0.048 * j, -2.019, 0.051, 0.006, 0.069, 0.001)
  }
  component(
    'shutter',
    7,
    'Active grille shutter',
    [0, 0.132, -1.441],
    'The moulded inlet duct carries the air shutter and ambient temperature sensor. Its perimeter tabs clip onto the fan module.',
    'bumper radiator fan',
  )
  for (const s of sides) {
    section(
      'Inlet frame',
      [0, 0, 0],
      'The frame surrounds the louvres. Eight side clips and six tabs locate the module.',
    )
    for (const dy of [-1, 1]) rod(dark, [0, 0.412, -2.109], [s * 0.378, 0.412 + dy * 0.179, -2.109], 0.005)
    box(plastic, s * 0.388, 0.406, -2.093, 0.027, 0.423, 0.069)
    box(plastic, 0, 0.412 + s * 0.197, -2.094, 0.78, 0.025, 0.076)
    // The perimeter carries the seal and bearings. Keep the air path open.
    box(rubber, s * 0.389, 0.411, -2.13, 0.018, 0.419, 0.009, 0.004)
    box(rubber, 0, 0.412 + s * 0.197, -2.133, 0.79, 0.013, 0.01, 0.004)
    for (let i = 0; i < 6; i++) {
      const h = 0.244 + i * 0.059
      rod(dark, [s * 0.373, h, -2.089], [s * 0.378, h, -2.089], 0.011, 0.011, 36)
    }
    section('Side clips', [s * 0.065, 0.06, 0], 'Four spring clips on each side retain the duct.')
    for (let j = 0; j < 4; j++) {
      const h = 0.256 + j * 0.105
      box(dark, s * 0.403, h, -2.071, 0.041, 0.018, 0.028, 0.002)
      box(dark, s * 0.412, h, -2.058, 0.007, 0.016, 0.022, 0.002)
    }
    section('Bottom tabs', [0, 0.036, -0.092], 'Six moulded hooks along the lower fascia edge.')
    for (let i = 0; i < 3; i++) {
      const u = s * (0.076 + 0.121 * i)
      box(plastic, u, 0.207, -2.066, 0.023, 0.008, 0.042, 0.002)
      box(plastic, u, 0.212, -2.049, 0.022, 0.012, 0.006, 0.001)
    }
  }
  section(
    'Louvres',
    [0, 0.14, 0],
    'Pivoting blades regulate airflow through the stack. Their angle and count are illustrative.',
  )
  for (let i = 0; i < 6; i++) {
    const h = 0.244 + i * 0.059
    for (const side of sides) {
      add(
        new RoundedBoxGeometry(0.338, 0.011, 0.061, 3, 0.004)
          .rotateX(-0.54)
          .translate(side * 0.199, h, -2.089),
        plastic,
      )
      rod(steel, [side * 0.366, h, -2.089], [side * 0.374, h, -2.089], 0.005, 0.005, 28)
    }
  }
  section('Actuator', [0, -0.123, 0], 'A central actuator links the blade pivots.')
  for (let i = 0; i < 6; i++) {
    const h = 0.244 + i * 0.059
    rod(steel, [-0.031, h, -2.089], [0.031, h, -2.089], 0.005, 0.005, 32)
    rod(dark, [0, h, -2.133], [0, h, -2.123], 0.013, 0.013, 40)
    rod(steel, [0, h, -2.134], [0, h, -2.133], 0.006, 0.006, 24)
  }
  box(dark, 0, 0.409, -2.102, 0.044, 0.383, 0.045)
  box(rubber, 0, 0.32, -2.123, 0.077, 0.09, 0.053, 0.009)
  box(plastic, 0, 0.32, -2.15, 0.07, 0.083, 0.006, 0.003)
  for (const side of sides)
    for (const k of sides)
      rod(
        steel,
        [side * 0.028, 0.32 + k * 0.034, -2.155],
        [side * 0.028, 0.32 + k * 0.034, -2.153],
        0.004,
        0.004,
        6,
      )
  for (let i = -2; i <= 2; i++) box(dark, i * 0.009, 0.32, -2.154, 0.004, 0.051, 0.004, 0.001)
  component(
    'fan',
    7,
    'Cooling fan module',
    [0, -0.55, -0.766],
    'A single electric fan sits in a ribbed shroud below the radiator. Curved blades move air across the fins when road speed alone is insufficient.',
    'radiator shutter brace',
  )
  section(
    'Impeller',
    [0, 0.18, 0],
    'Nine swept blades and a perimeter ring rotate together to draw air through the radiator.',
  )
  const [x, y, z] = hub
  rod(plastic, [x, y, z - 0.021], [x, y, z + 0.019], 0.058, 0.059, 56)
  rod(dark, [x, y, z - 0.024], [x, y, z - 0.021], 0.043, 0.043, 48)
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094,
      h = y + 0.033 * Math.cos(a),
      u = x + 0.033 * Math.sin(a)
    rod(steel, [u, h, z - 0.027], [u, h, z - 0.022], 0.005, 0.005, 6)
  }
  add(
    turned(
      'z',
      hub,
      [
        [-0.016, 0.186],
        [-0.015, 0.191],
        [-0.013, 0.192],
        [0.014, 0.192],
        [0.016, 0.19],
        [0.016, 0.186],
      ],
      160,
    ),
    plastic,
  )
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9,
      path = new T.Shape()
    path.moveTo(0.04, -0.014)
    path.bezierCurveTo(0.092, -0.091, 0.152, 0.012, 0.2, 0.004)
    path.lineTo(0.192, 0.054)
    path.bezierCurveTo(0.141, 0.061, 0.113, -0.018, 0.039, 0.024)
    path.closePath()
    const blade = new T.ExtrudeGeometry(path, {
      depth: 0.0018,
      bevelEnabled: true,
      bevelThickness: 0.0006,
      bevelSize: 0.0006,
      bevelSegments: 3,
      curveSegments: 28,
    })
    const pos = blade.attributes.position
    // Pitch falls towards the tip. Bow the chord to give both faces camber.
    for (let j = 0; j < pos.count; j++) {
      const r = pos.getX(j),
        v = pos.getY(j)
      pos.setZ(j, pos.getZ(j) + v * (0.49 - 1.38 * r) - 2 * v * v)
    }
    blade.scale(0.948, 0.948, 1)
    blade.computeVertexNormals()
    add(blade.rotateZ(a).translate(x, y, z), plastic)
  }
  section('Shroud', [0, 0, 0], 'The rectangular shroud guides air from the fins into the fan opening.')
  const surround = new T.Shape()
  surround.moveTo(-0.38, -0.212)
  surround.lineTo(0.38, -0.212)
  surround.lineTo(0.38, 0.212)
  surround.lineTo(-0.38, 0.212)
  surround.closePath()
  const throat = new T.Path()
  throat.absarc(x, 0, 0.202, 0, Math.PI * 2, true)
  surround.holes.push(throat)
  add(
    new T.ExtrudeGeometry(surround, { depth: 0.005, bevelEnabled: false, curveSegments: 96 }).translate(
      0,
      y,
      z - 0.021,
    ),
    plastic,
  )
  add(
    turned(
      'z',
      hub,
      [
        [-0.021, 0.201],
        [-0.021, 0.206],
        [-0.014, 0.206],
        [0.02, 0.201],
        [0.031, 0.205],
        [0.032, 0.199],
        [0.022, 0.196],
        [-0.01, 0.196],
      ],
      192,
    ),
    plastic,
  )
  for (const s of sides) {
    box(plastic, s * 0.378, y, z, 0.036, 0.434, 0.048)
    box(plastic, 0, y + s * 0.208, z, 0.763, 0.02, 0.048)
    for (let i = -3; i <= 3; i++) {
      const v = i * 0.054,
        inner = x + s * Math.sqrt(0.205 ** 2 - v * v),
        outer = s * 0.366
      box(dark, (inner + outer) / 2, y + v, z - 0.004, Math.abs(inner - outer), 0.004, 0.029, 0.001)
    }
  }
  section('Motor support', [0, -0.104, 0], 'Six radial spokes carry the stationary motor and its wiring.')
  for (const r of [0.202, 0.081]) add(new T.TorusGeometry(r, 0.005, 16, 160).translate(x, y, z + 0.032), dark)
  for (const a of [0, 0.85, 2.29, Math.PI, 3.69, 5.76]) {
    const at = (r) => [x + r * Math.cos(a), y + r * Math.sin(a), z + 0.032]
    rod(plastic, at(0.076), at(0.204), 0.006, 0.008, 24)
  }
  section('Retaining tabs', [0, -0.055, 0], 'Three tabs locate the fan carrier in the shroud.')
  for (let i = 0; i < 3; i++) {
    const a = (Math.PI * 2 * i) / 3
    add(
      new RoundedBoxGeometry(0.041, 0.026, 0.012, 3, 0.003)
        .translate(0.218, 0, 0.027)
        .rotateZ(a)
        .translate(x, y, z),
      plastic,
    )
    add(
      new RoundedBoxGeometry(0.028, 0.022, 0.04, 3, 0.004)
        .translate(0.219, 0, 0.002)
        .rotateZ(a)
        .translate(x, y, z),
      dark,
    )
  }
  section('Support bolts', [0, -0.16, 0], 'Three fasteners hold the support to the stationary shroud.')
  for (let i = 0; i < 3; i++) {
    const a = (Math.PI * 2 * i) / 3,
      u = x + 0.219 * Math.cos(a),
      v = y + 0.219 * Math.sin(a)
    rod(steel, [u, v, z + 0.033], [u, v, z + 0.035], 0.009, 0.009, 36)
    rod(alloy, [u, v, z + 0.035], [u, v, z + 0.04], 0.006, 0.006, 36)
    rod(dark, [u, v, z + 0.04], [u, v, z + 0.0403], 0.0027, 0.0027, 6)
  }
  section(
    'Electric motor',
    [0, -0.226, 0],
    'An electric motor drives the impeller independently of road speed. Copper is a common winding conductor.',
    'Cu',
  )
  rod(dark, [x, y, z + 0.021], [x, y, z + 0.045], 0.077, 0.077, 96)
  rod(alloy, [x, y, z + 0.042], [x, y, z + 0.055], 0.056, 0.056, 96)
  for (let j = 0; j < 20; j++)
    add(
      new RoundedBoxGeometry(0.027, 0.003, 0.009, 2, 0.001)
        .translate(0.061, 0, 0.047)
        .rotateZ((j * Math.PI) / 10)
        .translate(x, y, z),
      alloy,
    )
  section(
    'Supply lead',
    [0, -0.311, -0.09],
    'A flexible insulated cable connects the electric fan to the vehicle loom.',
    'Cu',
  )
  pipe(
    rubber,
    0.009,
    [x, y, z + 0.059],
    [-0.158, y, z + 0.059],
    [-0.254, y + 0.041, z + 0.036],
    [-0.368, y + 0.051, z + 0.035],
  )
  // Strain relief, plug latch and the recessed contacts on the loom side.
  box(dark, x - 0.014, y, z + 0.058, 0.054, 0.028, 0.019, 0.006)
  for (let i = 0; i < 4; i++)
    rod(
      rubber,
      [x - 0.044 - i * 0.005, y, z + 0.059],
      [x - 0.047 - i * 0.005, y, z + 0.059],
      0.011,
      0.011,
      32,
    )
  box(plastic, -0.354, y + 0.05, z + 0.038, 0.057, 0.035, 0.032, 0.004)
  box(dark, -0.383, y + 0.05, z + 0.038, 0.006, 0.029, 0.025, 0.002)
  box(steel, -0.354, y + 0.05, z + 0.055, 0.026, 0.013, 0.004, 0.001)
  for (const k of [-1, 1])
    rod(
      alloy,
      [-0.386, y + 0.05 + k * 0.006, z + 0.038],
      [-0.388, y + 0.05 + k * 0.006, z + 0.038],
      0.003,
      0.003,
      18,
    )
  component(
    'thermal',
    7,
    'Heat pump manifold',
    [0.405, 0.459, -0.492],
    'The supermanifold groups valves, coolant pumps and heat exchangers. Refrigerant lines connect it to the compressor. The coolant bottle sits above the assembly.',
    'compressor bottle coolant radiator',
  )
  section('Manifold', [0, 0, 0], 'The moulded body integrates the coolant passages and valve interfaces.')
  box(rubber, 0.133, 0.674, -1.276, 0.279, 0.187, 0.165, 0.037)
  section(
    'Plate heat exchangers',
    [0, 0, -0.224],
    'Thin plates transfer heat between fluid circuits while keeping their contents separate.',
    'Al',
  )
  for (const h of [0.622, 0.746]) {
    box(alloy, 0.144, h, -1.388, 0.18, 0.081, 0.113, 0.017)
    for (let i = 0; i < 9; i++) box(bright, 0.144, h - 0.035 + i * 0.008, -1.388, 0.183, 0.002, 0.117, 0)
    for (const s of sides)
      rod(steel, [0.144 + 0.067 * s, h, -1.443], [0.144 + 0.067 * s, h, -1.453], 0.01, 0.009, 6)
  }
  section(
    'Accumulator',
    [0.177, 0, 0],
    'The cylindrical reservoir separates liquid refrigerant from the returning vapour.',
  )
  rod(alloy, [0.301, 0.535, -1.356], [0.301, 0.797, -1.356], 0.061, 0.057, 36)
  rod(steel, [0.301, 0.797, -1.356], [0.301, 0.804, -1.356], 0.035)
  section(
    'Pumps & pipework',
    [0, 0, 0.174],
    'Electric pumps circulate coolant between the heat exchangers and the vehicle loops.',
  )
  for (let i = 0; i < 2; i++) {
    const x = 0.063 + 0.138 * i
    rod(dark, [x, 0.641, -1.291], [x, 0.641, -1.15], 0.061)
    rod(steel, [x, 0.641, -1.16], [x, 0.641, -1.143], 0.044)
    pipe(
      bright,
      0.01,
      [x, 0.746, -1.395],
      [x, 0.797, -1.407],
      [x - 0.031, 0.819, -1.309],
      [x - 0.031, 0.811, -1.207],
    )
  }
  section('Support rail', [0, 0.204, 0], 'The rail spans the thermal system and locates it below the cowl.')
  box(dark, 0, 0.813, -1.32, 0.938, 0.031, 0.105)
  for (let j = -3; j <= 3; j++) bolt(j * 0.133, 0.829, -1.32)
  component(
    'compressor',
    7,
    'Electric A/C compressor',
    [-0.51, 0.37, -0.482],
    'The high-voltage compressor drives the heat pump’s refrigerant circuit. Its black acoustic cover sits alongside the supermanifold.',
    'thermal lines cables bottle',
  )
  section(
    'Acoustic blanket',
    [0, 0, 0.24],
    'The wrap attenuates noise from the compressor. Its seams and bands are illustrative.',
  )
  add(
    turned(
      'x',
      [0, 0.673, -1.375],
      [
        [-0.361, 0.095],
        [-0.351, 0.107],
        [-0.046, 0.107],
        [-0.039, 0.093],
        [-0.039, 0.11],
        [-0.047, 0.116],
        [-0.351, 0.113],
        [-0.361, 0.108],
      ],
      80,
    ),
    plastic,
  )
  box(steel, -0.201, 0.68, -1.489, 0.284, 0.014, 0.008, 0.004)
  for (const s of [-0.346, -0.278, -0.105, -0.057])
    add(
      turned(
        'x',
        [s, 0.673, -1.375],
        [
          [0, 0.112],
          [0.013, 0.112],
          [0.013, 0.117],
          [0.011, 0.119],
          [0.002, 0.119],
          [0, 0.117],
        ],
      ),
      rubber,
    )
  section(
    'Electric compressor',
    [0, 0, 0],
    'The motor drives the refrigerant compressor inside the acoustic jacket. The 41 cc figure describes displacement, not shell volume.',
    'Al',
  )
  rod(alloy, [-0.35, 0.673, -1.375], [-0.053, 0.673, -1.375], 0.101, 0.101, 64)
  for (const x of [-0.34, -0.265, -0.12, -0.07])
    rod(bright, [x, 0.673, -1.375], [x + 0.009, 0.673, -1.375], 0.105)
  for (let i = 0; i < 8; i++) {
    const y = 0.673 + 0.083 * Math.cos((i * Math.PI) / 4),
      z = -1.375 + 0.083 * Math.sin((i * Math.PI) / 4)
    rod(steel, [-0.359, y, z], [-0.35, y, z], 0.007, 0.007, 6)
  }
  section('Electrical connector', [0, -0.16, -0.08], 'The orange connector supplies the electric drive.')
  box(orange, -0.293, 0.591, -1.443, 0.071, 0.048, 0.062)
  component(
    'lines',
    7,
    'Compressor lines & cable',
    [-0.2, 0.68, -0.49],
    'The insulated hose and metal line carry refrigerant. The orange high-voltage lead is routed separately. Bends and terminations are illustrative.',
    'compressor thermal cables',
  )
  pipe(
    orange,
    0.012,
    [-0.293, 0.5667, -1.45],
    [-0.293, 0.547, -1.45],
    [-0.26, 0.54, -1.473],
    [-0.13, 0.532, -1.471],
    [-0.031, 0.548, -1.446],
    [-0.023, 0.574, -1.339],
    [-0.023, 0.606, -1.261],
  )
  pipe(
    rubber,
    0.019,
    [-0.296, 0.811, -1.422],
    [-0.245, 0.813, -1.433],
    [-0.092, 0.815, -1.461],
    [0.008, 0.81, -1.451],
    [0.015, 0.623, -1.469],
    [0.115, 0.554, -1.471],
    [0.299, 0.574, -1.437],
  )
  pipe(
    bright,
    0.009,
    [-0.245, 0.787, -1.455],
    [-0.205, 0.794, -1.457],
    [-0.124, 0.779, -1.469],
    [0.031, 0.749, -1.473],
    [0.097, 0.719, -1.456],
  )
  component(
    'bottle',
    7,
    'Coolant reservoir',
    [0.247, 0.796, -0.228],
    'The translucent expansion tank feeds the front coolant circuit. The cap sits behind the support bar at the top of the manifold.',
    'thermal coolant lv',
  )
  section(
    'Reservoir',
    [0, -0.073, 0],
    'Moulded halves meet at the raised flange. The blue band illustrates the fluid level.',
  )
  const resin = metal(0xd5dfd7, 0.04, 0.39)
  const rows = [
    [0.733, 0.066, 0.032],
    [0.739, 0.083, 0.041],
    [0.758, 0.094, 0.048],
    [0.788, 0.098, 0.05],
    [0.796, 0.099, 0.051],
    [0.82, 0.094, 0.05],
    [0.843, 0.082, 0.045],
    [0.85, 0.067, 0.033],
    [0.851, 0, 0],
  ]
  // Rounded rectangular stations narrow into the filler shoulder.
  function skin(stations, mat) {
    const shape = (t) => Math.sign(t) * Math.pow(Math.abs(t), 0.49)
    add(
      patch(80, stations.length - 1, (u, v) => {
        const [y, w, d] = stations[Math.round(v * (stations.length - 1))]
        return [
          0.129 + w * shape(Math.cos(2 * Math.PI * u)),
          y,
          -1.177 + d * shape(Math.sin(2 * Math.PI * u)),
        ]
      }),
      mat,
    )
  }
  skin([[0.733, 0, 0], ...rows.slice(0, 4)], blue)
  skin(rows.slice(3), resin)
  skin(
    [
      [0.79, 0.097, 0.05],
      [0.791, 0.103, 0.054],
      [0.795, 0.103, 0.054],
      [0.797, 0.097, 0.05],
    ],
    resin,
  )
  for (let i = 0; i < 5; i++)
    box(resin, 0.147, 0.762 + 0.006 * i, -1.226, 0.016 + (i % 2 ? 0 : 0.01), 0.0018, 0.006, 0.0008)
  for (const x of [0.066, 0.092, 0.118]) {
    rod(resin, [x, 0.834, -1.181], [x, 0.852, -1.181], 0.014, 0.011)
    add(
      turned(
        'y',
        [x, 0, -1.181],
        [
          [0.851, 0.006],
          [0.872, 0.006],
          [0.872, 0.008],
          [0.869, 0.01],
          [0.867, 0.009],
          [0.851, 0.009],
        ],
      ),
      steel,
    )
  }
  section('Filler neck', [0, 0.044, 0], 'A raised collar locates the cap above the shoulder.')
  const neck = [0.177, 0, -1.186]
  add(
    turned('y', neck, [
      [0.841, 0.018],
      [0.868, 0.018],
      [0.868, 0.022],
      [0.863, 0.022],
      [0.86, 0.025],
      [0.855, 0.025],
      [0.848, 0.03],
      [0.841, 0.03],
    ]),
    resin,
  )
  section(
    'Pressure cap',
    [0, 0.116, 0],
    'The outer grip surrounds a sealing ring. Internal valve geometry is omitted.',
  )
  rod(rubber, [0.177, 0.859, -1.186], [0.177, 0.882, -1.186], 0.029, 0.027)
  for (let i = 0; i < 32; i++) {
    const x = 0.177 + 0.028 * Math.cos((i * Math.PI) / 16),
      z = -1.186 + 0.028 * Math.sin((i * Math.PI) / 16)
    rod(dark, [x, 0.86, z], [x, 0.881, z], 0.002, 0.0016, 6)
  }
  add(new T.TorusGeometry(0.02, 0.0015, 8, 48).rotateX(Math.PI / 2).translate(0.177, 0.882, -1.186), steel)
  component(
    'lv',
    6,
    'Low-voltage battery',
    [-0.274, 0.796, -0.149],
    'A compact lithium-ion battery powers the low-voltage network. Service documents list 16 V and 14.4 V versions. The exact variant is unknown. Its case sits next to the coolant reservoir.',
    'pcs bottle filter',
  )
  section(
    'Ribbed case',
    [0, -0.102, 0],
    'The low-voltage module sits in a separate enclosure from the traction cells.',
  )
  for (let i = 0; i < 10; i++)
    for (const side of sides)
      box(steel, -0.197 + i * 0.018, 0.766, -1.174 + side * 0.073, 0.005, 0.104, 0.006, 0.002)
  box(dark, -0.114, 0.764, -1.174, 0.206, 0.132, 0.146, 0.012)
  section(
    'Lid & terminals',
    [0, 0.05, 0],
    'The insulated positive connection and return terminal sit on top of the case.',
  )
  box(rubber, -0.114, 0.823, -1.174, 0.214, 0.007, 0.156, 0.003)
  box(dark, -0.073, 0.839, -1.183, 0.082, 0.006, 0.104, 0.003)
  for (let i = 0; i < 6; i++) box(steel, -0.073, 0.843, -1.222 + i * 0.009, 0.07, 0.003, 0.004, 0.001)
  for (const [y, r, m] of [
    [0.837, 0.015, steel],
    [0.843, 0.012, bright],
    [0.849, 0.009, dark],
  ])
    rod(m, [-0.049, y, -1.107], [-0.049, y + 0.006, -1.107], r, r, 6)
  box(alloy, -0.114, 0.831, -1.174, 0.213, 0.012, 0.155)
  box(steel, -0.165, 0.845, -1.165, 0.075, 0.027, 0.073)
  box(bright, -0.165, 0.857, -1.165, 0.044, 0.022, 0.039)
  for (const [x, z] of [
    [-0.206, -1.237],
    [-0.204, -1.118],
    [-0.025, -1.237],
  ])
    bolt(x, 0.837, z)
  section(
    'Terminal cover & lead',
    [-0.09, 0.11, 0],
    'The boot insulates the cable connection. Routing is illustrative.',
  )
  for (const w of [0.003, 0.016]) box(bright, -0.134, 0.854, -1.115, w, 0.002, 0.019 - w, 0.001)
  box(red, -0.134, 0.837, -1.115, 0.052, 0.034, 0.031)
  pipe(
    rubber,
    0.011,
    [-0.135, 0.847, -1.11],
    [-0.226, 0.86, -1.107],
    [-0.255, 0.827, -1.145],
    [-0.262, 0.759, -1.186],
  )
  component(
    'filter',
    7,
    'HEPA filter housing',
    [0, 0.934, -0.62],
    'The broad filter cassette sits across the base of the windscreen behind the front luggage tub. The duct supplies filtered outside air to the cabin.',
    'frunk wind lv',
  )
  const filter = (m, x, dy, dz, w, h, l, r = 0.006) => {
    add(
      new RoundedBoxGeometry(w, h, l, 1, r).translate(x, dy, dz).rotateX(-0.298).translate(0, 0.931, -1.276),
      m,
    )
  }
  section(
    'Filter cassette',
    [0, -0.18, 0],
    'The cassette carries both filter elements behind the front luggage tub.',
  )
  filter(plastic, 0, 0, 0, 1.143, 0.054, 0.297, 0.021)
  for (const s of sides) {
    section('End retainers', [0, 0.2, 0], 'Retainers locate the filters inside the cassette.')
    filter(dark, s * 0.544, 0.023, 0, 0.047, 0.035, 0.279)
    section(
      (s < 0 ? 'Left' : 'Right') + ' filter',
      [s * 0.126, 0.059, 0],
      'Folded filter media provide a large surface area for trapping airborne particles.',
    )
    filter(steel, s * 0.268, 0.026, 0, 0.492, 0.018, 0.216)
    for (let j = 0; j < 44; j++) filter(alloy, s * (0.031 + 0.011 * j), 0.034, 0, 0.004, 0.009, 0.207, 0.001)
    filter(rubber, s * 0.269, 0.041, 0, 0.507, 0.021, 0.017)
  }
}
