import { turned } from './turned.js'

// RR-C18/19/21. Layout and hardware counts from the catalogue.
// Sections and pickup positions are fitted to the reconstructed housings.
export function rearCradle({ section, add, box, rod, beam, steel, dark, bright, alloy, rubber }) {
  const both = [-1, 1]
  function sleeve(mat, axis, p, a, b, r, R) {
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
        72,
      ),
      mat,
    )
  }
  section(
    'Cradle rails',
    [0, 0, 0],
    'Formed side rails drop behind the battery. A shallow crossmember passes below the drive housings.',
  )
  for (const s of both) {
    const rail = [
      [0.53, 0.385, 1.039],
      [0.515, 0.38, 1.082],
      [0.461, 0.322, 1.098],
      [0.432, 0.24, 1.119],
      [0.412, 0.214, 1.165],
      [0.335, 0.214, 1.235],
      [0.293, 0.236, 1.387],
      [0.273, 0.243, 1.512],
      [0.284, 0.25, 1.587],
      [0.361, 0.253, 1.674],
      [0.45, 0.32, 1.717],
      [0.51, 0.372, 1.745],
    ].map(([x, y, z]) => [x * s, y, z])
    beam(dark, rail, 0.059, 0.052)
    beam(steel, rail, 0.006, 0.064)
  }
  for (const [y, z, w, h] of [
    [0.212, 1.14, 0.89, 0.05],
    [0.282, 1.681, 0.79, 0.082],
  ]) {
    box(steel, 0, y, z, w, h, 0.093, 0.015)
    // Short pressings leave clearance for the central gearbox and end saddles.
    for (const s of both) {
      const top = y + h / 2
      for (const k of both) {
        const l = z + k * 0.019
        beam(
          steel,
          [
            [s * 0.058, top - 0.005, l],
            [s * 0.078, top + 0.001, l],
            [s * 0.245, top + 0.001, l],
            [s * 0.268, top - 0.005, l],
          ],
          0.007,
          0.014,
        )
      }
      for (const x of [0.093, 0.224]) {
        sleeve(dark, 'y', [s * x, top, z], -0.002, 0.002, 0.006, 0.01)
        rod(rubber, [s * x, top, z], [s * x, top + 0.0007, z], 0.006)
      }
    }
    for (const k of both) box(dark, 0, y, z + k * 0.047, w - 0.04, 0.006, 0.011, 0.002)
  }
  section('Stabiliser supports', [0, 0.19, 0.14], 'Ribbed saddle lands support the rear anti-roll bar.')
  for (const s of both) {
    box(steel, 0.344 * s, 0.317, 1.693, 0.061, 0.012, 0.129, 0.003)
    for (const k of both) box(steel, 0.344 * s + 0.02 * k, 0.303, 1.693, 0.006, 0.019, 0.118, 0.002)
  }
  section(
    'Body bushings',
    [0, 0.31, 0],
    'Four concentric steel sleeves and elastomer bushes locate the cradle against the rear casting.',
  )
  for (const s of both)
    for (const z of [1.019, 1.755]) {
      const p = [s * 0.53, 0, z]
      sleeve(steel, 'y', p, 0.345, 0.412, 0.023, 0.028)
      sleeve(rubber, 'y', p, 0.34, 0.417, 0.014, 0.023)
      sleeve(alloy, 'y', p, 0.337, 0.422, 0.007, 0.014)
      for (const y of [0.348, 0.406]) sleeve(dark, 'y', p, y, y + 0.004, 0.028, 0.0288)
    }
  section(
    'Cross brace',
    [0, -0.134, 0.088],
    'A flat lateral brace joins the two rear mounts below the bushings.',
    'Fe',
  )
  box(steel, 0, 0.307, 1.755, 1.12, 0.014, 0.06, 0.006)
  for (const s of both) sleeve(steel, 'y', [0.53 * s, 0, 1.755], 0.314, 0.337, 0.007, 0.025)
  section(
    'Shear plates',
    [0, -0.09, -0.12],
    'Paired forward plates spread the load at the battery corners. The contours are estimated.',
  )
  for (const s of both) {
    box(steel, s * 0.53, 0.33, 1.039, 0.055, 0.014, 0.093, 0.006)
    box(steel, s * 0.53, 0.283, 1.072, 0.084, 0.099, 0.012, 0.004)
  }
  section('Shear plate bolts', [0, -0.03, 0.19], 'Two fasteners per plate at the battery interface.')
  for (const s of both)
    for (const offset of [-0.022, 0.022]) {
      const p = (z) => [0.53 * s + offset, 0.25, z]
      rod(bright, p(1.078), p(1.08), 0.011)
      rod(steel, p(1.08), p(1.087), 0.0075, 0.0075, 6)
    }
  section('Body bolts', [0, -0.25, 0], 'Four flanged M14 bolts, shown up to the casting interface.')
  for (const s of both)
    for (const z of [1.019, 1.755]) {
      const p = (y) => [s * 0.53, y - (z > 1.5 ? 0.023 : 0), z]
      rod(bright, p(0.32), [s * 0.53, 0.422, z], 0.007)
      rod(alloy, p(0.32), p(0.323), 0.018, 0.018, 64)
      rod(steel, p(0.31), p(0.32), 0.012, 0.012, 6)
      sleeve(bright, 'y', p(0), 0.309, 0.31, 0.006, 0.009)
    }
  // A transverse pin runs through each resilient eye between two ears.
  const eyes = [
    [0.419, 0.395, 1.194],
    [-0.382, 0.33, 1.16],
    [0, 0.363, 1.556],
  ]
  section(
    'Drive unit supports',
    [0, 0.17, -0.1],
    'Left, right and rear resilient mounts. The receiver shapes and clevis axes are illustrative.',
  )
  for (const [x, y, z] of eyes) {
    const rear = !x,
      axis = rear ? 'x' : 'z',
      p = [x, y, z]
    sleeve(steel, axis, p, -0.02, 0.02, 0.026, 0.032)
    sleeve(rubber, axis, p, -0.022, 0.022, 0.011, 0.026)
    sleeve(alloy, axis, p, -0.024, 0.024, 0.006, 0.011)
    if (rear) rod(alloy, [0, y, 1.514], [0, y, z - 0.026], 0.009, 0.018)
    else
      rod(
        alloy,
        [x > 0 ? 0.378 : -0.335, y, z],
        [x - Math.sign(x) * 0.026, y, z],
        x > 0 ? 0.008 : 0.005,
        0.018,
      )
    for (const k of both) {
      const q = rear ? [0.028 * k, y, z] : [x, y, z + 0.028 * k]
      sleeve(steel, axis, q, -0.004, 0.004, 0.006, 0.017)
      const path = rear
        ? [
            [q[0], 0.295, 1.68],
            [q[0], 0.305, 1.62],
            [q[0], y - 0.01, z],
          ]
        : [
            ...(x > 0 && k > 0
              ? [
                  [0.346, 0.212, q[2]],
                  [0.398, 0.214, q[2]],
                  [0.419, 0.232, q[2]],
                ]
              : [[0.421 * Math.sign(x), 0.212, q[2]]]),
            [x, y - 0.063, q[2]],
            [x, y - 0.01, q[2]],
          ]
      beam(steel, path, 0.028, 0.008, rear ? [0, 1, 0] : [1, 0, 0])
    }
  }
  section(
    'Drive bolts',
    [0.12, 0.04, 0.16],
    'Three through bolts retain the drive unit at its left, right and rear mount.',
  )
  for (const [x, y, z] of eyes) {
    const p = (t) => (x ? [x, y, z + t] : [t, y, z])
    rod(bright, p(-0.045), p(0.036), 0.006)
    for (const k of both) {
      rod(alloy, p(0.032 * k), p(0.034 * k), 0.014)
      rod(steel, p(0.034 * k), p(0.042 * k), 0.0104, 0.0104, 6)
    }
  }
}
