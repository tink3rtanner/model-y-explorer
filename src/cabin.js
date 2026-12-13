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
  return finish(carbon ? 0x363940 : 0x393c43, carbon ? 0.44 : 0.015, carbon ? 0.24 : 0.59, {
    map,
    bumpMap: map,
    bumpScale: 0.0004,
  })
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
    parts.get(id).group.clear()
  }
  function section(name, delta, description, material) {
    flush()
    tag = { name, delta: delta.map((x) => x * 0.001), description, material }
  }
  function put(mat, g, x = 0, y = 0, z = 0) {
    g.translate(x, y, z).scale(0.001, 0.001, 0.001)
    if (!mat.map) g.deleteAttribute('uv')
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
    const shape = profile(rows),
      start = rows[0][0],
      end = rows.at(-1)[0]
    const power = (t) => Math.sign(t) * Math.abs(t) ** 0.61
    function point(u, v) {
      const z = start + v * (end - start),
        [a, b, c, d] = shape(z)
      const lateral = x + a + b * power(Math.cos(u * tau))
      const depth = c + d * power(Math.sin(u * tau))
      return horizontal ? [lateral, depth, z] : [lateral, z, depth]
    }
    const g = patch(72, 54, point)
    if (m.map) planar(g, horizontal ? 'z' : 'y', 4.7)
    put(m, g)
    if (welt)
      for (const u of horizontal ? [0.111, 0.389] : [0.607, 0.893]) {
        const pts = Array.from({ length: 31 }, (_, i) => point(u, 0.067 + (0.868 * i) / 30))
        line(seam, 1.19, pts, 40)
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
    section('Slide rails', [0, -246, 0], 'Two tracks carry the seat on the floor crossmembers.', 'Fe')
    for (const s of sides) {
      const a = x + s * 212
      box(frame, a, 451, -141, 42, 21, 677, 4)
      box(black, a, 463, -141, 14, 4, 625, 1)
      box(polymer, a, 478, -138, 35, 26, 490)
      for (const z of [-437, 141]) rod(alloy, 9, [a, 455, z], [a, 469, z], 6)
    }
    section(
      'Power base',
      [0, -90, 0],
      'The lift links span the tracks and cushion pan. The side switches adjust the seat.',
    )
    box(polymer, x, 546, -190, 498, 72, 440, 29)
    for (const s of sides) {
      for (const k of [-300, 9]) rod(frame, 17, [x + s * 208, 484, k], [x + s * 208, 552, k + 73])
      box(polymer, x + s * 244, 564, -162, 44, 92, 466, 20)
    }
    box(frame, x + side * 269, 560, -247, 11, 19, 76, 6)
    box(frame, x + side * 269, 574, -179, 12, 52, 18, 5, 0.29)
    rod(black, 18, [x - side * 263, 519, 52], [x - side * 275, 688, -44])
    box(polymer, x - side * 273, 680, -48, 37, 61, 56, 7, 0.38)
    box(red, x - side * 273, 708, -36, 27, 8, 33, 2, 0.38)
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
        [-523, 0, 159, 630, 65],
        [-470, 0, 153, 633, 64],
        [-439, 0, 138, 630, 50],
        [-428, 0, 0, 630, 0],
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
    section(
      'Head restraint',
      [0, 282, 86],
      'Two stems locate the head restraint above the shoulder padding.',
    )
    head(x, 1288, 194, 121, 0.07)
  }
  part('bench')
  section(
    'Rear cushion',
    [0, -184, -86],
    'A common base spans the second row above the power electronics bay.',
  )
  box(polymer, 0, 571, 716, 1278, 153, 507, 57)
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
        [945, 0, 193, 660, 45],
        [969, 0, 0, 668, 0],
      ],
      true,
      true,
    )
  }
  for (const s of [-1, 0, 1]) {
    const x = s * 445,
      w = s === 0 ? 203 : 222
    section(
      ['Left seatback', 'Centre seatback', 'Right seatback'][s + 1],
      [s * 179, 94, s ? 30 : 264],
      'The split seatbacks sit behind the shared lower cushion.',
    )
    pad(
      leather,
      x,
      [
        [638, 0, 0, 899, 0],
        [696, 0, w, 900, 87],
        [1011, 0, w, 1018, 82],
        [1175, 0, w - 7, 1088, 75],
        [1210, 0, w - 37, 1109, 52],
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
    section(
      ['Left head restraint', 'Centre head restraint', 'Right head restraint'][s + 1],
      [s * 185, 345, 86],
      'The restraint mounts to the seatback through two guides.',
    )
    head(x, s ? 1267 : 1214, s ? 1106 : 1088, 112, 0.025)
  }
  part('dash')
  section(
    'Dashboard carrier',
    [0, 0, -154],
    'The upper pad spans the cowl. The passenger storage compartment sits beneath.',
  )
  box(polymer, 0, 978, -921, 1485, 123, 398, 52)
  box(leather, 0, 1042, -921, 1496, 59, 399, 24)
  box(polymer, 387, 851, -863, 646, 184, 229, 40)
  box(leather, 387, 854, -745, 593, 121, 17, 8)
  section(
    'Vent & carbon trim',
    [0, 90, 43],
    'The wide vent runs below the upper pad. A thin light guide separates the trim surfaces.',
  )
  for (const [m, y, z, h] of [
    [black, 985, -719, 58],
    [carbon, 950, -706, 48],
    [led, 978, -703, 3],
    [frame, 924, -705, 4],
  ]) {
    const g = patch(64, 5, (u, v) => [(u - 0.5) * 1450, y + (v - 0.5) * h, z + 77 * (u - 0.5) ** 2])
    if (m.map) planar(g, 'y', 13)
    put(m, g)
  }
  section(
    'Front touchscreen',
    [0, 112, 302],
    'The centre display faces the front seats. The dark glass shows its footprint in the instrument panel.',
  )
  box(polymer, 0, 987, -661, 109, 69, 135, 16)
  box(piano, 0, 1001, -578, 369, 218, 21, 10, -0.21)
  box(display, 0, 1003, -566, 354, 199, 4, 2, -0.21)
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
  section('Storage tunnel', [0, -158, 0], 'The centre tunnel bridges the two front seats.')
  box(polymer, 0, 558, -243, 214, 354, 994, 46)
  box(leather, 0, 758, 26, 221, 107, 436, 43)
  box(frame, 0, 717, -454, 223, 33, 538, 13)
  section('Cupholder insert', [0, 158, 10], 'Two wells sit beneath a sliding console lid.')
  box(polymer, 0, 741, -311, 198, 21, 242, 9)
  for (const z of [-252, -366]) {
    rod(black, 47, [0, 748, z], [0, 754, z], 56)
    put(frame, new T.TorusGeometry(47, 2.6, 8, 56).rotateX(Math.PI / 2), 0, 755, z)
  }
  section('Charging tray', [0, 118, -147], 'The inclined tray holds two phones below the centre display.')
  box(black, 0, 774, -571, 209, 19, 235, 8, 0.32)
  for (const x of [-98, 0, 98]) box(polymer, x, 786, -568, 7, 12, 223, 3, 0.32)
  box(polymer, 0, 758, -462, 210, 25, 13, 6)
  section(
    'Rear display',
    [0, 75, 194],
    'An 8-inch screen and twin ventilation outlets face the second row.',
  )
  box(piano, 0, 679, 259, 199, 128, 23, 11, -0.29)
  box(display, 0, 683, 271, 177, 100, 4, 2, -0.29)
  box(black, 0, 567, 250, 161, 57, 11, 5)
  for (let k = -2; k <= 2; k++) box(frame, 0, 567 + k * 10, 257, 154, 2, 6, 1)
  part('wheel')
  section(
    'Steering column',
    [0, -135, -246],
    'The column meets the steering hub behind the centre pad.',
    'Fe',
  )
  rod(black, 54, [-396, 935, -805], [-396, 1044, -479])
  section('Rim & spokes', [0, 0, 0], 'The rim joins two horizontal spokes and the lower fork.')
  const rim = (t) => [-396 + 171 * Math.sin(t), 1043 + 164 * Math.cos(t), -474 - 50 * Math.cos(t)]
  line(
    leather,
    18,
    Array.from({ length: 65 }, (_, i) => rim((i * tau) / 64)),
    104,
  )
  for (const s of sides) {
    line(polymer, 20, [
      [-396 + s * 23, 1044, -472],
      [-396 + s * 96, 1049, -470],
      [-396 + s * 165, 1064, -480],
    ])
    line(frame, 9, [
      [-396 + s * 24, 1019, -453],
      [-396 + s * 33, 958, -435],
      [-396 + s * 14, 885, -423],
    ])
  }
  section('Scroll controls', [0, 96, 100], 'Knurled thumb wheels sit in the left and right spoke switches.')
  for (const s of sides) {
    const x = -396 + s * 115
    box(piano, x, 1051, -452, 58, 49, 14, 6, -0.26)
    rod(alloy, 8, [x - 10, 1052, -443], [x + 10, 1052, -443])
    for (let i = -2; i <= 2; i++) rod(polymer, 8.25, [x + i * 3, 1052, -443], [x + i * 3 + 1, 1052, -443])
  }
  section('Centre pad', [0, 21, 222], 'The centre pad covers the steering wheel hub.')
  box(leather, -396, 1043, -448, 181, 134, 82, 38, -0.28)
  flush()
  for (const mesh of parts.get('spoiler').group.children) {
    mesh.material = carbon
    planar(mesh.geometry, 'z', 0.012)
  }
}
