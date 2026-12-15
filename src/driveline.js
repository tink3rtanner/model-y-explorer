import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
const tau = 2 * Math.PI
const sides = [-1, 1]
function radial(add, m, count, r, y, w, h, d, skew = 0, start = 0) {
  for (let i = 0; i < count; i++)
    add(
      m,
      new T.BoxGeometry(w, h, d)
        .rotateY(skew)
        .translate(0, y, r)
        .rotateY(start + (i * tau) / count),
    )
}
// Extrude one punched cross-section through the stack. Each pocket
// shares its transform with its insert so it stays empty on extraction.
function rotorStack(front, r, length) {
  const outline = new T.Shape()
  outline.absarc(0, 0, r, 0, tau, false)
  const circle = (x, z, radius) => {
    const hole = new T.Path()
    hole.absarc(x, z, radius, 0, tau, true)
    outline.holes.push(hole)
  }
  circle(0, 0, 23.1)
  for (let i = 0; i < 6; i++) circle(0.5 * r * Math.sin((i * tau) / 6), 0.5 * r * Math.cos((i * tau) / 6), 6)
  const inserts = []
  function slot(x, z, w, d, tilt, a) {
    const hole = new T.Path()
    const transform = (g) => g.rotateY(tilt).translate(x, 0, z).rotateY(a)
    for (const [i, [sx, sz]] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].entries()) {
      const p = new T.Vector3(sx * (w / 2 + 0.32), 0, sz * (d / 2 + 0.32))
        .applyAxisAngle(new T.Vector3(0, 1, 0), tilt)
        .add(new T.Vector3(x, 0, z))
        .applyAxisAngle(new T.Vector3(0, 1, 0), a)
      if (i === 0) hole.moveTo(p.x, p.z)
      else hole.lineTo(p.x, p.z)
    }
    hole.closePath()
    outline.holes.push(hole)
    inserts.push(transform(new RoundedBoxGeometry(w, length, d, 1, 0.32)))
  }
  if (front) for (let i = 0; i < 38; i++) slot(0, r - 6, 5, 8, 0, (i * tau) / 38)
  else
    for (let i = 0; i < 6; i++) for (const s of sides) slot(s * 15, r - 17, 26, 7, -s * 0.49, (i * tau) / 6)
  const stack = new T.ExtrudeGeometry(outline, { depth: length, curveSegments: 64, bevelEnabled: false })
    .translate(0, 0, -length / 2)
    .rotateX(Math.PI / 2)
  return { stack, inserts }
}
export function buildMotor({ item, add, box, cyl, ring, tor, tube }, { front, type }) {
  const R = front ? 121 : 139,
    r = front ? 67 : 78,
    length = front ? 142 : 169
  const refs = ['specs', front ? 'frontMotor' : 'rearMotor']
  const sub = type === 'rotor'
  const rotor = front ? 'Induction rotor' : 'Permanent magnet rotor'
  const L = length / 2
  let moving,
    turns = 0
  if (!sub) {
    item(
      'housing',
      'Cooling jacket',
      [328, 0, 0],
      'The housing supports the stationary magnetic core. Coolant flows around the core to carry away heat.',
    )
    ring('silver', 0, 0, 0, R, R - 11, length + 64)
    for (const i of sides) {
      ring('steel', 0, i * (L + 32), 0, R + 5, R - 10, 6)
      tor('black', 0, i * (L + 36), 0, R - 6, 2)
    }
    for (let j = -4; j <= 4; j++) ring('silver', 0, (j * (length + 36)) / 8, 0, R + 3, R, 4)
    radial(add, 'silver', 12, R + 1, 0, 10, length + 60, 7)
    for (const s of sides) {
      box('steel', -R - 4, 47 * s, 0, 14, 35, 48, 4)
      add('silver', new T.CylinderGeometry(13, 13, 29, 40).rotateZ(Math.PI / 2), -R - 21, 47 * s, 0)
      add('black', new T.CylinderGeometry(14, 14, 6, 40).rotateZ(Math.PI / 2), -R - 30, 47 * s, 0)
    }
    item(
      'stator',
      'Stator laminations',
      [90, 0, 0],
      'A stack of slotted steel sheets concentrates the field of the three-phase windings. Thin laminations limit eddy currents.',
    )
    ring('steel', 0, 0, 0, R - 11, R - 23, length)
    // Thin liners and narrowed tooth tips leave room for the wire bundle.
    for (const s of sides) {
      radial(add, 'amber', 48, r + 15, s * (L + 0.65), 3.2, 1.3, 22)
      ring('graphite', 0, s * (L + 1), 0, R - 16, R - 20, 2)
    }
    radial(add, 'graphite', 48, (R - 23 + r + 1) / 2, 0, 3.8, length, R - 23 - r - 1)
    radial(add, 'steel', 48, r + 3, 0, 7.6, length, 3)
    for (let i = -25; i <= 25; i++) ring('nickel', 0, (i * length) / 51, 0, R - 10.6, R - 11, 0.5, 0, tau, 48)
    item(
      'copper',
      'Three-phase windings',
      [0, 0, 0],
      'Insulated copper conductors run through the stator slots and loop around the ends. The inverter controls the rotating magnetic field.',
    )
    for (let i = 0; i < 48; i++) {
      const a = ((i + 0.5) * tau) / 48
      const p = (angle, h, d) => [d * Math.sin(angle), h, d * Math.cos(angle)]
      for (let k = 0; k < 3; k++) {
        const radius = r + 9 + k * 7
        tube(k === 1 ? 'gold' : 'copper', 2.64, [p(a, -L, radius), p(a, L, radius)], 2)
        for (const s of sides) {
          tube(
            k === 1 ? 'gold' : 'copper',
            2.62,
            [
              p(a, L * s, radius),
              p(a, (L + 8) * s, radius),
              p(a + 0.17, (L + 18) * s, radius + 4),
              p(a + 0.33, (L + 23) * s, radius + 3),
              p(a + 0.46, (L + 18) * s, radius - 3),
              p(a + 0.59, (L + 7) * s, radius - 5),
              p(a + (tau * 5) / 48, L * s, radius),
            ],
            19,
          )
        }
      }
    }
    for (let i = -1; i <= 1; i++) {
      box('copper', -r - 17, -L - 28, 20 * i, 9, 35, 12, 2)
      box('amber', -r - 17, -L - 41, 20 * i, 13, 19, 16, 3)
    }
    moving = item(
      'rotor',
      rotor,
      [-150, 0, 0],
      front ? 'Current is induced in a conducting cage.' : 'Embedded magnets move with the rotor.',
      { type: 'rotor', front },
    )
  } else
    item(
      'core',
      'Rotor laminations',
      [0, 0, 0],
      'Thin steel sheets form a magnetic path around the shaft. The stack is drawn with fewer layers for clarity.',
    )
  const { stack, inserts } = rotorStack(front, r, length)
  add('steel', stack)
  for (let i = -21; i <= 21; i++) ring('graphite', 0, (i * length) / 43, 0, r + 0.25, r, 0.57, 0, tau, 96)
  if (sub)
    item(
      'field',
      front ? 'Cage bars & end rings' : 'Embedded magnets',
      [length + 47, 0, 0],
      front
        ? 'Conductive bars are shorted together by rings at both ends. Slip between the field and the rotor induces the currents.'
        : 'Magnet segments sit inside slots in the steel. The V layout here illustrates flux concentration. The pole count and slot angles are schematic.',
    )
  for (const g of inserts) add(front ? 'nickel' : 'blue', g)
  if (front) for (const s of sides) ring('nickel', 0, s * (L + 3), 0, r, r - 12, 6)
  if (sub)
    item(
      'shaft',
      'Splined output shaft',
      [-176, 0, 0],
      'The shaft is concentric with the rotor. Its splined end transmits torque to the reduction drive.',
    )
  cyl('silver', 0, -16, 0, 23, length + 125)
  cyl('steel', 0, -L - 82, 0, 19, 48)
  radial(add, 'silver', 26, 19, -L - 84, 2.5, 43, 3)
  cyl('graphite', 0, -L - 106, 0, 10, 1)
  if (!sub) {
    item(
      'bearing',
      'Shaft bearings',
      [-225, 0, 0],
      'Inner races turn with the shaft. The outer races sit in the stationary end supports.',
    )
    for (const s of sides) {
      const y = s * (L + 26)
      ring('silver', 0, y, 0, 29, 23, 17)
      ring('steel', 0, y, 0, 44, 40, 17)
      for (const side of sides) ring('gold', 0, y + side * 6.2, 0, 38, 31, 1)
      for (let i = 0; i < 16; i++)
        add(
          'silver',
          new T.SphereGeometry(5.6, 16, 14),
          34.5 * Math.sin((i * tau) / 16),
          y,
          34.5 * Math.cos((i * tau) / 16),
        )
    }
    item(
      'end',
      'End housing',
      [-349, 0, 0],
      'Radial ribs stiffen the bearing seat. The flange closes the housing at the shaft exit.',
    )
    ring('silver', 0, -L - 43, 0, R + 4, 44, 12)
    ring('steel', 0, -L - 32, 0, 53, 44, 24)
    radial(add, 'silver', 12, (R + 51) / 2, -L - 55, 6, 13, R - 51)
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * tau) / 12,
        x = (R - 6) * Math.sin(a),
        z = (R - 6) * Math.cos(a)
      cyl('steel', x, -L - 54, z, 7, 9, 6)
      cyl('silver', x, -L - 49, z, 9, 2, 24)
    }
  }
  return {
    advance: sub
      ? undefined
      : (dt) => {
          turns += dt * 0.4
          moving.group.rotation.x = turns * tau
          return turns
        },
    title: sub ? rotor : front ? 'Front induction motor' : 'Rear synchronous motor',
    short: sub ? 'Rotor' : front ? 'Front motor' : 'Rear motor',
    meta: sub ? 'Rotor section' : 'Drive unit · ' + (front ? 'Front' : 'Rear'),
    text: sub
      ? 'Separate the field elements, steel core and shaft. Internal dimensions and element counts are illustrative.'
      : 'Spin the rotor, then drag the slider to separate it from the stationary windings. Select the rotor to examine its punched core. The speed and internal layout are illustrative.',
    refs,
    dir: [-0.59, 0.46, -1],
    spread: 0.88,
  }
}
