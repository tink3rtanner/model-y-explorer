import * as T from 'three'
import { turned } from './turned.js'
import { linkTools } from './linkTools.js'

// Build the rod, locknut and bellows along one inclined axis. Local
// millimetres start at the end of the rack tube on either side.
export function tieRods(tools) {
  const { section, alloy, steel, bright, rubber } = tools
  for (const s of [-1, 1]) {
    const { put, ring, cyl } = linkTools(s, -1.503, tools)
    const start = new T.Vector3(430, 325, -180)
    const dir = new T.Vector3(751, 307, -130).sub(start)
    const length = dir.length()
    const alignment = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), dir.normalize())
    function along(g, m) {
      put(g.applyQuaternion(alignment).translate(...start), m)
    }
    function shaft(profile, m, n = 56) {
      along(turned('x', [0, 0, 0], profile, n), m)
    }
    const label = s < 0 ? 'Left' : 'Right'
    // Transition from the housing's square shoulder to the inclined bellows seat.
    section(
      'Rack housing',
      [0, 0, 0],
      'The housing supports the sliding bar and the wide ends of the gaiters.',
    )
    const adapter = turned(
      'x',
      [0, 0, 0],
      [
        [0, 18],
        [0, 33],
        [6, 32.94],
        [12, 32.94],
        [13, 31],
        [13, 18],
      ],
      80,
    )
    const vertices = adapter.attributes.position
    for (let i = 0; i < vertices.count; i++) {
      const p = new T.Vector3().fromBufferAttribute(vertices, i)
      // The lathe rotation leaves roundoff at the zero station. Keep its entire ring flat.
      if (p.x > 0.001) p.applyQuaternion(alignment)
      vertices.setXYZ(i, ...p.add(start))
    }
    adapter.computeVertexNormals()
    put(adapter, alloy)
    section(
      label + ' gaiter',
      [s * 0.068, 0.072, 0],
      'A tapered rubber bellows covers the sliding joint. The retaining bands seat in grooves at each end.',
    )
    const folds = [
      [6, 35],
      [12, 35],
    ]
    for (let i = 0; i < 8; i++) {
      const x = 12 + 14 * i,
        r = 43 - i * 2.7
      folds.push([x + 3, r - 1], [x + 4, r], [x + 7, r], [x + 8, r - 1], [x + 12, r - 9], [x + 14, r - 9])
    }
    folds.push([127, 14], [139, 14])
    shaft(
      [
        ...folds,
        ...folds
          .slice()
          .reverse()
          .map(([x, r]) => [x, x >= 127 ? 10.05 : r - 2]),
      ],
      rubber,
      80,
    )
    for (const [x, r] of [
      [9, 35],
      [133, 14],
    ]) {
      shaft(
        [
          [x - 2.8, r],
          [x - 2.8, r + 0.6],
          [x - 2.3, r + 1],
          [x + 2.3, r + 1],
          [x + 2.8, r + 0.6],
          [x + 2.8, r],
        ],
        bright,
      )
      along(new T.BoxGeometry(5, 2.2, 6).translate(x, r + 1.4, 0), steel)
    }
    section(
      label + ' tie rod',
      [s * 0.145, 0, 0],
      'The inner rod threads into the outer end. The hexagonal locknut fixes the adjustment.',
    )
    shaft(
      [
        [3, 0],
        [3, 17],
        [14, 17],
        [22, 13],
        [42, 10],
        [139, 10],
        [143, 7.2],
        [213, 7.2],
        [213, 0],
      ],
      steel,
    )
    // A continuous helix leaves the root visible between turns.
    const pts = Array.from({ length: 24 * 32 + 1 }, (_, i) => {
      const t = (i * Math.PI) / 16
      return new T.Vector3(145 + (1.75 * i) / 32, 7.25 * Math.cos(t), 7.25 * Math.sin(t))
    })
    along(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length - 1, 0.64, 8, false), bright)
    shaft(
      [
        [204, 8],
        [204, 13],
        [206, 14],
        [225, 14],
        [231, 13],
        [length - 38, 13],
        [length - 25, 10.5],
        [length - 16, 10],
        [length - 16, 0],
        [214, 0],
        [214, 8],
      ],
      alloy,
    )
    const p = [751, 0, -130]
    ring(
      'y',
      p,
      [
        [292, 0],
        [292, 18],
        [294, 21],
        [298, 23],
        [314, 23],
        [318, 21],
        [319, 18],
        [319, 0],
      ],
      alloy,
    )
    ring(
      'y',
      p,
      [
        [290, 0],
        [290, 13],
        [291, 17],
        [292, 17],
        [292, 0],
      ],
      steel,
    )
    section('Locknuts', [0, -0.092, 0], 'One locknut secures each outer tie rod.')
    shaft(
      [
        [188, 8.7],
        [188, 11],
        [189.5, 13.7],
        [202, 13.7],
        [204, 12],
        [204, 8.7],
      ],
      bright,
      6,
    )
    section('Outer seals', [0, 0.138, 0], 'The double-lip boots keep grit out of the steering joints.')
    ring(
      'y',
      p,
      [
        [319, 8.5],
        [319, 19],
        [321, 20],
        [323, 20],
        [325, 17],
        [328, 20],
        [331, 19],
        [334, 14],
        [337, 14],
        [339, 13],
        [339, 8.5],
      ],
      rubber,
    )
    ring(
      'y',
      p,
      [
        [335, 14],
        [335, 14.7],
        [336, 14.7],
        [336, 14],
      ],
      bright,
    )
    section(
      'Outer studs',
      [0, 0.223, 0],
      'Each tapered stud passes up through the steering arm. A flanged nut bears against the top face.',
    )
    cyl(751, -130, 319, 385, 7.8, steel)
    ring(
      'y',
      p,
      [
        [367, 8],
        [367, 15],
        [369, 15],
        [370, 13],
        [370, 8],
      ],
      bright,
    )
    ring(
      'y',
      p,
      [
        [370, 8],
        [370, 12],
        [371, 13],
        [380, 13],
        [381, 12],
        [381, 8],
      ],
      bright,
      6,
    )
    for (let i = 0; i < 4; i++)
      ring(
        'y',
        p,
        [
          [381 + i, 7.8],
          [381.4 + i, 8.25],
          [382 + i, 7.8],
        ],
        bright,
      )
  }
}
