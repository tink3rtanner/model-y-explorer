import { wipers } from './wipers.js'
import { fascias } from './fascias.js'
import { cabin } from './cabin.js'
import { wheels, insertClips } from './tyres.js'
import { planTravel } from './travel.js'
import { glazing } from './glazing.js'
import { refine } from './surfaces.js'
import * as T from 'three'
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import model from './performance.glb'
import { split } from './components.js'
import { mechanics } from './mechanics.js'

export const categories = [
  'Body & aero',
  'Glass & lighting',
  'Interior',
  'Wheels & brakes',
  'Suspension',
  'Drive units',
  'Battery & power',
  'Thermal system',
]
const vec = T.Vector3
export const parts = new Map(),
  car = new T.Group()
export function part(id, cat, name, delta, description, links, source = 'mesh') {
  const group = new T.Group()
  group.name = id
  car.add(group)
  const p = {
    id,
    cat,
    name,
    delta: new vec(...delta),
    description,
    links: links.split(' '),
    group,
    source,
    hidden: false,
  }
  parts.set(id, p)
  return p
}
const std = (color, metalness = 0.15, roughness = 0.38, props = {}) =>
  new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide, ...props })
const paint = new T.MeshPhysicalMaterial({
  color: 0x70aedd,
  metalness: 0.58,
  roughness: 0.235,
  clearcoat: 1,
  clearcoatRoughness: 0.105,
  side: T.DoubleSide,
})
const glass = std(0x142538, 0.18, 0.12, { transparent: true, opacity: 0.85, side: T.FrontSide })
const roof = std(0x101926, 0.21, 0.14, { transparent: true, opacity: 0.946, side: T.FrontSide })
const glossInsert = std(0x101116, 0.33, 0.168),
  trim = std(0x191c22, 0.28, 0.28),
  rubber = std(0x15171b, 0.04, 0.63),
  black = std(0x23262c, 0.13, 0.44)
const red = std(0xd20813, 0.27, 0.27),
  tail = std(0x830314, 0.36, 0.21, { emissive: 0xe30b10, emissiveIntensity: 0.58 })
const alu = std(0x999fa7, 0.78, 0.26),
  rim = std(0x393c44, 0.69, 0.315)
const lens = std(0x203040, 0.26, 0.15, { transparent: true, opacity: 0.42, depthWrite: false })
const seat = std(0x333640, 0.05, 0.6)
const side = (s) => (s === 'l' ? 'Left' : 'Right')
function catalogue() {
  part(
    'frame',
    0,
    'Body structure',
    [0, 0, 0],
    'The sill sections and pillars surround the four door openings. Three roof bows tie the sides together. Below, the stamped floor joins the front longitudinals and ribbed rear underbody.',
    'pack frontSub rearSub rails beam rearBeam',
    'schematic',
  )
  part(
    'rails',
    0,
    'Outer roof rails',
    [0, 0.73, 0.02],
    'The painted roof edges follow the door apertures from the windscreen to the liftgate. The glass panels sit between these rails.',
    'roof wind frame',
  )
  part(
    'hood',
    0,
    'Bonnet',
    [0, 1.28, -1.12],
    'Hinged at the windscreen end, this aluminium closure covers the front luggage tub and latches above the nose.',
    'frunk wind bumper',
  )
  part(
    'bumper',
    0,
    'Front fascia',
    [0, 0.04, -1.93],
    'The Performance nose surrounds the lower cooling inlet and directs air around the front wheels. The light bar sits along its upper edge.',
    'bar splitter radiator beam',
  )
  part(
    'splitter',
    0,
    'Front splitter',
    [0, -0.48, -2.13],
    'The lower lip follows the base of the front fascia and shapes airflow under the nose.',
    'bumper beam',
  )
  part(
    'rear',
    0,
    'Rear fascia',
    [0, 0.03, 1.68],
    'The rear bumper skin wraps around the back corners below the liftgate and carries the lower reflectors.',
    'diffuser hatch quarterl',
  )
  part(
    'diffuser',
    0,
    'Rear diffuser',
    [0, -0.59, 1.84],
    'The Performance diffuser sits under the rear fascia. Its fins guide air leaving the flat underside.',
    'rear rearShield spoiler',
  )
  part(
    'hatch',
    0,
    'Liftgate',
    [0, 0.89, 1.29],
    'The rear closure hinges from the roof header. It carries the back glass, the indirect tail lighting panel and the spoiler.',
    'rearGlass tail spoiler',
  )
  part(
    'spoiler',
    0,
    'Carbon fibre spoiler',
    [0, 1.61, 1.65],
    'A carbon fibre lip spans the trailing edge of the liftgate to reduce lift at speed.',
    'hatch diffuser',
  )
  part(
    'roof',
    1,
    'Panoramic roof',
    [0, 2.12, 0.03],
    'A fixed tinted glass panel bridges the roof rails, between the windscreen and the separate liftgate glass.',
    'rails wind rearGlass',
  )
  part(
    'wind',
    1,
    'Windscreen',
    [0, 1.43, -0.65],
    'The windscreen spans the A-pillars above the cowl. The forward camera enclosure sits against the inside of the upper edge.',
    'rails wipers roof',
  )
  part(
    'wipers',
    1,
    'Wiper assembly',
    [0, 0.74, -0.61],
    'The two wiper arms pivot from the cowl at the base of the windscreen.',
    'wind hood',
  )
  part(
    'rearGlass',
    1,
    'Liftgate glass',
    [0, 1.59, 0.91],
    'The rear window is bonded to the liftgate and rises with it when the boot opens.',
    'roof hatch',
  )
  part(
    'bar',
    1,
    'Front light bar',
    [0, 0.58, -1.79],
    'The upper daytime running light stretches across the nose, separate from the main lamps mounted lower in the fascia.',
    'bumper lampl lampr',
  )
  part(
    'tail',
    1,
    'Rear light panel',
    [0, 0.78, 1.76],
    'A recessed strip throws light onto the rear panel for an indirect red signature across the liftgate.',
    'hatch cornerl cornerr',
  )
  part(
    'bench',
    2,
    'Rear seats',
    [0, 0.86, 0.56],
    'The second row spans the cabin above the rear of the battery enclosure. Its split backrests fold towards the front seats.',
    'seatL seatR pcs',
  )
  part(
    'dash',
    2,
    'Dashboard & display',
    [0, 0.69, -0.51],
    'The instrument panel runs across the cabin behind the cowl. The centre touchscreen faces the front occupants.',
    'wheel console wind',
  )
  part(
    'wheel',
    2,
    'Steering wheel',
    [-0.19, 1.04, -0.35],
    'The wheel and column sit on the left in this US layout. Steering input reaches the rack below the front bulkhead.',
    'rack dash',
  )
  part(
    'console',
    2,
    'Centre console',
    [0, 0.69, 0.04],
    'The console runs between the front seat rails and carries storage, charging surfaces and the rear display.',
    'seatL seatR dash',
  )
  part(
    'mirror',
    2,
    'Interior mirror',
    [0, 1.21, -0.11],
    'The cabin mirror mounts near the upper centre of the windscreen, just below the roof.',
    'wind roof',
  )
  for (const [s, k] of [
    ['l', -1],
    ['r', 1],
  ]) {
    const label = side(s),
      u = s.toUpperCase()
    part(
      'fender' + s,
      0,
      label + ' front wing',
      [k * 0.96, 0.45, -0.83],
      'The wing spans the front wheel opening between the front door and the fascia. It carries the side repeater housing.',
      'bumper hood flDoor' + s,
    )
    part(
      'quarter' + s,
      0,
      label + ' rear quarter',
      [k * 0.92, 0.58, 0.85],
      'The outer quarter panel joins the wheel arch to the rear pillar and surrounds the side of the boot opening.',
      'rear qGlass' + s + ' rlDoor' + s,
    )
    part(
      'flDoor' + s,
      0,
      label + ' front door',
      [k * 1.69, 0.59, -0.19],
      'The front door pivots at the A-pillar. Its frameless window seats against the roof seal, and the mirror mounts near the front corner.',
      'fg' + s + ' fender' + s + ' seat' + u,
    )
    part(
      'rlDoor' + s,
      0,
      label + ' rear door',
      [k * 1.69, 0.73, 0.44],
      'The rear door pivots at the centre pillar. Its trailing edge follows the rear wheel arch.',
      'rg' + s + ' quarter' + s + ' bench',
    )
    part(
      'fg' + s,
      1,
      label + ' front window',
      [k * 1.96, 1.25, -0.23],
      'The frameless glass slides into the front door. It drops slightly as the door opens to clear the upper seal.',
      'flDoor' + s + ' rails',
    )
    part(
      'rg' + s,
      1,
      label + ' rear window',
      [k * 1.98, 1.39, 0.5],
      'The rear door supports the moving glass beneath the curved roof seal. The small quarter window stays with the body.',
      'rlDoor' + s + ' qGlass' + s,
    )
    part(
      'qGlass' + s,
      1,
      label + ' quarter window',
      [k * 1.12, 1.15, 0.87],
      'The fixed triangular pane closes the space between the rear door opening and the rear pillar.',
      'quarter' + s + ' rg' + s,
    )
    part(
      'lamp' + s,
      1,
      label + ' headlamp',
      [k * 0.44, 0.18, -1.55],
      'This low-mounted optical unit sits inside the front fascia below the slim daytime running lamp.',
      'bumper bar',
    )
    part(
      'corner' + s,
      1,
      label + ' rear lamp',
      [k * 0.94, 0.53, 1.34],
      'The body-mounted outer lamp sits on the quarter panel beside the liftgate light panel.',
      'tail quarter' + s + (s === 'l' ? ' port' : ''),
    )
    part(
      'seat' + u,
      2,
      label + ' sport seat',
      [k * 0.56, 1.15, -0.05],
      'The bolstered Performance front seat slides on two floor rails. The production seat has an extendable thigh support.',
      'frame console bench',
    )
    for (const [a, d] of [
      ['f', -1],
      ['r', 1],
    ]) {
      const code = a + s,
        f = a === 'f',
        loc = (f ? 'Front' : 'Rear') + ' ' + label.toLowerCase(),
        z = d * 0.69
      part(
        'aero' + code,
        3,
        loc + ' aero inserts',
        [k * 1.81, 0.014, z * 0.83],
        'Five large and five small removable inserts clip into the openings between the forged spokes. Each has four moulded retainers. The shape of the clips is illustrative.',
        'rim' + code + ' cap' + code,
      )
      part(
        'cap' + code,
        3,
        loc + ' centre cap',
        [k * 1.994, 0.021, z * 0.86],
        'The centre cap clips into the centre bore, over the end of the axle.',
        'rim' + code + ' aero' + code + ' hub' + code,
      )
      part(
        'pads' + code,
        3,
        loc + ' brake pads',
        [k * 1.064, 0.41, z * 0.32],
        'The pads bear against opposite sides of the disc. New friction material is ' +
          (f ? '10' : '9') +
          ' mm thick.',
        'cal' + code + ' rotor' + code,
      )
      part(
        'tyre' + code,
        3,
        loc + ' tyre',
        [k * 2.24, -0.31, z],
        (f ? '255/35R21 on a 9.5-inch rim.' : '275/35R21 on a 10.5-inch rim.') +
          ' The staggered fitment puts the wider contact patch at the rear.',
        'rim' + code + ' rotor' + code,
      )
      part(
        'rim' + code,
        3,
        loc + ' wheel',
        [k * 1.45, -0.185, z * 0.66],
        'The forged 21″ Arachnid 2.0 wheel seats on the hub over the brake disc. ' +
          (f
            ? 'Front width 9.5″, offset 40 mm.'
            : 'Rear width 10.5″, service offset 48 mm. See the conflicting owner figure below.'),
        'aero' + code + ' cap' + code + ' tyre' + code + ' hub' + code + ' rotor' + code,
      )
      part(
        'rotor' + code,
        3,
        loc + ' disc',
        [k * 0.99, -0.125, z * 0.42],
        (f ? '355 × 25' : '335 × 20') +
          ' mm ventilated disc. It rotates with the hub while the caliper stays fixed to the knuckle.',
        'pads' + code + ' cal' + code + ' hub' + code + ' rim' + code,
      )
      part(
        'cal' + code,
        3,
        loc + ' caliper',
        [k * 0.99, 0.13, z * 0.24],
        'The red Performance caliper straddles the brake disc. Hydraulic pressure pushes the pads against its faces.' +
          (f ? '' : ' The rear caliper also houses the electric parking brake.'),
        'pads' + code + ' rotor' + code + ' hub' + code,
      )
    }
  }
}
// Component numbers refer to sorted connected islands in the bundled, pinned mesh.
function identify(i, j, c) {
  const s = c.x < 0 ? 'l' : 'r',
    a = c.z < 0 ? 'f' : 'r',
    code = a + s
  if (i === 0) return ['roof', roof]
  if (i === 1)
    return [
      j === 0 ? 'bumper' : j < 3 ? 'fender' + s : j < 5 ? 'rear' : j < 7 ? 'quarter' + s : 'rails',
      paint,
    ]
  if (i === 2) return j === 0 ? ['wind', glass] : null
  if (i === 3) return ['bar', lens]
  if (i === 4) return ['lamp' + s, lens]
  if (i === 5 || i === 7) return null
  if (i === 6) return null
  if (i === 9) return ['pads' + code, trim]
  if (i === 8 || i === 12) return ['cal' + code, i === 12 ? red : trim]
  if (i === 10) {
    if (j === 1 || j === 5) return ['rear', black]
    if ([2, 3, 77, 78].includes(j)) return ['wipers', trim]
    if (j === 4) return ['splitter', black]
    if ([6, 55, 76, 82, 83].includes(j)) return ['wheel', black]
    if ([8, 9].includes(j)) return ['fender' + s, black]
    if (j === 10) return ['mirror', trim]
    if (j === 11) return ['roof', trim]
    if (j === 12) return ['dash', black]
    if (j === 15) return ['wind', trim]
    if ([16, 17, 86, 87].includes(j)) return ['lamp' + s, trim]
    if ([13, 14, 20, 21, 24, 25, 41, 42, 43, 46, 47, 56, 62, 63, 79, 80, 84, 85].includes(j))
      return ['bench', seat]
    if ([35, 36, 44, 45, 48, 49, 64, 65, 66, 67, 69, 70, 71, 72].includes(j))
      return ['seat' + s.toUpperCase(), seat]
    if (j === 31 || j === 32) return ['corner' + s, trim]
    if ([53, 54, 59].includes(j)) return ['bar', trim]
    if ([58, 81, 88].includes(j)) return ['console', black]
    if (c.z < -1.8) return ['bumper', rubber]
    if ([22, 23, 30].includes(j)) return ['wipers', black]

    return null
  }
  if (i === 11) {
    if ([1, 2, 6, 7].includes(j)) return ['lamp' + s, trim]
    if (j === 3) return ['splitter', rubber]
    if (j === 8 || j === 9) return null
    if (c.z > 1.8) return ['diffuser', trim]
    if (j === 20 || j === 21) return ['fender' + s, trim]
    return c.z < -1.8 ? ['bumper', trim] : null
  }
  if (i === 13 || i === 17 || i === 18) return ['rear', i === 13 ? red : alu]
  if (i <= 16) return null // Rebuilt as a continuous guide in fascias.js
  if (i === 21 || i === 22) return ['lamp' + s, lens]
  if (i < 25) return ['corner' + s, i >= 23 ? tail : lens]
  if (i === 25) return ['hood', paint]
  if (i === 26) return null
  if (i === 28) return ['hatch', paint]
  if (i === 29 || (i === 30 && j === 9)) return ['rearGlass', i === 29 ? roof : trim]
  if (i === 31) return ['spoiler', trim]
  if (i < 36) return ['tail', i === 33 || i >= 34 ? tail : i === 27 ? alu : i === 32 ? lens : trim]
  if (i < 54) {
    const front = i < 46,
      n = front ? (i - 36) % 5 : (i - 46) % 4
    const id = (front ? 'flDoor' : 'rlDoor') + s
    if (n === 0) return [id, paint]
    if (Math.abs(c.x) > 0.85 && Math.abs(c.z - (front ? 0.009 : 1.029)) < 0.035) return [id, trim]
    return null
  }
  const n = (i - 54) % 8
  if ([0, 4, 5].includes(n)) return ['rotor' + code, n === 0 ? alu : trim]
  if (n === 2 || n === 3) return null
  if (n === 7) return null // Raised cap detail is rebuilt in tyres.js
  if (n === 6) return [(j >= 2 ? 'aero' : 'cap') + code, j >= 2 ? glossInsert : trim]
  return ['rim' + code, n === 1 ? rim : trim]
}
export async function buildCar() {
  catalogue()
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(model.buffer, '')
  scene.scale.setScalar(0.01)
  scene.updateMatrixWorld()
  let count = 0
  scene.traverse((o) => {
    if (!o.isMesh) return
    const i = count++,
      g = o.geometry,
      v = g.attributes.position,
      n = g.attributes.normal
    const pos = new T.Float32BufferAttribute(new Float32Array(v.count * 3), 3)
    const nor = new T.Float32BufferAttribute(new Float32Array(v.count * 3), 3)
    const tmp = new vec(),
      m = new T.Matrix3().getNormalMatrix(o.matrixWorld)
    for (let k = 0; k < v.count; k++) {
      tmp.fromBufferAttribute(v, k).applyMatrix4(o.matrixWorld)
      // Datum at road level. Scale shell to the published Performance envelope.
      if (i >= 54 || [8, 9, 12].includes(i)) {
        const front = tmp.z < 0,
          disc = i >= 54 && [0, 4, 5].includes((i - 54) % 8)
        // Tyre section changes the rolling radius, never the 21-inch wheel.
        const forged = i >= 54 && [1, 6, 7].includes((i - 54) % 8)
        const r = forged
          ? 0.726 / 0.736
          : disc
            ? (front ? 0.355 : 0.335) / 0.375
            : (front ? 0.712 : 0.726) / 0.736
        tmp.z = (tmp.z - (front ? -1.481 : 1.423)) * r + (front ? -1.503 : 1.387)
        tmp.y = (tmp.y + 0.352) * r + (front ? 0.356 : 0.363)
        const axis = tmp.x < 0 ? -0.859 : 0.863
        if (disc) tmp.x = axis + ((tmp.x - axis) * (front ? 25 : 20)) / 28
        if (i === 9) {
          const side = Math.sign(tmp.x - axis)
          tmp.x =
            axis +
            side * ((front ? 0.0125 : 0.01) + (front ? 0.005 : 0.0045)) +
            ((tmp.x - axis - side * 0.019) * (front ? 10 : 9)) / 8
        }
        if (!disc && i >= 54) {
          const tyre = [2, 3].includes((i - 54) % 8)
          const width = tyre ? (front ? 0.255 : 0.275) / 0.294 : front ? 0.893 : 0.977
          tmp.x = Math.sign(tmp.x) * ((Math.abs(tmp.x) - 0.8054) * width + (front ? 0.818 : 0.811))
        }
      } else {
        const ax = Math.abs(tmp.x)
        const mirror = i >= 36 && i < 46
        tmp.x =
          Math.sign(tmp.x) *
          (mirror && ax > 0.88
            ? 0.87824 + (ax - 0.88) * 1.025
            : ax > 0.95
              ? 0.9481 + (ax - 0.95) * 0.54
              : ax * 0.998)
        tmp.y = (tmp.y + 0.72) * (1.611 / 1.648)
        tmp.z =
          tmp.z < -1.48
            ? -2.398 + ((tmp.z + 2.391) * 0.895) / 0.911
            : tmp.z > 1.423
              ? 1.387 + ((tmp.z - 1.423) * 1.011) / 0.968
              : -1.503 + ((tmp.z + 1.48) * 2.89) / 2.903
      }
      pos.setXYZ(k, tmp.x, tmp.y, tmp.z)
      tmp.fromBufferAttribute(n, k).applyMatrix3(m).normalize()
      nor.setXYZ(k, tmp.x, tmp.y, tmp.z)
    }
    const buckets = new Map()
    split(pos, g.index.array).forEach((arr, j) => {
      const b = new T.Box3()
      for (const k of arr) b.expandByPoint(tmp.fromBufferAttribute(pos, k))
      const result = identify(i, j, b.getCenter(tmp))
      if (!result) return
      const [id, mat] = result,
        key = id + mat.uuid + (id.startsWith('aero') ? j : '')
      if (!buckets.has(key)) buckets.set(key, { id, mat, idx: [], j })
      const idx = buckets.get(key).idx
      for (const k of arr) idx.push(k)
    })
    for (const { id, mat, idx, j } of buckets.values()) {
      if (['seatL', 'seatR', 'bench', 'console', 'dash', 'wheel', 'wipers'].includes(id)) continue
      const geo = new T.BufferGeometry(),
        p = [],
        normal = [],
        indices = [],
        remap = new Map()
      for (const k of idx) {
        if (!remap.has(k)) {
          remap.set(k, remap.size)
          p.push(pos.getX(k), pos.getY(k), pos.getZ(k))
          normal.push(nor.getX(k), nor.getY(k), nor.getZ(k))
        }
        indices.push(remap.get(k))
      }
      geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      geo.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
      geo.setIndex(indices)
      const arch = /^(fender|quarter|rear$|bumper|rlDoor)/.test(id)
      const curve = i >= 54 ? 'wheel' : arch ? 'arch' : null
      // The tail reflectors already have thousands of tiny individual
      // prisms. Keep those intact and spend subdivisions on the silhouette.
      let levels = 1
      if (i >= 54) levels = /^(rim|aero)/.test(id) ? 2 : 1
      else if (id === 'tail' && idx.length > 12000) levels = 0
      else if (arch && (mat === paint || mat === black)) levels = idx.length > 6800 ? 2 : 3
      else if (
        mat === paint ||
        mat === glass ||
        mat === roof ||
        mat === lens ||
        /^(bar|lamp|corner|spoiler)/.test(id)
      )
        levels = 2
      // Limit reflection smoothing across the machined edges of the spokes.
      const blank = /^(rim|aero)/.test(id)
        ? mergeVertices(toCreasedNormals(geo, Math.PI * 0.21), 0.000001)
        : geo
      const mesh = new T.Mesh(
        levels ? refine(blank, levels, i >= 54 ? 0.35 : mat === paint ? 0.68 : 0.81, curve) : geo,
        mat,
      )
      if (id.startsWith('aero')) {
        mesh.userData.insert = j < 12 ? 'Large' : 'Small'
        mesh.geometry = insertClips(mesh.geometry, j < 12, id.slice(-2))
      }
      parts.get(id).group.add(mesh)
    }
  })
  fascias(parts)
  cabin(parts)
  wheels(parts)
  glazing(parts)
  wipers(parts)
  for (const m of parts.get('frame').group.children) {
    m.userData.section = {
      name: 'Centre pillar trim',
      delta: [0, 0.282, 0],
      description:
        'The glossy outer panels sit between the frameless windows. The side-facing cameras look through the upper section.',
    }
  }
  mechanics(part, parts)
  // Keep the enlarged carrier hardware inside the door study. Letting
  // it protrude through the exterior would spoil the assembled surface.
  for (const p of parts.values())
    if (p.id.includes('Door')) {
      p.internals = p.group.children.filter((m) => m.userData.section.name !== 'Door shell & trim')
      for (const m of p.internals) {
        p.group.remove(m)
        m.userData.mat = m.material
      }
    }
  for (const p of parts.values()) p.delta.y *= 0.81
  for (const p of parts.values()) {
    p.box = new T.Box3().setFromObject(p.group, true)
    p.center = p.box.getCenter(new vec())
    p.group.traverse((o) => {
      if (o.isMesh) {
        o.userData.part = p
        o.userData.mat = o.material
        o.castShadow = !o.material.transparent
        o.receiveShadow = true
      }
    })
    if (p.box.isEmpty() || p.links.some((k) => !parts.has(k))) throw Error('Invalid part ' + p.id)
  }
  planTravel(parts)
}
