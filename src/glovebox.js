import * as T from 'three'
import { patch, finish } from './surfaces.js'
import { turned } from './turned.js'

// The hinge line belongs to the fixed liner. The two moving knuckles
// surround short steel pins instead of sweeping through a solid cylinder.
const y = 790,
  z = -789
export const glovePivot = new T.Vector3(0, y * 0.001, z * 0.001)
export function glovebox({ section, put, box, rod, line, leather, polymer, frame, black }) {
  section(
    'Glove compartment',
    [163, -117, -44],
    'A recessed light illuminates the lined compartment when the door drops. The inner dimensions and hinge locations are illustrative.',
  )
  box(polymer, 385, 794, -869, 477, 12, 132, 5)
  box(black, 385, 802, -868, 457, 4, 122, 2)
  box(polymer, 385, 843, -934, 476, 109, 10, 4)
  box(polymer, 385, 891, -866, 471, 10, 135, 4)
  for (const s of [-1, 1]) {
    const x = 385 + s * 233
    box(polymer, x, 842, -869, 11, 96, 137, 4)
    box(frame, 385 + s * 162, 897.5, -916, 42, 3, 25, 2)
    for (let j = 0; j < 3; j++) box(black, x - s * 6, 814 + 23 * j, -867, 3, 3, 111, 1)
    const h = 385 + s * 168
    rod(frame, 3.7, [h - 34, y, z], [h + 34, y, z])
    for (const k of [-1, 1]) {
      box(frame, h + k * 26, y, -802, 12, 14, 26, 3)
      rod(black, 8, [h + k * 26 - 6, y, z], [h + k * 26 + 6, y, z])
    }
  }
  // Use a dedicated material so illumination changes only in this study.
  const lamp = finish(0xd2dae0, 0, 0.36, { emissive: 0xffedd2, emissiveIntensity: 0 })
  lamp.name = 'Compartment light'
  box(black, 281, 884, -830, 52, 4, 23, 2)
  box(lamp, 281, 881, -830, 45, 3, 16, 1)
  box(frame, 385, 883, -813, 36, 10, 22, 3)
  box(black, 385, 881, -801, 19, 6, 4, 1)
  section(
    'Glovebox door',
    [195, -102, 157],
    'The outer skin, inner return and latch rotate together around the two lower hinges.',
  )
  for (const s of [-1, 1]) {
    const x = 385 + s * 168
    put(
      frame,
      turned(
        'x',
        [x, y, z],
        [
          [-18, 4],
          [-18, 8],
          [18, 8],
          [18, 4],
        ],
        56,
      ),
    )
    const u = (x - 140) / 490
    const depth = point(u, 0.055, 8)[2] + 787
    box(polymer, x, 798, -787 + depth / 2, 28, 13, depth, 3)
  }
  // Rounded side returns and a shallow rising shoulder on the passenger side.
  function point(u, v, d) {
    return [
      140 + u * 490,
      792 + v * (111 + 6 * u * u),
      -765 + v * 21 + 15 * u * u + 9 * Math.sin(Math.PI * v) - d,
    ]
  }
  for (const d of [0, 9])
    put(
      d ? polymer : leather,
      patch(64, 24, (u, v) => point(u, v, d)),
    )
  for (const edge of [0, 1]) {
    put(
      polymer,
      patch(64, 1, (u, d) => point(u, edge, 9 * d)),
    )
    put(
      polymer,
      patch(1, 24, (d, v) => point(edge, v, 9 * d)),
    )
    line(
      black,
      1.35,
      Array.from({ length: 65 }, (_, i) => point(i / 64, edge, 1)),
      72,
    )
  }
  for (let i = 0; i < 54; i++) {
    const u = 0.018 + i * 0.018
    rod(frame, 0.42, point(u, 0.956, -0.18), point(u + 0.012, 0.956, -0.18), 8)
  }
  for (const s of [-1, 1]) {
    const x = 385 + s * 7,
      u = (x - 140) / 490
    const end = point(u, 84 / (111 + 6 * u * u), 9.01)[2]
    box(frame, x, 876, (end - 791) / 2, 4, 5, end + 791, 1)
  }
  rod(frame, 2.5, [376, 876, -791], [394, 876, -791])
}
