import { Shape, Path, ExtrudeGeometry, MathUtils } from 'three'
import { turned } from './turned.js'

// FR-C07/08 and DU-C11. Dimensions are fitted to the reconstructed
// rails, casting and steering gear. The service diagrams establish topology.
export function frontCradle({ section, add, attach, box, rod, beam, steel, dark, bright, alloy, rubber }) {
  const both = [-1, 1],
    z = -1.503
  function ring(mat, axis, p, a, b, r, R) {
    const c = Math.min(0.0015, (R - r) / 3)
    add(
      turned(
        axis,
        p,
        [
          [a, r],
          [a, R - c],
          [a + c, R],
          [b - c, R],
          [b, R - c],
          [b, r],
        ],
        64,
      ),
      mat,
    )
  }
  const mounts = [
    // x, z, underside, rail seat, thread radius
    [0.508, -1.866, 0.287, 0.39, 0.006],
    [0.469, -1.754, 0.361, 0.397, 0.005],
    [0.488, -1.18, 0.226, 0.346, 0.007],
    [0.54, -1.18, 0.252, 0.346, 0.005],
  ]
  section(
    'Cradle rails',
    [0, 0, 0],
    'Formed side rails drop beneath the drive cases and step up to the front receivers.',
  )
  for (const s of both) {
    const path = [
      [0.51, 0.319, -1.883],
      [0.496, 0.279, -1.79],
      [0.469, 0.232, -1.686],
      [0.323, 0.246, -1.586],
      [0.304, 0.245, -1.504],
      [0.312, 0.224, -1.425],
      [0.358, 0.219, -1.322],
      [0.39, 0.219, -1.215],
      [0.49, 0.273, -1.18],
    ].map(([x, y, v]) => [s * x, y, v])
    beam(dark, path, 0.041, 0.05)
    beam(steel, path, 0.006, 0.059)
    box(dark, s * 0.514, 0.279, -1.18, 0.086, 0.043, 0.05, 0.008)
    beam(
      steel,
      [
        [s * 0.469, 0.24, -1.756],
        [s * 0.469, 0.362, -1.754],
      ],
      0.034,
      0.044,
      [1, 0, 0],
    )
  }
  // The transverse tube sweeps back around the fan at its centre.
  const bridge = Array.from({ length: 41 }, (_, i) => {
    const x = (i - 20) * 0.0245
    return [
      x,
      0.247 - 0.005 * MathUtils.smoothstep(Math.abs(x), 0.36, 0.43),
      z - 0.142 - 0.13 * MathUtils.smoothstep(Math.abs(x), 0.365, 0.49),
    ]
  })
  beam(steel, bridge, 0.067, 0.065)
  box(steel, 0, 0.219, -1.21, 0.805, 0.038, 0.084, 0.012)
  for (const s of both) box(dark, 0, 0.219, -1.21 + s * 0.042, 0.748, 0.005, 0.009, 0.002)
  for (const s of both) {
    {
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
      [0, 0.19, -0.14],
      'The two landing pads support the saddle feet. The front pedestals arch over the rack. Gusset and bracket positions are illustrative.',
    )
    {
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
    }
  }
  section(
    'Body seats',
    [0, 0.14, 0],
    'Stepped sleeves sit on four pads per side. Each rear corner accepts a large and a small fixing.',
  )
  for (const s of both)
    for (const [x, v, a, b, r] of mounts) {
      const p = [x * s, 0, v]
      ring(steel, 'y', p, a, b, r, 0.014)
      ring(dark, 'y', p, a + 0.004, b - 0.006, 0.014, 0.022)
      ring(alloy, 'y', p, b - 0.005, b, 0.014, 0.018)
    }
  section(
    'Body bolts',
    [0, -0.24, 0],
    'Front, middle and paired rear fasteners follow the dual-motor layout.',
  )
  for (const s of both)
    for (const [x, v, a, b, r] of mounts) {
      const p = (t) => [x * s, t, v]
      rod(bright, p(a - 0.003), p(b), r)
      rod(alloy, p(a - 0.003), p(a), 0.016)
      rod(steel, p(a - 0.013), p(a - 0.003), r * 1.8, r * 1.8, 6)
    }
  // Drill the receiver and insert on the same centres. Draw the plates
  // in x,z and extrude down from their top faces.
  function lowerWall(x, top, bottom, half, start, end, mat) {
    const plate = new Shape()
    plate.moveTo(-half, start).lineTo(half, start).lineTo(half, end).lineTo(-half, end).closePath()
    for (const k of both) {
      const hole = new Path()
      hole.absarc(k * 0.019, -1.92, 0.0053, 0, 2 * Math.PI, true)
      plate.holes.push(hole)
    }
    add(
      new ExtrudeGeometry(plate, {
        depth: top - bottom - 0.001,
        bevelSize: 0.0005,
        bevelThickness: 0.0005,
        bevelSegments: 3,
        curveSegments: 24,
      })
        .rotateX(Math.PI / 2)
        .translate(x, top - 0.0005, 0),
      mat,
    )
  }
  section(
    'Crush cans',
    [0, 0.025, -0.25],
    'Two hollow aluminium extrusions slide into the front receivers. Each flange has two carrier holes.',
    'Al',
  )
  for (const s of both) {
    const x = s * 0.521,
      y = 0.315
    const tube = new Shape()
    tube
      .moveTo(-0.037, -0.029)
      .lineTo(-0.037, 0.028)
      .quadraticCurveTo(-0.037, 0.033, -0.032, 0.033)
      .lineTo(0.032, 0.033)
      .quadraticCurveTo(0.037, 0.033, 0.037, 0.028)
      .lineTo(0.037, -0.029)
      .lineTo(0.033, -0.029)
      .lineTo(0.033, 0.026)
      .quadraticCurveTo(0.033, 0.029, 0.03, 0.029)
      .lineTo(-0.03, 0.029)
      .quadraticCurveTo(-0.033, 0.029, -0.033, 0.026)
      .lineTo(-0.033, -0.029)
      .closePath()
    add(new ExtrudeGeometry(tube, { depth: 0.1625, bevelEnabled: false }).translate(x, y, -2.0525), alloy)
    lowerWall(x, 0.286, 0.282, 0.0365, -2.052, -1.8905, alloy)
    for (const k of both) {
      // Fillets at the end-plate joint and collars inside the extrusion.
      rod(alloy, [x - 0.034, y + k * 0.033, -2.0525], [x + 0.034, y + k * 0.033, -2.0525], 0.002)
      rod(alloy, [x + k * 0.037, y - 0.029, -2.0525], [x + k * 0.037, y + 0.029, -2.0525], 0.002)
      ring(steel, 'y', [x + k * 0.019, 0, -1.92], 0.286, 0.295, 0.0053, 0.009)
    }
    const plate = new Shape()
    plate
      .moveTo(-0.054, -0.039)
      .lineTo(-0.046, -0.047)
      .lineTo(0.046, -0.047)
      .lineTo(0.054, -0.039)
      .lineTo(0.054, 0.039)
      .lineTo(0.046, 0.047)
      .lineTo(-0.046, 0.047)
      .lineTo(-0.054, 0.039)
      .closePath()
    for (const k of both) {
      const hole = new Path()
      hole.absarc(-s * 0.044, k * 0.024, 0.005, 0, Math.PI * 2, true)
      plate.holes.push(hole)
      ring(alloy, 'z', [x - s * 0.044, y + k * 0.024, 0], -2.0617, -2.0605, 0.005, 0.009)
    }
    add(
      new ExtrudeGeometry(plate, {
        depth: 0.006,
        bevelThickness: 0.001,
        bevelSize: 0.001,
        bevelSegments: 4,
        curveSegments: 28,
      }).translate(x, y, -2.0595),
      steel,
    )
  }
  section(
    'Can receivers',
    [0, 0, -0.09],
    'A folded sleeve captures each aluminium extrusion ahead of the body bolt.',
  )
  for (const s of both) {
    const x = s * 0.521
    for (const k of both) {
      box(steel, x + 0.04 * k, 0.315, -1.903, 0.006, 0.077, 0.098, 0.002)
      box(steel, x + k * 0.043, 0.315, -1.946, 0.004, 0.076, 0.008, 0.0018)
      for (const height of [0.296, 0.334])
        box(dark, x + k * 0.043, height, -1.899, 0.003, 0.006, 0.066, 0.0014)
    }
    box(dark, x, 0.352, -1.919, 0.086, 0.008, 0.066, 0.003)
    lowerWall(x, 0.282, 0.274, 0.0425, -1.9515, -1.886, dark)
    box(steel, x, 0.315, -1.886, 0.073, 0.065, 0.006, 0.002)
  }
  section('Crush can bolts', [0, -0.12, -0.1], 'Two underside fasteners retain each insert.')
  for (const s of both)
    for (const k of both) {
      const x = s * 0.521 + 0.019 * k,
        v = -1.92
      rod(steel, [x, 0.27, v], [x, 0.297, v], 0.005)
      ring(bright, 'y', [x, 0, v], 0.27, 0.274, 0.005, 0.012)
      rod(steel, [x, 0.262, v], [x, 0.27, v], 0.0086, 0.0086, 6)
      rod(steel, [x, 0.261, v], [x, 0.262, v], 0.0074, 0.0086, 6)
      ring(alloy, 'y', [x, 0, v], 0.2607, 0.261, 0.004, 0.005)
    }
  section(
    'Front drive mount',
    [0, 0.07, 0.115],
    'One transverse bolt holds the front reaction mount. The side isolators are attached to the body.',
  )
  // Place the seat tangent to the lower forward face of the differential.
  const eye = [0, 0.223, -1.5803]
  ring(steel, 'x', eye, -0.024, 0.024, 0.016, 0.021)
  ring(rubber, 'x', eye, -0.026, 0.026, 0.009, 0.016)
  ring(alloy, 'x', eye, -0.028, 0.028, 0.006, 0.009)
  rod(alloy, [0, 0.24613256, -1.566432], [0, 0.236697, -1.572088], 0.008, 0.014)
  for (const s of both) {
    ring(steel, 'x', eye, s * 0.032 - 0.004, s * 0.032 + 0.004, 0.006, 0.015)
    beam(
      steel,
      [
        [s * 0.032, 0.223, -1.59],
        [s * 0.032, 0.238, -1.634],
      ],
      0.008,
      0.021,
      [1, 0, 0],
    )
  }
  section('Front mount bolt', [0.14, 0, 0], 'The through bolt spans the clevis and the inner sleeve.')
  rod(bright, [-0.048, 0.223, -1.5803], [0.04, 0.223, -1.5803], 0.006)
  for (const s of both)
    rod(steel, [0.036 * s, 0.223, -1.5803], [0.046 * s, 0.223, -1.5803], 0.0104, 0.0104, 6)

  attach('frame')
  section(
    'Front rails & towers',
    [0, -0.386, -0.766],
    'The rails carry front loads into the centre floor. Upper mounts support the front dampers.',
  )
  for (const s of both)
    for (const [x, v, a, b] of mounts) {
      rod(steel, [s * x, b, v], [s * x, b + 0.065, v], 0.02, 0.023)
    }
  section(
    'Drive isolators',
    [0, 0.15, -0.085],
    'Left and right isolators carry the front drive assembly on the body rails. The contours are estimated.',
  )
  for (const s of both) {
    const v = s < 0 ? -1.34 : -1.31,
      p = [s * 0.409, 0.388, v]
    ring(steel, 'x', p, -0.018, 0.018, 0.022, 0.028)
    ring(rubber, 'x', p, -0.02, 0.02, 0.01, 0.022)
    ring(alloy, 'x', p, -0.021, 0.021, 0.006, 0.01)
    rod(alloy, [s * (s < 0 ? 0.335 : 0.378), 0.388, v], [s * 0.388, 0.388, v], 0.009, 0.014)
    rod(bright, [s * 0.385, 0.388, v], [s * 0.45, 0.388, v], 0.006)
    rod(steel, [s * 0.43, 0.388, v], [s * 0.442, 0.388, v], 0.011, 0.011, 6)

    // The underside pressing has an open triangular window between the two
    // lower bolts. Mirror the outline before triangulation, preserving normals.
    const outline = new Shape()
    outline
      .moveTo(s * 0.414, -1.37)
      .lineTo(s * 0.497, -1.411)
      .quadraticCurveTo(s * 0.521, -1.416, s * 0.521, -1.389)
      .lineTo(s * 0.521, -1.314)
      .quadraticCurveTo(s * 0.517, -1.286, s * 0.494, -1.3)
      .lineTo(s * 0.414, -1.327)
      .closePath()
    const window = new Path()
    window
      .moveTo(s * 0.447, -1.354)
      .lineTo(s * 0.477, -1.371)
      .quadraticCurveTo(s * 0.484, -1.375, s * 0.484, -1.365)
      .lineTo(s * 0.484, -1.342)
      .quadraticCurveTo(s * 0.484, -1.333, s * 0.475, -1.337)
      .closePath()
    outline.holes.push(window)
    add(
      new ExtrudeGeometry(outline, {
        depth: 0.006,
        bevelThickness: 0.001,
        bevelSize: 0.001,
        bevelSegments: 3,
      })
        .rotateX(Math.PI / 2)
        .translate(0, 0.38, 0),
      dark,
    )
    for (const k of both) {
      const l = -1.354 + k * 0.04
      ring(dark, 'y', [s * 0.503, 0, l], 0.38, 0.434, 0.005, 0.015)
      beam(
        steel,
        [
          [s * 0.415, 0.377, v],
          [s * 0.437, 0.377, -1.354 + k * 0.017],
          [s * 0.494, 0.377, l],
        ],
        0.011,
        0.009,
      )
    }
    beam(
      dark,
      [
        [s * 0.406, 0.409, v],
        [s * 0.414, 0.458, -1.354],
        [s * 0.447, 0.512, -1.354],
        [s * 0.447, 0.548, -1.354],
      ],
      0.035,
      0.026,
      [0, 0, 1],
    )
  }
  section(
    'Isolator bolts',
    [0, 0.24, 0.08],
    'Two lower bolts and one upper bolt attach each side isolator to its rail.',
  )
  for (const s of both)
    for (const [x, v, y, dir] of [
      [0.503, -1.394, 0.373, -1],
      [0.503, -1.314, 0.373, -1],
      [0.447, -1.354, 0.548, 1],
    ]) {
      const p = (t) => [s * x, y + dir * t, v]
      rod(steel, p(-0.064), p(0), 0.005)
      rod(alloy, p(0), p(0.003), 0.014)
      rod(bright, p(0.003), p(0.011), 0.008, 0.008, 6)
      ring(steel, 'y', p(0.011), -0.0005, 0.0005, 0.003, 0.006)
    }
}
