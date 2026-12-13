import * as T from 'three'
const tau = 2 * Math.PI
// Involute flanks in the pitch plane. Opposing helices twist by the same
// linear amount at their pitch circles. The displayed gear pair is didactic.
function gear(teeth, bore, width, hand) {
  const r = teeth * 1.5,
    base = r * Math.cos(Math.PI / 9),
    tip = r + 3,
    root = r - 3.75
  const involute = (radius) => {
    const a = Math.acos(base / radius)
    return Math.tan(a) - a
  }
  const angle = (radius) => Math.PI / (2 * teeth) - 0.0018 + involute(r) - involute(radius)
  const pts = []
  function point(radius, a) {
    pts.push(new T.Vector2(radius * Math.cos(a), radius * Math.sin(a)))
  }
  for (let i = 0; i < teeth; i++) {
    const a = (i * tau) / teeth,
      low = Math.max(root, base)
    point(root, a - Math.PI / teeth)
    point(root, a - angle(low) - 0.004)
    for (let j = 0; j <= 5; j++) {
      const rad = low + ((tip - low) * j) / 5
      point(rad, a - angle(rad))
    }
    for (let j = 5; j >= 0; j--) {
      const rad = low + ((tip - low) * j) / 5
      point(rad, a + angle(rad))
    }
    point(root, a + angle(low) + 0.004)
  }
  const outline = new T.Shape(pts)
  const hole = new T.Path()
  hole.absarc(0, 0, bore, 0, tau, true)
  outline.holes.push(hole)
  const g = new T.ExtrudeGeometry(outline, {
    depth: width,
    steps: 6,
    bevelEnabled: false,
    curveSegments: 48,
  })
  const v = g.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i) - width / 2
    const a = (z * hand * 0.26) / r
    v.setXYZ(i, x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a), z)
  }
  g.computeVertexNormals()
  return g.rotateX(-Math.PI / 2)
}
export function transmission({ item, add, cyl, ring, tor }, { front }) {
  const x = 51,
    z = Math.sqrt(108 ** 2 - x ** 2)
  const first = Math.atan2(z, -x),
    last = Math.atan2(z, x)
  const parts = []
  // The geometry is built around the local X axis after the standard
  // driveline rotation. Offset the pivots independently of explosion travel.
  function axle(id, name, shift, description, X, Z, speed) {
    const p = item(id, name, shift, description)
    p.material = 'Fe'
    parts.push({ p, X, Z, speed })
  }
  function wheel(y, phase, material) {
    add(material, gear(54, 66, 27, -1).rotateY(phase), 0, y, 0)
    for (const s of [-1, 1]) cyl('blue', 0, y + 11.28, 62, 3, 0.94, 24)
    ring('steel', 0, y, 0, 67, 58, 22)
    ring('silver', 0, y, 0, 59, 24, 11)
    for (const s of [-1, 1]) {
      tor('steel', 0, y + 6 * s, 0, 55, 1.6)
      tor('silver', 0, y + 11 * s, 0, 62, 1.4)
      for (let j = 0; j < 8; j++) {
        const a = (j * tau) / 8
        cyl('steel', 42 * Math.sin(a), y + s * 6, 42 * Math.cos(a), 5, 4, 6)
        ring('nickel', 42 * Math.sin(a), y + s * 5.8, 42 * Math.cos(a), 6.5, 3, 1.5, 0, tau, 18)
      }
    }
  }
  function shaft(y, length, r) {
    ring('silver', 0, y, 0, r, r * 0.48, length)
    for (const s of [-1, 1]) ring('graphite', 0, y + s * (length / 2 - 1), 0, r * 0.64, r * 0.48, 2)
  }
  axle(
    'input',
    'Motor pinion',
    [-118, 0, 0],
    'The input shaft spins at motor speed. Its small helical pinion drives the first large wheel.',
    0,
    -z,
    1,
  )
  shaft(-48, 107, 15)
  add('silver', gear(18, 14, 27, 1).rotateY(first), 0, -29, 0)
  for (let i = 0; i < 18; i++)
    add('nickel', new T.BoxGeometry(2.4, 34, 2.5).translate(0, -83, 15).rotateY((i * tau) / 18))
  tor('steel', 0, -57, 0, 15, 2)
  cyl('blue', 0, -42.7, 19, 2.4, 0.7, 24)
  axle(
    'counter',
    'Intermediate shaft',
    [0, 0, 0],
    'The first large wheel and the second pinion are fixed to the same shaft. They turn in the opposite direction at one third of input speed.',
    x,
    0,
    -1 / 3,
  )
  wheel(-29, first + Math.PI / 54, 'nickel')
  ring('steel', 0, -29, 0, 26, 16.5, 29)
  shaft(0, 118, 17)
  add('silver', gear(18, 16, 27, 1).rotateY(last), 0, 29, 0)
  for (const s of [-1, 1]) tor('graphite', 0, s * 48, 0, 17, 2.4)
  axle(
    'output',
    'Final drive wheel',
    [99, 0, 0],
    'The second reduction drives the differential carrier. The final wheel turns once per nine input rotations.',
    0,
    z,
    1 / 9,
  )
  wheel(29, last + Math.PI / 54, 'silver')
  ring('steel', 0, 29, 0, 28, 17, 30)
  axle(
    'carrier',
    'Differential carrier',
    [191, 0, 0],
    'The carrier distributes drive to both half-shafts. Its internal bevel gears are omitted. Equal shaft speeds illustrate straight-line travel.',
    0,
    z,
    1 / 9,
  )
  shaft(0, 158, 16.8)
  ring('steel', 0, -9, 0, 37, 17, 41)
  for (const s of [-1, 1]) {
    ring('silver', 0, -9 + s * 21, 0, 40, 17, 7)
    ring('graphite', 0, s * 47, 0, 23, 17, 10)
    for (let j = 0; j < 6; j++)
      cyl('nickel', 33 * Math.sin((j * tau) / 6), -9 + s * 26, 33 * Math.cos((j * tau) / 6), 4.5, 6, 6)
  }
  let angle = 0
  return {
    title: (front ? 'Front' : 'Rear') + ' reduction drive',
    short: 'Gearbox',
    meta: 'Single speed · 9∶1',
    refs: ['specs'],
    dir: [-0.91, 0.65, 1],
    spread: 0.68,
    text: 'Run the drive to watch nine input turns produce one output turn. Tesla publishes the overall ratio. The two 3∶1 stages, tooth counts and shaft positions are illustrative.',
    configure() {
      for (const { p, X, Z } of parts) {
        const pivot = new T.Group()
        pivot.position.set(0, -X, Z)
        for (const m of [...p.group.children]) pivot.add(m)
        p.group.add(pivot)
        p.pivot = pivot
      }
    },
    advance(dt) {
      angle += dt * tau * 0.67
      for (const { p, speed } of parts) p.pivot.rotation.x = angle * speed
      return angle / tau
    },
  }
}
