import { transmission } from './gears.js'
import { buildLattice } from './materials.js'
import { sectionModel, hasSections } from './sections.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { buildMotor, buildBrake } from './driveline.js'

const tau = Math.PI * 2
const vec = (...p) => new T.Vector3(...p)
export function detailFor(id, parts) {
  const part = parts.get(/^[fr]g[lr]$/.test(id) ? id[0] + 'lDoor' + id[2] : id)
  if (/^(rim|cap|aero|tyre)/.test(id) || hasSections(part))
    return { type: 'sections', label: 'Explore components', part, parts }
  if (/^(front|rear)Gear$/.test(id))
    return { type: 'gear', front: id === 'frontGear', label: 'Explore working gearbox' }
  if (id === 'pack') return { type: 'pack', label: 'Explore battery cells' }
  if (/^(front|rear)Motor$/.test(id))
    return { type: 'motor', front: id === 'frontMotor', label: 'Explore motor internals' }
  if (/^(cal|pads|rotor|hub)[fr][lr]$/.test(id))
    return {
      type: 'brake',
      right: id.endsWith('r'),
      front: id.at(-2) === 'f',
      label: 'Explore brake assembly',
    }
}

// All sketches use mm, normalised once per level to keep the depth buffer
// and orbit controls precise from the pack down to the electrode coatings.
export function buildDetail(config) {
  if (config.type === 'sections') return sectionModel(config)
  const { type } = config,
    root = new T.Group(),
    items = new Map()
  const scale = {
    pack: 0.00165,
    module: 0.002,
    group: 0.011,
    cell: 0.034,
    roll: 0.041,
    motor: 0.005,
    rotor: 0.009,
    brake: 0.007,
    gear: 0.007,
    lattice: 1.7,
  }[type]
  const palette = {
    silver: [0xd1dbe3, 0.83, 0.27],
    steel: [0x69798d, 0.76, 0.34],
    graphite: [0x303844, 0.42, 0.42],
    black: [0x171c24, 0.15, 0.53],
    blue: [0x327bb4, 0.38, 0.32],
    cyan: [0x83caeb, 0.43, 0.32],
    white: [0xf2eee2, 0.12, 0.45],
    amber: [0xf8a533, 0.38, 0.26],
    copper: [0xcb632c, 0.82, 0.245],
    gold: [0xffa557, 0.78, 0.225],
    teal: [0x147672, 0.32, 0.38],
    red: [0xbf1829, 0.43, 0.24],
    nickel: [0xb7b7ac, 0.8, 0.305],
    paint: [0x91a5bc, 0.64, 0.29],
    charcoal: [0x454a55, 0.3, 0.48],
  }
  const mats = new Map(),
    geometry = new Set()
  let current,
    batch = new Map()
  function material(name) {
    if (!mats.has(name)) {
      const [color, metalness, roughness] = palette[name]
      mats.set(name, new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide }))
    }
    return mats.get(name)
  }
  function mount(mesh, shadow = true) {
    geometry.add(mesh.geometry)
    mesh.castShadow = shadow
    mesh.receiveShadow = shadow
    mesh.userData.item = current
    current.group.add(mesh)
    return mesh
  }
  function flush() {
    for (const [mat, gs] of batch) {
      const merged = mergeGeometries(gs)
      if (['motor', 'rotor', 'brake', 'gear'].includes(type)) merged.rotateZ(-Math.PI / 2)
      mount(new T.Mesh(merged, material(mat)), !['cell', 'roll'].includes(type))
    }
    batch.clear()
  }
  function item(id, name, coords, description, next = null) {
    flush()
    const group = new T.Group()
    group.scale.setScalar(scale)
    root.add(group)
    current = { id, name, description, group, next, delta: vec(...coords).multiplyScalar(scale) }
    items.set(id, current)
    return current
  }
  function add(m, g, x = 0, y = 0, z = 0) {
    if (!batch.has(m)) batch.set(m, [])
    g.translate(x, y, z)
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    batch.get(m).push(g)
  }
  function instances(m, g, points, shadow = false) {
    const mesh = new T.InstancedMesh(g, material(m), points.length)
    const matrix = new T.Matrix4()
    points.forEach(([x, y, z], i) => mesh.setMatrixAt(i, matrix.makeTranslation(x, y, z)))
    return mount(mesh, shadow)
  }
  function box(m, x, y, z, w, h, d, r = 0) {
    add(m, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), x, y, z)
  }
  function cyl(m, x, y, z, r, h, n = 112) {
    add(m, new T.CylinderGeometry(r, r, h, n), x, y, z)
  }
  function tor(m, x, y, z, r, d) {
    add(m, new T.TorusGeometry(r, d, 20, 144).rotateX(Math.PI / 2), x, y, z)
  }
  function ring(m, x, y, z, outer, inner, h, a = 0, arc = tau, n = 144) {
    const pts = [
      [outer, -h / 2],
      [outer, h / 2],
      [inner, h / 2],
      [inner, -h / 2],
      [outer, -h / 2],
    ]
    add(
      m,
      new T.LatheGeometry(
        pts.map((p) => new T.Vector2(...p)),
        n,
        a,
        arc,
      ),
      x,
      y,
      z,
    )
  }
  function tube(m, r, pts, steps = 24) {
    add(
      m,
      new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => vec(...p))), Math.max(44, steps), r, 16),
    )
  }
  const kit = { item, add, box, cyl, ring, tor, tube, instances }
  const spec =
    type === 'gear'
      ? transmission(kit, config)
      : type === 'lattice'
        ? buildLattice(kit, config)
        : type === 'motor' || type === 'rotor'
          ? buildMotor(kit, config)
          : type === 'brake'
            ? buildBrake(kit, config)
            : buildBattery(kit, config)
  flush()
  // Build on the left axle and mirror the hub axis on the right.
  if (type === 'brake' && config.right)
    for (const p of items.values()) {
      p.delta.x *= -1
      p.group.scale.x *= -1
    }
  spec.configure?.(scale)
  for (const p of items.values()) {
    const b = new T.Box3().setFromObject(p.group)
    p.support = []
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) p.support.push(vec(x, y, z))
  }
  return {
    ...spec,
    scale,
    config,
    root,
    items,
    dir: vec(...spec.dir).normalize(),
    arrange(t) {
      for (const p of items.values()) {
        p.group.position.copy(p.delta).multiplyScalar(t)
        if (p.id === 'neighbours' && p.group.visible)
          p.group.children[0].visible =
            t < 0.01 || [...items.values()].every((q) => q === p || !q.group.visible)
      }
      root.updateMatrixWorld()
    },
    dispose() {
      root.removeFromParent()
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
      geometry.forEach((g) => g.dispose())
      mats.forEach((m) => m.dispose())
    },
  }
}

// A spatial reconstruction. The series boundaries are visual indices, not
// a wiring diagram. Rows are paired around seven longitudinal cooling strips.
export function layoutCells(mod) {
  const outer = mod === 1 || mod === 4
  const coords = []
  for (let row = 0; row < 14; row++) {
    const count = outer ? (row < 8 ? 76 : 75) : row < 2 ? 83 : 82
    for (let j = 0; j < count; j++)
      coords.push([
        (Math.floor(row / 2) - 3) * 43.6 + (row % 2 ? 12 : -12),
        0,
        (j - (outer ? 37.75 : 41.25)) * 22 + (row % 2) * 11,
      ])
  }
  return coords.sort((a, b) => a[2] - b[2] || a[0] - b[0])
}
function buildBattery(
  { item, add, box, cyl, ring, tor, tube, instances },
  { type, mod = 1, bank = 1, cell = 1 },
) {
  const sides = [-1, 1]
  const modules = [23, 25, 25, 23],
    n = modules[mod - 1]
  const refs = ['teardown', 'module']
  const num = (k) => String(k).padStart(2, '0')
  function blocks(coords, colour = 'blue') {
    const detail = type === 'group',
      seg = detail ? 80 : type === 'module' ? 32 : 20
    instances(colour, new T.CylinderGeometry(10.5, 10.5, 69, seg), coords)
    instances('silver', new T.CylinderGeometry(9.7, 9.7, 1, seg).translate(0, 34.7, 0), coords)
    if (type !== 'pack') {
      instances('black', new T.CylinderGeometry(7.4, 7.4, 0.45, seg).translate(0, 35.25, 0), coords)
      instances('nickel', new T.CylinderGeometry(5.5, 5.5, 0.5, seg).translate(0, 35.55, 0), coords)
    }
    if (detail) {
      for (const y of [-34, 32.8])
        instances(
          'silver',
          new T.TorusGeometry(10, 0.51, 6, 40).rotateX(Math.PI / 2).translate(0, y, 0),
          coords,
        )
      instances('steel', new T.CylinderGeometry(9.8, 9.8, 0.5, 36).translate(0, -34.55, 0), coords)
      instances(
        'white',
        new T.TorusGeometry(8.2, 0.54, 8, 36).rotateX(Math.PI / 2).translate(0, 35.2, 0),
        coords,
      )
    }
  }
  if (type === 'pack') {
    modules.forEach((count, i) => {
      const x = (i - 1.5) * 336,
        z = i === 0 || i === 3 ? 73 : 0,
        l = count === 23 ? 1724 : 1876
      item(
        'm' + (i + 1),
        'Module ' + num(i + 1) + ' · ' + (count * 46).toLocaleString('en-US') + ' cells',
        [(i - 1.5) * 111, 0, 0],
        count + ' groups of 46 cells in parallel.',
        { type: 'module', mod: i + 1 },
      ).datum = vec(x, 0, z).multiplyScalar(0.001)
      const coords = layoutCells(i + 1).map(([a, y, b]) => [a + x, y, b + z])
      blocks(coords, i % 2 ? 'blue' : 'steel')
      box('black', x, -39, z, 322, 9, l, 4)
      for (const s of sides) {
        box('graphite', x + s * 157, -3, z, 8, 78, l, 3)
        box('silver', x, 1, z + s * (l / 2 - 9), 318, 87, 18, 4)
        for (let j = -3; j <= 3; j++) cyl('steel', x + j * 44, 46, z + s * (l / 2 - 9), 4, 4, 6)
        box('copper', x + 118 * s, 43, z + s * (l / 2 - 23), 46, 6, 50, 2)
      }
      for (let k = -3; k <= 3; k++) box('cyan', x + k * 43.6, -2, z, 2, 64, l - 32)
    })
    item(
      'lid',
      'Upper enclosure',
      [364, 810, 0],
      'The lid seals the cell bay. Power electronics above the rear end are shown in the car view.',
    )
    box('paint', 0, 58, 0, 1412, 14, 2124, 7)
    box('black', 0, 50, 0, 1407, 2, 2117, 1)
    for (const s of sides) {
      for (const x of [-619, -309, 0, 309, 619]) cyl('steel', x, 66, 1038 * s, 5.5, 5, 6)
      box('steel', 0, 66, 1014 * s, 1335, 3, 14, 1)
    }
    for (const s of sides) {
      for (let j = -5; j <= 5; j++) box('silver', 335 * s, 66, j * 174, 611, 10, 16, 5)
      box('graphite', s * 683, 65, 0, 11, 5, 2024)
      for (let j = 0; j < 22; j++) cyl('steel', s * 683, 70, -982 + j * 93, 6, 6, 6)
    }
    item(
      'tray',
      'Tray & rails',
      [-80, -563, 0],
      'The perimeter rails carry the modules and provide an interface with the side sills.',
    )
    box('graphite', 0, -53, 0, 1440, 18, 2130, 8)
    for (const s of sides) {
      box('steel', s * 705, -1, 0, 47, 104, 2130, 6)
      box('steel', 0, -1, s * 1042, 1385, 104, 46, 6)
      box('steel', s * 337, -3, 0, 9, 91, 2040, 3)
      for (let i = 0; i < 8; i++) {
        box('graphite', s * 741, -38, -972 + i * 278, 64, 19, 95, 8)
        ring('silver', s * 753, -26, -972 + i * 278, 13, 8, 8, 0, tau, 24)
      }
      box('amber', s * 305, -2, -1068, 86, 67, 72, 9)
      for (const [k, r, d, z] of [
        ['black', 24, 13, -1108],
        ['amber', 21, 43, -1131],
        ['black', 16, 2, -1153],
        ['copper', 8, 2, -1154],
      ]) {
        add(k, new T.CylinderGeometry(r, r, d, 40).rotateX(Math.PI / 2), s * 305, -2, z)
      }
      for (let j = 0; j < 5; j++)
        add('graphite', new T.TorusGeometry(20.7, 1.7, 6, 40), s * 305, -2, -1119 - j * 5.8)
      for (let j = 0; j < 20; j++) {
        box('graphite', s * 710, 50, -975 + j * 103, 22, 7, 51, 2)
        cyl('silver', s * 710, 54, -975 + j * 103, 6, 3, 18)
      }
      for (const k of sides) cyl('nickel', s * 305 + 20 * k, 32, -1068, 8, 5, 6)
    }
    box('steel', 0, -3, 0, 16, 91, 2040)
    return {
      dir: [-1, 0.48, -0.41],
      title: 'Battery pack',
      short: 'Pack',
      meta: '4 modules · 4,416 cells',
      text: 'Select a module to follow the cells inside. This earlier Model 3/Y pack is a teardown reference. The exact 2026 Performance layout is unverified.',
      refs,
      spread: 1,
    }
  }
  if (type === 'module') {
    const coords = layoutCells(mod),
      length = n === 23 ? 1724 : 1876
    for (let i = 0; i < n; i++) {
      const block = coords.slice(i * 46, i * 46 + 46)
      item(
        'g' + (i + 1),
        'Group ' + num(i + 1),
        [0, 0, (i - (n - 1) / 2) * 21],
        '46 cells connected in parallel.',
        { type: 'group', mod, bank: i + 1 },
      ).datum = vec(0, 0, (block[0][2] + block.at(-1)[2]) * 0.0005)
      blocks(block, i % 2 ? 'steel' : 'blue')
    }
    item(
      'channels',
      'Cooling ribbons',
      [0, -184, 0],
      'Seven thin channels pass between the cells. Coolant carries heat to the thermal circuit.',
    )
    for (let i = -3; i <= 3; i++) {
      const x = 43.6 * i
      box('cyan', x, 0, 0, 2.3, 57, length - 21, 1)
      for (const s of sides) {
        cyl('steel', x, 0, s * (length / 2 - 13), 6, 63, 16)
        box('silver', 0, 0, s * (length / 2 - 13), 285, 14, 10, 3)
      }
    }
    item(
      'flex',
      'Voltage sensing flex',
      [0, 213, 0],
      'A flexible circuit carries group voltage signals. Traces and contact positions are simplified.',
    )
    box('teal', 0, 43, 0, 37, 2, length - 25, 1)
    for (let j = -4; j <= 4; j++) box('gold', j * 3.6, 44.2, 0, 0.78, 0.5, length - 36)
    for (let i = 0; i < n; i++) {
      const z = ((i - (n - 1) / 2) * (length - 42)) / n
      for (const s of sides) {
        box('teal', s * 73, 43, z, 119, 1.5, 10)
        box('gold', s * 76, 44, z, 116, 0.7, 1.8)
        cyl('copper', s * 132, 44, z, 5, 1.6, 16)
      }
    }
    box('black', 0, 48, length / 2 - 10, 64, 19, 27, 4)
    item(
      'carrier',
      'Module carrier',
      [0, -337, 0],
      'Side members and end plates bound the cell rows. Potting and insulating sheets are omitted for visibility.',
    )
    box('graphite', 0, -41, 0, 321, 12, length, 6)
    for (const s of sides) {
      box('steel', s * 157, -2, 0, 8, 78, length, 3)
      box('silver', 0, 0, s * (length / 2 - 8), 318, 86, 16, 4)
      box('copper', s * 118, 44, s * (length / 2 - 21), 45, 7, 46, 3)
      for (let i = -3; i <= 3; i++) cyl('steel', i * 43.6, 44, s * (length / 2 - 8), 4, 4, 6)
    }
    return {
      title: 'Module ' + num(mod),
      short: 'M' + num(mod),
      dir: [-1, 1.32, -0.27],
      meta: n + ' groups · ' + (46 * n).toLocaleString('en-US') + ' cells',
      text: 'Pick a band of 46 cells. Alternating colours mark the series groups. The row pattern and group boundaries are illustrative.',
      refs,
      spread: 0.81,
    }
  }
  if (type === 'group') {
    const coords = layoutCells(mod).slice((bank - 1) * 46, bank * 46)
    const mid = (coords[0][2] + coords.at(-1)[2]) / 2
    coords.forEach(([x, y, z], i) => {
      const p = [[x, y, z - mid]]
      item('c' + (i + 1), 'Cell ' + num(i + 1), [x * 0.56, 0, (z - mid) * 1.04], '2170 cylindrical cell.', {
        type: 'cell',
        mod,
        bank,
        cell: i + 1,
      }).datum = vec(...p[0]).multiplyScalar(0.001)
      blocks(p)
    })
    item(
      'bus',
      'Collector & bond wires',
      [0, 81, 0],
      'Fine conductors join cell terminals to a common collector. This shows one side of the parallel circuit. The return path is omitted.',
    )
    for (const [x, , z] of coords) {
      tube(
        'gold',
        0.47,
        [
          [x, 35.7, z - mid],
          [x + 2, 40, z - mid],
          [x + 6, 41, z - mid],
          [x + 9, 39, z - mid],
        ],
        10,
      )
      box('copper', x + 9, 38.5, z - mid, 2.3, 1.3, 23, 0.5)
    }
    for (const x of new Set(coords.map((c) => c[0]))) {
      const max = Math.max(...coords.filter((c) => c[0] === x).map((c) => c[2] - mid))
      box('copper', x + 9, 38.5, (max + 48) / 2, 2.3, 1.3, 48 - max)
    }
    box('gold', 9, 38.6, 48, 289, 1.8, 7, 0.75)
    return {
      title: 'Parallel group ' + num(bank),
      short: 'G' + num(bank),
      dir: [-0.36, 0.74, -1],
      meta: '46 cells · 1 parallel group',
      text: 'Select any cylinder to see its cutaway. The 46 cells share a voltage. Group and cell numbers are local to this model.',
      refs: ['teardown'],
      spread: 0.79,
    }
  }
  if (type === 'cell') {
    item(
      'wind',
      'Wound electrodes',
      [16, 0, 0],
      'Two coated foils and separators wrap around a central opening.',
      { type: 'roll', mod, bank, cell },
    )
    // Wind a set of ruled spiral surfaces with exposed edges. A sector
    // cut through the stack reveals the radial order of the layers.
    const turns = 12,
      pitch = 0.69
    // Every turn closes on its two neighbours. The foils have separate
    // coatings on each face, matching the unwrapped eight-layer diagram.
    for (const [m, offset, height, gauge] of [
      ['white', 0, 61.6, 0.055],
      ['charcoal', 0.055, 60, 0.125],
      ['copper', 0.18, 61, 0.036],
      ['charcoal', 0.216, 60, 0.129],
      ['white', 0.345, 61.6, 0.055],
      ['graphite', 0.4, 60, 0.125],
      ['silver', 0.525, 61, 0.036],
      ['graphite', 0.561, 60, 0.129],
    ]) {
      const points = []
      for (let i = 0; i < turns * 80; i++) {
        if (i % 80 > 58) continue
        const point = (j, y, extra = 0) => {
          const a = (j * tau) / 80 + 4.51,
            r = 1.055 + (j * pitch) / 80 + offset + extra
          return [Math.sin(a) * r, y - 1, Math.cos(a) * r]
        }
        const t = height / 2,
          a = point(i, t),
          b = point(i + 1, t),
          c = point(i, -t),
          d = point(i + 1, -t)
        points.push(...a, ...b, ...c, ...b, ...d, ...c)
        if (i >= 80 * (turns - 1)) {
          points.push(
            ...point(i, t, gauge),
            ...point(i, -t, gauge),
            ...point(i + 1, t, gauge),
            ...point(i + 1, t, gauge),
            ...point(i, -t, gauge),
            ...point(i + 1, -t, gauge),
          )
        }
        if (i % 80 === 0 || i % 80 === 58) {
          const j = i + (i % 80 === 58 ? 1 : 0)
          const u = point(j, t),
            v = point(j, -t),
            w = point(j, -t, gauge),
            x = point(j, t, gauge)
          points.push(...u, ...v, ...x, ...v, ...w, ...x)
        }
        for (const y of [t, -t]) {
          const u = point(i, y),
            v = point(i + 1, y),
            w = point(i + 1, y, gauge),
            x = point(i, y, gauge)
          points.push(...u, ...v, ...x, ...v, ...w, ...x)
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      g.computeVertexNormals()
      add(m, g)
    }
    item(
      'can',
      'Steel can',
      [-17, 0, 0],
      'The conductive shell contains the electrolyte and connects to the negative electrode. A section is removed here.',
    )
    // Rolled bottom and beaded shoulder. Sweep both skins together so
    // sectioning the can exposes a continuous metal edge.
    const shell = [
      [9.96, -34.9],
      [10.31, -34.73],
      [10.49, -34.32],
      [10.5, -33.8],
      [10.5, 30.41],
      [10.4, 30.76],
      [10.08, 31.08],
      [10, 31.32],
      [10.1, 31.58],
      [10.46, 31.94],
      [10.5, 32.27],
      [10.5, 33.88],
      [10.31, 34.3],
      [10.05, 34.44],
      [9.6, 34.44],
    ]
    const skin = [
      ...shell,
      ...shell
        .slice()
        .reverse()
        .map(([r, y]) => [r - 0.24, y - 0.19]),
      shell[0],
    ]
    add(
      'silver',
      new T.LatheGeometry(
        skin.map((q) => new T.Vector2(...q)),
        144,
        4.51,
        tau * 0.71,
      ),
    )
    cyl('steel', 0, -34.85, 0, 10.45, 0.3, 112)
    for (const y of [-34.5, 31.5, 33.7])
      add(
        'nickel',
        new T.TorusGeometry(10.24, 0.32, 10, 96, tau * 0.71)
          .rotateZ(4.51 - Math.PI / 2)
          .rotateX(-Math.PI / 2),
        0,
        y,
        0,
      )
    item(
      'wrap',
      'Outer insulation',
      [-43, 0, 0],
      'An insulating sleeve around the side wall is shown in blue for clarity. Finish varies by supplier.',
    )
    ring('blue', 0, -0.6, 0, 10.59, 10.5, 67.8, 4.51, tau * 0.71, 128)
    item(
      'top',
      'Positive terminal',
      [0, 19, 0],
      'The top terminal is isolated from the can by a perimeter gasket.',
    )
    ring('silver', 0, 33.77, 0, 9.54, 3.7, 0.65)
    cyl('nickel', 0, 34.37, 0, 5.6, 1.26, 96)
    tor('silver', 0, 34.15, 0, 8.69, 0.38)
    for (let i = 0; i < 6; i++)
      add(
        'graphite',
        new RoundedBoxGeometry(2.75, 0.1, 0.68, 2, 0.05).translate(0, 34.1, 7).rotateY((i * tau) / 6),
      )
    item(
      'seal',
      'Insulating gasket',
      [0, 13, 0],
      'The annular polymer seal separates the positive cap from the negative shell.',
    )
    ring('white', 0, 33.17, 0, 10.18, 9.4, 2.8)
    tor('black', 0, 34, 0, 9.76, 0.42)
    item(
      'vent',
      'Vent disc',
      [0, 8, 0],
      'A thin formed disc beneath the terminal provides pressure relief. The cap design varies by cell.',
    )
    const ventProfile = [
      [0, 32.04],
      [4.2, 32.04],
      [5, 32.18],
      [5.65, 32.63],
      [6.52, 32.68],
      [7, 32.45],
      [7.5, 32.31],
      [9.34, 32.31],
      [9.34, 32.59],
      [7.56, 32.59],
      [7.05, 32.77],
      [6.51, 32.97],
      [5.6, 32.93],
      [4.88, 32.46],
      [4.2, 32.32],
      [0, 32.32],
    ]
    add(
      'silver',
      new T.LatheGeometry(
        ventProfile.map((q) => new T.Vector2(...q)),
        112,
      ),
    )
    for (let i = 0; i < 6; i++)
      add(
        'steel',
        new T.TorusGeometry(4.05, 0.058, 6, 21, 0.82).rotateZ((i * tau) / 6).rotateX(Math.PI / 2),
        0,
        32.32,
        0,
      )
    tor('steel', 0, 32.65, 0, 6.4, 0.16)
    item(
      'tabs',
      'Collector tabs',
      [0, 0, -12],
      'Metal tabs connect the foils to opposite ends of the cell.',
    )
    box('silver', 3, 29, 0, 3.1, 5, 0.19)
    box('silver', 1.5, 31.5, 0, 6, 0.19, 3.1)
    box('copper', -3, -31, 0, 3.1, 5, 0.19)
    box('copper', -1.5, -33.5, 0, 6, 0.19, 3.1)
    item(
      'washers',
      'End insulators',
      [0, -10, 0],
      'Dielectric rings keep the electrode edges away from the conductive ends of the enclosure.',
    )
    for (const y of [-32.45, 30.44]) ring('white', 0, y, 0, 9.82, 3.8, 0.47)
    return {
      title: 'Cell ' + num(cell),
      short: 'C' + num(cell),
      dir: [-0.23, 0.48, -1],
      meta: '2170 · nominal Ø21 × 70 mm',
      text: 'A representative cylindrical cell in section. The internal geometry is based on published 21700 scans. The supplier, winding count and cap design are unverified for this car.',
      refs: ['cell', 'roll'],
      spread: 0.92,
    }
  }
  const layers = [
    [
      'white',
      'Separator',
      'A porous film electrically isolates adjacent electrodes while letting lithium ions move through the electrolyte.',
    ],
    [
      'charcoal',
      'Negative coating',
      'The negative active material takes up lithium ions during charging. Coating covers both faces of the foil.',
    ],
    [
      'copper',
      'Copper foil',
      'The negative current collector carries electrons between the coating and the negative tab.',
    ],
    ['charcoal', 'Negative coating', 'This second coating faces the next separator.'],
    [
      'white',
      'Separator',
      'A second separator keeps the inner electrode faces apart as the stack rolls up.',
    ],
    [
      'graphite',
      'Positive coating',
      'The positive active material takes up lithium ions during discharge. Its exact chemistry varies.',
    ],
    [
      'silver',
      'Aluminium foil',
      'The positive current collector connects the coatings to the positive tab.',
    ],
    ['graphite', 'Positive coating', 'This outer coating faces a separator on the next turn.'],
  ]
  const thickness = [0.14, 0.39, 0.1, 0.39, 0.14, 0.37, 0.1, 0.37]
  layers.forEach(([m, name, desc], i) => {
    const z = thickness.slice(0, i).reduce((a, b) => a + b, 0) + thickness[i] / 2 - 1
    item('layer' + i, name, [0, (i - 3.5) * 5, (i - 3.5) * 12], desc)
    const curve = (g) => {
      const pos = g.attributes.position
      for (let j = 0; j < pos.count; j++) {
        const a = pos.getX(j) / 50,
          r = 50 + z + pos.getZ(j)
        pos.setXYZ(j, r * Math.sin(a), pos.getY(j), r * Math.cos(a) - 50)
      }
      g.computeVertexNormals()
      add(m, g)
    }
    curve(new T.BoxGeometry(54, i % 4 === 0 ? 53 : 50, thickness[i], 48))
    if (i === 2 || i === 6) {
      curve(new T.BoxGeometry(6, 10, 0.1, 8).translate(0, i === 2 ? -30 : 30, 0))
      for (const side of [-1, 1])
        for (let j = -2; j <= 2; j++)
          curve(
            new T.CylinderGeometry(0.19, 0.19, 0.025, 14)
              .rotateX(Math.PI / 2)
              .translate(j * 0.94, i === 2 ? -26 : 26, side * 0.052),
          )
    }
  })
  return {
    title: 'Electrode stack',
    short: 'Layers',
    dir: [-1, 0.48, -0.71],
    meta: '1 turn · 8 layers',
    text: 'One curved section of the winding. Select a layer to inspect its role. Thicknesses, curvature and colours are exaggerated for legibility.',
    refs: ['roll'],
    spread: 0.96,
  }
}
