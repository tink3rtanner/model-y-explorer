import * as T from 'three'
import { turned } from './turned.js'
const tau = Math.PI * 2
export function flange(sign, radius, bore, start, end, hole = 0.0085) {
  const plate = new T.Shape()
  plate.absarc(0, 0, radius, 0, tau)
  for (let i = -1; i < 5; i++) {
    const a = (i * tau) / 5,
      path = new T.Path()
    path.absarc(
      i < 0 ? 0 : -sign * 0.057 * Math.sin(a),
      i < 0 ? 0 : 0.057 * Math.cos(a),
      i < 0 ? bore : hole,
      0,
      tau,
      true,
    )
    plate.holes.push(path)
  }
  return new T.ExtrudeGeometry(plate, { depth: end - start, curveSegments: 40, bevelEnabled: false })
    .rotateY((sign * Math.PI) / 2)
    .translate(start * sign, 0, 0)
}
// One continuous helical crest with a short run-out on both ends.
// Dimensions in this profile are schematic, in metres.
function thread() {
  const points = [],
    index = []
  const steps = 13 * 32
  for (let i = 0; i <= steps; i++) {
    const a = (tau * i) / 32
    const fade = Math.min(1, i / 20, (steps - i) / 20)
    for (const [offset, height] of [
      [0, 0],
      [0.0005, 0.00081],
      [0.00075, 0.00081],
      [0.00125, 0],
    ]) {
      const r = 0.00615 + height * fade
      points.push(0.872 + (i * 0.0015) / 32 + offset, r * Math.cos(a), r * Math.sin(a))
    }
    if (i)
      for (let k = 0; k < 3; k++) {
        const a = (i - 1) * 4 + k
        index.push(a, a + 4, a + 1, a + 1, a + 4, a + 5)
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
export function buildHub({ section, add, rod, alloy, steel, bright, dark, rubber }, s, y, z) {
  const ring = (mat, profile) =>
    add(
      turned(
        'x',
        [0, y, z],
        profile.map(([x, r]) => [s * x, r]),
        96,
      ),
      mat,
    )
  const part = (name, d, desc) => section(name, [s * d, 0, 0], desc)
  part(
    'Hub flange',
    -0.115,
    'The machined wheel face seats directly against the disc hat. Five separate bores receive the studs.',
  )
  add(flange(s, 0.087, 0.0195, 0.831, 0.8495, 0.00705).translate(0, y, z), steel)
  ring(alloy, [
    [0.783, 0.0195],
    [0.831, 0.0195],
    [0.831, 0.041],
    [0.829, 0.039],
    [0.819, 0.035],
    [0.801, 0.035],
    [0.798, 0.031],
    [0.783, 0.031],
  ])
  ring(bright, [
    [0.8495, 0.0195],
    [0.872, 0.0195],
    [0.872, 0.031],
    [0.87, 0.033],
    [0.8495, 0.033],
  ])
  ring(dark, [
    [0.872, 0.0195],
    [0.88, 0.0195],
    [0.88, 0.024],
    [0.879, 0.025],
    [0.872, 0.025],
  ])
  for (const r of [0.074, 0.08, 0.085])
    add(new T.TorusGeometry(r, 0.00047, 10, 128).rotateY(Math.PI / 2).translate(s * 0.831, y, z), alloy)
  part(
    'Wheel studs',
    -0.056,
    'The stud heads bear against the back of the flange. Each shank continues through the hat and wheel to a helical thread.',
  )
  for (let i = 0; i < 5; i++) {
    const q = (tau * i) / 5,
      h = y + 0.057 * Math.cos(q),
      l = z + 0.057 * Math.sin(q)
    const pin = (mat, x, b, r, t = r, n = 40) => rod(mat, [s * x, h, l], [s * b, h, l], r, t, n)
    pin(steel, 0.823, 0.83, 0.0115, 0.0115, 6)
    pin(alloy, 0.83, 0.831, 0.012)
    pin(bright, 0.831, 0.871, 0.007)
    pin(bright, 0.871, 0.872, 0.007, 0.0062)
    pin(bright, 0.872, 0.893, 0.0062)
    pin(steel, 0.893, 0.894, 0.0062, 0.0053)
    add(
      thread()
        .rotateY(s < 0 ? Math.PI : 0)
        .translate(0, h, l),
      alloy,
    )
  }
  // The ball track is a circular segment swept around the shaft.
  const tracks = [0.735, 0.765]
  function race(sign) {
    const points = [[0.715, 0.044 + sign * 0.006]]
    for (const x of tracks) {
      for (let j = -12; j <= 12; j++) {
        const a = (j * Math.PI) / 48
        points.push([x + 0.0085 * Math.sin(a), 0.044 + sign * 0.0085 * Math.cos(a)])
      }
    }
    return [...points, [0.783, 0.044 + sign * 0.006]]
  }
  part(
    'Inner race',
    -0.19,
    'The inner ring turns with the flange. Two ground grooves carry the rolling elements.',
  )
  ring(steel, [...race(-1), [0.783, 0.031], [0.78, 0.03], [0.779, 0.0195], [0.717, 0.0195], [0.715, 0.0215]])
  part(
    'Rolling elements',
    -0.27,
    'Two rows illustrate how the hub carries radial and axial loads. Ball count and groove profile are estimated.',
  )
  for (const [row, x] of tracks.entries())
    for (let i = 0; i < 14; i++) {
      const a = (tau * (i + row * 0.5)) / 14
      add(
        new T.SphereGeometry(0.00845, 28, 18).translate(
          s * x,
          y + 0.044 * Math.cos(a),
          z + 0.044 * Math.sin(a),
        ),
        bright,
      )
    }
  part(
    'Bearing cage',
    -0.309,
    'Thin separators travel with the rolling elements, keeping each row evenly spaced. The animation illustrates orbital motion.',
  )
  const cage = new T.MeshStandardMaterial({
    color: 0xa68555,
    roughness: 0.38,
    metalness: 0.73,
    side: T.DoubleSide,
  })
  for (const [row, x] of tracks.entries()) {
    const k = row ? 1 : -1,
      a = x + k * 0.0105
    ring(cage, [
      [a - 0.001, 0.041],
      [a + 0.001, 0.041],
      [a + 0.001, 0.047],
      [a - 0.001, 0.047],
    ])
    for (let i = 0; i < 14; i++) {
      const q = (tau * (i + 0.5 + row * 0.5)) / 14
      add(
        new T.BoxGeometry(0.017, 0.004, 0.0017)
          .translate(s * (x + k * 0.002), 0.044, 0)
          .rotateX(q)
          .translate(0, y, z),
        cage,
      )
    }
  }
  part('Outer race', -0.365, 'The outer sleeve stays in the upright while the inner race turns.')
  ring(alloy, [
    ...race(1),
    [0.783, 0.057],
    [0.781, 0.06],
    [0.767, 0.06],
    [0.766, 0.0595],
    [0.717, 0.0595],
    [0.715, 0.057],
  ])
  part(
    'Bearing seals',
    -0.45,
    'Stepped annular seals surround the hub and protect both rows of rolling elements.',
  )
  for (const x of [0.717, 0.781]) {
    ring(rubber, [
      [x - 0.002, 0.038],
      [x + 0.002, 0.038],
      [x + 0.002, 0.05],
      [x - 0.002, 0.05],
    ])
    add(
      new T.TorusGeometry(0.046, 0.001, 12, 96)
        .rotateY(Math.PI / 2)
        .translate(s * (x + (x < 0.75 ? -0.002 : 0.002)), y, z),
      steel,
    )
  }
}

// Demonstration speed, with the outer race fixed. Approximate the cage
// speed by matching the rolling velocity at the inner contact circle.
export function brakeDrive(items, front) {
  const pivot = new T.Vector3(0, front ? 0.356 : 0.363, front ? -1.503 : 1.387)
  const axis = new T.Vector3(1, 0, 0)
  const groups = [
    'Ventilated disc',
    'Wheel studs',
    'Hub flange',
    'Inner race',
    'Rolling elements',
    'Bearing cage',
  ].map((name) => items.get(name).group)
  let turns = 0
  return (dt) => {
    turns += dt * 0.25
    for (const [i, g] of groups.entries()) {
      const speed = i < 4 ? 1 : (44 - 8.45) / (2 * 44)
      for (const m of g.children) {
        m.quaternion.setFromAxisAngle(axis, -tau * turns * speed)
        m.position.copy(pivot).negate().applyQuaternion(m.quaternion).add(pivot)
      }
      g.updateMatrixWorld()
    }
    return turns
  }
}
