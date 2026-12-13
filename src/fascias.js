import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { batch, finish, patch, profile } from './surfaces.js'

// Small surface details in millimetres, mounted to the same bodies as the
// original light housings, bumper covers and liftgate.
export function fascias(parts) {
  const { push, flush } = batch(parts)
  const rubber = finish(0x0d1015, 0.09, 0.55),
    piano = finish(0x111318, 0.43, 0.19),
    al = finish(0xadb3b8, 0.74, 0.29)
  const red = finish(0x990011, 0.22, 0.23, { emissive: 0xfc0610, emissiveIntensity: 0.66 })
  const white = finish(0xe3f7ff, 0.05, 0.15, { emissive: 0xd3ecff, emissiveIntensity: 2 })
  const optic = finish(0x204474, 0.62, 0.093),
    edge = finish(0x46484e, 0.55, 0.33)
  const tag = (id, name, delta, description, material) => {
    flush()
    for (const m of parts.get(id).group.children)
      m.userData.section ??= { name, description, delta, material }
  }
  const put = (id, m, g) => push(id, m, g.scale(0.001, 0.001, 0.001))
  function block(id, m, x, y, z, w, h, d, r = 1, angle = 0) {
    put(id, m, new RoundedBoxGeometry(w, h, d, 2, r).rotateX(angle).translate(x, y, z))
  }
  function circle(id, m, x, y, z, r, l) {
    put(id, m, new T.CylinderGeometry(r, r, l, 36).rotateX(Math.PI / 2).translate(x, y, z))
  }
  tag(
    'bumper',
    'Bumper cover & ducts',
    [0, 0, 0],
    'The painted surface wraps around the front corners. The lower opening directs air toward the cooling stack.',
  )
  block('bumper', rubber, 0, 325, -2183, 1164, 195, 18, 6)
  for (let j = -45; j <= 45; j++) {
    const x = j * 12
    block('bumper', piano, x, 337, -2197, 3, 143, 13)
  }
  for (let j = -3; j <= 3; j++) block('bumper', rubber, 0, 334 + j * 19, -2214, 1114, 3, 14)
  tag(
    'bumper',
    'Intake grille',
    [0, -0.108, 0.227],
    'The narrow ribs span the opening ahead of the shutter and cooling stack.',
  )
  for (const [m, r, z, d] of [
    [piano, 15, -2354, 10],
    [edge, 11, -2359, 4],
    [optic, 9, -2361, 3],
    [rubber, 5, -2363, 2],
  ])
    circle('bumper', m, 0, 412, z, r, d)
  tag(
    'bumper',
    'Front camera',
    [0, 0.072, -0.182],
    'The front camera looks through a small aperture above the air intake.',
  )

  tag(
    'bar',
    'Lamp housing',
    [0, 0, 0],
    'The long lens follows the leading edge of the bonnet and wraps onto each wing.',
  )
  const path = profile([
    [0, 738, -2318],
    [162, 738, -2316],
    [319, 742, -2309],
    [426, 744, -2298],
    [506, 747, -2283],
    [555, 754, -2263],
    [615, 758, -2233],
    [670, 765, -2197],
    [734, 775, -2142],
    [795, 786, -2076],
    [840, 796, -2013],
    [867, 818, -1923],
  ])
  // Sweep along the lamp rather than across its width. The outer ends
  // turn steeply back, so the last few mm need more cross sections.
  for (const side of [-1, 1]) {
    put(
      'bar',
      white,
      patch(216, 12, (u, v) => {
        const x = 861 * Math.sin(u * 1.525),
          [y, z] = path(x)
        const flare = T.MathUtils.smoothstep(x, 480, 789)
        const half = (6 + 9 * flare) * (1 - 0.96 * T.MathUtils.smoothstep(x, 837, 861))
        const dy = (2 * v - 1) * half
        return [x * side, y + dy, z - 3.2 + dy * 0.33 - 1.8 * Math.sin(v * Math.PI)]
      }),
    )
  }
  tag(
    'bar',
    'Daytime light guide',
    [0, 0.092, -0.096],
    'A slim continuous guide carries the white light across the nose.',
  )
  tag(
    'rear',
    'Rear fascia',
    [0, 0, 0],
    'The outer fascia carries the rear reflectors and meets the lower diffuser.',
  )
  block('rear', piano, 0, 444, 2311, 335, 170, 14, 7, 0.431)
  block('rear', rubber, 0, 441, 2319, 316, 153, 5, 2, 0.431)
  for (const s of [-1, 1])
    for (const y of [-1, 1]) {
      circle('rear', edge, 89 * s, 441 + 55 * y, 2324 + 25 * y, 7, 5)
      circle('rear', rubber, 89 * s, 441 + 55 * y, 2327 + 25 * y, 3, 3)
    }
  tag(
    'rear',
    'Plate carrier',
    [0, 0, 0.199],
    'The licence plate fits over a sloped carrier between the two reflectors.',
  )

  tag(
    'tail',
    'Reflector & lens',
    [0, 0, 0],
    'The centre panel uses an indirect light reflected from the upper edge.',
  )
  put(
    'tail',
    red,
    patch(108, 4, (u, v) => {
      const x = (u - 0.5) * 1344,
        y = 1061 + 8 * v
      return [x, y, 2142 - 1.55 * (y - 1061) - 0.00014 * x * x]
    }),
  )
  tag(
    'tail',
    'Indirect light strip',
    [0, 0.129, 0.075],
    'A continuous strip illuminates the recessed panel below the lip.',
  )
  // The five glyphs lie on a curved, steeply raked reflector.
  const paths = [
    [
      [-15, 9, 15, 9],
      [0, 6, 0, -9],
    ],
    [
      [-14, 9, 14, 9],
      [-14, 0, 14, 0],
      [-14, -9, 14, -9],
    ],
    [
      [14, 9, -13, 9],
      [-13, 9, -13, 0],
      [-13, 0, 13, 0],
      [13, 0, 13, -9],
      [13, -9, -14, -9],
    ],
    [
      [-13, 9, -13, -9],
      [-13, -9, 14, -9],
    ],
    [
      [-14, 9, 14, 9],
      [-12, -9, -12, 1],
      [-12, 1, 12, 1],
      [12, 1, 12, -9],
    ],
  ]
  for (const [i, segments] of paths.entries())
    for (const [a, b, c, d] of segments) {
      const x = (i - 2) * 118 + (a + c) / 2,
        y = 1034 + (b + d) * 0.5
      block(
        'tail',
        piano,
        x,
        y,
        2186 - (y - 1034) * 1.62 - 0.000155 * x * x,
        Math.abs(a - c) + 3,
        (Math.abs(b - d) + 3) * 1.9,
        5,
        1,
        -1.02,
      )
    }
  tag('tail', 'Liftgate lettering', [0, 0.04, 0.214], 'The dark letters sit on the curved light panel.')
  tag('hatch', 'Liftgate panels', [0, 0, 0], 'The outer liftgate panels frame the rear light assembly.')
  function badge(m, x, y, w, h, depth) {
    put(
      'hatch',
      m,
      new RoundedBoxGeometry(w, h, 2, 1, 0.8)
        .rotateX(-0.245)
        .rotateY(0.137)
        .translate(x, y, 2270 - 0.245 * (y - 782) - 0.137 * (x - 487) + depth),
    )
  }
  badge(al, 487, 782, 111, 46, 3)
  badge(piano, 487, 782, 107, 42, 5)
  for (let i = -4; i <= 4; i++) {
    const w = 89 - Math.abs(i) * 8
    badge(i < 0 ? al : red, 487 + i * 2, 782 + i * 4, w, 2.25, 7)
  }
  tag(
    'hatch',
    'Performance emblem',
    [0.107, 0, 0.12],
    'The liftgate carries the model-specific accent badge. The relief here is illustrative.',
  )
}
