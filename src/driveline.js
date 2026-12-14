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

export function buildBrake({ item, add, box, cyl, ring, tor, tube }, { front }) {
  const r = front ? 177.5 : 167.5,
    t = front ? 25 : 20,
    friction = front ? 10 : 9
  item(
    'disc',
    'Ventilated disc',
    [0, 0, 0],
    'The two braking faces rotate together. Air passes through the vanes between them to remove heat.',
  )
  for (const s of sides) {
    ring('nickel', 0, s * (t / 2 - 3.4), 0, r, 98, 6.8, 0, tau, 160)
    for (let i = 0; i < 13; i++)
      ring('steel', 0, s * (t / 2 + 0.04), 0, 103 + 5 * i, 102.7 + 5 * i, 0.12, 0, tau, 120)
  }
  radial(add, 'steel', 48, (r + 100) / 2, 0, 3.8, t - 13.6, r - 106, 0.29)
  ring('graphite', 0, 0, 0, 103, 93, t - 2)
  ring('steel', 0, -18, 0, 97, 90, 36)
  // Disc hat with a real central bore and five bolt holes
  const hat = new T.Shape()
  hat.absarc(0, 0, 97, 0, tau)
  for (let i = -1; i < 5; i++) {
    const path = new T.Path(),
      a = (i * tau) / 5
    path.absarc(i < 0 ? 0 : 57 * Math.sin(a), i < 0 ? 0 : 57 * Math.cos(a), i < 0 ? 33 : 8, 0, tau, true)
    hat.holes.push(path)
  }
  add(
    'steel',
    new T.ExtrudeGeometry(hat, {
      depth: 7,
      bevelSize: 0.36,
      bevelThickness: 0.3,
      bevelSegments: 2,
      curveSegments: 36,
    }).rotateX(-Math.PI / 2),
    0,
    -40,
    0,
  )
  item(
    'flange',
    'Hub flange & studs',
    [195, 0, 0],
    'The disc hat fits around the hub pilot. Five studs pass through the hat to locate the wheel.',
  )
  ring('steel', 0, -23, 0, 85, 28, 19)
  ring('silver', 0, -35, 0, 32.5, 24, 35)
  ring('silver', 0, 14, 0, 48, 25, 57)
  for (let i = 0; i < 5; i++) {
    const x = 57 * Math.sin((i * tau) / 5),
      z = 57 * Math.cos((i * tau) / 5)
    cyl('silver', x, -46, z, 7, 76)
    cyl('graphite', x, -10, z, 11, 12, 6)
    for (let j = 0; j < 14; j++) cyl('steel', x, -83 + 2 * j, z, 7.45, 0.9, 24)
  }
  item(
    'bearing',
    'Bearing races',
    [315, 0, 0],
    'Two rows of rolling elements carry loads between the hub and upright. The seals are pulled back to show the races.',
  )
  ring('steel', 0, 17, 0, 55, 48, 46)
  ring('graphite', 0, 17, 0, 76, 69, 46)
  for (const s of sides) {
    ring('black', 0, 17 + s * 26, 0, 73, 52, 3)
    for (let i = 0; i < 20; i++)
      add(
        'silver',
        new T.SphereGeometry(7.4, 20, 14),
        62 * Math.sin((i * tau) / 20),
        17 + s * 10,
        62 * Math.cos((i * tau) / 20),
      )
  }
  for (const s of sides) {
    item(
      s < 0 ? 'outer' : 'inner',
      (s < 0 ? 'Outer' : 'Inner') + ' brake pad',
      [s * 103, 0, 0],
      friction + ' mm of friction material when new. The steel backing plate distributes clamping pressure.',
    )
    const y = s * (t / 2 + friction / 2 + 0.3)
    ring('charcoal', 0, y, 0, r - 4, 110, friction, -0.45, 0.9, 48)
    ring('steel', 0, y + s * (friction / 2 + 3), 0, r, 105, 6, -0.49, 0.98, 48)
    for (const k of sides) box('steel', k * 68, y + s * (friction / 2 + 3), 123, 26, 6, 22, 2)
  }
  item(
    'caliper',
    front ? 'Fixed caliper' : 'Sliding caliper',
    [0, 0, 163],
    front
      ? 'The fixed caliper acts on both pads. Openings on either side of the bridge reveal the pad retainers.'
      : 'The sliding caliper applies both pads. A motor at the inner side operates the parking brake.',
  )
  for (const s of sides) {
    ring('red', 0, s * 45, 0, r + 16, 103, 29, -0.585, 1.17, 56)
    for (const k of sides) {
      add('red', new T.SphereGeometry(1, 32, 20).scale(40, 18, 39), k * 38, s * 53, r - 31)
      cyl('steel', k * 39, s * 30, r - 36, 23, 6)
    }
  }
  for (const j of [-1, 0, 1]) {
    add('red', new RoundedBoxGeometry(27, 113, 28, 3, 6).translate(0, 0, r + 11).rotateY(j * 0.48))
    if (j) {
      cyl('steel', 66 * j, 0, r - 37, 4, 118)
      for (const s of sides) cyl('silver', 66 * j, 60 * s, r - 37, 7, 5, 6)
    }
  }
  if (front) {
    item(
      'springs',
      'Pad retaining springs',
      [0, 0, 244],
      'Two spring clips maintain tension on the pads to reduce rattle.',
    )
    for (const s of sides)
      for (const k of sides)
        tube(
          'nickel',
          2.1,
          [
            [s * 62, k * 25, r - 34],
            [s * 57, k * 24, r - 11],
            [s * 47, k * 20, r + 6],
            [s * 36, 0, r + 9],
          ],
          20,
        )
  } else {
    item(
      'parking',
      'Parking brake actuator',
      [126, 0, 183],
      'The electric actuator drives a mechanical spindle at the inboard face of the rear caliper.',
    )
    box('black', 0, 82, r - 28, 110, 40, 67, 14)
    cyl('steel', 26, 109, r - 28, 32, 58)
    cyl('black', 26, 139, r - 28, 32, 6)
    box('graphite', -49, 95, r - 28, 34, 25, 31, 6)
  }
  return {
    title: (front ? 'Front' : 'Rear') + ' brake',
    short: 'Brake',
    dir: [-0.81, 0.58, -1],
    meta: 'Ø' + 2 * r + ' × ' + t + ' mm disc',
    text: 'Select a component to see where it fits. Disc and lining dimensions follow Tesla’s specifications. The castings, vane pattern and bearing internals are illustrative.',
    refs: ['specs'],
    spread: 0.93,
  }
}
