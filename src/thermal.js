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
  box(alloy,0,.523,-1.807,1.184,.042,.056,.007)
  for (const s of sides) {
    box(steel,.578*s,.54,-1.807,.078,.016,.092,.004)
    bolt(.578*s,.548,-1.807)
    for(const x of [.19,.346]){
      box(steel,s*x,.484,-1.807,.04,.059,.027,.006)
      rod(rubber,[s*x,.445,-1.807],[s*x,.462,-1.807],.023)
      bolt(s*x,.544,-1.807)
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
  box(steel, 0, 0.413, -2.019, 0.74, 0.421, 0.043)
  section(
    'Cooling fins',
    [0, 0.186, 0],
    'Thin metal fins increase the surface area for heat exchange. The spacing is enlarged.',
    'Al',
  )
  for (let j = 0; j < 69; j++) box(alloy, 0, 0.211 + 0.00596 * j, -2.019, 0.737, 0.002, 0.052, 0)
  for (const s of sides) {
    section(
      (s < 0 ? 'Left' : 'Right') + ' side tank',
      [s * 0.189, 0, 0],
      'The side tank distributes coolant between the passages in the core.',
    )
    box(rubber, s * 0.384, 0.413, -2.019, 0.041, 0.439, 0.071)
    box(dark, s * 0.409, 0.537, -2.02, 0.105, 0.053, 0.069)
    rod(dark, [s * 0.378, 0.419, -2.024], [s * 0.443, 0.419, -2.024], 0.022)
    rod(steel, [s * 0.421, 0.419, -2.024], [s * 0.43, 0.419, -2.024], 0.025)
    for (let j = 0; j < 9; j++) box(dark, s * 0.383, 0.215 + 0.048 * j, -2.019, 0.051, 0.006, 0.081, 0)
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
    box(plastic, s * 0.388, 0.406, -2.083, 0.027, 0.423, 0.078)
    box(plastic, 0, 0.412 + s * 0.197, -2.094, 0.78, 0.025, 0.076)
    for (let j = 0; j < 4; j++) box(dark, s * 0.388, 0.24 + j * 0.111, -2.051, 0.052, 0.018, 0.052, 0.004)
    for (let i = 0; i < 3; i++) box(dark, 0.23 * s, 0.41 + i * 0.075, -2.119, 0.245, 0.007, 0.026)
    for (let i = 0; i < 3; i++) box(plastic, s * 0.076 + s * 0.121 * i, 0.595, -2.048, 0.023, 0.035, 0.044)
  }
  for (let i = 0; i < 6; i++)
    add(
      new RoundedBoxGeometry(0.741, 0.014, 0.062, 1, 0.005)
        .rotateX(-0.54)
        .translate(0, 0.244 + i * 0.059, -2.078),
      plastic,
    )
  box(dark, 0, 0.387, -2.102, 0.044, 0.34, 0.045)
  box(rubber, 0, 0.32, -2.119, 0.077, 0.09, 0.066)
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
  const x = 0.039,
    y = 0.418,
    z = -1.956
  rod(plastic, [x, y, z - 0.021], [x, y, z + 0.019], 0.058, 0.059, 56)
  rod(dark, [x, y, z - 0.024], [x, y, z - 0.021], 0.043, 0.043, 48)
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094,
      h = y + 0.033 * Math.cos(a),
      u = x + 0.033 * Math.sin(a)
    rod(steel, [u, h, z - 0.027], [u, h, z - 0.022], 0.005, 0.005, 6)
  }
  add(new T.TorusGeometry(0.206, 0.009, 16, 160).translate(x, y, z), plastic)
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9,
      path = new T.Shape()
    path.moveTo(0.04, -0.014)
    path.bezierCurveTo(0.092, -0.091, 0.152, 0.012, 0.2, 0.004)
    path.lineTo(0.192, 0.054)
    path.bezierCurveTo(0.141, 0.061, 0.113, -0.018, 0.039, 0.024)
    path.closePath()
    const blade = new T.ExtrudeGeometry(path, { depth: 0.003, bevelEnabled: false, curveSegments: 28 })
    const pos = blade.attributes.position
    for (let j = 0; j < pos.count; j++) pos.setZ(j, pos.getZ(j) + pos.getY(j) * 0.29)
    blade.computeVertexNormals()
    add(blade.rotateZ(a).translate(x, y, z), plastic)
  }
  section('Shroud', [0, 0, 0], 'The rectangular shroud guides air from the fins into the fan opening.')
  for (const s of sides) {
    box(plastic, s * 0.378, y, z, 0.036, 0.434, 0.052)
    box(plastic, 0, y + s * 0.208, z, 0.763, 0.02, 0.051)
    const w = s < 0 ? 0.209 : 0.131
    box(plastic, s * 0.381 - (s * w) / 2, y, z - 0.019, w, 0.402, 0.01)
    for (let i = 0; i < 4; i++)
      box(steel, s * 0.381 - (s * w) / 2, y - 0.15 + i * 0.094, z, w, 0.006, 0.035, 0)
  }
  section('Motor support', [0, -0.104, 0], 'Six radial spokes support the motor at the centre of the fan.')
  for (const r of [0.202, 0.081])
    add(new T.TorusGeometry(r, 0.005, 16, 144).translate(x, y, z + 0.032), dark)
  for (const a of [0, 0.85, 2.29, Math.PI, 3.69, 5.76])
    rod(plastic, [x, y, z + 0.032], [x + 0.253 * Math.cos(a), y + 0.253 * Math.sin(a), z + 0.032], 0.006)
  section(
    'Electric motor',
    [0, -0.226, 0],
    'An electric motor drives the impeller independently of road speed. Copper is a common winding conductor.',
    'Cu',
  )
  rod(dark, [x, y, z + 0.018], [x, y, z + 0.045], 0.077, 0.077, 32)
  rod(alloy, [x, y, z + 0.042], [x, y, z + 0.055], 0.056, 0.056, 32)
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
  box(steel, -0.354, y + 0.05, z + 0.038, 0.056, 0.033, 0.031)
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
  section('Acoustic blanket',[0,0,.24],'The wrap attenuates noise from the compressor. Its seams and bands are illustrative.')
  rod(plastic, [-0.361, 0.673, -1.375], [-0.039, 0.673, -1.375], 0.113, 0.116, 40)
  for (const s of [-0.346, -0.278, -0.105, -0.057])
    rod(rubber, [s, 0.673, -1.375], [s + 0.013, 0.673, -1.375], 0.119)
  section('Electric compressor',[0,0,0],'The motor drives the refrigerant compressor inside the acoustic jacket. The 41 cc figure describes displacement, not shell volume.','Al')
  rod(alloy,[-.35,.673,-1.375],[-.053,.673,-1.375],.101,.101,64)
  for(const x of [-.34,-.265,-.12,-.07])
    rod(bright,[x,.673,-1.375],[x+.009,.673,-1.375],.105)
  for(let i=0;i<8;i++){
    const y=.673+.083*Math.cos(i*Math.PI/4),z=-1.375+.083*Math.sin(i*Math.PI/4)
    rod(steel,[-.359,y,z],[-.35,y,z],.007,.007,6)
  }
  section('Electrical connector',[0,-.16,-.08],'The orange connector supplies the electric drive.')
  box(orange, -0.293, 0.591, -1.443, 0.071, 0.048, 0.062)
  component('lines',7,'Compressor lines & cable',[-.2,.68,-.49],
    'The insulated hose and metal line carry refrigerant. The orange high-voltage lead is routed separately. Bends and terminations are illustrative.',
    'compressor thermal cables')
  pipe(
    orange,
    0.012,
    [-.293,.5667,-1.45],[-.293,.547,-1.45],
    [-.26,.54,-1.473],
    [-.13,.532,-1.471],
    [-.031,.548,-1.446],
    [-.023,.574,-1.339],
    [-.023,.606,-1.261],
  )
  pipe(
    rubber,
    0.019,
    [-.296,.811,-1.422],
    [-.245,.813,-1.433],
    [-.092,.815,-1.461],[.008,.81,-1.451],
    [.015,.623,-1.469],
    [.115,.554,-1.471],
    [.299,.574,-1.437],
  )
  pipe(
    bright,
    0.009,
    [-.245,.787,-1.455],
    [-.205,.794,-1.457],
    [-.124,.779,-1.469],
    [.031,.749,-1.473],
    [.097,.719,-1.456],
  )
  component(
    'bottle',
    7,
    'Coolant reservoir',
    [0.247, 0.796, -0.228],
    'The translucent expansion tank feeds the front coolant circuit. The cap sits behind the support bar at the top of the manifold.',
    'thermal coolant lv',
  )
  const translucent = metal(0xc0dce9, 0.11, 0.42)
  box(translucent, 0.129, 0.797, -1.177, 0.199, 0.118, 0.102, 0.021)
  box(blue, 0.129, 0.751, -1.177, 0.196, 0.044, 0.1, 0.016)
  rod(rubber, [0.177, 0.843, -1.186], [0.177, 0.883, -1.186], 0.029)
  for (let j = 0; j < 3; j++)
    rod(steel, [0.081 + j * 0.024, 0.829, -1.181], [0.081 + j * 0.024, 0.87, -1.181], 0.009)
  component(
    'lv',
    6,
    'Low-voltage battery',
    [-0.274, 0.796, -0.149],
    'A compact lithium-ion battery powers the low-voltage network. The five-seat specification is 15.5 V and 6.9 Ah. Its case sits next to the coolant reservoir.',
    'pcs bottle filter',
  )
  box(dark, -0.114, 0.764, -1.174, 0.206, 0.132, 0.146, 0.012)
  box(alloy, -0.114, 0.831, -1.174, 0.213, 0.012, 0.155)
  box(steel, -0.165, 0.845, -1.165, 0.075, 0.027, 0.073)
  box(bright, -0.165, 0.857, -1.165, 0.044, 0.022, 0.039)
  for (const [x, z] of [
    [-0.206, -1.237],
    [-0.204, -1.118],
    [-0.025, -1.237],
  ])
    bolt(x, 0.837, z)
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
      new RoundedBoxGeometry(w, h, l, 1, r)
        .translate(x, dy, dz)
        .rotateX(-0.298)
        .translate(0, 0.931, -1.276),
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
    for (let j = 0; j < 44; j++)
      filter(alloy, s * (0.031 + 0.011 * j), 0.034, 0, 0.004, 0.009, 0.207, 0.001)
    filter(rubber, s * 0.269, 0.041, 0, 0.507, 0.021, 0.017)
  }
}
