import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { turned } from './turned.js'

// PK-S22/23. The attachment pattern and lock types follow the service
// illustrations. Bend radii and connector dimensions are reconstruction data.
export function buildHarness({
  component,
  section,
  add,
  box,
  rod,
  steel,
  dark,
  rubber,
  bright,
  alloy,
  orange,
  red,
}) {
  const sides = [-1, 1]
  component(
    'ski',
    6,
    'Centre ski cover',
    [0, -1.52, 0],
    'A pressed channel guards the front drive feed. Four middle bolts and two short end fixings secure it under the battery.',
    'pack cables frame',
  )
  section('Channel', [0, 0, 0], 'Turned-up sides protect the cable runs. The web profile is estimated.')
  box(dark, 0, 0.155, -0.123, 0.19, 0.008, 1.966, 0.004)
  for (const s of sides) {
    box(dark, s * 0.091, 0.173, -0.123, 0.008, 0.037, 1.966, 0.003)
    box(steel, s * 0.095, 0.188, -0.123, 0.02, 0.007, 1.956, 0.002)
    for (const x of [0.024, 0.065]) box(steel, s * x, 0.151, -0.123, 0.008, 0.006, 1.91, 0.003)
  }
  const positions = [-1.062, -0.79, -0.36, 0.07, 0.5, 0.816]
  section(
    'Saddles',
    [0, 0.12, 0],
    'Paired guides separate the insulated conductors on either side of the central bolt line.',
  )
  for (const z of positions) {
    box(steel, 0, 0.175, z, 0.029, 0.032, 0.036, 0.004)
    for (const s of sides) {
      box(rubber, s * 0.056, 0.173, z, 0.009, 0.028, 0.026, 0.003)
      box(orange, s * 0.036, 0.185, z, 0.053, 0.006, 0.023, 0.002)
      box(orange, s * 0.034, 0.161, z, 0.044, 0.004, 0.023, 0.0015)
    }
  }
  for (const end of [false, true]) {
    section(
      end ? 'End bolts' : 'Centre bolts',
      [0, end ? -0.155 : -0.092, 0],
      end ? 'One short fixing at each end.' : 'Four longer through bolts shown up to the pack.',
    )
    for (const [i, z] of positions.entries()) {
      if (end !== (i === 0 || i === 5)) continue
      rod(bright, [0, 0.147, z], [0, 0.151, z], 0.014)
      rod(steel, [0, 0.142, z], [0, 0.147, z], 0.007, 0.007, 6)
      for (let j = 0; j < 6; j++) {
        const x = 0.006 * Math.cos((j * Math.PI) / 3),
          v = z + 0.006 * Math.sin((j * Math.PI) / 3)
        rod(steel, [x, 0.142, v], [x, 0.147, v], 0.002)
      }
      rod(alloy, [0, 0.151, z], [0, end ? 0.173 : 0.1915, z], 0.005)
    }
  }
  component(
    'cables',
    6,
    'High-voltage harness',
    [0, -0.68, -0.13],
    'Both drive feeds start at the rear of the battery. The longer harness runs through the centre ski. Connector shapes and routes are reconstructed.',
    'pack ski frontInverter rearInverter',
  )
  function cable(points) {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
    // Sample each control span equally so a 500 mm straight gets the same
    // segment budget as a tight 20 mm bend at a connector.
    curve.getPointAt = curve.getPoint
    curve.getTangentAt = curve.getTangent
    // Keep separate meshes for insulation clearance tests.
    add(new TubeGeometry(curve, (points.length - 1) * 16, 0.008, 24), orange.clone())
  }
  for (const f of [true, false]) {
    const y = f ? 0.421 : 0.428,
      z = f ? -1.239 : 1.123,
      name = f ? 'Front' : 'Rear'
    section(
      name + ' pair',
      [0, 0, f ? -0.22 : 0.22],
      f
        ? 'Two insulated conductors pass beneath the enclosure to the front inverter.'
        : 'A shorter pair rises from the rear header to the 4DU.',
    )
    for (const s of sides) {
      const x = 0.034 * s,
        l = 0.922 + s * 0.011,
        j = -1.2 - s * 0.014,
        h = y + s * 0.011
      if (f)
        cable([
          [-0.142, 0.173, l],
          [-0.063, 0.173, l],
          [x - 0.014, 0.173, l - 0.016],
          [x, 0.173, 0.862],
          [x, 0.173, 0.79],
          [x, 0.173, 0.55],
          [x, 0.173, 0],
          [x, 0.173, -0.6],
          [x, 0.173, -1.04],
          [x, 0.174, -1.106],
          [x - 0.01, 0.187, -1.15],
          [x - 0.06, 0.189, j],
          [-0.18, 0.188, j],
          [-0.352, 0.189, j],
          [-0.401, 0.189, j - 0.012],
          [-0.438 + 0.013 * s, 0.189, -1.247 - s * 0.011],
          [-0.437 + 0.01 * s, 0.206, -1.274],
          [-0.436 + 0.01 * s, 0.255, -1.274 - 0.004 * s],
          [-0.438 + 0.012 * s, 0.315, -1.275],
          [-0.428 + 0.012 * s, 0.37 + 0.006 * s, -1.269],
          [-0.429 + 0.011 * s, h - 0.014, z - 0.014 - 0.006 * s],
          [-0.418, h, z],
          [-0.403, h, z],
        ])
      else
        cable([
          [-0.32 + s * 0.011, 0.343, 1.018],
          [-0.322 + s * 0.011, 0.37 + s * 0.005, 1.018],
          [-0.35, 0.389 + s * 0.012, 1.024],
          [-0.402, 0.397 + s * 0.012, 1.049],
          [-0.431, h, 1.094],
          [-0.426, h, z],
          [-0.403, h, z],
        ])
    }
    section(
      name + ' plug',
      [f ? -0.14 : -0.11, 0, f ? -0.05 : 0.05],
      'Twin strain reliefs, a hinged retaining lever and a sliding safety tab locate the plug.',
    )
    box(orange, -0.387, y, z, 0.04, 0.049, 0.036, 0.005)
    box(dark, -0.37, y, z, 0.003, 0.05, 0.037, 0.001)
    for (const s of sides) {
      // Raised guides beside the safety tab and a rolled pivot shoulder.
      box(orange, -0.384, y + s * 0.013, z - 0.019, 0.019, 0.0025, 0.004, 0.001)
      add(
        turned(
          'y',
          [-0.377, y + s * 0.026, z],
          [
            [-0.001, 0.004],
            [-0.001, 0.006],
            [0.001, 0.006],
            [0.001, 0.004],
          ],
        ),
        steel,
      )
      const h = y + 0.011 * s
      rod(orange, [-0.403, h, z], [-0.413, h, z], 0.011, 0.01)
      for (let i = 0; i < 4; i++) {
        const x = -0.413 - 0.003 * i
        rod(rubber, [x, h, z], [x - 0.002, h, z], 0.0098 - 0.0003 * i)
      }
      box(dark, -0.386, y + 0.023 * s, z, 0.03, 0.005, 0.04, 0.002)
      rod(alloy, [-0.377, y + 0.025 * s, z], [-0.377, y + 0.027 * s, z], 0.004)
    }
    box(rubber, -0.396, y, z - 0.02, 0.011, 0.055, 0.007, 0.002)
    for (let k = -3; k <= 3; k++) box(dark, -0.396, y + k * 0.007, z - 0.024, 0.009, 0.005, 0.002, 0.0008)
    box(red, -0.385, y, z - 0.019, 0.01, 0.022, 0.004, 0.001)
    for (const k of [-1, 0, 1]) box(red, -0.387, y + k * 0.005, z - 0.021, 0.003, 0.0015, 0.0015, 0.0005)
    box(red, -0.382, y, z - 0.022, 0.003, 0.018, 0.003, 0.001)
    box(orange, -0.378, y, z + 0.023, 0.019, 0.024, 0.016, 0.003)
    section(name + ' bracket bolt', [0, 0.1, f ? -0.06 : 0.06], 'One fixing on the drive unit bracket.')
    rod(bright, [-0.3875, y, z + 0.026], [-0.39, y, z + 0.026], 0.008)
    rod(steel, [-0.39, y, z + 0.026], [-0.395, y, z + 0.026], 0.0058, 0.0058, 6)
  }
  section(
    'Battery plugs',
    [0, -0.13, 0.08],
    'The front feed plugs in under the left rear of the battery. The rear feed exits behind the pack.',
  )
  box(orange, -0.166, 0.173, 0.922, 0.054, 0.033, 0.054, 0.005)
  box(dark, -0.166, 0.1905, 0.922, 0.055, 0.002, 0.054, 0.001)
  box(dark, -0.163, 0.156, 0.922, 0.01, 0.006, 0.058, 0.002)
  box(red, -0.18, 0.155, 0.922, 0.013, 0.005, 0.021, 0.001)
  box(orange, -0.32, 0.333, 1.009, 0.052, 0.046, 0.038, 0.006)
  box(dark, -0.32, 0.333, 0.993, 0.055, 0.044, 0.004, 0.001)
  box(dark, -0.32, 0.329, 1.028, 0.055, 0.012, 0.006, 0.002)
  box(red, -0.32, 0.343, 1.028, 0.021, 0.009, 0.004, 0.001)
  for (const s of sides) {
    rod(orange, [-0.32 + s * 0.011, 0.352, 1.018], [-0.32 + s * 0.011, 0.366, 1.018], 0.011, 0.009)
    rod(orange, [-0.145, 0.173, 0.922 + s * 0.011], [-0.13, 0.173, 0.922 + s * 0.011], 0.011, 0.009)
  }
  // Wrap the release handles around the shell to their moulded hinge bosses.
  for (const s of sides) {
    const z = 0.922 + s * 0.027
    box(dark, -0.174, 0.166, z, 0.032, 0.023, 0.005, 0.002)
    rod(steel, [-0.182, 0.171, z], [-0.182, 0.171, z + s * 0.004], 0.005)
    rod(bright, [-0.182, 0.171, z + s * 0.004], [-0.182, 0.171, z + s * 0.005], 0.0028)
    box(orange, -0.18, 0.156, 0.922 + s * 0.013, 0.021, 0.004, 0.003, 0.001)
    const x = -0.32 + s * 0.026
    box(dark, x, 0.321, 1.012, 0.005, 0.025, 0.039, 0.002)
    rod(alloy, [x, 0.317, 1.003], [x + 0.004 * s, 0.317, 1.003], 0.004)
    box(orange, -0.32 + s * 0.013, 0.342, 1.028, 0.003, 0.018, 0.004, 0.001)
    for (let i = 0; i < 3; i++) {
      const v = -0.134 + 0.003 * i
      rod(orange, [v, 0.173, 0.922 + s * 0.011], [v + 0.0015, 0.173, 0.922 + s * 0.011], 0.0108 - i * 0.0006)
      const h = 0.362 + i * 0.003
      rod(orange, [-0.32 + s * 0.011, h, 1.018], [-0.32 + s * 0.011, h + 0.0015, 1.018], 0.0105 - i * 0.0006)
    }
  }
  for (let i = -3; i <= 3; i++) {
    box(rubber, -0.163, 0.152, 0.922 + i * 0.007, 0.009, 0.003, 0.005, 0.001)
    box(rubber, -0.32 + i * 0.007, 0.329, 1.031, 0.005, 0.01, 0.003, 0.001)
  }
  box(red, -0.185, 0.152, 0.922, 0.003, 0.003, 0.02, 0.001)
  box(red, -0.32, 0.346, 1.031, 0.019, 0.003, 0.003, 0.001)
  box(orange, -0.35, 0.334, 0.995, 0.036, 0.023, 0.01, 0.003)
  section('Battery bracket nut', [0, 0, 0.13], 'A nut clamps the rear harness bracket to the battery.')
  rod(bright, [-0.358, 0.334, 1.0], [-0.358, 0.334, 1.002], 0.009)
  rod(steel, [-0.358, 0.334, 1.002], [-0.358, 0.334, 1.008], 0.0058, 0.0058, 6)
  rod(alloy, [-0.358, 0.334, 1.008], [-0.358, 0.334, 1.011], 0.003)
}
