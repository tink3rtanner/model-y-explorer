import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { turned } from './turned.js'
import { finish, tau } from './surfaces.js'

// Work outwards from the vehicle centre plane. The source casting is
// retained, with supplementary hardware in the same wheel coordinates.
export function caliper(group, front, side, y, z, { lip, dark, stem, barrel }) {
  const red = finish(0xd20813, 0.27, 0.32)
  let section
  const piece = (name, x, h, l, description) => (section = { name, delta: [side * x, h, l], description })
  const add = (mat, g) => {
    if (side < 0) {
      g.scale(-1, 1, 1)
      // Baked reflections need the same winding correction the renderer
      // would apply to a negative object transform.
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      const ids = g.index.array
      for (let i = 0; i < ids.length; i += 3) {
        const tmp = ids[i]
        ids[i] = ids[i + 1]
        ids[i + 1] = tmp
      }
    }
    const mesh = new T.Mesh(g.translate(0, y, z), mat)
    mesh.userData.section = section
    group.add(mesh)
  }
  function pin(mat, x1, x2, h, l, r, n = 40) {
    add(mat, new T.CylinderGeometry(r, r, x2 - x1, n).rotateZ(-Math.PI / 2).translate((x1 + x2) / 2, h, l))
  }
  function box(mat, x, h, l, w, a, b, r) {
    add(mat, new RoundedBoxGeometry(w, a, b, 3, r).translate(x, h, l))
  }
  piece(
    'Caliper housing',
    0,
    0,
    0.192,
    'The housing straddles the disc. The curved opening leaves room for the pads and backing plates.',
  )
  for (const m of group.children) m.userData.section = section
  for (const k of [-1, 1]) {
    // Continue the tilted mounting boss on the upright, including the
    // slope of the end face. The centre stays clear for the bolt.
    const angle = Math.atan2(0.015, 0.098)
    add(
      red,
      turned(
        'x',
        [0, 0, 0],
        [
          [0, 0.0062],
          [0, 0.015],
          [0.003, 0.015],
          [0.006, 0.013],
          [0.011, 0.013],
          [0.011, 0.0062],
        ],
      )
        .rotateY(-angle)
        .translate(0.816, k * 0.08, 0.107),
    )
    pin(red, 0.89, 0.903, k * 0.052, 0.155, 0.011)
  }
  // Raised perimeter lip supporting the separate enamel plate.
  for (const k of [-1, 1]) {
    add(
      red,
      new RoundedBoxGeometry(0.012, 0.061, 0.022, 3, 0.004)
        .rotateX(-k * 0.21)
        .translate(0.897, k * 0.026, 0.158),
    )
  }
  piece(
    'Mounting bolts',
    -0.083,
    0,
    0.102,
    'Two mounting fasteners at the upright. The rear bracket and fastener profiles are reconstructed.',
  )
  for (const k of [-1, 1]) {
    const angle = Math.atan2(0.015, 0.098)
    for (const [a, b, r, n, mat] of [
      [0, 0.011, 0.006, 32, barrel],
      [0.011, 0.012, 0.01, 36, lip],
      [0.012, 0.015, 0.008, 6, dark],
    ]) {
      add(
        mat,
        new T.CylinderGeometry(r, r, b - a, n)
          .rotateZ(-Math.PI / 2)
          .translate((a + b) / 2, 0, 0)
          .rotateY(-angle)
          .translate(0.816, k * 0.08, 0.107),
      )
    }
  }
  piece(
    'Face plate',
    0.087,
    0,
    0.196,
    front
      ? 'The outer trim follows the curved casting. Its profile is illustrative.'
      : 'The Performance rear caliper has a removable face plate held by a single bolt.',
  )
  const plate = new T.Shape()
  plate.moveTo(-0.023, -0.065)
  plate.quadraticCurveTo(-0.053, 0, -0.023, 0.065)
  plate.lineTo(0.003, 0.065)
  plate.quadraticCurveTo(-0.019, 0, 0.003, -0.065)
  plate.closePath()
  const stations = front ? [-0.052, 0.052] : [0.052]
  for (const h of stations) {
    const bore = new T.Path()
    bore.absarc(-0.018, h, 0.0043, 0, tau, true)
    plate.holes.push(bore)
  }
  add(
    red,
    new T.ExtrudeGeometry(plate, { depth: 0.002, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 3 })
      .rotateY(Math.PI / 2)
      .translate(0.904, 0, 0.137),
  )
  piece(
    front ? 'Plate fasteners' : 'Plate bolt',
    0.151,
    0,
    0.196,
    'The head, washer and recessed drive separate with the retaining hardware.',
  )
  for (const h of stations) {
    pin(barrel, 0.903, 0.907, h, 0.155, 0.003)
    pin(lip, 0.907, 0.908, h, 0.155, 0.006)
    add(
      lip,
      turned(
        'x',
        [0, h, 0.155],
        [
          [0.908, 0.0029],
          [0.908, 0.005],
          [0.91, 0.005],
          [0.911, 0.004],
          [0.911, 0.0029],
        ],
      ),
    )
    // Recessed six-sided drive with a dark floor.
    const socket = new T.Shape()
    socket.absarc(0, 0, 0.0029, 0, tau)
    const recess = new T.Path()
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6
      recess[i ? 'lineTo' : 'moveTo'](0.00265 * Math.cos(a), 0.00265 * Math.sin(a))
    }
    recess.closePath()
    socket.holes.push(recess)
    add(
      lip,
      new T.ExtrudeGeometry(socket, { depth: 0.003, bevelEnabled: false })
        .rotateY(Math.PI / 2)
        .translate(0.908, h, 0.155),
    )
    pin(stem, 0.908, 0.9083, h, 0.155, 0.0025, 6)
  }
  if (front) {
    piece(
      'Retaining springs',
      0,
      0.111,
      0.242,
      'Bent wire clips retain the backing plates. Their profile is schematic.',
    )
    for (const k of [-1, 1])
      for (const d of [-1, 1]) {
        const points = [
          [0.028, 0.06, 0.172],
          [0.024, 0.057, 0.182],
          [0.021, 0.045, 0.189],
          [0.012, 0.034, 0.19],
          [0, 0.031, 0.188],
        ]
        const curve = new T.CatmullRomCurve3(
          points.map(([x, h, l]) => new T.Vector3(0.859 + d * x, k * h, l)),
        )
        add(lip, new T.TubeGeometry(curve, 36, 0.0016, 10))
      }
  } else {
    piece(
      'Parking brake actuator',
      -0.159,
      0,
      0.205,
      'A reduction housing connects the parking brake drive to the inboard pad. The connector, flutes and drive shape are illustrative.',
    )
    box(stem, 0.812, 0.012, 0.176, 0.032, 0.116, 0.052, 0.011)
    box(dark, 0.795, 0.012, 0.176, 0.006, 0.114, 0.051, 0.009)
    pin(barrel, 0.753, 0.793, 0.041, 0.176, 0.023)
    pin(stem, 0.748, 0.755, 0.041, 0.176, 0.024)
    pin(dark, 0.746, 0.749, 0.041, 0.176, 0.019)
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      add(
        stem,
        new RoundedBoxGeometry(0.036, 0.003, 0.003, 2, 0.001)
          .translate(0.774, 0.023, 0)
          .rotateX(a)
          .translate(0, 0.041, 0.176),
      )
    }
    box(stem, 0.783, -0.025, 0.177, 0.024, 0.024, 0.029, 0.004)
    box(barrel, 0.77, -0.025, 0.177, 0.004, 0.02, 0.024, 0.003)
    box(stem, 0.767, -0.025, 0.177, 0.003, 0.015, 0.02, 0.002)
    for (const k of [-1, 1]) pin(lip, 0.763, 0.766, -0.025, 0.177 + k * 0.005, 0.0018)
    for (const h of [-0.036, 0.058])
      for (const k of [-1, 1]) pin(lip, 0.789, 0.793, h, 0.176 + k * 0.016, 0.0038, 6)
  }
}
