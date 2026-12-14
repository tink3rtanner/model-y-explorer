import * as T from 'three'
import { turned } from './turned.js'
import { tau } from './surfaces.js'

// Inferred stations in mm. Frame and track share the same clearances.
// The two crossmembers line up with the exposed ends of each runner.
export const mountingStations = [-437, 141]
export function drilledPlate(width, length, depth, holes) {
  const a = width / 2,
    b = length / 2,
    r = 6
  const face = new T.Shape()
  face.moveTo(-a + r, -b)
  for (const [i, x, y] of [
    [0, a - r, -b + r],
    [1, a - r, b - r],
    [2, -a + r, b - r],
    [3, -a + r, -b + r],
  ])
    face.absarc(x, y, r, ((i - 1) * tau) / 4, (i * tau) / 4, false)
  face.closePath()
  for (const z of holes) {
    const bore = new T.Path()
    bore.absarc(0, z, 6, tau, 0, true)
    face.holes.push(bore)
  }
  return new T.ExtrudeGeometry(face, { curveSegments: 20, depth, bevelEnabled: false }).rotateX(Math.PI / 2)
}
// Form the socket in the head so the recess stays open at grazing angles.
export function socketHead(radius, height) {
  const shape = new T.Shape(),
    socket = new T.Path()
  shape.absarc(0, 0, radius, 0, tau)
  for (let i = 0; i <= 72; i++) {
    const a = (-tau * i) / 72,
      r = radius * (0.44 + 0.084 * Math.cos(6 * a))
    socket[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a))
  }
  shape.holes.push(socket)
  return new T.ExtrudeGeometry(shape, {
    depth: height,
    bevelSize: radius * 0.04,
    bevelThickness: radius * 0.04,
    bevelSegments: 2,
    curveSegments: 24,
  }).rotateX(Math.PI / 2)
}
export function seatTracks({ x, section, put, box, rod, frame, black, polymer, alloy }) {
  section(
    'Slide rails',
    [0, -246, 0],
    'Folded channels capture the moving runners. The two end plates register on the floor crossmembers.',
    'Fe',
  )
  for (const a of [x - 212, x + 212]) {
    put(
      frame,
      drilledPlate(
        42,
        677,
        5,
        mountingStations.map((z) => z + 141),
      ),
      a,
      445,
      -141,
    )
    for (const s of [-1, 1]) {
      box(frame, a + s * 18.5, 454, -141, 4, 20, 646, 1.4)
      box(frame, a + s * 15.5, 464, -142, 9, 3, 534, 1.3)
      box(black, a + s * 10, 457, -141, 5, 11, 498, 1)
      box(polymer, a + s * 9, 467, -141, 4, 18, 491, 1.5)
      for (const z of [-468, 184]) box(black, a + s * 17, 453, z, 7, 23, 11, 2)
    }
    box(polymer, a, 481, -141, 36, 16, 491, 3)
    rod(alloy, 4, [a, 450, -393], [a, 450, 112])
    for (let j = 0; j < 16; j++) box(frame, a, 490, -354 + 28 * j, 18, 2, 11, 1)
  }
  section(
    'Mounting bolts',
    [0, -93, 105],
    'Four recessed drive heads seat on the rail feet. The bolt length and socket profile are illustrative.',
    'Fe',
  )
  for (const a of [x - 212, x + 212])
    for (const z of mountingStations) {
      put(
        alloy,
        turned(
          'y',
          [a, 0, z],
          [
            [445, 5.5],
            [445, 12],
            [446.6, 12],
            [447.5, 11],
            [447.5, 5.5],
          ],
          64,
        ),
      )
      rod(black, 5, [a, 432, z], [a, 448, z])
      put(frame, socketHead(9, 6), a, 453.8, z)
    }
}

// Coordinates below are local offsets from the seat centreline.
// Shield profile and switch positions are reconstructed, not factory data.
export function seatControls({ side, x, section, put, box, rod, line, frame, black, polymer, alloy, piano }) {
  const out = (d) => x + side * d
  section(
    'Outboard shield',
    [side * 183, -33, 0],
    'The wraparound side cover carries the adjustment switches. The passenger side mirrors the driver layout.',
  )
  const outline = new T.Shape()
  outline.moveTo(-395, 535)
  outline.bezierCurveTo(-410, 568, -382, 596, -346, 601)
  outline.bezierCurveTo(-237, 612, -128, 587, -43, 603)
  outline.bezierCurveTo(11, 614, 3, 643, 39, 643)
  outline.bezierCurveTo(87, 643, 92, 587, 73, 547)
  outline.quadraticCurveTo(61, 507, 17, 507)
  outline.lineTo(-339, 508)
  outline.quadraticCurveTo(-382, 510, -395, 535)
  const shield = new T.ExtrudeGeometry(outline, {
    depth: 11,
    curveSegments: 22,
    bevelThickness: 3,
    bevelSize: 3,
    bevelSegments: 5,
  })
  put(polymer, shield.rotateY(-Math.PI / 2), out(263) + 5.5, 0, 0)
  line(
    black,
    2,
    [
      [-370, 532],
      [-320, 521],
      [-113, 519],
      [3, 519],
      [48, 537],
    ].map(([z, y]) => [out(272), y, z]),
  )
  // Recessed rocker surrounds, pivot cover and edge highlights.
  for (const [z, y, h, d, tilt] of [
    [-331, 562, 22, 34, 0.05],
    [-243, 561, 24, 86, 0.05],
    [-169, 571, 58, 22, 0.34],
  ]) {
    box(black, out(272), y, z, 6, h + 6, d + 6, 5, tilt)
    box(piano, out(277), y, z, 10, h, d, 5, tilt)
    box(frame, out(282), y, z, 4, h - 6, d - 5, 2, tilt)
    box(
      alloy,
      out(284),
      y + Math.cos(tilt) * (h / 2 - 5),
      z + Math.sin(tilt) * (h / 2 - 5),
      1,
      1.4,
      d - 10,
      0.5,
      tilt,
    )
  }
  for (const [z, y, r] of [
    [-96, 559, 21],
    [32, 592, 35],
  ]) {
    rod(black, r, [out(271), y, z], [out(274), y, z], 64)
    rod(polymer, r - 3, [out(274), y, z], [out(278), y, z], 64)
  }
  // Lumbar control is driver-side only.
  if (side < 0) {
    rod(frame, 14, [out(278), 559, -96], [out(280), 559, -96], 64)
    for (let i = 0; i < 4; i++)
      rod(
        black,
        1.5,
        [out(280), 559 + 10 * Math.cos((i * tau) / 4), -96 + 10 * Math.sin((i * tau) / 4)],
        [out(281), 559 + 10 * Math.cos((i * tau) / 4), -96 + 10 * Math.sin((i * tau) / 4)],
        12,
      )
  }
  box(black, out(250), 562, -331, 12, 29, 61, 4)
  box(frame, out(245), 562, -331, 4, 23, 37, 2)
  section(
    'Extension switch screws',
    [side * 81, -105, -105],
    'Two screws retain the thigh control on the back of the side shield.',
    'Fe',
  )
  for (const z of [-355, -307]) {
    rod(black, 2, [out(243), 562, z], [out(259), 562, z], 20)
    put(alloy, socketHead(4, 3).rotateZ((side * Math.PI) / 2), out(241), 562, z)
  }
  section(
    'Upper shield clips',
    [side * 89, 80, 37],
    'Three catches locate the top of the shield. Clip profiles are approximate.',
  )
  for (const z of [-286, -128, 17]) {
    box(black, out(244), 585, z, 32, 4, 11, 1)
    box(black, out(229), 588, z, 5, 8, 11, 1)
  }
  section(
    'Thigh support drive',
    [0, -98, -238],
    'Two sliding guides and a schematic geared drive support the extending pad. The stroke is illustrative.',
  )
  rod(frame, 18, [x - 64, 538, -405], [x + 16, 538, -405], 56)
  rod(alloy, 13, [x - 72, 538, -405], [x - 64, 538, -405])
  box(polymer, x + 19, 540, -408, 41, 42, 56, 9)
  // The two guide sleeves have open rectangular bores.
  for (const s of [-1, 1]) {
    const a = x + s * 90
    for (const k of [-1, 1]) {
      box(frame, a + 12.5 * k, 548, -405, 3, 22, 110, 1)
      box(frame, a, 548 + k * 9.5, -405, 22, 3, 110, 1)
    }
  }
  section(
    'Sliding carriage',
    [0, -42, -272],
    'The moving crossbar carries the thigh cushion. The nested rails stay engaged throughout the illustrated travel.',
  )
  for (const s of [-1, 1]) {
    box(alloy, x + s * 90, 548, -450, 19, 12, 150, 2)
    box(black, x + s * 90, 559, -517, 31, 12, 30, 3)
  }
  rod(alloy, 5, [x + 19, 541, -435], [x + 19, 541, -512])
  box(frame, x, 550, -515, 208, 10, 21, 3)
}
