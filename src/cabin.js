import { upholstery, topstitch, VentedTrim, limitPerforations } from './upholstery.js'
import { seatTracks, seatControls } from './seatHardware.js'
import { instruments, steering } from './instruments.js'
import { screenGlass } from './screens.js'
import { centreConsole, rearConsole } from './console.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { finish, profile, tau, vec, patch } from './surfaces.js'

function textile(carbon = false) {
  const n = 64,
    rgba = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = Math.floor(i / n),
      a = (x + y + 64) % 64,
      b = (x - y + 64) % 64
    const stripe = ((a >> 4) + (b >> 4)) % 4 < 2 ? a : b
    const v = carbon
      ? 148 + 32 * Math.cos(stripe * 1.57) + 46 * Math.sin((stripe % 16) * 0.196)
      : 255 - Math.max(0, 1 - ((x - 32) ** 2 + (y - 32) ** 2) / 125) * 212
    rgba.set([v, v, v, 255], 4 * i)
  }
  const map = new T.DataTexture(rgba, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const material = finish(carbon ? 0x363940 : 0x393c43, carbon ? 0.44 : 0.015, carbon ? 0.24 : 0.59, {
    map,
    bumpMap: map,
    bumpScale: 0.0004,
  })
  return carbon ? material : new VentedTrim().copy(material)
}
function planar(geo, axis, period) {
  const p = geo.attributes.position,
    uv = []
  for (let i = 0; i < p.count; i++)
    uv.push(p.getX(i) / period, (axis === 'z' ? p.getZ(i) : p.getY(i)) / period)
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return geo
}
export function cabin(parts) {
  const leather = finish(0x292c33, 0.02, 0.56),
    seam = finish(0x777a7e, 0.01, 0.65),
    perforated = textile(),
    carbon = textile(true)
  const polymer = finish(0x181a20, 0.09, 0.4),
    black = finish(0x08090c, 0.08, 0.39),
    piano = finish(0x13151b, 0.25, 0.17)
  const alloy = finish(0x999ea4, 0.72, 0.31),
    frame = finish(0x50565b, 0.59, 0.39),
    display = finish(0x0d1823, 0.36, 0.1)
  const red = finish(0xcf1d26, 0.1, 0.33),
    led = finish(0x86d6ff, 0.07, 0.16, { emissive: 0x3a8efc, emissiveIntensity: 0.77 })
  const sides = [-1, 1]
  let id, tag
  const batches = new Map()
  function flush() {
    if (!tag) return
    for (const [mat, gs] of batches) {
      const mesh = new T.Mesh(mergeGeometries(gs), mat)
      mesh.userData.section = tag
      parts.get(id).group.add(mesh)
    }
    batches.clear()
  }
  function part(key) {
    flush()
    tag = null
    id = key
    parts.get(id).source = 'schematic'
    parts.get(id).group.clear()
  }
  function section(name, delta, description, material) {
    flush()
    tag = { name, delta: delta.map((x) => x * 0.001), description, material }
  }
  function put(mat, g, x = 0, y = 0, z = 0) {
    g.translate(x, y, z).scale(0.001, 0.001, 0.001)
    if (!mat.map && !mat.emissiveMap) g.deleteAttribute('uv')
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
    if (!batches.has(mat)) batches.set(mat, [])
    batches.get(mat).push(g)
  }
  function box(m, x, y, z, w, h, d, r = 3, angle = 0) {
    const g = new RoundedBoxGeometry(w, h, d, r > 15 ? 5 : 2, r).rotateX(angle)
    if (m.map) planar(g, 'y', 0.012 * 1000)
    put(m, g, x, y, z)
  }
  function line(m, r, pts, n = 24) {
    put(m, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => vec(...p))), Math.max(36, n), r, 16))
  }
  function rod(m, r, p, q, n = 40) {
    const a = vec(...p),
      b = vec(...q),
      axis = b.clone().sub(a)
    const g = new T.CylinderGeometry(r, r, axis.length(), n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), axis.normalize()))
    put(m, g, ...a.lerp(b, 0.5).toArray())
  }
  // Sweep an upholstered superellipse through sections measured along the
  // backrest or squab. Rounded closing stations give a sewn return at each end.
  function pad(m, x, rows, horizontal = false, welt = false) {
    const { geometry: g, point } = upholstery(x, rows, horizontal)
    if (m.map) {
      planar(g, horizontal ? 'z' : 'y', 4.7)
      limitPerforations(g, horizontal)
    }
    put(m, g)
    if (welt)
      for (const u of horizontal ? [0.111, 0.389] : [0.607, 0.893]) {
        const pts = Array.from({ length: 61 }, (_, i) => point(u, 0.04 + (0.92 * i) / 60))
        line(polymer, 1.15, pts, 80)
        put(seam, topstitch(point, u + 0.007))
        put(seam, topstitch(point, u - 0.007))
      }
  }
  function head(x, y, z, w, tilt) {
    for (const s of sides) rod(alloy, 6, [x + s * 59, y - 153, z - 27], [x + s * 59, y - 48, z - 8])
    pad(
      leather,
      x,
      [
        [-98, 0, 0, -18, 0],
        [-93, 0, 0.8 * w, -15, 47],
        [-67, 0, w, -10, 73],
        [25, 0, w, 3, 75],
        [79, 0, 0.83 * w, 19, 56],
        [92, 0, 0.65 * w, 23, 33],
        [96, 0, 0, 23, 0],
      ].map(([k, a, b, c, d]) => [k + y, a, b, c + z + k * tilt, d]),
      false,
      true,
    )
  }
  for (const side of sides) {
    const x = side * 396
    part(side < 0 ? 'seatL' : 'seatR')
    seatTracks({ x, section, put, box, rod, frame, black, polymer, alloy })
    section(
      'Power base',
      [0, -90, 0],
      'The lift links span the tracks and cushion pan. The side switches adjust the seat.',
    )
    // Leave a well ahead of the pan for the actuator and slide guides.
    box(polymer, x, 553, -149, 478, 54, 347, 21)
    for (const s of sides) box(frame, x + s * 174, 545, -363, 36, 37, 119, 6)
    for (const s of sides) {
      for (const k of [-300, 9]) rod(frame, 17, [x + s * 208, 484, k], [x + s * 208, 552, k + 73])
      if (s !== side) box(polymer, x + s * 244, 564, -162, 44, 92, 466, 20)
    }
    rod(black, 18, [x - side * 263, 519, 52], [x - side * 275, 688, -44])
    box(polymer, x - side * 273, 680, -48, 37, 61, 56, 7, 0.38)
    box(red, x - side * 273, 708, -36, 27, 8, 33, 2, 0.38)
    seatControls({ side, x, section, put, box, rod, line, frame, black, polymer, alloy, piano })
    section(
      'Seat cushion',
      [0, 45, -105],
      'The perforated centre panel sits between raised lateral bolsters.',
    )
    pad(
      perforated,
      x,
      [
        [-441, 0, 0, 632, 0],
        [-431, 0, 147, 634, 49],
        [-394, 0, 180, 628, 71],
        [-230, 0, 180, 612, 66],
        [-71, 0, 166, 604, 60],
        [18, 0, 154, 611, 47],
        [38, 0, 0, 616, 0],
      ],
      true,
      true,
    )
    for (const s of sides)
      pad(
        leather,
        x,
        [
          [-530, 215, 0, 619, 0],
          [-487, 213, 48, 628, 63],
          [-384, 209, 64, 651, 87],
          [-215, 205, 66, 643, 92],
          [-34, 203, 63, 623, 75],
          [69, 202, 48, 599, 45],
          [91, 201, 0, 600, 0],
        ].map(([k, a, ...b]) => [k, a * s, ...b]),
        true,
        true,
      )
    section(
      'Thigh extension',
      [0, 55, -291],
      'The separate front edge extends forward to support the thighs.',
    )
    pad(
      perforated,
      x,
      [
        [-567, 0, 0, 627, 0],
        [-556, 0, 138, 627, 42],
        [-523, 0, 141, 630, 65],
        [-470, 0, 139, 633, 64],
        [-455, 0, 127, 630, 50],
        [-445, 0, 0, 630, 0],
      ],
      true,
      true,
    )
    section(
      'Back shell',
      [0, 0, 225],
      'The shell supports the side wings and curves around the back of the seat.',
    )
    pad(polymer, x, [
      [532, 0, 0, 89, 0],
      [581, 0, 208, 79, 48],
      [725, 0, 235, 94, 52],
      [970, 0, 217, 165, 53],
      [1125, 0, 222, 212, 48],
      [1208, 0, 136, 217, 35],
      [1221, 0, 0, 219, 0],
    ])
    section(
      'Lumbar & shoulder pads',
      [0, 90, -54],
      'Contoured centre upholstery bridges the lumbar and shoulder supports.',
    )
    pad(
      perforated,
      x,
      [
        [632, 0, 0, 15, 0],
        [666, 0, 152, 13, 46],
        [779, 0, 161, 20, 73],
        [926, 0, 156, 68, 71],
        [1051, 0, 174, 111, 62],
        [1164, 0, 137, 152, 64],
        [1210, 0, 112, 170, 49],
        [1228, 0, 0, 167, 0],
      ],
      false,
      true,
    )
    for (const s of sides) {
      section(
        s < 0 ? 'Left bolster' : 'Right bolster',
        [s * 177, 46, 34],
        'The raised wing supports the torso during cornering.',
      )
      pad(
        leather,
        x,
        [
          [583, 187, 0, 58, 0],
          [661, 195, 61, 27, 83],
          [792, 208, 65, -1, 119],
          [908, 209, 62, 33, 125],
          [1017, 211, 63, 72, 111],
          [1100, 204, 62, 108, 85],
          [1177, 157, 53, 146, 69],
          [1219, 103, 35, 168, 45],
          [1229, 92, 0, 169, 0],
        ].map(([k, a, ...b]) => [k, a * s, ...b]),
        false,
        true,
      )
    }
    section('Head restraint', [0, 282, 86], 'Two stems locate the head restraint above the shoulder padding.')
    head(x, 1288, 194, 121, 0.07)
  }
  part('bench')
  section(
    'Rear cushion',
    [0, -184, -86],
    'A common base spans the second row above the power electronics bay.',
  )
  // Tuck the pan inboard of the two rising cheeks of the rear casting.
  pad(
    polymer,
    0,
    [
      [464, 0, 0, 570, 0],
      [487, 0, 577, 570, 65],
      [555, 0, 638, 570, 75],
      [787, 0, 631, 570, 75],
      [850, 0, 590, 576, 68],
      [883, 0, 535, 580, 61],
      [898, 0, 409, 590, 55],
      [916, 0, 0, 599, 0],
    ],
    true,
  )
  for (const s of [-1, 0, 1]) {
    const x = s * 445
    pad(
      perforated,
      x,
      [
        [415, 0, 0, 672, 0],
        [444, 0, 185, 675, 70],
        [523, 0, 219, 677, 81],
        [808, 0, 217, 648, 64],
        [899, 0, 203, 667, 45],
        [940, 0, 183, 675, 33],
        [969, 0, 0, 668, 0],
      ],
      true,
      true,
    )
  }
  for (const s of [-1, 0, 1]) {
    const x = s * 445,
      w = s === 0 ? 203 : 207
    section(
      ['Left seatback', 'Centre seatback', 'Right seatback'][s + 1],
      [s * 179, 94, s ? 30 : 264],
      'The split seatbacks sit behind the shared lower cushion.',
    )
    if (!s) {
      // Recess the central backing between two padded hinge cheeks.
      box(polymer, 0, 968, 1013, 352, 446, 76, 27, 0.349)
      for (const sign of sides) {
        box(leather, sign * 194, 946, 913, 65, 482, 145, 24, 0.349)
        // Recessed returns bridge the shadow gap behind each split.
        box(polymer, sign * 225, 944, 986, 92, 469, 33, 15, 0.349)
      }
    } else {
      pad(
        leather,
        x,
        [
          [638, 0, 0, 899, 0],
          [696, 0, w, 900, 87],
          [934, 0, w, 986, 80],
          [1050, -s * 17, w - 17, 1031, 79],
          [1175, -s * 23, w - 25, 1088, 75],
          [1210, -s * 29, w - 45, 1109, 52],
          [1218, 0, 0, 1111, 0],
        ],
        false,
        true,
      )
      pad(perforated, x, [
        [697, 0, 0, 844, 0],
        [769, 0, w - 71, 834, 50],
        [982, 0, w - 63, 917, 57],
        [1120, 0, w - 58, 983, 49],
        [1174, 0, 0, 1037, 0],
      ])
    }
    section(
      ['Left head restraint', 'Centre head restraint', 'Right head restraint'][s + 1],
      [s * 185, 345, 86],
      'The restraint mounts to the seatback through two guides.',
    )
    head(x, s ? 1267 : 1214, s ? 1106 : 1088, 112, 0.025)
  }
  section(
    'Rear restraints',
    [0, 104, -161],
    'The webbing returns over each outer shoulder. Inboard buckles emerge at the cushion split. Routing is illustrative.',
  )
  for (const s of sides) {
    const belt = profile([
      [0, 562, 672, 800],
      [0.18, 552, 772, 781],
      [0.45, 543, 969, 851],
      [0.78, 532, 1177, 943],
      [0.91, 530, 1220, 1038],
      [1, 529, 1186, 1174],
    ])
    put(
      black,
      patch(8, 60, (u, v) => {
        const [x, y, z] = belt(v)
        return [s * (x + (u - 0.5) * 45), y, z - 2 * Math.sin(Math.PI * u)]
      }),
    )
    box(frame, s * 549, 869, 811, 56, 36, 6, 3, -0.37)
    box(black, s * 549, 870, 806, 44, 18, 5, 2, -0.37)
    box(polymer, s * 222, 697, 775, 35, 75, 52, 10, -0.18)
    box(red, s * 222, 733, 767, 26, 9, 32, 4, -0.18)
    for (const x of [321, 567]) {
      box(black, x * s, 721, 772, 49, 27, 32, 9)
      box(frame, x * s, 723, 757, 31, 8, 7, 3)
    }
    for (const k of [-1, 1])
      line(seam, 0.88, [
        [s * 445 + k * 128, 769, 803],
        [s * 445 + k * 125, 884, 833],
        [s * 445 + k * 127, 1047, 904],
        [s * 445 + k * 109, 1118, 942],
      ])
  }
  section(
    'Folding centre armrest',
    [0, 57, -343],
    'The console folds down from the centre seatback to expose two lined cupholders. The hinge location and recess depths are estimated.',
  )
  rearConsole({ put, leather, polymer, frame, black, seam })
  part('dash')
  const tools = {
    section,
    put,
    box,
    line,
    rod,
    leather,
    black,
    polymer,
    alloy,
    frame,
    carbon,
    led,
    planar,
    piano,
    seam,
  }
  instruments(tools)
  section(
    'Front touchscreen',
    [0, 112, 302],
    'The centre display faces the front seats. The navigation and car graphics are an illustrative interface.',
  )
  box(polymer, 0, 982, -679, 104, 59, 153, 14)
  for (const x of [-37, 37]) rod(frame, 15, [x, 998, -629], [x, 998, -583])
  box(frame, 0, 1001, -581, 372, 220, 14, 7, -0.21)
  box(piano, 0, 1001, -578, 369, 218, 21, 10, -0.21)
  put(screenGlass(false), new T.PlaneGeometry(354, 199).rotateX(-0.21), 0, 1004, -565)
  section(
    'Alloy pedals',
    [-170, -150, 100],
    'Rubber strips interrupt the metal contact faces on the brake and accelerator.',
    'Al',
  )
  for (const [x, w, h] of [
    [-436, 104, 72],
    [-300, 51, 119],
  ]) {
    rod(black, 11, [x, 692, -910], [x, 529, -866])
    box(alloy, x, 523, -851, w, h, 15, 7, -0.35)
    for (let j = -Math.floor(h / 26); j <= Math.floor(h / 26); j++)
      box(black, x, 526 + j * 11, -843 - j * 4, w - 13, 4, 4, 2, -0.35)
  }
  part('console')
  centreConsole({
    section,
    put,
    box,
    line,
    rod,
    pad,
    leather,
    seam,
    polymer,
    black,
    piano,
    alloy,
    frame,
    display: screenGlass(true),
  })
  part('wheel')
  steering(tools)
  flush()
  for (const mesh of parts.get('spoiler').group.children) {
    mesh.material = carbon
    planar(mesh.geometry, 'z', 0.012)
  }
}
