import * as T from 'three'
import { patch, profile, tau, finish } from './surfaces.js'

// All cabin stations in mm. The two storage volumes are hollow right
// through their lips. Top skins are cut before extrusion, not painted holes.
export function centreConsole({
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
  display,
}) {
  const sides = [-1, 1]
  const graphite = finish(0x494d53, 0.52, 0.34)
  const felt = finish(0x26282c, 0.01, 0.95)
  const perimeter = (x, z, w, d, r) => {
    const a = w / 2 - r,
      b = d / 2 - r
    const path = new T.Shape()
    for (const [j, s, t] of [
      [0, 1, 1],
      [1, -1, 1],
      [2, -1, -1],
      [3, 1, -1],
    ])
      path.absarc(x + s * a, z + t * b, r, (j * Math.PI) / 2, ((j + 1) * Math.PI) / 2, false)
    path.closePath()
    return path
  }
  const slab = (mat, path, y, depth, bevel = 1) => {
    put(
      mat,
      new T.ExtrudeGeometry(path, {
        depth,
        bevelEnabled: bevel > 0,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 3,
        curveSegments: 16,
      }).rotateX(Math.PI / 2),
      0,
      y,
      0,
    )
  }
  const bin = (z, w, d, top, bottom) => {
    const rim = perimeter(0, z, w, d, 18)
    rim.holes.push(perimeter(0, z, w - 9, d - 9, 14))
    slab(polymer, rim, top, top - bottom)
    slab(felt, perimeter(0, z, w - 8, d - 8, 14), bottom + 3, 6)
    // Anti-slip detail on the removable floor liner.
    for (let j = -4; j <= 4; j++) box(black, j * 15, bottom + 3.9, z, 2, 1.3, d - 45, 0.6)
  }
  section(
    'Console carrier',
    [0, -215, 0],
    'Two side cheeks surround the bins. The lower rail rises over the seat crossmembers and tapers into the footwells.',
  )
  const station = profile([
    [-727, 88, 481, 817],
    [-679, 103, 458, 811],
    [-546, 98, 439, 737],
    [-474, 96, 438, 699],
    [-400, 94, 437, 699],
    [-170, 94, 437, 701],
    [-96, 94, 437, 731],
    [120, 94, 437, 742],
    [206, 95, 440, 734],
    [252, 87, 460, 677],
  ])
  for (const s of sides) {
    const wall = (u, v) => {
      const z = -727 + 979 * u,
        [w, b, t] = station(z)
      const shape = profile([
        [0, -13, 0],
        [0.07, -4, 0.014],
        [0.3, 0, 0.2],
        [0.7, -2, 0.72],
        [0.91, 0, 0.951],
        [1, -3, 1],
      ])
      const [dx, q] = shape(v)
      return [s * (w + dx), b + (t - b) * q, z]
    }
    put(polymer, patch(100, 18, wall))
    for (const v of [0.21, 0.85, 0.985]) {
      const points = Array.from({ length: 60 }, (_, i) => wall(i / 59, v))
      line(v === 0.985 ? alloy : v === 0.85 ? frame : black, v === 0.85 ? 3 : 1.65, points, 96)
    }
    for (const end of [0, 1])
      put(
        polymer,
        patch(6, 18, (u, v) => {
          const [x, y, z] = wall(end, v)
          return [u * x, y, z]
        }),
      )
  }
  slab(black, perimeter(0, -223, 166, 896, 22), 453, 15)
  section(
    'Front storage bin',
    [0, 50, -160],
    'A sliding lid opens toward the dashboard. The recessed floor and rounded corners leave a usable pocket ahead of the cup holders.',
  )
  bin(-360, 176, 206, 688, 484)
  section(
    'Sliding cover',
    [0, 207, -63],
    'A raised pull spans the trailing edge. The lid retracts toward the charging pads.',
  )
  slab(graphite, perimeter(0, -360, 174, 204, 9), 702, 9)
  box(alloy, 0, 704, -264, 152, 5, 6, 2.4)
  for (const s of sides) box(piano, s * 89, 697, -379, 4, 8, 244, 2)
  section(
    'Cupholder cassette',
    [0, 246, 44],
    'Two tapered wells have compliant grips, removable floor liners and a sliding cover recess. The clip and spring profiles are illustrative.',
  )
  const trim = perimeter(0, -185, 180, 137, 13)
  for (const x of [-43, 43]) {
    const opening = new T.Path()
    opening.absarc(x, -183, 39, 0, tau, true)
    trim.holes.push(opening)
    const points = [
      [0, 608],
      [33, 608],
      [35, 610],
      [38, 684],
      [39, 692],
      [40, 696],
      [41, 696],
      [42, 693],
      [40, 609],
      [36, 602],
      [0, 602],
    ]
    put(
      black,
      new T.LatheGeometry(
        points.map(([a, b]) => new T.Vector2(a, b)),
        96,
      ),
      x,
      0,
      -183,
    )
    for (const [r, y, m] of [
      [40.2, 699, frame],
      [34, 610, polymer],
      [26, 609, polymer],
      [17, 609, polymer],
    ])
      put(m, new T.TorusGeometry(r, 1.3, 12, 80).rotateX(Math.PI / 2), x, y, -183)
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3
      put(
        polymer,
        patch(16, 10, (u, v) => {
          const t = a + (u - 0.5) * 0.64,
            r = 37 - 6 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)
          return [x + r * Math.cos(t), 645 + 37 * v, -183 + r * Math.sin(t)]
        }),
      )
    }
  }
  slab(graphite, trim, 698, 8, 0.7)
  box(alloy, 0, 700, -244, 143, 3, 4, 1.3)
  section(
    'Wireless charging cradle',
    [0, 164, -255],
    'Two inclined pads support Qi charging. A centre divider and a raised lower stop keep the phones separated.',
  )
  const incline = 0.485
  const tray = (m, x, y, z, w, h, d, r) =>
    box(
      m,
      x,
      760 + y * Math.cos(incline) - z * Math.sin(incline),
      -604 + y * Math.sin(incline) + z * Math.cos(incline),
      w,
      h,
      d,
      r,
      incline,
    )
  tray(polymer, 0, 0, 0, 206, 24, 248, 12)
  for (const s of sides) {
    tray(felt, s * 49, 12, 0, 91, 5, 225, 2.4)
    tray(frame, s * 99, 15, 0, 4, 8, 228, 2)
    for (let j = -3; j <= 3; j++) tray(black, s * 49 + j * 10, 15, 91, 5, 1.3, 12, 0.6)
  }
  tray(black, 0, 16, 0, 5, 9, 221, 2)
  tray(polymer, 0, 22, 112, 197, 22, 14, 6)
  tray(alloy, 0, 31, 110, 181, 2, 3, 0.9)
  section(
    'Armrest bin',
    [0, -56, 191],
    'The main compartment sits behind the cupholders. The upper rim carries a latch receiver and hinge bosses.',
  )
  bin(49, 177, 310, 734, 491)
  for (const x of [-65, 65]) rod(frame, 9, [x - 14, 740, 192], [x + 14, 740, 192])
  box(piano, 0, 731, -106, 46, 13, 10, 4)
  section(
    'Padded armrest',
    [0, 275, 178],
    'The front release lifts the stitched armrest about a transverse hinge at its rear edge. The hinge position is estimated.',
  )
  slab(polymer, perimeter(0, 51, 182, 311, 26), 749, 11)
  pad(
    leather,
    0,
    [
      [-114, 0, 0, 767, 0],
      [-109, 0, 68, 768, 18],
      [-88, 0, 93, 771, 28],
      [-31, 0, 97, 776, 33],
      [127, 0, 97, 782, 34],
      [184, 0, 92, 780, 31],
      [211, 0, 68, 779, 18],
      [218, 0, 0, 779, 0],
    ],
    true,
    true,
  )
  box(frame, 0, 748, -107, 66, 9, 14, 4)
  for (const s of sides)
    for (let i = 0; i < 35; i++) {
      const z = -75 + i * 7.4
      const y = 776 + 7 * Math.sin((z + 57) * 0.008)
      box(seam, s * 96.5, y, z, 0.8, 1, 4.4, 0.38)
    }
  section(
    'Rear touchscreen',
    [0, 105, 263],
    'An eight-inch display faces the second row. The climate screen is an illustrative interface.',
  )
  box(polymer, 0, 664, 247, 201, 140, 32, 15, -0.29)
  box(frame, 0, 667, 263, 198, 129, 7, 3.4, -0.29)
  box(piano, 0, 668, 266, 195, 126, 6, 3, -0.29)
  put(display, new T.PlaneGeometry(177, 100).rotateX(-0.29), 0, 669, 270)
  section(
    'Rear vents & USB-C',
    [0, -75, 254],
    'Two outlets sit above a pair of USB-C charging ports. The blades, divider and port tongues are individually modelled.',
  )
  box(black, 0, 552, 255, 174, 66, 16, 8)
  for (const s of sides) {
    for (let i = -3; i <= 3; i++) box(polymer, s * 43 + i * 10, 552, 265, 2, 48, 5, 0.9)
    for (let k = -2; k <= 2; k++) box(frame, s * 43, 552 + k * 10, 268, 77, 2.2, 9, 1, -0.18)
    box(alloy, s * 43, 552, 273, 20, 5, 7, 2)
    box(polymer, s * 19, 497, 255, 24, 13, 8, 3)
    box(alloy, s * 19, 497, 259, 12, 6, 2, 1)
    box(black, s * 19, 497, 260, 10, 4, 1.6, 0.8)
    box(frame, s * 19, 497, 261, 7, 1, 1, 0.45)
  }
  box(piano, 0, 552, 266, 5, 57, 10, 2)
}
