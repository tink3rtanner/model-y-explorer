import { tieRods } from './tieRods.js'
import { stackTransform } from './coolingGeometry.js'
import { turned } from './turned.js'
import { underbody } from './underbody.js'
import { doorHardware } from './doors.js'
import { buildThermal } from './thermal.js'
import { runningGear } from './runningGear.js'
import { buildStructure } from './structure.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const vec = (...a) => new T.Vector3(...a)
const metal = (color, metalness = 0.65, roughness = 0.38) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide })
const alloy = metal(0xa9b3bf),
  bright = metal(0xe3e8ed, 0.77, 0.23),
  steel = metal(0x515967),
  dark = metal(0x282c32, 0.4),
  rubber = metal(0x16191d, 0.06, 0.57),
  orange = metal(0xff5907, 0.1),
  blue = metal(0x4486ad, 0.24),
  red = metal(0xb81922, 0.26)
let batch = new Map(),
  current,
  sectionInfo
function flush() {
  for (const [mat, gs] of batch) {
    const mesh = new T.Mesh(mergeGeometries(gs), mat)
    mesh.userData.section = sectionInfo
    current.add(mesh)
  }
  batch.clear()
}
function add(geo, mat) {
  if (!batch.has(mat)) batch.set(mat, [])
  geo.deleteAttribute('uv')
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
  batch.get(mat).push(geo)
}
function box(m, x, y, z, w, h, l, r = 0.01) {
  const g = r
    ? new RoundedBoxGeometry(w, h, l, r >= 0.013 ? 3 : r >= 0.005 ? 2 : 1, r)
    : new T.BoxGeometry(w, h, l)
  add(g.translate(x, y, z), m)
}
function rod(m, a, b, r, t = r, n = 32) {
  const d = vec(...b).sub(vec(...a)),
    p = vec(...a).lerp(vec(...b), 0.5)
  const g = new T.CylinderGeometry(t, r, d.length(), n < 9 ? n : Math.max(n, r >= 0.045 ? 64 : 28))
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), d.normalize())).translate(
    p.x,
    p.y,
    p.z,
  )
  add(g, m)
}
function pipe(m, r, ...pts) {
  add(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => vec(...p))),
      Math.max(32, pts.length * 6),
      r,
      16,
    ),
    m,
  )
}
function bolt(x, y, z) {
  rod(bright, [x, y, z], [x, y + 0.012, z], 0.009, 0.009, 6)
}
const both = [-1, 1]
// Sweep a filleted section with explicit normals so flat faces stay flat
// and highlights travel continuously around the four rolls.
function beam(m, points, width, height, axis = [0, 1, 0]) {
  const pts = points.map((p) => vec(...p)),
    a = width / 2,
    b = height / 2,
    r = Math.min(0.009, a * 0.34, b * 0.34),
    up = vec(...axis)
  const section = []
  for (let k = 0; k < 4; k++) {
    const cx = (k === 0 || k === 3 ? 1 : -1) * (a - r),
      cy = (k < 2 ? 1 : -1) * (b - r)
    for (let j = 0; j <= 4; j++) {
      const angle = (k + j / 4) * Math.PI * 0.5,
        nx = Math.cos(angle),
        ny = Math.sin(angle)
      section.push([cx + r * nx, cy + r * ny, nx, ny])
    }
  }
  const verts = [],
    normals = [],
    indices = [],
    count = section.length
  for (let i = 0; i < pts.length; i++) {
    const tangent = pts[Math.min(i + 1, pts.length - 1)]
      .clone()
      .sub(pts[Math.max(0, i - 1)])
      .normalize()
    const n = tangent.clone().cross(up).normalize(),
      u = n.clone().cross(tangent)
    const cap = i === 0 || i === pts.length - 1
    for (let j = 0; j < count; j++) {
      const [x, y, nx, ny] = section[j]
      const v = pts[i].clone().addScaledVector(u, x).addScaledVector(n, y)
      verts.push(...v)
      normals.push(...u.clone().multiplyScalar(nx).addScaledVector(n, ny))
      if (i) {
        const p = i * count + j,
          q = i * count + ((j + 1) % count)
        indices.push(p - count, q - count, p, p, q - count, q)
      }
    }
    if (cap) {
      const k = pts.length * count + (i === 0 ? 0 : count)
      for (let j = 1; j < count - 1; j++) indices.push(k, k + j + (i ? 0 : 1), k + j + (i ? 1 : 0))
    }
  }
  for (const i of [0, pts.length - 1]) {
    const normal = pts[i]
      .clone()
      .sub(pts[i ? i - 1 : 1])
      .normalize()
    verts.push(...verts.slice(i * count * 3, (i + 1) * count * 3))
    for (let j = 0; j < count; j++) normals.push(...normal)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setIndex(indices)
  add(g, m)
}

export function mechanics(part, parts) {
  function section(name, delta, description, material) {
    flush()
    sectionInfo = { name, delta, description, material }
  }
  function component(...args) {
    flush()
    sectionInfo = null
    current = part(...args, 'schematic').group
  }
  function attach(id) {
    flush()
    sectionInfo = null
    current = parts.get(id).group
  }
  // PF-S05/06. Locate the four threaded fixings and five clips along
  // the return of the scanned lip. Do not apply the carbon map to hardware.
  attach('spoiler')
  for (const m of current.children)
    m.userData.section = {
      name: 'Carbon lip',
      delta: [0, 0.11, 0],
      description: 'The carbon fibre lip follows the upper contour of the liftgate.',
    }
  section(
    'Four bolts',
    [0, -0.11, 0],
    'The four threaded attachment points sit between locating tabs. Spacing is approximate.',
  )
  for (const sign of both)
    for (const [x, y, z] of [
      [0.105, 1.196, 2.325],
      [0.41, 1.19, 2.28],
    ]) {
      rod(rubber, [sign * x, y + 0.003, z], [sign * x, y - 0.004, z], 0.011)
      rod(bright, [sign * x, y, z], [sign * x, y - 0.022, z], 0.004)
      rod(steel, [sign * x, y - 0.014, z], [sign * x, y - 0.019, z], 0.007, 0.007, 6)
    }
  section(
    'Five tabs',
    [0, -0.05, 0.08],
    'The tabs locate the spoiler against the panel. Hook profiles are illustrative.',
  )
  for (const [x, y, z] of [
    [0, 1.196, 2.326],
    [0.2, 1.196, 2.323],
    [0.51, 1.185, 2.231],
  ])
    for (const sign of x ? both : [1]) {
      box(dark, x * sign, y - 0.005, z, 0.017, 0.018, 0.006, 0.002)
      box(rubber, x * sign, y - 0.013, z + 0.002, 0.017, 0.005, 0.01, 0.001)
    }
  buildStructure({
    section,
    component,
    add,
    attach,
    box,
    rod,
    pipe,
    bolt,
    beam,
    metal,
    alloy,
    steel,
    dark,
    rubber,
    bright,
  })
  component(
    'pack',
    6,
    'High-voltage battery',
    [0, -1.22, 0],
    'The pack spans the floor between the two axles. Raised side flanges meet the sills. The rear opening in the body gives access to the power electronics above the sealed cell enclosure.',
    'cover pcs coolant ski cables frame',
  )
  // Terminate the wide side extrusions ahead of the rear tyres.
  // The narrower centre of the ancillary bay extends further aft.
  box(dark, 0, 0.219, -0.064, 1.452, 0.119, 2.152, 0.042)
  box(dark, 0, 0.221, 1.008, 1.185, 0.114, 0.116, 0.04)
  box(steel, 0, 0.278, -0.057, 1.412, 0.024, 2.14, 0.012)
  box(steel, 0, 0.158, -0.047, 1.424, 0.014, 2.118, 0.006)
  box(rubber, 0, 0.295, 0.786, 1.191, 0.021, 0.485)
  for (const s of both) {
    // PK-C12: three cabin-side pairs. Photo-derived stations, not drill coordinates.
    for (const z of [-0.87, -0.24, 0.45]) {
      const x = s * 0.493
      rod(dark, [x, 0.289, z], [x, 0.295, z], 0.029)
      rod(bright, [x, 0.295, z], [x, 0.298, z], 0.021)
      rod(steel, [x, 0.298, z], [x, 0.308, z], 0.012, 0.011, 6)
    }
    // PK-C14, approximate front corner bracket stations.
    box(steel, s * 0.536, 0.293, -1.056, 0.128, 0.009, 0.109, 0.004)
    for (const i of both) for (const j of both) bolt(s * 0.536 + i * 0.041, 0.297, -1.056 + j * 0.034)
    box(dark, s * 0.737, 0.218, -0.067, 0.066, 0.08, 2.106)
    box(steel, s * 0.733, 0.259, -0.067, 0.039, 0.004, 2.076)
    box(dark, s * 0.285, 0.342, 0.61, 0.556, 0.101, 0.04)
    box(dark, s * 0.285, 0.342, 0.97, 0.556, 0.101, 0.04)
    box(dark, s * 0.563, 0.342, 0.792, 0.045, 0.101, 0.386)
    for (let j = 0; j < 10; j++) box(steel, s * 0.586, 0.341, 0.618 + j * 0.037, 0.014, 0.082, 0.009, 0.003)
    for (let j = 0; j < 8; j++) {
      const z = -1.044 + j * 0.284
      box(dark, s * 0.756, 0.215, z, 0.076, 0.013, 0.075, 0.006)
      bolt(s * 0.736, 0.26, z)
      rod(steel, [s * 0.779, 0.214, z], [s * 0.779, 0.224, z], 0.011, 0.011, 12)
    }
    for (let j = 0; j < 9; j++) box(dark, s * 0.348, 0.288, -1.015 + j * 0.173, 0.655, 0.012, 0.008, 0.003)
    for (let j = 0; j < 3; j++)
      rod(
        j === 0 ? orange : dark,
        [s * (0.29 + j * 0.056), 0.219, -1.135],
        [s * (0.29 + j * 0.056), 0.219, -1.19],
        0.021,
      )
  }
  component(
    'cover',
    6,
    'Ancillary bay cover',
    [0, -0.351, 0.389],
    'This study shows the 18-bolt perimeter. Later covers can use 11. The pressed cover sits above the power conversion system beneath the rear seat. The stepped perimeter follows the bay and the raised stampings clear the electronics below.',
    'pack pcs bench controller',
  )
  const outline = [
    [-0.571, 0.626],
    [-0.473, 0.574],
    [-0.428, 0.591],
    [-0.249, 0.587],
    [-0.198, 0.57],
    [0.165, 0.571],
    [0.218, 0.588],
    [0.392, 0.592],
    [0.446, 0.58],
    [0.56, 0.643],
    [0.547, 0.783],
    [0.595, 0.804],
    [0.566, 0.894],
    [0.469, 0.938],
    [0.392, 0.99],
    [-0.345, 0.99],
    [-0.476, 0.945],
    [-0.556, 0.869],
  ]
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))
  add(
    new T.ExtrudeGeometry(shape, {
      depth: 0.016,
      bevelSegments: 2,
      bevelThickness: 0.005,
      bevelSize: 0.005,
    })
      .rotateX(-Math.PI / 2)
      .translate(0, 0.395, 0),
    bright,
  )
  for (const s of both) {
    box(alloy, s * 0.234, 0.412, 0.793, 0.289, 0.058, 0.323, 0.028)
    for (const z of [0.685, 0.89]) rod(bright, [s * 0.172, 0.437, z], [s * 0.172, 0.452, z], 0.039, 0.024, 24)
    for (let j = 0; j < 4; j++) bolt((j * 0.124 + 0.066) * s, 0.414, 0.617)
    for (let j = 0; j < 3; j++) bolt((j * 0.137 + 0.063) * s, 0.414, 0.965)
    for (const z of [0.685, 0.861]) bolt(s * 0.506, 0.414, z)
  }
  box(alloy, 0, 0.431, 0.792, 0.175, 0.048, 0.327, 0.021)
  for (let j = 0; j < 4; j++) box(bright, 0, 0.454, 0.791 + j * 0.041, 0.132, 0.022, 0.023)
  box(orange, -0.334, 0.449, 0.881, 0.066, 0.012, 0.064, 0.005)
  box(dark, 0.468, 0.418, 0.689, 0.051, 0.02, 0.062)
  box(red, 0.468, 0.436, 0.689, 0.038, 0.018, 0.04)
  box(orange, 0.32, 0.444, 0.89, 0.079, 0.004, 0.031)
  component(
    'pcs',
    6,
    'Power conversion system',
    [0, -0.636, 0.153],
    'The onboard charger converts AC into DC for the pack. A DC converter also supplies the car’s low-voltage network. The assembly fits under the stamped ancillary bay cover.',
    'pack cover controller cables port',
  )
  // Open shrouds with a recessed pin bed. Contacts are illustrative.
  function header(x, y, z, w, m, n) {
    box(m, x, y, z + 0.018, w, 0.037, 0.017, 0.004)
    for (const sign of both) {
      box(m, x, y + sign * 0.016, z, w, 0.005, 0.03, 0.002)
      box(m, x + sign * (w / 2 - 0.003), y, z, 0.006, 0.032, 0.03, 0.002)
    }
    box(rubber, x, y, z + 0.009, w - 0.01, 0.028, 0.004, 0.001)
    for (let i = 0; i < n; i++)
      for (const side of both) {
        const px = x + ((i - (n - 1) / 2) * (w - 0.014)) / n
        rod(bright, [px, y + side * 0.006, z + 0.009], [px, y + side * 0.006, z - 0.009], 0.0016, 0.0014, 6)
      }
    box(dark, x, y + 0.019, z, 0.016, 0.006, 0.014, 0.001)
  }
  section(
    'Converter housing',
    [0, -0.11, 0],
    'Three mounting points secure the converter. Their positions and the connector pin patterns are illustrative.',
    'Al',
  )
  box(alloy, 0.087, 0.337, 0.791, 0.572, 0.071, 0.317, 0.024)
  for (const [x, z] of [
    [-0.181, 0.668],
    [-0.181, 0.916],
    [0.354, 0.79],
  ]) {
    rod(alloy, [x, 0.313, z], [x, 0.383, z], 0.02)
    bolt(x, 0.383, z)
  }
  for (const x of [-0.06, 0.234]) {
    rod(steel, [x, 0.34, 0.657], [x, 0.34, 0.63], 0.024)
    add(
      turned(
        'z',
        [x, 0.34, 0],
        [
          [0.59, 0.014],
          [0.63, 0.014],
          [0.63, 0.02],
          [0.601, 0.018],
          [0.598, 0.021],
          [0.59, 0.019],
        ],
      ),
      bright,
    )
  }
  section(
    'Finned lid',
    [0, 0.129, 0],
    'Parallel ribs increase surface area and stiffen the upper plate.',
    'Al',
  )
  box(rubber, 0.087, 0.371, 0.791, 0.564, 0.005, 0.312, 0.002)
  box(alloy, 0.087, 0.378, 0.791, 0.566, 0.011, 0.312, 0.005)
  for (let i = -9; i <= 9; i++)
    box(alloy, 0.087 + i * 0.027, 0.385, 0.79, 0.009, 0.011, 0.27 - 0.006 * Math.abs(i), 0.003)
  for (const sign of both)
    for (let i = 0; i < 5; i++) bolt(0.087 + (sign * 0.246 * i) / 4, 0.383, 0.791 + sign * 0.142)
  section(
    'Electrical interfaces',
    [0, 0.035, 0.167],
    'AC, DC, low-voltage and logic connections are shown schematically.',
  )
  for (const [x, w, m, n] of [
    [-0.128, 0.077, dark, 8],
    [0.004, 0.129, orange, 3],
    [0.153, 0.084, orange, 2],
    [0.282, 0.067, dark, 6],
  ])
    header(x, 0.344, 0.942, w, m, n)
  component(
    'controller',
    6,
    'High-voltage controller',
    [-0.239, -0.688, 0.239],
    'The controller monitors pack conditions and coordinates the contactors that connect the battery to the rest of the vehicle. It shares the ancillary bay with the charger.',
    'cover pack pcs',
  )
  section('Carrier', [0, -0.095, 0], 'Ribs brace the base of the controller against its mounting flange.')
  box(dark, -0.382, 0.337, 0.791, 0.298, 0.06, 0.286, 0.018)
  for (const sign of both)
    for (let i = 0; i < 9; i++)
      box(steel, -0.382 + sign * 0.149, 0.341, 0.673 + i * 0.029, 0.009, 0.051, 0.008, 0.003)
  for (let i = 0; i < 5; i++) {
    const x = -0.5 + i * 0.048
    rod(steel, [x, 0.344, 0.933], [x + 0.036, 0.344, 0.933], 0.009)
    rod(bright, [x + 0.036, 0.344, 0.933], [x + 0.048, 0.344, 0.933], 0.005)
  }
  section(
    'Sealed cover',
    [0, 0.115, 0],
    'A perimeter gasket sits between the housing and the raised cover.',
    'Al',
  )
  box(rubber, -0.382, 0.368, 0.791, 0.3, 0.006, 0.285, 0.003)
  box(alloy, -0.382, 0.374, 0.791, 0.298, 0.01, 0.285, 0.005)
  box(alloy, -0.382, 0.381, 0.82, 0.258, 0.019, 0.178, 0.009)
  for (const sign of both) for (let j = 0; j < 4; j++) bolt(-0.382 + sign * 0.136, 0.379, 0.663 + j * 0.084)
  for (let i = -4; i <= 4; i++)
    box(steel, -0.382 + 0.024 * i, 0.391, 0.819, 0.006, 0.006, 0.15 - 0.012 * Math.abs(i), 0.002)
  section(
    'Harness headers',
    [0, 0.055, -0.117],
    'Keyed shrouds protect the recessed pins. The contact layout is illustrative.',
  )
  for (let j = -1; j <= 1; j++) header(-0.382 - 0.084 * j, 0.395, 0.682, 0.072, steel, 8)
  component(
    'coolant',
    7,
    'Battery coolant pipes',
    [-0.184, -0.997, -0.085],
    'The battery and drive circuits connect at the four pack corners. The short hose runs show the interfaces. Internal channels and the rest of the plumbing are omitted.',
    'pack thermal radiator',
  )
  // PK-C20 describes corner assignments, not continuous exposed sill pipes.
  for (const side of both)
    for (const end of both) {
      const front = end < 0,
        z = front ? -1.14 : 1.012
      const routes = front
        ? side < 0
          ? 'Battery return and manifold supply.'
          : 'Inverter inlet and powertrain supply.'
        : side < 0
          ? 'Left hose and rear inverter inlet.'
          : 'Outlet to the rear return.'
      section(
        (front ? 'Front ' : 'Rear ') + (side < 0 ? 'left' : 'right'),
        [side * 0.18, 0, end * 0.18],
        routes + ' Bends and couplings are estimated.',
      )
      for (let i = 0; i < (!front && side > 0 ? 1 : 2); i++) {
        const x = side * (0.618 + i * 0.041),
          y = 0.253 - i * 0.033
        rod(steel, [x, y, z - end * 0.018], [x, y, z + end * 0.016], 0.019)
        for (const t of [0.006, 0.021]) rod(bright, [x, y, z + t * end], [x, y, z + (t + 0.005) * end], 0.017)
        rod(dark, [x, y, z], [x, y, z + 0.034 * end], 0.015)
        pipe(
          rubber,
          0.012,
          [x, y, z + 0.029 * end],
          [x, y, z + 0.069 * end],
          [x - side * 0.04, y + 0.025, z + 0.099 * end],
          [x - side * 0.105, y + 0.045, z + 0.1 * end],
        )
        rod(
          steel,
          [x - side * 0.091, y + 0.041, z + 0.1 * end],
          [x - side * 0.106, y + 0.045, z + 0.1 * end],
          0.016,
        )
      }
    }
  component(
    'ski',
    6,
    'Centre ski cover',
    [0, -1.52, 0],
    'The narrow underside cover runs down the centre of the pack. Four central bolts sit along its length.',
    'pack frame',
  )
  box(dark, 0, 0.156, -0.054, 0.178, 0.01, 2.084, 0.005)
  for (const s of both) box(steel, s * 0.077, 0.158, -0.054, 0.011, 0.013, 2.059, 0.004)
  for (const sign of both)
    for (const dx of [0.036, 0.058]) box(steel, sign * dx, 0.151, -0.054, 0.009, 0.006, 2.04, 0.003)
  for (let j = 0; j < 4; j++) {
    const z = -0.93 + j * 0.58
    rod(steel, [0, 0.152, z], [0, 0.148, z], 0.023)
    rod(bright, [0, 0.148, z], [0, 0.142, z], 0.009, 0.009, 6)
  }
  component(
    'cables',
    6,
    'High-voltage harness',
    [0, -0.68, -0.13],
    'Orange insulated conductors route power between the battery and the inverters. The paths here illustrate the connections.',
    'pack frontInverter rearInverter',
  )
  for (let j = 0; j < 2; j++) {
    const x = -0.29 - j * 0.05
    section('Front pair', [0, 0, -0.22], 'Insulating boots support each cable at the front pack interface.')
    for (let i = 0; i < 5; i++)
      rod(i === 0 ? steel : dark, [x, 0.21, -1.133 - i * 0.012], [x, 0.21, -1.14 - i * 0.012], 0.018)
    pipe(
      orange,
      0.014,
      [x, 0.21, -1.13],
      [x, 0.206, -1.23],
      [-0.394, 0.28, -1.3],
      [-0.395, 0.37 + j * 0.036, -1.237],
      [-0.364, 0.406 + j * 0.028, -1.239],
    )
    section(
      'Rear pair',
      [0, 0, 0.22],
      'The rear conductors route over the ancillary bay to the rear drive unit.',
    )
    box(orange, j * 0.038, 0.37, 0.988, 0.038, 0.044, 0.051, 0.007)
    rod(dark, [j * 0.038, 0.37, 0.983], [j * 0.038, 0.37, 0.953], 0.017)
    pipe(
      orange,
      0.016,
      [j * 0.038, 0.37, 0.98],
      [-0.27, 0.385 + j * 0.042, 1.11],
      [-0.399, 0.38 + j * 0.044, 1.19],
      [-0.39, 0.405 + j * 0.031, 1.12],
      [-0.364, 0.411 + j * 0.026, 1.123],
    )
  }
  component(
    'port',
    6,
    'Charge port',
    [-1.13, 0.06, 1.08],
    'The North American charge inlet sits behind the left rear lamp door. The charging busbar links it to the high-voltage pack.',
    'cornerl pcs pack',
  )
  section(
    'Inlet housing',
    [-0.13, 0, 0],
    'The left rear quarter carries the inlet behind the hinged charge door.',
  )
  box(dark, -0.712, 1.03, 1.942, 0.09, 0.113, 0.133, 0.03)
  rod(rubber, [-0.73, 1.03, 1.942], [-0.777, 1.03, 1.942], 0.055, 0.055, 32)
  add(
    turned(
      'x',
      [0, 1.03, 1.942],
      [
        [-0.776, 0.047],
        [-0.79, 0.047],
        [-0.79, 0.051],
        [-0.786, 0.055],
        [-0.776, 0.055],
      ],
    ),
    steel,
  )
  for (const sign of both)
    for (const k of both)
      rod(
        bright,
        [-0.762, 1.03 + sign * 0.036, 1.942 + k * 0.054],
        [-0.771, 1.03 + sign * 0.036, 1.942 + k * 0.054],
        0.005,
        0.005,
        6,
      )
  for (const gs of batch.values()) for (const g of gs) g.translate(0.009, 0, 0)
  section(
    'Contact carrier',
    [-0.35, 0, 0],
    'Two large and three smaller contacts illustrate the North American interface. Dimensions are approximate.',
  )
  rod(dark, [-0.777, 1.03, 1.942], [-0.78, 1.03, 1.942], 0.046)
  for (const [oy, oz, r] of [
    [0.016, 0.022, 0.014],
    [0.016, -0.022, 0.014],
    [-0.011, 0, 0.008],
    [-0.023, 0.022, 0.006],
    [-0.023, -0.022, 0.006],
  ]) {
    const center = [0, 1.03 + oy, 1.942 + oz]
    add(
      turned('x', center, [
        [-0.779, 0.68 * r],
        [-0.789, 0.68 * r],
        [-0.79, 0.82 * r],
        [-0.789, r],
        [-0.779, r],
      ]),
      rubber,
    )
    add(
      turned('x', center, [
        [-0.78, 0.48 * r],
        [-0.787, 0.48 * r],
        [-0.787, 0.68 * r],
        [-0.78, 0.68 * r],
      ]),
      bright,
    )
  }
  for (const gs of batch.values()) for (const g of gs) g.translate(0.009, 0, 0)
  section(
    'Insulated feed',
    [0.14, -0.09, 0],
    'The orange run indicates the path toward the pack. Cable bends and retainers are illustrative.',
  )
  for (let i = 0; i < 6; i++) {
    const point = (t) => [-0.68 + 0.11 * t, 1.022 - 0.154 * t, 1.938 - 0.188 * t]
    rod(i === 0 ? steel : dark, point(i * 0.05), point(i * 0.05 + 0.036), 0.029 - 0.001 * i)
  }
  pipe(
    orange,
    0.019,
    [-0.68, 1.022, 1.938],
    [-0.57, 0.868, 1.75],
    [-0.448, 0.67, 1.283],
    [-0.359, 0.445, 1.041],
    [-0.209, 0.421, 1.016],
  )
  component(
    'beam',
    0,
    'Front bumper beam',
    [0, -0.08, -1.14],
    'The cross-car beam sits behind the fascia. Short energy-absorbing boxes connect it to the front rails.',
    'bumper radiator frame',
  )
  // FR-C01–06. Keep the lower member clear of the intake grille and
  // swing the ends back around the headlamp pockets.
  section(
    'Front crossmember',
    [0, 0, 0],
    'A closed section spans the ends of the two rails. The curvature is an estimate.',
  )
  const sweep = (height, z, bow) =>
    Array.from({ length: 37 }, (_, i) => {
      const u = i / 18 - 1
      return [0.606 * u, height, z + bow * u * u]
    })
  beam(alloy, sweep(0.599, -2.167, 0.028), 0.069, 0.107)
  for (const y of [0.565, 0.632]) beam(bright, sweep(y, -2.201, 0.028), 0.005, 0.008)
  section(
    'Foam absorber',
    [0, 0, -0.205],
    'The foam mounts ahead of the beam. Four retainers hold it against the front face.',
  )
  beam(dark, sweep(0.599, -2.225, 0.029), 0.047, 0.092)
  for (const x of [-0.479, -0.185, 0.185, 0.479]) {
    const z = -2.25 + 0.029 * (x / 0.606) ** 2
    rod(rubber, [x, 0.599, z + 0.008], [x, 0.599, z - 0.003], 0.012)
    rod(steel, [x, 0.599, z - 0.003], [x, 0.599, z - 0.005], 0.006)
  }
  section(
    'Lower energy absorber',
    [0, -0.205, -0.025],
    'The curved lower member runs beneath the bumper beam. Its end brackets flank the cooling stack.',
  )
  beam(steel, sweep(0.277, -2.153, 0.088).slice(1, -1), 0.026, 0.025)
  for (let j = -13; j <= 13; j++)
    box(dark, 0.04 * j, 0.264, -2.153 + 0.088 * (j / 15.15) ** 2, 0.006, 0.01, 0.026, 0.002)
  for (const s of both) {
    box(steel, s * 0.563, 0.402, -2.075, 0.034, 0.254, 0.029, 0.007)
    box(alloy, s * 0.542, 0.529, -2.098, 0.091, 0.016, 0.071, 0.006)
    bolt(s * 0.522, 0.518, -2.101)
  }
  section(
    'Crush boxes',
    [0, 0, 0.22],
    'Short box sections join the beam ends to the front rails. The transverse ribs and taper are schematic.',
  )
  for (const s of both) {
    box(steel, s * 0.51, 0.599, -2.042, 0.109, 0.104, 0.155, 0.012)
    for (let i = 0; i < 3; i++) box(alloy, s * 0.51, 0.599, -2.1 + i * 0.05, 0.116, 0.112, 0.011, 0.004)
    box(alloy, s * 0.51, 0.599, -1.961, 0.132, 0.122, 0.014, 0.005)
    for (const dir of both) {
      const x = s * 0.51 + dir * 0.033
      rod(steel, [x, 0.533, -2.128], [x, 0.664, -2.128], 0.006)
      rod(bright, [x, 0.652, -2.128], [x, 0.656, -2.128], 0.015)
      rod(steel, [x, 0.656, -2.128], [x, 0.665, -2.128], 0.009, 0.009, 6)
    }
  }
  buildThermal({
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
  })
  flush()
  // Tilt the stack with the rise in the undertray, leaving room below
  // the motor, its radial supports and the lead on the lower face.
  for (const id of ['radiator', 'fan', 'shutter'])
    for (const m of parts.get(id).group.children) m.geometry.applyMatrix4(stackTransform)
  underbody({ component, attach, section, add, rod, beam, box, steel, rubber, dark, bright })
  component(
    'rack',
    4,
    'Electric steering rack',
    [0, -0.38, -0.74],
    'The electrically assisted rack spans the front subframe. A tie rod at each end steers the corresponding front knuckle.',
    'wheel frontSub hubfl hubfr',
  )
  section('Rack housing', [0, 0, 0], 'Two clamping collars locate the transverse housing on the subframe.')
  rod(alloy, [-0.43, 0.325, -1.683], [0.43, 0.325, -1.683], 0.034)
  for (const s of both) {
    for (const x of [0.296, 0.374, 0.411])
      rod(steel, [s * x, 0.325, -1.683], [s * (x + 0.013), 0.325, -1.683], 0.039)
    box(alloy, s * 0.316, 0.325, -1.683, 0.057, 0.089, 0.083, 0.008)
  }
  // The split gearbox and motor meet on a machined ledge.
  box(alloy, -0.127, 0.325, -1.67, 0.068, 0.082, 0.081, 0.014)
  section(
    'Rack bolts',
    [0, 0.095, -0.055],
    'Two inner and two outer bolts anchor the housing to the front cradle.',
  )
  for (const s of both)
    for (const x of [0.298, 0.334]) {
      rod(bright, [s * x, 0.3695, -1.683], [s * x, 0.372, -1.683], 0.01)
      rod(steel, [s * x, 0.372, -1.683], [s * x, 0.382, -1.683], 0.008, 0.008, 6)
    }
  section(
    'Electric assist',
    [0, 0.167, 0],
    'The assist motor acts through a reduction stage beside the steering rack.',
  )
  rod(steel, [-0.125, 0.403, -1.675], [0.174, 0.403, -1.675], 0.036)
  box(alloy, -0.127, 0.403, -1.67, 0.068, 0.074, 0.081, 0.014)
  for (let i = 0; i < 9; i++) {
    const t = (2 * Math.PI * i) / 9
    const h = 0.403 + 0.036 * Math.cos(t),
      z = -1.675 + 0.036 * Math.sin(t)
    rod(alloy, [-0.095, h, z], [0.117, h, z], 0.003)
  }
  rod(alloy, [0.137, 0.403, -1.675], [0.167, 0.403, -1.675], 0.0365, 0.035)
  box(dark, 0.11, 0.404, -1.647, 0.045, 0.033, 0.042, 0.004)
  tieRods({ section, add, alloy, steel, bright, rubber })
  for (const a of ['f', 'r']) {
    const f = a === 'f',
      z = f ? -1.503 : 1.387,
      d = f ? -1 : 1,
      name = f ? 'Front' : 'Rear',
      key = f ? 'front' : 'rear',
      y = f ? 0.356 : 0.363
    const mz = z - d * 0.193,
      my = y + 0.032,
      r = f ? 0.121 : 0.139
    component(
      key + 'Motor',
      5,
      f ? 'Front induction motor' : 'Rear permanent magnet motor',
      [0.54, -0.12, d * 0.86],
      (f
        ? 'The front drive unit uses a liquid-cooled AC induction motor.'
        : 'The Performance 4DU uses a liquid-cooled permanent magnet synchronous motor at the rear.') +
        ' Its shaft turns the reduction gear, which feeds the differential. The end housing and cooling ribs are illustrative.',
      key + 'Gear ' + key + 'Inverter ' + key + 'Sub',
    )
    rod(alloy, [0.077, my, mz], [0.334, my, mz], r, r, 48)
    for (let j = 0; j < 9; j++) {
      const x = 0.082 + j * 0.031
      rod(j === 1 ? steel : alloy, [x, my, mz], [x + 0.006, my, mz], r + 0.006, r + 0.006, 40)
    }
    rod(alloy, [0.334, my, mz], [0.36, my, mz], r + 0.004, r - 0.023, 44)
    rod(steel, [0.36, my, mz], [0.372, my, mz], 0.046, 0.041, 32)
    for (const [x, rad, mat] of [
      [0.36, r - 0.027, alloy],
      [0.363, 0.047, alloy],
      [0.372, 0.034, bright],
      [0.372, 0.026, dark],
    ]) {
      add(new T.TorusGeometry(rad, 0.0025, 10, 80).rotateY(Math.PI / 2).translate(x, my, mz), mat)
    }
    rod(bright, [0.37, my, mz], [0.374, my, mz], 0.021)
    rod(steel, [0.374, my, mz], [0.378, my, mz], 0.013, 0.013, 6)
    rod(bright, [0.075, my, mz], [0.09, my, mz], 0.029)
    for (let j = 0; j < 12; j++) {
      const c = Math.cos((j * Math.PI) / 6),
        sn = Math.sin((j * Math.PI) / 6)
      rod(steel, [0.326, my + r * c, mz + r * sn], [0.352, my + r * c, mz + r * sn], 0.009, 0.009, 6)
      rod(
        alloy,
        [0.364, my + 0.037 * c, mz + 0.037 * sn],
        [0.356, my + (r - 0.026) * c, mz + (r - 0.026) * sn],
        0.005,
      )
    }
    box(steel, 0.237, my + r, mz, 0.079, 0.046, 0.066)
    for (const s of both) rod(bright, [0.24, my + r, mz + s * 0.02], [0.34, my + r, mz + s * 0.02], 0.012)
    component(
      key + 'Gear',
      5,
      name + ' reduction gearbox',
      [0, -0.34, d * 0.55],
      'A single reduction ratio converts motor speed into torque at the axle. The differential allows the two wheels to rotate at different speeds in a turn. The ribbed housing carries the motor and inverter.',
      key + 'Motor ' + key + 'Cooler ' + key + 'Inverter shaft' + a + 'l shaft' + a + 'r',
    )
    // Keep the inverter face fixed. Restrict the outboard bosses to
    // the motor flange plane, and extend the RH drive shaft to its seal.
    rod(alloy, [-0.088, y, z], [0.092, y, z], 0.127, 0.127, 44)
    rod(alloy, [-0.087, my, mz], [0.091, my, mz], r + 0.014, r + 0.014, 44)
    box(alloy, 0, y + 0.012, z - d * 0.095, 0.171, 0.224, 0.194, 0.033)
    for (const s of both) {
      for (const radius of [0.044, 0.082, 0.108, 0.125])
        add(new T.TorusGeometry(radius, 0.004, 6, 42).rotateY(Math.PI / 2).translate(0.094 * s, y, z), alloy)
      for (let j = 0; j < 16; j++) {
        const c = Math.cos((j * Math.PI) / 8),
          sn = Math.sin((j * Math.PI) / 8)
        rod(
          alloy,
          [s * 0.092, y + 0.039 * c, z + 0.039 * sn],
          [s * 0.092, y + 0.127 * c, z + 0.127 * sn],
          0.004,
        )
        if (j % 2 === 0)
          rod(
            steel,
            [s * 0.085, y + 0.119 * c, z + 0.119 * sn],
            [s * 0.102, y + 0.119 * c, z + 0.119 * sn],
            0.009,
            0.009,
            6,
          )
      }
      // Mirror the section winding as well as the axial stations.
      const sleeve = (mat, profile) =>
        add(turned('x', [0, y, z], s < 0 ? profile.reverse() : profile, 72), mat)
      sleeve(alloy, [
        [0.089 * s, 0.0335],
        [0.147 * s, 0.0335],
        [0.147 * s, 0.043],
        [0.089 * s, 0.052],
      ])
      sleeve(dark, [
        [0.134 * s, 0.02],
        [0.149 * s, 0.02],
        [0.149 * s, 0.023],
        [0.146 * s, 0.025],
        [0.146 * s, 0.029],
        [0.149 * s, 0.031],
        [0.149 * s, 0.0335],
        [0.134 * s, 0.0335],
      ])
      rod(alloy, [0.072 * s, y - 0.061, z - d * 0.095], [0.072 * s, y - 0.069, z - d * 0.166], 0.043, 0.032)
      rod(dark, [0.051 * s, y - 0.069, z - d * 0.166], [0.099 * s, y - 0.069, z - d * 0.166], 0.024)
    }
    // Scale about the inverter interface, then add the machined mating
    // shoulder separately. A linear transform preserves circular ribs.
    for (const geometries of batch.values())
      for (const g of geometries) g.translate(0.09, 0, 0).scale(0.696, 1, 1).translate(-0.09, 0, 0)
    const axis = [0, my, mz]
    add(
      turned(
        'x',
        axis,
        [
          [0.033, 0.035],
          [0.064, 0.035],
          [0.064, r - 0.018],
          [0.075, r - 0.016],
          [0.075, r],
          [0.035, r + 0.006],
        ],
        96,
      ),
      alloy,
    )
    add(
      turned('x', axis, [
        [0.036, 0.021],
        [0.072, 0.021],
        [0.072, 0.035],
        [0.036, 0.035],
      ]),
      steel,
    )
    add(
      turned('x', axis, [
        [0.06, 0.016],
        [0.073, 0.016],
        [0.073, 0.023],
        [0.06, 0.023],
      ]),
      bright,
    )
    rod(dark, [0.034, my, mz], [0.037, my, mz], 0.027)
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6
      const dy = (r - 0.012) * Math.cos(angle),
        dz = (r - 0.012) * Math.sin(angle)
      rod(
        alloy,
        [0.067, my + 0.039 * Math.cos(angle), mz + 0.039 * Math.sin(angle)],
        [0.067, my + dy, mz + dz],
        0.0045,
      )
      rod(steel, [0.06, my + dy, mz + dz], [0.075, my + dy, mz + dz], 0.008, 0.008, 6)
    }
    component(
      key + 'Cooler',
      5,
      name + ' drive oil cooler',
      [0.22, 0.265, d * 0.654],
      'A compact plate heat exchanger transfers heat from the drive unit oil to the coolant loop. The plates and piping show the principle of the stack.',
      key + 'Gear ' + key + 'Motor thermal',
    )
    section('Base & feet', [0, -0.069, 0], 'Twin rails support the heat exchanger on the drive housing.')
    // Twin feet carry the plate stack above the differential casting.
    for (const dz of [-0.033, 0.033]) box(alloy, 0.091, y + 0.073, z + dz, 0.095, 0.022, 0.021, 0.005)
    box(steel, 0.158, y + 0.079, z, 0.118, 0.024, 0.103)
    section(
      'Plate stack',
      [0, 0.021, 0],
      'Thin alternating passages transfer heat without mixing the fluids. Layer count is illustrative.',
      'Al',
    )
    for (let j = 0; j < 12; j++)
      box(j % 2 ? bright : alloy, 0.158, y + 0.094 + j * 0.0048, z, 0.109, 0.0037, 0.094, 0.002)
    section('Couplings', [0, 0.114, 0], 'Rolled lips and sealing rings surround the two coolant connections.')
    box(alloy, 0.158, y + 0.149, z, 0.11, 0.006, 0.095, 0.003)
    for (const s of both) {
      const x = 0.158 + s * 0.029,
        portZ = z + (f ? 0 : s * 0.021)
      add(
        turned(
          'y',
          [x, y, portZ],
          [
            [0.15, 0.01],
            [0.183, 0.01],
            [0.183, 0.014],
            [0.18, 0.016],
            [0.178, 0.014],
            [0.157, 0.014],
            [0.154, 0.02],
            [0.15, 0.02],
          ],
        ),
        bright,
      )
      add(
        new T.TorusGeometry(0.014, 0.002, 10, 48).rotateX(Math.PI / 2).translate(x, y + 0.175, portZ),
        rubber,
      )
      bolt(0.158 + s * 0.044, y + 0.152, z - s * 0.036)
    }
    component(
      key + 'Inverter',
      5,
      name + ' drive inverter',
      [-0.51, 0.07, d * 0.83],
      'The inverter bolts to the gearbox housing. It switches DC from the high-voltage pack into three-phase AC for the motor. During regeneration, power flows back to the pack.',
      key + 'Gear ' + key + 'Motor cables',
    )
    section(
      'Inverter housing',
      [0.126, 0, 0],
      'The casting positions the inverter alongside the gearbox.',
      'Al',
    )
    box(alloy, -0.193, my, mz, 0.205, 0.274, 0.191, 0.04)
    // DU-C12/13. The case flange is separate from the end cover.
    section(
      'Gearcase flange',
      [0.224, 0, 0],
      f
        ? 'Twelve fasteners join the front inverter to the gearcase.'
        : 'Nine fasteners join the 4DU inverter to the gearcase. Positions are illustrative.',
      'Al',
    )
    box(alloy, -0.102, my, mz, 0.018, 0.281, 0.211, 0.009)
    const count = f ? 12 : 9
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count,
        c = Math.cos(a),
        b = Math.sin(a)
      const y1 = my + 0.132 * Math.sign(c) * Math.sqrt(Math.abs(c)),
        z1 = mz + 0.101 * Math.sign(b) * Math.sqrt(Math.abs(b))
      rod(alloy, [-0.122, y1, z1], [-0.093, y1, z1], 0.012)
      rod(bright, [-0.122, y1, z1], [-0.125, y1, z1], 0.009)
      rod(steel, [-0.125, y1, z1], [-0.132, y1, z1], 0.006, 0.006, 6)
    }
    section('End cover', [-0.169, 0, 0], 'The perimeter fasteners hold this plate to the housing.', 'Al')
    box(steel, -0.289, my, mz, 0.014, 0.288, 0.2, 0.007)
    box(alloy, -0.304, my, mz, 0.028, 0.28, 0.195, 0.014)
    box(alloy, -0.32, my, mz, 0.021, 0.249, 0.17, 0.01)
    for (let i = -4; i <= 4; i++)
      box(alloy, -0.331, my + 0.022 * i, mz - 0.015 * d, 0.008, 0.006, 0.103, 0.003)
    for (const sign of both)
      for (let i = -3; i <= 3; i++)
        box(alloy, -0.202, my + 0.03 * i, mz + sign * 0.095, 0.146, 0.006, 0.01, 0.003)
    section(
      'Fasteners & ports',
      [-0.221, 0.098, 0],
      'The outer bosses and ports sit at the drive unit end plate.',
    )
    for (const s of both) {
      for (let j = -1; j <= 1; j++) {
        rod(alloy, [-0.248, my + j * 0.106, mz + 0.095 * s], [-0.32, my + j * 0.106, mz + 0.095 * s], 0.016)
        rod(
          steel,
          [-0.32, my + j * 0.106, mz + 0.095 * s],
          [-0.329, my + j * 0.106, mz + 0.095 * s],
          0.008,
          0.008,
          6,
        )
      }
      rod(steel, [-0.314, my + s * 0.098, mz + 0.051 * d], [-0.357, my + s * 0.098, mz + 0.051 * d], 0.019)
      rod(dark, [-0.357, my + s * 0.098, mz + 0.051 * d], [-0.36, my + s * 0.098, mz + 0.051 * d], 0.013)
    }
    for (let j = -1; j <= 1; j++)
      rod(steel, [-0.309, my + 0.13, mz + j * 0.054], [-0.329, my + 0.13, mz + j * 0.054], 0.008, 0.008, 6)
    section(
      'Connector block',
      [-0.089, 0, -d * 0.194],
      'The high-voltage harness plugs into the orange connector.',
    )
    box(steel, -0.338, my + 0.033, mz - 0.071 * d, 0.04, 0.066, 0.052)
    box(orange, -0.36, my + 0.033, mz - 0.071 * d, 0.014, 0.05, 0.037)
    box(dark, -0.343, my - 0.043, mz - 0.071 * d, 0.029, 0.044, 0.033)
    for (let j = -1; j <= 1; j++)
      box(bright, -0.359, my + 0.033 + j * 0.014, mz - 0.071 * d, 0.008, 0.005, 0.022)
    component(
      key + 'Sub',
      4,
      name + ' subframe',
      [0, -0.76, d * 0.42],
      'A bolted cradle supports the ' +
        key +
        ' drive unit and locates the inboard pivots of the suspension links. Rubber bushings limit vibration transmitted to the body.',
      key + 'Motor frame links' + a + 'l links' + a + 'r anti' + a,
    )
    for (const s of both) {
      section(
        'Drive unit supports',
        [0, 0.17, -0.1 * d],
        'Risers carry the drive unit above the cradle and clear the rotating shafts. Mount contours are estimated.',
      )
      // The drive mounts rise outboard of the shaft, leaving the bar
      // a clear path between the differential and the inboard joint.
      pipe(
        steel,
        0.029,
        [s * (f ? 0.435 : 0.277), 0.263, z + d * 0.14],
        [s * (f ? 0.303 : 0.321), 0.267, z],
        [s * (f ? 0.357 : 0.35), 0.349, z - d * 0.152],
        [s * 0.33, my, mz],
      )
      rod(rubber, [s * 0.324, my, mz], [s * 0.298, my, mz], 0.044)
      rod(steel, [s * 0.106, 0.236, z - d * 0.285], [s * 0.072, y - 0.069, z - d * 0.166], 0.028)
      section(
        'Cradle rails',
        [0, 0, 0],
        'The longitudinal rails join the transverse members around the drive unit. The rail section and bow are reconstructed.',
      )
      pipe(
        dark,
        f ? 0.042 : 0.049,
        [0.53 * s, 0.396, z - 0.368],
        [(f ? 0.49 : 0.354) * s, 0.274, z - 0.287],
        ...(f ? [[0.469 * s, 0.232, z - 0.183]] : []),
        ...(f
          ? [
              [0.323 * s, 0.246, z - 0.083],
              [0.304 * s, 0.245, z + 0.049],
              [0.358 * s, 0.261, z + 0.179],
            ]
          : [
              [0.335 * s, 0.24, z - 0.14],
              [0.293 * s, 0.236, z],
              [0.273 * s, 0.243, z + 0.125],
              [0.284 * s, 0.25, z + 0.2],
            ]),
        [(f ? 0.401 : 0.361) * s, f ? 0.274 : 0.253, z + 0.287],
        [0.53 * s, 0.396, z + 0.368],
      )
      // Bow the crossmember around the fan's swept volume and lift
      // the opposite return to follow the upswept rear shield.
      if (f && s < 0) {
        const bridge = Array.from({ length: 41 }, (_, i) => {
          const x = (i - 20) * 0.0245
          return [
            x,
            0.247 - 0.005 * T.MathUtils.smoothstep(Math.abs(x), 0.36, 0.43),
            z - 0.142 - 0.13 * T.MathUtils.smoothstep(Math.abs(x), 0.365, 0.49),
          ]
        })
        beam(steel, bridge, 0.067, 0.065)
      } else box(steel, 0, !f && s > 0 ? 0.282 : 0.24, z + s * 0.294, 0.92, 0.082, 0.101, 0.032)
      if (f) {
        section(
          'Rack mounts',
          [0, -0.07, -0.11],
          'Two machined lands carry the steering housing above the front crossmember.',
        )
        box(steel, s * 0.316, 0.269, -1.683, 0.055, 0.023, 0.056, 0.005)
        for (const x of [0.298, 0.334]) {
          beam(
            steel,
            [
              [s * x, 0.258, -1.692],
              [s * x, 0.239, -1.668],
              [s * x, 0.239, -1.641],
            ],
            0.012,
            0.032,
            [1, 0, 0],
          )
        }
        section(
          'Lower link mounts',
          [0, -0.14, 0],
          'Two lateral pads and a double ear support the lower suspension links.',
        )
        for (const v of [-0.042, 0.06]) {
          box(steel, s * 0.364, 0.247, z + v, 0.105, 0.024, 0.028, 0.003)
        }
        for (const h of [0.2135, 0.2805]) {
          const p = [s * 0.486, h, z + 0.181]
          add(
            turned(
              'y',
              p,
              [
                [-0.0055, 0.008],
                [-0.0055, 0.02],
                [-0.004, 0.021],
                [0.004, 0.021],
                [0.0055, 0.02],
                [0.0055, 0.008],
              ],
              64,
            ),
            steel,
          )
          box(steel, s * 0.418, h, z + 0.181, 0.113, 0.011, 0.035, 0.002)
        }
        box(dark, s * 0.399, 0.247, z + 0.181, 0.025, 0.076, 0.037, 0.004)
      }
      section(
        'Stabiliser supports',
        [0, 0.19, 0.14 * d],
        'The two landing pads support the saddle feet. The front pedestals arch over the rack. Gusset and bracket positions are illustrative.',
      )
      if (f) {
        const cx = 0.319 * s
        box(steel, cx, 0.391, -1.616, 0.059, 0.012, 0.124, 0.003)
        for (const sign of both) {
          const x = cx + sign * 0.021
          beam(
            steel,
            [
              [x, 0.268, -1.626],
              [x, 0.327, -1.62],
              [x, 0.387, -1.612],
            ],
            0.009,
            0.029,
            [1, 0, 0],
          )
          beam(
            alloy,
            [
              [x, 0.338, -1.618],
              [x, 0.385, -1.573],
            ],
            0.007,
            0.009,
            [1, 0, 0],
          )
        }
      } else {
        box(steel, 0.344 * s, 0.317, 1.693, 0.061, 0.012, 0.129, 0.003)
        for (const k of both) box(steel, 0.344 * s + 0.02 * k, 0.303, 1.693, 0.006, 0.019, 0.118, 0.002)
      }
      section(
        'Body bushings',
        [0, 0.31, 0],
        'Four sleeves isolate the subframe at its body mounting points. Bushing dimensions are approximate.',
      )
      for (const k of both) {
        const x = 0.53 * s,
          l = z + k * 0.368
        rod(dark, [x, 0.34, l], [x, 0.433, l], 0.059)
        rod(alloy, [x, 0.392, l], [x, 0.441, l], 0.033)
        bolt(x, 0.44, l)
      }
    }
    if (!f) {
      section(
        'Cross brace',
        [0, -0.134, 0.088],
        'The flat brace joins the rear pair of mounting bosses beneath the cradle.',
        'Fe',
      )
      // RR-C18/19. Below the aft pair of bushings, above the diffuser.
      box(steel, 0, 0.307, 1.755, 1.134, 0.014, 0.065, 0.006)
      for (const s of both) {
        rod(steel, [s * 0.53, 0.31, 1.755], [s * 0.53, 0.344, 1.755], 0.039)
        rod(bright, [s * 0.53, 0.297, 1.755], [s * 0.53, 0.302, 1.755], 0.021)
        rod(dark, [s * 0.53, 0.286, 1.755], [s * 0.53, 0.297, 1.755], 0.012, 0.012, 6)
      }
    }
    for (const s of both) {
      const code = a + (s < 0 ? 'l' : 'r'),
        loc = name + (s < 0 ? ' left' : ' right')
      component(
        'shaft' + code,
        5,
        loc + ' half-shaft',
        [s * 0.42, -0.335, d * 0.51],
        'Constant-velocity joints at both ends let the shaft transmit torque from the differential to the hub as the suspension moves.',
        key + 'Gear hub' + code,
      )
      section(
        'Shaft',
        [0, 0, 0],
        'The central bar carries torque between the two constant-velocity joints.',
        'Fe',
      )
      // Catalogue length is the bar alone. Splined stubs make up the
      // remaining reach to the differential and wheel bearings.
      const start = f ? 0.181 : 0.166,
        radius = f ? 0.0125 : 0.014
      rod(steel, [s * start, y, z], [s * 0.746, y, z], radius)
      section(
        'Splined stubs',
        [0, -0.126, 0],
        'Shaft ends engage the output seal and wheel bearing. Tooth count and engagement lengths are illustrative.',
        'Fe',
      )
      for (const [lo, hi] of [
        [s < 0 ? 0.1311 : 0.0764, start],
        [0.711, 0.868],
      ]) {
        rod(steel, [s * lo, y, z], [s * hi, y, z], 0.018)
        for (let j = 0; j < 24; j++) {
          const a = (j * Math.PI) / 12,
            dy = 0.018 * Math.sin(a),
            dz = 0.018 * Math.cos(a)
          rod(bright, [s * lo, y + dy, z + dz], [s * hi, y + dy, z + dz], 0.0013, 0.0013, 6)
        }
      }
      for (const k of both) {
        const x = k < 0 ? 0.263 : 0.739
        section(
          (k < 0 ? 'Inboard' : 'Outboard') + ' joint',
          [s * k * 0.29, 0, 0],
          k < 0 ? 'The inner joint connects to the gearbox.' : 'The outer joint drives the wheel hub.',
          'Fe',
        )
        if (k < 0) rod(alloy, [s * (x - 0.053), y, z], [s * (x + 0.053), y, z], 0.047)
        else {
          // The ball housing stops inboard. Only the splined stub enters the wheel bearing.
          rod(alloy, [s * 0.684, y, z], [s * 0.7, y, z], 0.059)
          rod(alloy, [s * 0.7, y, z], [s * 0.714, y, z], 0.059, 0.03)
        }
        section(
          (k < 0 ? 'Inner' : 'Outer') + ' boot',
          [s * k * 0.153, 0, 0],
          'The flexible bellows keep grease inside the joint as it articulates.',
        )
        const boot = (t, r) => [s * (x - k * t), r]
        const outer = k < 0 ? 0.049 : 0.065
        const folds = [boot(0.04, outer - 0.006), boot(0.04, outer)]
        for (let i = 0; i < 6; i++) {
          const t = 0.044 + 0.014 * i,
            r = outer - (i * (outer - 0.027)) / 6
          folds.push(boot(t, r), boot(t + 0.004, r), boot(t + 0.011, r - 0.011))
        }
        folds.push(boot(0.135, 0.021), boot(0.135, 0.015))
        add(turned('x', [0, y, z], folds), rubber)
        for (const [t, r] of [
          [0.039, outer],
          [0.128, 0.021],
        ])
          rod(bright, [boot(t)[0], y, z], [boot(t + 0.007)[0], y, z], r + 0.001)
      }
    }
  }
  doorHardware({
    box,
    rod,
    beam,
    pipe,
    add,
    section,
    attach,
    parts,
    metal,
    steel,
    alloy,
    dark,
    rubber,
    bright,
  })
  runningGear({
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
  })
  flush()
}
