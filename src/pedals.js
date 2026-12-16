import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { turned } from './turned.js'
import { profile, patch } from './surfaces.js'

// Shared pivot locations for the support pins, pedal eyes and travel.
const pedals = [
  { name: 'Brake pedal', x: -436, w: 104, h: 72, angle: 0.22, rows: 5 },
  { name: 'Accelerator pedal', x: -300, w: 51, h: 119, angle: 0.17, rows: 9 },
]
export function pressPedal(item, amount) {
  const spec = pedals.find((p) => p.name === item.name)
  if (!spec) return
  const pivot = new T.Vector3(spec.x * 0.001, 0.692, -0.91)
  for (const m of item.group.children) {
    m.rotation.x = amount * spec.angle
    m.position.copy(pivot).negate().applyQuaternion(m.quaternion).add(pivot)
  }
}
// Slice triangles only across the bend. Matching cut planes keep adjacent
// triangles joined, including along the long edges of the rubber slots.
function sliceAcross(g) {
  const { position, normal } = g.attributes
  const positions = [],
    normals = []
  function vertex(i) {
    const index = g.index ? g.index.getX(i) : i
    return [
      position.getX(index),
      position.getY(index),
      position.getZ(index),
      normal.getX(index),
      normal.getY(index),
      normal.getZ(index),
    ]
  }
  function emit(poly) {
    for (let k = 2; k < poly.length; k++) {
      for (const v of [poly[0], poly[k - 1], poly[k]]) {
        positions.push(v[0], v[1], v[2])
        normals.push(v[3], v[4], v[5])
      }
    }
  }
  for (let i = 0; i < (g.index?.count ?? position.count); i += 3) {
    let polygon = [vertex(i), vertex(i + 1), vertex(i + 2)]
    const x = polygon.map((p) => p[0])
    const stop = Math.max(...x)
    for (let cut = 8 * (1 + Math.floor(Math.min(...x) / 8)); cut < stop; cut += 8) {
      const left = [],
        right = []
      let a = polygon.at(-1)
      for (const b of polygon) {
        if ((a[0] - cut) * (b[0] - cut) < 0) {
          const t = (cut - a[0]) / (b[0] - a[0])
          const p = a.map((v, k) => (k === 0 ? cut : v + (b[k] - v) * t))
          left.push(p)
          right.push(p)
        }
        if (b[0] <= cut) left.push(b)
        if (b[0] >= cut) right.push(b)
        a = b
      }
      emit(left)
      polygon = right
    }
    emit(polygon)
  }
  const result = new T.BufferGeometry()
  result.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  result.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  return result
}

export function pedalHardware({ section, put, rod, polymer, frame, black, alloy }) {
  for (const { name, x, w, h, rows } of pedals) {
    const brake = w > 60
    section(
      name,
      [brake ? -270 : -111, -112, 132],
      'A pivot sleeve carries the tapered arm. Raised rubber inserts pass through the alloy face. Travel and profiles are illustrative.',
      'Al',
    )
    put(
      frame,
      turned(
        'x',
        [x, 692, -910],
        [
          [-17, 8],
          [-17, 13],
          [-15, 15],
          [15, 15],
          [17, 13],
          [17, 8],
        ],
        72,
      ),
    )
    for (const side of [-1, 1])
      put(
        black,
        turned(
          'x',
          [x + side * 17.5, 692, -910],
          [
            [-0.5, 8],
            [-0.5, 13],
            [0.5, 13],
            [0.5, 8],
          ],
          56,
        ),
      )
    const arm = profile([
      [0, 680, -910, 14],
      [0.28, 631, -917, 10],
      [0.55, 583, -904, 9],
      [0.84, 547, -878, 11],
      [1, 527, -862, 16],
    ])
    // A pressed channel with rolled edges, narrowing between the two bosses.
    const points = [
      [-1, 7],
      [-1, -5],
      [-0.88, -7],
      [0.88, -7],
      [1, -5],
      [1, 7],
      [0.7, 7],
      [0.7, -3],
      [-0.7, -3],
      [-0.7, 7],
      [-1, 7],
    ]
    put(
      brake ? frame : polymer,
      patch(48, 10, (u, v) => {
        const [y, z, b] = arm(u),
          [dx, dz] = points[Math.round(v * 10)]
        return [x + dx * b, y, z + dz]
      }),
    )
    for (const s of [-1, 1]) rod(frame, 4.5, [x + s * 9, 524, -869], [x + s * 9, 524, -856], 6)
    function mount(mat, g) {
      // Bow the skin, seals and inserts together to avoid a floating edge.
      // Split long spans before bending. A single triangle across the
      // brake face would put the centre nearly 3 mm below the crown.
      g = sliceAcross(g)
      const { position: pos, normal } = g.attributes
      const curvature = brake ? 640 : 460
      const n = new T.Vector3()
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i)
        pos.setZ(i, pos.getZ(i) - (u * u) / curvature)
        // Preserve the continuous bevel normals through the bend.
        n.fromBufferAttribute(normal, i)
        n.x += (2 * u * n.z) / curvature
        n.normalize().toArray(normal.array, i * 3)
      }
      put(mat, g.rotateX(-0.35), x, 523, -851)
    }
    mount(black, new RoundedBoxGeometry(w + 1, h + 1, 11, 4, 5).translate(0, 0, -2))
    mount(frame, new RoundedBoxGeometry(w * 0.63, h * 0.56, 8, 4, 4).translate(0, 0, -10))
    const plate = new T.Shape()
    const r = brake ? 10 : 8
    for (const [a, b, q] of [
      [1, -1, -1],
      [1, 1, 0],
      [-1, 1, 1],
      [-1, -1, 2],
    ])
      plate.absarc(a * (w / 2 - r), b * (h / 2 - r), r, (q * Math.PI) / 2, ((q + 1) * Math.PI) / 2)
    plate.closePath()
    for (let i = 0; i < rows; i++) {
      const j = i - (rows - 1) / 2,
        y = (j * (h - 23)) / (rows - 1),
        a = w / 2 - 10 - 0.28 * j * j
      const slot = new T.Path()
      slot.absarc(-a, y, 3, -Math.PI / 2, Math.PI / 2, true)
      slot.absarc(a, y, 3, Math.PI / 2, -Math.PI / 2, true)
      slot.closePath()
      plate.holes.push(slot)
      mount(black, new RoundedBoxGeometry(2 * a + 5, 4.6, 6, 3, 2.2).translate(0, y, 6))
    }
    mount(
      alloy,
      new T.ExtrudeGeometry(plate, {
        depth: 2.2,
        bevelSize: 0.42,
        bevelThickness: 0.42,
        bevelSegments: 3,
        curveSegments: 10,
      }).translate(0, 0, 3.92),
    )
  }
}
