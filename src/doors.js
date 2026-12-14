import * as T from 'three'
// Based on the left-side regulator closeout panel photos. Reflect the
// nominal rail layout for the opposite side. Positions in metres.
export function doorHardware({
  box,
  rod,
  beam,
  pipe,
  add,
  section,
  attach,
  parts,
  metal,
  steel,
  alloy,
  dark,
  rubber,
  bright,
}) {
  const polymer = metal(0x242933, 0.16, 0.46),
    nylon = metal(0xeeeae1, 0.13, 0.33)
  for (const side of ['l', 'r'])
    for (const front of [true, false]) {
      const id = (front ? 'flDoor' : 'rlDoor') + side,
        s = side === 'l' ? -1 : 1
      const z = front ? -0.353 : 0.662,
        dir = (n, y = 0) => [s * n, y, 0]
      const shell = {
        name: 'Door shell & trim',
        delta: dir(0.455),
        description: 'The painted shell carries the outer handle and the seals around the window opening.',
      }
      for (const m of parts.get(id).group.children) m.userData.section = shell
      attach(id)
      const outline = front
        ? [
            [-0.49, 0.436],
            [-0.451, 0.612],
            [-0.372, 0.695],
            [-0.289, 0.887],
            [-0.234, 0.913],
            [0.014, 0.899],
            [0.113, 0.913],
            [0.399, 0.917],
            [0.435, 0.836],
            [0.424, 0.773],
            [0.501, 0.714],
            [0.389, 0.578],
            [0.311, 0.385],
            [-0.426, 0.376],
          ]
        : [
            [-0.312, 0.49],
            [-0.308, 0.767],
            [-0.231, 0.951],
            [0.236, 0.995],
            [0.312, 0.968],
            [0.377, 0.901],
            [0.216, 0.742],
            [0.199, 0.631],
            [0.102, 0.499],
            [-0.125, 0.433],
          ]
      section(
        'Regulator closeout panel',
        dir(-0.202),
        'The ribbed inner panel supports the window mechanism and closes the access aperture in the door.',
      )
      const shape = new T.Shape(outline.map(([l, h]) => new T.Vector2(-l, h)))
      const g = new T.ExtrudeGeometry(shape, {
        depth: 0.014,
        bevelThickness: 0.004,
        bevelSize: 0.005,
        bevelSegments: 2,
      })
      add(g.rotateY(Math.PI / 2).translate(s * 0.807 - 0.007, 0, z), polymer)
      const edge = outline.map(([l, h]) => [s * 0.796, h, z + l])
      for (let i = 0; i < edge.length; i++) {
        const a = edge[i],
          b = edge[(i + 1) % edge.length]
        rod(rubber, a, b, 0.008)
        const [x, y, q] = a
        rod(steel, [x, y, q], [x - 0.009 * s, y, q], 0.009, 0.009, 6)
      }
      for (const j of [-1, 0, 1]) {
        const y = 0.706 + j * 0.112
        const span = front ? 0.334 : 0.165
        beam(
          dark,
          [
            [s * 0.795, y - 0.043, z - span],
            [s * 0.795, y - 0.012, z - 0.043],
            [s * 0.795, y + 0.058, z + span],
          ],
          0.013,
          0.011,
          [1, 0, 0],
        )
      }
      const axis = (m, x, h, l, r, b, n = 32) =>
        rod(m, [s * (x - b / 2), h, z + l], [s * (x + b / 2), h, z + l], r, r, n)
      const low = front ? 0.428 : 0.53,
        high = front ? 0.971 : 1.047
      const tops = [],
        bottoms = []
      for (const k of [-1, 1]) {
        const u = (front ? 0.244 : 0.148) * k,
          lower = low + (!front && k > 0 ? 0.122 : 0)
        const top = [s * 0.857, high, z + u],
          base = [s * 0.859, lower, z + u - 0.049]
        tops.push(top)
        bottoms.push(base)
        section(
          (k < 0 ? 'Forward' : 'Aft') + ' guide rail',
          dir(0.182),
          'The guide channel constrains its sliding carrier. A pulley at each end redirects the regulator cable.',
          'Fe',
        )
        beam(steel, [base, top], 0.044, 0.014, [0, 0, 1])
        for (const t of [-1, 1])
          beam(
            alloy,
            [base, top].map(([x, y, q]) => [s * 0.868, y, q + t * 0.019]),
            0.007,
            0.011,
            [0, 0, 1],
          )
        for (const [x, y, q] of [base, top]) {
          axis(dark, 0.864, y, q - z, 0.034, 0.024)
          axis(nylon, 0.879, y, q - z, 0.024, 0.013)
          axis(bright, 0.888, y, q - z, 0.008, 0.009, 6)
        }
        for (const y of [lower + 0.038, high - 0.095]) {
          const l = u - (0.049 * (high - y)) / (high - lower)
          axis(dark, 0.837, y, l, 0.019, 0.044)
          axis(bright, 0.812, y, l, 0.009, 0.019, 6)
        }
        section(
          'Glass carriers',
          dir(0.237, 0.131),
          'The two clamps hold the lower edge of the frameless window. The carriers slide along the rails together.',
        )
        box(dark, s * 0.866, high - 0.055, z + u, 0.041, 0.079, 0.062)
        box(alloy, s * 0.854, high + 0.017, z + u, 0.037, 0.089, 0.083)
        for (const i of [-1, 1]) axis(bright, 0.876, high + 0.018, u + 0.022 * i, 0.008, 0.017, 6)
        box(rubber, s * 0.852, high + 0.058, z + u, 0.041, 0.009, 0.079, 0.004)
      }
      section(
        'Cable & drum',
        dir(0.058),
        'The motor winds the cable around a drum. A tensioned cable loop coordinates the two sliding carriers.',
      )
      const H = front ? 0.741 : 0.799
      axis(dark, 0.839, H, 0, 0.064, 0.03)
      axis(steel, 0.861, H, 0, 0.047, 0.018)
      for (let j = 0; j < 4; j++)
        add(
          new T.TorusGeometry(0.044, 0.0022, 6, 40)
            .rotateY(Math.PI / 2)
            .translate(s * (0.867 + j * 0.004), H, z),
          bright,
        )
      const mid = [s * 0.872, H, z]
      pipe(rubber, 0.005, tops[0], [s * 0.868, high - 0.018, z], tops[1])
      pipe(rubber, 0.006, bottoms[0], [s * 0.871, low + 0.058, z], mid)
      pipe(rubber, 0.006, bottoms[1], [s * 0.874, H - 0.098, z + 0.056], mid)
      for (let j = 0; j < 2; j++) rod(bright, tops[j], bottoms[j], 0.002)
      section(
        'Window motor',
        dir(-0.397),
        'An electric motor turns the drum through a compact gearbox on the cabin side of the panel. Copper is shown as an example winding material.',
        'Cu',
      )
      axis(nylon, 0.772, H, 0, 0.071, 0.051, 48)
      axis(polymer, 0.805, H, 0, 0.024, 0.052)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        rod(nylon, [s * 0.745, H, z], [s * 0.745, H + 0.065 * Math.cos(a), z + 0.065 * Math.sin(a)], 0.003)
        if (i % 4 === 0) axis(steel, 0.741, H + 0.064 * Math.cos(a), 0.064 * Math.sin(a), 0.008, 0.016, 6)
      }
      box(alloy, s * 0.77, H + 0.049, z + 0.092, 0.066, 0.051, 0.128, 0.021)
      box(polymer, s * 0.774, H + 0.01, z + 0.128, 0.047, 0.043, 0.054)
      if (front) {
        section(
          'Door speaker',
          dir(-0.368, -0.112),
          'The low-mounted driver is secured to the inner door panel. The surround allows the cone to move relative to the basket.',
        )
        const q = -0.342
        // Concentric ribs over the cone and radial basket supports.
        for (let i = 1; i <= 13; i++)
          add(
            new T.TorusGeometry(i * 0.008, 0.001, 6, 64)
              .rotateY(Math.PI / 2)
              .translate(0.72 * s, 0.535, z + q),
            steel,
          )
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6
          const rim = (r, x) => [s * x, 0.535 + r * Math.cos(a), z + q + r * Math.sin(a)]
          rod(steel, rim(0, 0.72), rim(0.111, 0.72), 0.0013)
          rod(dark, rim(0.111, 0.72), rim(0.111, 0.765), 0.003)
        }
        axis(steel, 0.818, 0.535, q, 0.065, 0.068, 48)
        axis(rubber, 0.783, 0.535, q, 0.121, 0.035, 64)
        rod(polymer, [s * 0.759, 0.535, z + q], [s * 0.736, 0.535, z + q], 0.105, 0.042, 64)
        axis(dark, 0.731, 0.535, q, 0.042, 0.014, 48)
        add(
          new T.TorusGeometry(0.109, 0.008, 10, 72).rotateY(Math.PI / 2).translate(0.762 * s, 0.535, z + q),
          dark,
        )
      }
    }
}
