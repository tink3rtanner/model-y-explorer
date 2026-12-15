import { turned } from './turned.js'
import { drilledPlate, mountingStations } from './seatHardware.js'
import { patch, profile } from './surfaces.js'
import * as T from 'three'
// Reconstructed body-in-white. Sections are in metres, in vehicle coordinates.
// Section paths follow the door openings, cowl and cast rear underbody in
// Tesla's 2025+ collision manual, figures 1–6. Not manufacturing dimensions.
export function buildStructure({
  section,
  component,
  add,
  attach,
  box,
  rod,
  pipe,
  bolt,
  beam,
  metal,
  alloy,
  steel,
  dark,
  rubber,
  bright,
}) {
  const primer = metal(0x718eab, 0.5, 0.31),
    edge = metal(0xa2bbcf, 0.56, 0.32),
    casting = metal(0x939eaa, 0.53, 0.43)
  const sides = [-1, 1]
  // Pressed mounting plate with reliefs for the shaft end and fixings.
  // Positions index the upper mount, independently of the spring seats.
  function tower(x, z, front) {
    const shape = new T.Shape()
    shape.absarc(0, 0, front ? 0.115 : 0.092, 0, 2 * Math.PI)
    const bore = (dx, dz, r) => {
      const path = new T.Path()
      path.absarc(dx, dz, r, 2 * Math.PI, 0, true)
      shape.holes.push(path)
    }
    bore(0, 0, 0.036)
    for (let j = 0; j < (front ? 3 : 2); j++) {
      const a = j * Math.PI * (front ? 2 / 3 : 1) + (front ? 0 : Math.PI / 2)
      bore(0.058 * Math.cos(a), 0.058 * Math.sin(a), 0.013)
    }
    const g = new T.ExtrudeGeometry(shape, { depth: 0.019, curveSegments: 36, bevelEnabled: false })
    add(g.rotateX(Math.PI / 2).translate(x, 0.869, z), front ? primer : casting)
  }
  const cross = (z, h, w, r, m = primer) => {
    const pts = [
      [-w, h - 0.038, z],
      [0, h, z - 0.026],
      [w, h - 0.038, z],
    ]
    beam(m, pts, r, 0.038, [0, 0, 1])
    pipe(edge, 0.006, ...pts.map(([x, y, z]) => [x, y + 0.015, z - r * 0.39]))
  }
  attach('frame')
  section('Floor & rockers', [0, -0.57, 0], 'The pressed floor meets the boxed sills on either side.', 'Fe')
  // Stamped centre floor, two seat crossmembers, boxed sill flanges.
  box(primer, 0, 0.328, -0.187, 1.565, 0.041, 1.536, 0.022)
  for (const s of sides) {
    for (let j = 0; j < 13; j++) {
      const z = -0.874 + 0.112 * j
      box(edge, 0.507 * s, 0.347, z, 0.395, 0.017, 0.039, 0.008)
      box(primer, 0.164 * s, 0.346, z, 0.172, 0.018, 0.039, 0.008)
    }
    box(steel, 0.766 * s, 0.307, -0.047, 0.097, 0.093, 1.916)
    box(primer, 0.817 * s, 0.322, -0.025, 0.097, 0.148, 1.925, 0.032)
    box(edge, 0.839 * s, 0.384, -0.032, 0.045, 0.046, 1.859)
    box(steel, 0.838 * s, 0.237, -0.027, 0.026, 0.04, 1.86, 0.005)
    for (let j = 0; j <= 14; j++) {
      const z = -0.907 + j * 0.126
      rod(steel, [s * 0.861, 0.317, z], [s * 0.869, 0.317, z], 0.012)
      rod(bright, [s * 0.863, 0.317, z], [s * 0.87, 0.317, z], 0.006, 0.006, 6)
    }
  }
  section(
    'Seat crossmembers',
    [0, 0, 0],
    'The two transverse members carry the front seat mounting points.',
    'Fe',
  )
  for (const station of mountingStations) {
    const z = station * 0.001
    box(steel, 0, 0.353, z, 1.58, 0.022, 0.158)
    box(primer, 0, 0.392, z, 1.567, 0.078, 0.116, 0.021)
    for (const x of [-0.608, -0.184, 0.184, 0.608]) {
      add(drilledPlate(98, 122, 9, [0]).scale(0.001, 0.001, 0.001).translate(x, 0.44, z), edge)
    }
    for (let j = -4; j <= 4; j++) box(steel, j * 0.135, 0.431, z, 0.077, 0.002, 0.022, 0.001)
  }
  section(
    'Bulkhead & cowl',
    [0, 0.35, -0.42],
    'The bulkhead separates the footwells from the front compartment. The cowl follows the base of the windscreen.',
    'Fe',
  )
  // Front bulkhead and cowl.
  box(primer, 0, 0.683, -1.021, 1.468, 0.576, 0.057, 0.026)
  for (let j = -5; j <= 5; j++) box(edge, j * 0.116, 0.67, -1.052, 0.04, 0.389, 0.022)
  beam(
    primer,
    [
      [0, 0.32, -0.926],
      [0, 0.489, -1.029],
      [0, 0.88, -1.043],
      [0, 0.982, -1.135],
    ],
    1.47,
    0.043,
    [1, 0, 0],
  )
  beam(
    edge,
    [
      [-0.743, 0.985, -1.023],
      [-0.391, 1.012, -1.123],
      [0, 1.023, -1.151],
      [0.391, 1.012, -1.123],
      [0.743, 0.985, -1.023],
    ],
    0.105,
    0.054,
    [0, 0, 1],
  )
  section('Roof bows', [0, 0.64, 0], 'These transverse supports bridge the two roof rails.', 'Fe')
  cross(-0.218, 1.499, 0.628, 0.096)
  cross(0.337, 1.548, 0.598, 0.12)
  cross(1.246, 1.441, 0.57, 0.142)
  for (const s of sides) {
    const side = (pts) => pts.map(([x, y, z]) => [s * x, y, z])
    const pillar = (pts, width, depth) => {
      const p = side(pts)
      beam(primer, p, width, depth, [1, 0, 0])
      beam(
        edge,
        p.map(([x, y, z]) => [x + s * (width / 2 - 0.002), y, z]),
        0.009,
        depth * 0.53,
        [1, 0, 0],
      )
    }
    section(
      (s === -1 ? 'Left' : 'Right') + ' body side',
      [s * 0.715, 0.139, 0],
      'The pillars, hinge pads and roof rail surround the two door apertures.',
      'Fe',
    )
    const a = [
      [0.812, 0.322, -0.899],
      [0.797, 0.53, -0.928],
      [0.772, 0.891, -0.97],
      [0.742, 1.04, -1.023],
      [0.703, 1.197, -0.8],
      [0.653, 1.372, -0.508],
      [0.612, 1.476, -0.217],
      [0.595, 1.504, 0.062],
      [0.585, 1.508, 0.332],
      [0.581, 1.49, 0.62],
      [0.573, 1.454, 0.933],
      [0.564, 1.401, 1.245],
      [0.557, 1.343, 1.42],
      [0.566, 1.249, 1.64],
      [0.587, 1.105, 1.916],
      [0.621, 0.974, 2.052],
    ]
    pillar(a, 0.071, 0.074)
    pillar(
      [
        [0.811, 0.345, 0.198],
        [0.812, 0.533, 0.224],
        [0.784, 0.899, 0.261],
        [0.751, 1.109, 0.272],
        [0.694, 1.28, 0.29],
        [0.631, 1.431, 0.31],
        [0.586, 1.5, 0.332],
      ],
      0.074,
      0.104,
    )
    pillar(
      [
        [0.805, 0.338, 0.864],
        [0.805, 0.53, 0.938],
        [0.765, 0.745, 1.069],
        [0.703, 1.08, 1.112],
        [0.649, 1.236, 1.14],
        [0.576, 1.415, 1.147],
      ],
      0.079,
      0.095,
    )
    pillar(
      [
        [0.718, 0.676, 1.096],
        [0.672, 1.09, 1.116],
        [0.654, 1.14, 1.287],
        [0.616, 1.154, 1.61],
        [0.611, 1.072, 1.865],
        [0.623, 0.974, 2.054],
      ],
      0.071,
      0.078,
    )
    beam(
      primer,
      side([
        [0.858, 0.365, -0.902],
        [0.858, 0.365, 0.195],
        [0.85, 0.365, 0.871],
      ]),
      0.025,
      0.061,
      [1, 0, 0],
    )
    // Pinch welds and hinge pads inside the two door apertures.
    for (const z of [-0.902, 0.248]) {
      for (const y of [0.513, 0.828]) {
        const x = s * (y < 0.6 ? 0.838 : 0.812)
        box(steel, x, y, z, 0.052, 0.091, 0.067)
        for (const u of [-0.027, 0.027])
          rod(bright, [x, y + u, z], [x + 0.032 * s, y + u, z], 0.009, 0.009, 6)
      }
    }
    pipe(
      rubber,
      0.009,
      ...side([
        [0.854, 0.405, -0.826],
        [0.855, 0.412, -0.02],
        [0.849, 0.465, 0.129],
        [0.808, 0.851, 0.175],
        [0.742, 1.179, 0.199],
        [0.626, 1.446, 0.213],
        [0.608, 1.458, -0.062],
        [0.661, 1.363, -0.443],
        [0.76, 1.04, -0.945],
        [0.808, 0.79, -0.89],
        [0.854, 0.405, -0.826],
      ]),
    )
    pipe(
      rubber,
      0.009,
      ...side([
        [0.853, 0.405, 0.313],
        [0.85, 0.408, 0.777],
        [0.798, 0.616, 0.937],
        [0.716, 1.069, 1.043],
        [0.611, 1.37, 1.072],
        [0.592, 1.438, 0.727],
        [0.612, 1.458, 0.408],
        [0.756, 1.151, 0.343],
        [0.853, 0.405, 0.313],
      ]),
    )
    section(
      'Front rails & towers',
      [0, -0.386, -0.766],
      'The rails carry front loads into the centre floor. Upper mounts support the front dampers.',
    )
    // Front longitudinal rails, suspension towers and upper braces.
    pillar(
      [
        [0.496, 0.465, -1.951],
        [0.503, 0.47, -1.807],
        [0.476, 0.508, -1.691],
        [0.427, 0.536, -1.596],
        [0.395, 0.504, -1.503],
        [0.423, 0.49, -1.391],
        [0.501, 0.462, -1.289],
        [0.518, 0.458, -1.188],
        [0.489, 0.37, -0.961],
        [0.471, 0.335, -0.789],
      ],
      0.112,
      0.13,
    )
    pillar(
      [
        [0.499, 0.472, -1.909],
        [0.614, 0.734, -1.797],
        [0.669, 0.852, -1.536],
        [0.718, 0.931, -1.24],
        [0.749, 0.981, -1.024],
      ],
      0.066,
      0.081,
    )
    beam(
      primer,
      side([
        [0.403, 0.502, -1.503],
        [0.406, 0.648, -1.493],
        [0.404, 0.789, -1.494],
        [0.405, 0.861, -1.494],
      ]),
      0.366,
      0.078,
      [0, 0, 1],
    )
    tower(s * 0.535, -1.494, true)
    for (const dz of [-0.144, 0.144]) box(primer, 0.535 * s, 0.842, -1.494 + dz, 0.242, 0.05, 0.111, 0.016)
    rod(edge, [0.535 * s, 0.869, -1.494], [0.535 * s, 0.898, -1.494], 0.116, 0.095, 36)
    rod(steel, [0.535 * s, 0.895, -1.494], [0.535 * s, 0.899, -1.494], 0.045, 0.045, 32)
    for (let i = 0; i < 3; i++)
      bolt(0.535 * s + 0.081 * Math.cos(i * 2.094), 0.898, -1.494 + 0.081 * Math.sin(i * 2.094))
    for (const z of [-1.605, -1.289])
      beam(
        edge,
        side([
          [0.508, 0.482, z],
          [0.531, 0.761, z],
          [0.628, 0.865, z],
        ]),
        0.024,
        0.104,
        [0, 0, 1],
      )
    section(
      'Rear underbody',
      [0, -0.303, 0.839],
      'Webs stiffen the cast section near the suspension mounts and luggage well.',
      'Al',
    )
    // Rear casting includes the rounded battery bay opening and ribs under the luggage floor.
    beam(
      casting,
      side([
        [0.709, 0.326, 0.483],
        [0.691, 0.341, 0.791],
        [0.582, 0.503, 1.002],
        [0.522, 0.612, 1.21],
        [0.467, 0.641, 1.367],
        [0.465, 0.643, 1.561],
        [0.512, 0.643, 1.68],
        [0.53, 0.638, 1.837],
        [0.532, 0.581, 2.16],
      ]),
      0.15,
      0.115,
      [1, 0, 0],
    )
    beam(
      casting,
      side([
        [0.718, 0.373, 0.53],
        [0.719, 0.411, 0.84],
        [0.598, 0.545, 1.084],
      ]),
      0.057,
      0.103,
      [1, 0, 0],
    )
    for (let j = 0; j < 11; j++) {
      const z = 1.08 + j * 0.091,
        y = 0.498 + Math.min(1, (z - 1.08) / 0.23) * 0.081
      beam(
        casting,
        side([
          [0.469, y + 0.042, z],
          [0.546, y - 0.045, z + 0.043],
          [0.469, y + 0.046, z + 0.091],
        ]),
        0.014,
        0.047,
        [0, 0, 1],
      )
    }
    for (const z of [1.019, 1.755]) {
      rod(casting, [0.53 * s, 0.428, z], [0.53 * s, 0.635, z], 0.063, 0.086)
      for (let i = 0; i < 8; i++) {
        const x = s * 0.53 + 0.122 * Math.cos(i * 0.7854),
          zz = z + 0.122 * Math.sin(i * 0.7854)
        beam(
          casting,
          [
            [s * 0.53, 0.451, z],
            [x, 0.589, zz],
          ],
          0.013,
          0.037,
          [0, 1, 0],
        )
      }
      rod(steel, [0.53 * s, 0.422, z], [0.53 * s, 0.432, z], 0.023)
    }
    beam(
      casting,
      side([
        [0.534, 0.614, 1.055],
        [0.592, 0.83, 1.219],
        [0.491, 0.842, 1.37],
        [0.455, 0.844, 1.49],
        [0.487, 0.841, 1.607],
        [0.616, 0.822, 1.641],
        [0.542, 0.65, 1.845],
      ]),
      0.132,
      0.081,
      [1, 0, 0],
    )
    // Carry the rear spring seat up into the ribbed rear casting.
    add(
      turned(
        'y',
        [s * 0.497, 0, 1.496],
        [
          [0.489, 0.03],
          [0.489, 0.062],
          [0.496, 0.063],
          [0.505, 0.049],
          [0.569, 0.047],
          [0.594, 0.06],
          [0.594, 0.03],
        ],
        96,
      ),
      casting,
    )
    tower(s * 0.607, 1.491, false)
    rod(alloy, [0.607 * s, 0.869, 1.491], [0.607 * s, 0.906, 1.491], 0.09, 0.071)
    bolt(s * 0.607, 0.906, 1.491)
    pillar(
      [
        [0.533, 0.582, 2.142],
        [0.627, 0.785, 2.115],
        [0.624, 0.988, 2.04],
      ],
      0.09,
      0.112,
    )
    for (const [z, y, depth] of [
      [-1.503, 0.357, 0.228],
      [1.387, 0.364, 0.18],
    ]) {
      section(
        z < 0 ? 'Front wheelhouses' : 'Rear wheelhouses',
        [0, 0.51, z < 0 ? -0.85 : 0.85],
        'The arched inner panels provide space for suspension travel.',
      )
      const arch = []
      for (let i = 0; i <= 112; i++) {
        const theta = -0.183 + (i * (Math.PI + 0.366)) / 112
        arch.push([0.744 * s, y + 0.423 * Math.sin(theta), z + 0.428 * Math.cos(theta)])
      }
      beam(z < 0 ? primer : casting, arch, depth, 0.023, [1, 0, 0])
      for (const x of [z > 0 ? 0.667 : 0.65, 0.845])
        beam(
          edge,
          arch.map(([_, y, z]) => [x * s, y, z]),
          0.018,
          0.039,
          [1, 0, 0],
        )
    }
  }
  section(
    'Rear underbody',
    [0, -0.303, 0.839],
    'Webs stiffen the cast section near the suspension mounts and luggage well.',
    'Al',
  )
  box(casting, 0, 0.602, 1.383, 1.057, 0.076, 0.681, 0.037)
  for (const z of [1.072, 1.658]) {
    // Arch the forward web over the top of the rear drive unit.
    const rise = z < 1.2 ? 0.064 : 0
    box(casting, 0, 0.558 + rise / 2, z, 1.086, 0.113 - rise, 0.066)
    for (let j = 0; j < 13; j++)
      beam(
        alloy,
        [
          [-0.52 + j * 0.079, 0.567 + rise * 0.5, z - 0.039],
          [-0.48 + j * 0.079, 0.511 + rise, z + 0.031],
          [-0.44 + j * 0.079, 0.567 + rise * 0.5, z - 0.039],
        ],
        0.015,
        0.016,
        [0, 1, 0],
      )
  }
  box(casting, 0, 0.59, 2.134, 1.121, 0.091, 0.097)
  for (let j = -4; j <= 4; j++) box(alloy, j * 0.105, 0.641, 1.382, 0.051, 0.012, 0.429)
  component(
    'rearBeam',
    0,
    'Rear bumper beam',
    [0, -0.13, 1.09],
    'The swept crossmember attaches to the ends of the rear rails. Its end flanges share the mounting studs with the optional hitch.',
    'rear frame diffuser',
  )
  section(
    'Swept beam',
    [0, 0, 0],
    'The integrated end flanges mount to the rear rails. Aluminium and steel versions are documented.',
  )
  beam(
    alloy,
    [
      [-0.667, 0.565, 2.165],
      [-0.398, 0.565, 2.23],
      [0, 0.565, 2.246],
      [0.398, 0.565, 2.23],
      [0.667, 0.565, 2.165],
    ],
    0.114,
    0.061,
    [0, 1, 0],
  )
  for (const s of sides) {
    box(alloy, s * 0.532, 0.568, 2.179, 0.14, 0.12, 0.044, 0.009)
    box(steel, s * 0.532, 0.569, 2.157, 0.158, 0.155, 0.011, 0.004)
  }
  section(
    'Six mounting nuts',
    [0, 0, 0.152],
    'Three nuts on each end flange retain the beam. The stud pattern is illustrative.',
    'Fe',
  )
  for (const s of sides)
    for (const [x, y] of [
      [0.48, 0.63],
      [0.584, 0.63],
      [0.532, 0.508],
    ]) {
      rod(steel, [s * x, y, 2.148], [s * x, y, 2.188], 0.005)
      rod(bright, [s * x, y, 2.162], [s * x, y, 2.166], 0.014)
      rod(steel, [s * x, y, 2.166], [s * x, y, 2.178], 0.009, 0.009, 6)
    }
  component(
    'cargo',
    2,
    'Rear luggage well',
    [0, 0.53, 0.927],
    'The lower boot tub fits between the ends of the rear casting behind the drive unit. The load floor covers its open top.',
    'frame rearBeam hatch',
  )
  section(
    'Moulded luggage tub',
    [0, 0, 0],
    'The underfloor well has a raised flange and tapered corners to clear the rear casting. The profile is estimated.',
  )
  // Rounded rectangular sections form an open tub with a rolled lip and
  // a return down the outside. The carpet follows the bottom fillet.
  const tub = profile([
    [0, 0.002, 0.002, 0.413],
    [0.17, 0.28, 0.092, 0.413],
    [0.32, 0.361, 0.129, 0.415],
    [0.41, 0.382, 0.141, 0.432],
    [0.64, 0.394, 0.148, 0.584],
    [0.78, 0.407, 0.155, 0.705],
    [0.84, 0.414, 0.159, 0.716],
    [0.89, 0.425, 0.168, 0.722],
    [0.93, 0.427, 0.172, 0.713],
    [1, 0.42, 0.167, 0.7],
  ])
  const power = (x) => Math.sign(x) * Math.abs(x) ** 0.3
  function well(u, v) {
    const [x, z, y] = tub(v),
      a = u * Math.PI * 2
    return [x * power(Math.sin(a)), y, 1.909 + z * power(Math.cos(a))]
  }
  add(patch(144, 60, well), dark)
  add(
    patch(144, 28, (u, v) => {
      const [x, y, z] = well(u, v * 0.78)
      return [x * 1.017, y - 0.012, 1.909 + (z - 1.909) * 1.045]
    }),
    rubber,
  )
  for (let j = -6; j <= 6; j++) box(rubber, j * 0.052, 0.414, 1.909, 0.012, 0.006, 0.189, 0.003)
  section(
    'Load floor',
    [0, 0.241, 0],
    'The carpeted board lifts to expose the well. A recessed fabric loop sits at the rear edge.',
  )
  box(dark, 0, 0.735, 1.909, 0.859, 0.024, 0.351, 0.012)
  for (let j = -3; j <= 3; j++) box(rubber, j * 0.113, 0.724, 1.909, 0.008, 0.005, 0.322, 0.002)
  box(rubber, 0, 0.747, 2.019, 0.098, 0.004, 0.048, 0.002)
  beam(
    steel,
    [
      [0, 0.749, 2.005],
      [0, 0.759, 2.033],
      [0, 0.753, 2.047],
      [0, 0.749, 2.025],
    ],
    0.023,
    0.003,
    [1, 0, 0],
  )
  for (const s of sides) {
    const suffix = s < 0 ? 'l' : 'r'
    const loc = s < 0 ? 'Left' : 'Right'
    component(
      'sill' + suffix,
      0,
      loc + ' rocker cover',
      [s * 0.7, -0.313, 0],
      'This moulded sill cover clips over the structural rocker below both door openings.',
      'frame flDoor' + suffix + ' rlDoor' + suffix,
    )
    section(
      'Rocker skin',
      [s * 0.15, 0, 0],
      'The turned lip runs between the two wheel openings. Eleven tabs engage the inner carrier.',
    )
    // Sweep the turned lower lip up toward the wheel openings. A
    // separate return hides the clip rail beneath the door shut line.
    const skirt = profile([
      [0, 0.824, 0.289],
      [0.13, 0.901, 0.297],
      [0.25, 0.928, 0.291],
      [0.37, 0.932, 0.271],
      [0.5, 0.921, 0.246],
      [0.67, 0.931, 0.213],
      [0.77, 0.923, 0.202],
      [0.89, 0.865, 0.19],
      [1, 0.805, 0.195],
    ])
    function rocker(u, v) {
      const [x, y] = skirt(v),
        flare = Math.abs(2 * u - 1) ** 6
      return [s * (x + 0.006 * flare), y + 0.014 * flare * (1 - v), -1.055 + u * 1.975]
    }
    add(patch(88, 32, rocker), rubber)
    for (const edge of [0, 1])
      add(
        patch(1, 32, (u, v) => {
          const [x, y, z] = rocker(edge, v)
          return [u ? x : s * 0.805, y, z]
        }),
        rubber,
      )
    beam(
      dark,
      Array.from({ length: 49 }, (_, i) => rocker(i / 48, 0.64)),
      0.012,
      0.009,
    )
    for (let i = 0; i < 11; i++) {
      const z = -0.975 + i * 0.181
      box(dark, s * 0.9, 0.258, z, 0.055, 0.011, 0.029, 0.003)
      rod(steel, [s * 0.873, 0.258, z], [s * 0.855, 0.258, z], 0.006, 0.009)
    }
    section('Carrier', [0, 0, 0], 'Ten clips and two end bolts hold the carrier. Their spacing is estimated.')
    box(dark, s * 0.859, 0.26, -0.041, 0.094, 0.054, 1.95, 0.009)
    for (let i = 0; i < 10; i++) {
      const z = -0.85 + i * 0.178
      rod(steel, [s * 0.84, 0.286, z], [s * 0.84, 0.298, z], 0.007, 0.01)
      rod(rubber, [s * 0.84, 0.298, z], [s * 0.84, 0.302, z], 0.011)
    }
    for (const z of [-0.982, 0.884]) bolt(s * 0.844, 0.285, z)
    for (const f of [true, false]) {
      const code = (f ? 'f' : 'r') + suffix,
        z = f ? -1.503 : 1.387,
        y = f ? 0.356 : 0.363
      component(
        'liner' + code,
        0,
        loc + (f ? ' front' : ' rear') + ' wheel liner',
        [s * 0.646, 0.074, f ? -0.374 : 0.374],
        'The curved liner sits inside the wheel opening, shielding the wheelhouse from spray and debris.',
        'frame tyre' + code + ' ' + (f ? 'fender' : 'quarter') + suffix,
      )
      // Opening radius and lateral station in mm, sampled along the
      // wheel arch. The rear opening flares out towards the rocker.
      const boundary = profile(
        f
          ? [
              [-9, 428, 922],
              [0, 427, 930],
              [10, 424, 938],
              [25, 423, 950],
              [40, 424, 954],
              [55, 429, 952],
              [70, 429, 951],
              [85, 431, 950],
              [100, 431, 949],
              [115, 432, 948],
              [130, 431, 948],
              [145, 426, 946],
              [160, 423, 941],
              [175, 420, 934],
              [189, 420, 928],
            ]
          : [
              [-9, 455, 912],
              [0, 451, 920],
              [10, 447, 930],
              [25, 441, 945],
              [40, 437, 950],
              [55, 429, 954],
              [70, 428, 956],
              [85, 429, 956],
              [100, 432, 959],
              [115, 436, 960],
              [130, 439, 959],
              [145, 442, 958],
              [160, 441, 955],
              [175, 444, 945],
              [189, 444, 938],
            ],
      )
      const angle = (u) => ((u * 198 - 9) * Math.PI) / 180
      // A continuous curved return tucks behind the lip. Give it a
      // rounded edge and enough depth to meet the wheelhouse behind it.
      const section = profile([
        [0, 0, 0],
        [0.58, 0.92, 0],
        [0.71, 0.982, 0.11],
        [0.8, 1, 0.42],
        [0.91, 1, 1],
        [1, 0.96, 1.08],
      ])
      function liner(u, v) {
        const a = angle(u),
          [radius, lateral] = boundary(u * 198 - 9)
        const [span, lift] = section(v)
        const x = 0.662 + span * (0.001 * lateral - 0.676)
        const r = 0.404 + lift * (radius * 0.001 - 0.391)
        return [x * s, y + r * Math.sin(a), z + r * Math.cos(a)]
      }
      add(patch(144, 22, liner), rubber)
      add(
        // Leave a service opening for the upright, shaft and steering links.
        patch(144, 1, (u, v) => {
          if (v) return liner(u, 0)
          const a = angle(u)
          const r = 0.215 + (f ? 0.101 : 0.045) * Math.sin(a) ** 4
          return [s * 0.662, y + r * Math.sin(a), z + r * Math.cos(a)]
        }),
        rubber,
      )
      for (let j = 1; j < 40; j += 5) {
        const [x, ya, za] = liner(j / 40, 0.82)
        rod(steel, [x - 0.004 * s, ya, za], [x + 0.002 * s, ya, za], 0.006)
      }
    }
  }
}
