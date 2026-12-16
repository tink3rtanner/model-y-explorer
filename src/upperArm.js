import * as T from 'three'
import { linkTools } from './linkTools.js'

// Local dimensions are estimates from the front upper arm and tie rod
// service photos. Share the stud axes with the two bores in the upright.
export function upperArm(s, z, tools) {
  const { alloy, bright, steel, rubber, section } = tools
  const { put, ring, block, cyl, cast, hole } = linkTools(s, z, tools)
  function axial(x, y, a, b, r, m, n = 48) {
    put(new T.CylinderGeometry(r, r, b - a, n).rotateX(Math.PI / 2).translate(x, y, (a + b) / 2), m)
  }
  function upright() {
    // A split collar locates the upper stud. Two transverse ears have
    // aligned through bores, leaving an actual opening for the pinch bolt.
    const collar = new T.Shape()
    collar.absarc(635, 0, 17, 0.21, Math.PI * 2 - 0.21)
    collar.absarc(635, 0, 11.5, -0.21, 0.21, true)
    collar.closePath()
    cast(collar, 'y', 609, 647, 1.6)
    for (const k of [-1, 1]) {
      const ear = new T.Shape()
      ear.moveTo(648, 614).lineTo(658, 614).quadraticCurveTo(669, 615, 669, 628)
      ear.quadraticCurveTo(669, 641, 658, 642).lineTo(648, 642).closePath()
      hole(ear, 660, 628, 7.1)
      cast(ear, 'z', k < 0 ? -19 : 2, k < 0 ? -2 : 19, 1.5)
    }
    // The tie rod enters from below. Keep the threaded end clear of the web.
    ring(
      'y',
      [751, 0, -130],
      [
        [339, 9.1],
        [339, 18],
        [341, 21],
        [364, 20],
        [367, 17],
        [367, 9.1],
        [365, 8.6],
        [341, 8.6],
      ],
      alloy,
    )
    block([748, 353, -99], 33, 24, 34, 6, alloy)
  }
  function build() {
    section(
      'Wishbone',
      [0, 0, 0],
      'The one-piece arm curves around the spring and narrows at the outer ball socket.',
    )
    const shape = new T.Shape()
    shape.moveTo(559, -160)
    shape.bezierCurveTo(614, -161, 622, -108, 629, -49)
    shape.bezierCurveTo(631, -21, 658, -31, 658, 0)
    shape.bezierCurveTo(658, 31, 631, 21, 629, 49)
    shape.bezierCurveTo(622, 108, 614, 161, 559, 160)
    shape.lineTo(559, 130)
    shape.bezierCurveTo(591, 127, 608, 100, 608, 0)
    shape.bezierCurveTo(608, -100, 591, -127, 559, -130)
    shape.closePath()
    cast(shape, 'y', 680, 704, 3.2)
    for (const k of [-1, 1]) {
      const v = k * 144
      const p = [536, 695, v]
      ring(
        'z',
        p,
        [
          [-18, 19],
          [-18, 23],
          [-16, 25],
          [16, 25],
          [18, 23],
          [18, 19],
        ],
        alloy,
      )
      // Radiused lip around the arm leaves a recessed centre rib.
      for (const y of [681, 703]) {
        const pts = [
          [562, 152],
          [578, 148],
          [602, 132],
          [615, 101],
          [619, 58],
          [623, 36],
          [634, 19],
        ]
        const path = new T.CatmullRomCurve3(pts.map(([x, d]) => new T.Vector3(x, y, k * d)))
        put(new T.TubeGeometry(path, 64, 2.7, 16, false), alloy)
      }
    }
    ring(
      'y',
      [635, 0, 0],
      [
        [677, 0],
        [677, 19],
        [679, 23],
        [702, 24],
        [705, 20],
        [705, 0],
      ],
      alloy,
    )
    ring(
      'y',
      [635, 0, 0],
      [
        [705, 0],
        [705, 17],
        [707, 16],
        [708, 12],
        [709, 8],
        [709, 0],
      ],
      steel,
    )
    ring(
      'y',
      [635, 0, 0],
      [
        [708, 8],
        [708, 11],
        [709, 10],
        [709, 8],
      ],
      bright,
    )
    section(
      'Pivot bushes',
      [-s * 0.068, 0, 0],
      'Bonded rubber isolates the steel inner sleeves from the cast pivot eyes.',
    )
    for (const k of [-1, 1]) {
      const p = [536, 695, k * 144]
      ring(
        'z',
        p,
        [
          [-21, 10],
          [-21, 16],
          [-18, 18.95],
          [18, 18.95],
          [21, 16],
          [21, 10],
        ],
        rubber,
      )
      ring(
        'z',
        p,
        [
          [-26, 6.5],
          [-26, 11],
          [-22, 11],
          [-21, 10],
          [21, 10],
          [22, 11],
          [26, 11],
          [26, 6.5],
        ],
        bright,
      )
    }
    section(
      'Upper mount',
      [-s * 0.045, 0.13, 0],
      'Two forked supports connect the pivot sleeves to the tower. The gusset contours are reconstructed.',
    )
    for (const k of [-1, 1]) {
      const v = k * 144
      for (const t of [-1, 1]) {
        const ear = new T.Shape()
        ear.moveTo(520, 695).quadraticCurveTo(520, 678, 536, 678).quadraticCurveTo(552, 678, 552, 695)
        ear.lineTo(552, 722).lineTo(520, 722).closePath()
        hole(ear, 536, 695, 8)
        const mid = v + t * 31
        cast(ear, 'z', mid - 5, mid + 5, 1.4)
      }
      // A pierced pair of side webs flares out under each tower pad.
      for (const t of [-1, 1]) {
        const rib = new T.Shape()
        rib.moveTo(522, 720).lineTo(550, 720).quadraticCurveTo(550, 768, 572, 796)
        rib.lineTo(572, 800).lineTo(500, 800).lineTo(500, 796).quadraticCurveTo(522, 768, 522, 720)
        const window = new T.Path()
        window.absarc(536, 752, 6, Math.PI, 0, true)
        window.lineTo(546, 780).quadraticCurveTo(546, 786, 540, 786).lineTo(532, 786)
        window.quadraticCurveTo(526, 786, 526, 780).closePath()
        rib.holes.push(window)
        const h = v + t * 31
        cast(rib, 'z', h - 4, h + 4, 1.45)
      }
      block([536, 760, v], 8, 74, 58, 3, alloy)
      const pad = new T.Shape()
      pad.moveTo(494, v - 22).quadraticCurveTo(494, v - 36, 509, v - 36)
      pad.lineTo(563, v - 36).quadraticCurveTo(578, v - 36, 578, v - 22)
      pad.lineTo(578, v + 22).quadraticCurveTo(578, v + 36, 563, v + 36)
      pad
        .lineTo(509, v + 36)
        .quadraticCurveTo(494, v + 36, 494, v + 22)
        .closePath()
      hole(pad, 536, v, 15)
      for (const x of [506, 566]) hole(pad, x, v, 9)
      cast(pad, 'y', 797, 817, 2)
      for (const x of [506, 566])
        ring(
          'y',
          [x, 0, v],
          [
            [797, 5.6],
            [797, 6.9],
            [817, 6.9],
            [817, 5.6],
          ],
          steel,
        )
    }
    section(
      'Mount bolts',
      [-s * 0.05, 0.07, 0],
      'Each tower mount has two smaller and two larger body fasteners.',
    )
    for (const k of [-1, 1])
      for (const x of [506, 566]) {
        const r = x === 506 ? 7.5 : 8.7
        cyl(x, k * 144, 787, 795, r, steel, 6)
        cyl(x, k * 144, 795, 797, r + 2, bright)
        cyl(x, k * 144, 797, 817, 5, steel)
      }
    section(
      'Pivot bolts',
      [-s * 0.14, 0, 0],
      'A through bolt at each inner pivot locates the wishbone on its mount.',
    )
    for (const k of [-1, 1]) {
      const v = k * 144
      axial(536, 695, v - 36, v + 36, 5.8, steel)
      axial(536, 695, v + 36, v + 38, 12, bright)
      axial(536, 695, v + 38, v + 46, 9, steel, 6)
      axial(536, 695, v - 44, v - 36, 9, steel, 6)
    }
    section('Dust seal', [s * 0.061, -0.037, 0], 'A flexible boot seals the ball stud above the pinch joint.')
    ring(
      'y',
      [635, 0, 0],
      [
        [647, 10],
        [647, 14],
        [649, 16],
        [654, 16],
        [656, 14],
        [659, 17],
        [663, 20],
        [668, 20],
        [671, 18],
        [674, 21],
        [677, 21],
        [677, 10],
      ],
      rubber,
    )
    for (const [h, r] of [
      [651, 16],
      [675, 21],
    ])
      ring(
        'y',
        [635, 0, 0],
        [
          [h, r],
          [h, r + 0.65],
          [h + 1.1, r + 0.65],
          [h + 1.1, r],
        ],
        bright,
      )
    section(
      'Ball stud',
      [s * 0.08, -0.119, 0],
      'The cylindrical neck sits inside the split boss on the upright.',
    )
    ring(
      'y',
      [635, 0, 0],
      [
        [611, 0],
        [611, 8],
        [613, 9.6],
        [646, 9.6],
        [647, 9],
        [677, 9],
        [677, 0],
      ],
      steel,
    )
    section(
      'Pinch bolt',
      [s * 0.12, -0.083, 0.095],
      'A transverse bolt closes the split in the upper knuckle boss.',
    )
    axial(660, 628, -19, 19, 5, steel)
    for (const k of [-1, 1]) {
      axial(660, 628, k * 20 - 1, k * 20 + 1, 10, bright)
      axial(660, 628, k * 25 - 4, k * 25 + 4, 8.5, steel, 6)
    }
  }
  return { upright, build }
}
