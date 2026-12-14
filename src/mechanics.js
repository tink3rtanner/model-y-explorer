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
    for (const z of [-.87,-.24,.45]) {
      const x = s * .493
      rod(dark,[x,.289,z],[x,.295,z],.029)
      rod(bright,[x,.295,z],[x,.298,z],.021)
      rod(steel,[x,.298,z],[x,.308,z],.012,.011,6)
    }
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
    for (const z of [0.685, 0.89])
      rod(bright, [s * 0.172, 0.437, z], [s * 0.172, 0.452, z], 0.039, 0.024, 24)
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
  box(alloy, 0.087, 0.342, 0.791, 0.572, 0.081, 0.317, 0.024)
  for (let i = -9; i <= 9; i++) box(steel, 0.087 + i * 0.027, 0.383, 0.79, 0.009, 0.011, 0.27, 0.003)
  box(orange, 0.087, 0.349, 0.959, 0.115, 0.051, 0.037)
  for (const s of both) {
    for (let j = 0; j < 4; j++) bolt(0.087 + s * 0.272, 0.382, 0.67 + j * 0.082)
    rod(dark, [0.087 + s * 0.147, 0.34, 0.643], [0.087 + s * 0.147, 0.34, 0.59], 0.021)
  }
  component(
    'controller',
    6,
    'High-voltage controller',
    [-0.239, -0.688, 0.239],
    'The controller monitors pack conditions and coordinates the contactors that connect the battery to the rest of the vehicle. It shares the ancillary bay with the charger.',
    'cover pack pcs',
  )
  box(dark, -0.382, 0.339, 0.791, 0.298, 0.064, 0.286)
  box(alloy, -0.382, 0.375, 0.791, 0.267, 0.015, 0.267)
  for (let j = 0; j < 3; j++) {
    box(steel, -0.276 - 0.084 * j, 0.388, 0.69, 0.069, 0.034, 0.051)
    box(rubber, -0.276 - 0.084 * j, 0.391, 0.667, 0.056, 0.023, 0.014)
  }
  component(
    'coolant',
    7,
    'Battery coolant pipes',
    [-0.184, -0.997, -0.085],
    'Two coolant lines run alongside the battery. They connect the pack cooling circuit to the front thermal system. The pipe bends and clamp positions are approximate.',
    'pack thermal radiator',
  )
  for (const s of both) {
    for (const j of [0, 1]) {
      const x = 0.712 * s,
        y = 0.265 + j * 0.026
      pipe(
        rubber,
        0.012,
        [s * 0.346, 0.226, -1.164],
        [s * 0.671, 0.232, -1.136],
        [x, y, -1.02],
        [x, y, 0.804],
        [s * 0.681, y, 0.998],
        [s * 0.551, 0.295, 1.037],
      )
      for (const z of [-0.906, -0.283, 0.357, 0.926]) box(steel, x, y, z, 0.032, 0.031, 0.021, 0.004)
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
  for (let j = 0; j < 4; j++) {
    const z = -.93 + j * .58
    rod(steel, [0, 0.155, z], [0, 0.153, z], 0.023)
    rod(bright, [0, 0.153, z], [0, 0.151, z], 0.009, 0.009, 6)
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
    pipe(
      orange,
      0.014,
      [x, 0.21, -1.13],
      [x, 0.206, -1.23],
      [-0.394, 0.28, -1.3],
      [-0.395, 0.37 + j * 0.036, -1.237],
      [-0.364, 0.406 + j * 0.028, -1.239],
    )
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
  box(dark, -0.722, 1.03, 1.942, 0.09, 0.113, 0.148, 0.03)
  rod(rubber, [-0.73, 1.03, 1.942], [-0.777, 1.03, 1.942], 0.055, 0.055, 32)
  for (const [oy, oz, r] of [
    [0.016, 0.022, 0.014],
    [0.016, -0.022, 0.014],
    [-0.011, 0, 0.008],
    [-0.023, 0.022, 0.006],
    [-0.023, -0.022, 0.006],
  ]) {
    rod(steel, [-0.777, 1.03 + oy, 1.942 + oz], [-0.783, 1.03 + oy, 1.942 + oz], r)
    rod(rubber, [-0.783, 1.03 + oy, 1.942 + oz], [-0.784, 1.03 + oy, 1.942 + oz], r * 0.72)
  }
  pipe(
    orange,
    0.019,
    [-0.68, 1.022, 1.938],
    [-0.57, 0.868, 1.75],
    [-0.53, 0.67, 1.283],
    [-0.449, 0.42, 0.997],
    [-0.209, 0.39, 0.936],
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
  section('Front crossmember',[0,0,0],'A closed section spans the ends of the two rails. The curvature is an estimate.')
  const sweep=(height,z,bow)=>Array.from({length:37},(_,i)=>{
    const u=i/18-1
    return [.606*u,height,z+bow*u*u]
  })
  beam(alloy,sweep(.599,-2.167,.028),.069,.107)
  for(const y of [.565,.632])beam(bright,sweep(y,-2.201,.028),.005,.008)
  section('Foam absorber',[0,0,-.205],'The foam mounts ahead of the beam. Four retainers hold it against the front face.')
  beam(dark,sweep(.599,-2.225,.029),.047,.092)
  for(const x of [-.479,-.185,.185,.479]){
    const z=-2.25+.029*(x/.606)**2
    rod(rubber,[x,.599,z+.008],[x,.599,z-.003],.012)
    rod(steel,[x,.599,z-.003],[x,.599,z-.005],.006)
  }
  section('Lower energy absorber',[0,-.205,-.025],'The curved lower member runs beneath the bumper beam. Its end brackets flank the cooling stack.')
  beam(steel,sweep(.297,-2.158,.028).slice(2,-2),.032,.041)
  for(let j=-13;j<=13;j++)box(dark,.04*j,.276,-2.158+.028*(j/15.15)**2,.006,.013,.031,.002)
  for(const s of both){
    box(steel,s*.522,.417,-2.116,.053,.222,.062,.007)
    box(alloy,s*.522,.529,-2.116,.082,.016,.071,.006)
    bolt(s*.522,.518,-2.101)
  }
  section('Crush boxes',[0,0,.22],'Short box sections join the beam ends to the front rails. The transverse ribs and taper are schematic.')
  for(const s of both){
    box(steel,s*.51,.599,-2.042,.109,.104,.155,.012)
    for(let i=0;i<3;i++)box(alloy,s*.51,.599,-2.1+i*.05,.116,.112,.011,.004)
    box(alloy,s*.51,.599,-1.961,.132,.122,.014,.005)
    for(const dir of both){
      const x=s*.51+dir*.033
      rod(steel,[x,.533,-2.128],[x,.664,-2.128],.006)
      rod(bright,[x,.652,-2.128],[x,.656,-2.128],.015)
      rod(steel,[x,.656,-2.128],[x,.665,-2.128],.009,.009,6)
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
    for (const m of parts.get(id).group.children)
      m.geometry.translate(0, -0.413, 2.019).rotateX(1.811).translate(0, 0.372, -1.942)
  underbody({ component, attach, section, add, rod, beam, box, steel, rubber, dark, bright })
  component(
    'rack',
    4,
    'Electric steering rack',
    [0, -0.38, -0.74],
    'The electrically assisted rack spans the front subframe. A tie rod at each end steers the corresponding front knuckle.',
    'wheel frontSub hubfl hubfr',
  )
  rod(alloy, [-0.485, 0.325, -1.683], [0.485, 0.325, -1.683], 0.034)
  rod(steel, [-0.125, 0.393, -1.675], [0.174, 0.393, -1.675], 0.036)
  for (const s of both) {
    rod(steel, [s * 0.49, 0.325, -1.683], [s * 0.765, 0.357, -1.626], 0.016)
    for (let j = 0; j < 8; j++)
      rod(
        rubber,
        [s * (0.43 + j * 0.016), 0.325, -1.683],
        [s * (0.44 + j * 0.016), 0.325, -1.683],
        0.046 - j * 0.002,
      )
  }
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
    rod(bright, [0.075, my, mz], [0.09, my, mz], 0.029)
    for (let j = 0; j < 12; j++) {
      const c = Math.cos((j * Math.PI) / 6),
        sn = Math.sin((j * Math.PI) / 6)
      rod(steel, [0.326, my + r * c, mz + r * sn], [0.352, my + r * c, mz + r * sn], 0.009, 0.009, 6)
      rod(alloy, [0.357, my + 0.037 * c, mz + 0.037 * sn], [0.343, my + r * c, mz + r * sn], 0.005)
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
        add(
          new T.TorusGeometry(radius, 0.004, 6, 42).rotateY(Math.PI / 2).translate(0.094 * s, y, z),
          alloy,
        )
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
      rod(alloy, [0.089 * s, y, z], [0.147 * s, y, z], 0.052, 0.043)
      rod(dark, [0.134 * s, y, z], [0.149 * s, y, z], 0.035)
      rod(alloy, [0.072 * s, y - 0.061, z - d * 0.095], [0.072 * s, y - 0.069, z - d * 0.166], 0.043, 0.032)
      rod(dark, [0.051 * s, y - 0.069, z - d * 0.166], [0.099 * s, y - 0.069, z - d * 0.166], 0.024)
    }
    // Scale about the inverter interface, then add the machined mating
    // shoulder separately. A linear transform preserves circular ribs.
    for (const geometries of batch.values()) for (const g of geometries)
      g.translate(.09,0,0).scale(.696,1,1).translate(-.09,0,0)
    rod(alloy,[.035,my,mz],[.075,my,mz],r+.006,r,64)
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6
      const dy=(r-.012)*Math.cos(angle),dz=(r-.012)*Math.sin(angle)
      rod(steel,[.06,my+dy,mz+dz],[.075,my+dy,mz+dz],.008,.008,6)
    }
    component(
      key + 'Cooler',
      5,
      name + ' drive oil cooler',
      [0.22, 0.265, d * 0.654],
      'A compact plate heat exchanger transfers heat from the drive unit oil to the coolant loop. The plates and piping show the principle of the stack.',
      key + 'Gear ' + key + 'Motor thermal',
    )
    // Twin feet carry the plate stack above the differential casting.
    for(const dz of [-.033,.033])box(alloy,.091,y+.073,z+dz,.095,.022,.021,.005)
    box(steel, 0.158, y + 0.079, z, 0.118, 0.024, 0.103)
    for (let j = 0; j < 12; j++)
      box(j % 2 ? bright : alloy, 0.158, y + 0.094 + j * 0.0048, z, 0.109, 0.0037, 0.094, 0.002)
    for (const s of both) {
      const x = 0.158 + s * 0.029
      rod(alloy, [x, y + 0.149, z], [x, y + 0.183, z], 0.014)
      rod(dark, [x, y + 0.17, z], [x, y + 0.178, z], 0.016)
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
    section('Gearcase flange',[.224,0,0],f?'Twelve fasteners join the front inverter to the gearcase.':'Nine fasteners join the 4DU inverter to the gearcase. Positions are illustrative.','Al')
    box(alloy,-.102,my,mz,.018,.281,.211,.009)
    const count = f ? 12 : 9
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count, c=Math.cos(a), b=Math.sin(a)
      const y1=my+.132*Math.sign(c)*Math.sqrt(Math.abs(c)),z1=mz+.101*Math.sign(b)*Math.sqrt(Math.abs(b))
      rod(alloy,[-.122,y1,z1],[-.093,y1,z1],.012)
      rod(bright,[-.122,y1,z1],[-.125,y1,z1],.009)
      rod(steel,[-.125,y1,z1],[-.132,y1,z1],.006,.006,6)
    }
    section('End cover', [-0.169, 0, 0], 'The perimeter fasteners hold this plate to the housing.', 'Al')
    box(steel, -0.289, my, mz, 0.014, 0.288, 0.2, 0.007)
    box(alloy, -0.304, my, mz, 0.028, 0.28, 0.195, 0.014)
    box(alloy, -0.32, my, mz, 0.021, 0.249, 0.17, 0.01)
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
      key + 'Motor frame links' + a + 'l links' + a + 'r',
    )
    for (const s of both) {
      // The drive mounts rise outboard of the shaft, leaving the bar
      // a clear path between the differential and the inboard joint.
      pipe(steel,.029,[s*.435,.263,z+d*.14],[s*.421,.267,z],[s*.412,.349,z-d*.152],[s*.33,my,mz])
      rod(rubber, [s * 0.324, my, mz], [s * 0.298, my, mz], 0.044)
      rod(steel, [s * 0.106, 0.236, z - d * 0.285], [s * 0.072, y - 0.069, z - d * 0.166], 0.028)
      pipe(
        dark,
        0.049,
        [0.53 * s, 0.396, z - 0.368],
        [(f ? 0.49 : 0.453) * s, 0.274, z - 0.287],
        [0.433 * s, 0.236, z],
        [0.453 * s, 0.274, z + 0.287],
        [0.53 * s, 0.396, z + 0.368],
      )
      // Bow the crossmember around the fan's swept volume and lift
      // the opposite return to follow the upswept rear shield.
      if (f && s < 0) {
        const bridge = Array.from({ length: 41 }, (_, i) => {
          const x = (i - 20) * 0.0245
          return [x, 0.248, z - 0.142 - 0.13 * T.MathUtils.smoothstep(Math.abs(x), 0.365, 0.49)]
        })
        beam(steel, bridge, 0.067, 0.065)
      } else box(steel, 0, !f && s > 0 ? 0.282 : 0.24, z + s * 0.294, 0.92, 0.082, 0.101, 0.032)
      for (const k of both) {
        const x = 0.53 * s,
          l = z + k * 0.368
        rod(dark, [x, 0.34, l], [x, 0.433, l], 0.059)
        rod(alloy, [x, 0.392, l], [x, 0.441, l], 0.033)
        bolt(x, 0.44, l)
      }
    }
    if(!f){
      // RR-C18/19. Below the aft pair of bushings, above the diffuser.
      box(steel,0,.307,1.755,1.134,.014,.065,.006)
      for(const s of both){
        rod(steel,[s*.53,.31,1.755],[s*.53,.344,1.755],.039)
        rod(bright,[s*.53,.297,1.755],[s*.53,.302,1.755],.021)
        rod(dark,[s*.53,.286,1.755],[s*.53,.297,1.755],.012,.012,6)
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
      const start=f?.181:.166, radius=f?.0125:.014
      rod(steel,[s*start,y,z],[s*.746,y,z],radius)
      section('Splined stubs',[0,-.126,0],'Shaft ends engage the output seal and wheel bearing. Tooth count and engagement lengths are illustrative.','Fe')
      for(const [lo,hi] of [[s<0?.1311:.0764,start],[.746,.808]]){
        rod(steel,[s*lo,y,z],[s*hi,y,z],.018)
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12, dy=.018*Math.sin(a), dz=.018*Math.cos(a)
          rod(bright,[s*lo,y+dy,z+dz],[s*hi,y+dy,z+dz],.0013,.0013,6)
        }
      }
      for (const k of both) {
        const x = k < 0 ? .263 : 0.739
        section(
          (k < 0 ? 'Inboard' : 'Outboard') + ' joint',
          [s * k * 0.29, 0, 0],
          k < 0 ? 'The inner joint connects to the gearbox.' : 'The outer joint drives the wheel hub.',
          'Fe',
        )
        rod(alloy, [s * (x - 0.053), y, z], [s * (x + 0.053), y, z], k<0?.047:.059)
        section(
          (k < 0 ? 'Inner' : 'Outer') + ' boot',
          [s * k * 0.153, 0, 0],
          'The flexible bellows keep grease inside the joint as it articulates.',
        )
        for (let i = 0; i < 6; i++)
          rod(
            rubber,
            [s * (x - k * (0.044 + i * 0.014)), y, z],
            [s * (x - k * (0.054 + i * 0.014)), y, z],
            (k<0?.049:.065) - i * (k<0?.004:.006),
          )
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
