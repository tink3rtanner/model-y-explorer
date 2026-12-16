import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { finish, vec, patch } from './surfaces.js'
const rubber = finish(0x121519, 0.04, 0.73),
  satin = finish(0x262a31, 0.28, 0.41),
  spring = finish(0x444951, 0.74, 0.27),
  pin = finish(0x898e96, 0.86, 0.24)
const up = vec(0, 0.83, -0.558).normalize(),
  back = vec(0, -up.z, up.y)
export function wipers(parts) {
  const glass = parts.get('wind').group.children.find((m) => m.userData.section?.name === 'Outer skin')
  const group = parts.get('wipers').group
  let section
  function put(mat, g) {
    const mesh = new T.Mesh(g.scale(0.001, 0.001, 0.001), mat)
    mesh.userData.section = section
    group.add(mesh)
  }
  function block(mat, p, w, h, d, r, axis = vec(1, 0, 0)) {
    const lateral = axis.clone().cross(up).normalize()
    const frame = new T.Matrix4().makeBasis(axis, lateral.clone().cross(axis), lateral)
    put(mat, new RoundedBoxGeometry(w, h, d, 3, r).applyMatrix4(frame.setPosition(p)))
  }
  // Sweep a closed section through the stations. Keep sharp corners on the rubber neck.
  function beam(mat, path, outline) {
    const n = outline.length
    const g = patch(n, path.length - 1, (u, v) => {
      const [depth, height] = outline[Math.round(u * n) % n]
      return path[Math.round(v * (path.length - 1))]
        .clone()
        .addScaledVector(up, height)
        .addScaledVector(back, depth)
    })
    // Close both ends, including the concave section of the wiping edge.
    const faces = T.ShapeUtils.triangulateShape(
      outline.map((v) => new T.Vector2(...v)),
      [],
    )
    const indices = Array.from(g.index.array)
    const end = (path.length - 1) * (n + 1)
    for (const [a, b, c] of faces) indices.push(a, b, c, end + c, end + b, end + a)
    g.setIndex(indices)
    put(mat, g)
  }
  const base = (x) => vec(x, 1110 - 0.000012 * x * x, -1218 + 0.00031 * x * x)
  section = {
    name: 'Cowl channel',
    delta: [0, -0.09, -0.04],
    description: 'The rain channel sits below the arms, along the lower edge of the windscreen.',
  }
  const sill = Array.from({ length: 161 }, (_, i) => base((i - 80) * 8))
  beam(satin, sill, [
    [-24, -9],
    [-34, -12],
    [-81, -11],
    [-81, -7],
    [-36, -8],
    [-28, -8],
    [-28, -4],
    [-22, 2],
    [-16, 2],
    [-13, -2],
    [10, -2],
    [16, 3],
    [19, 3],
    [19, -8],
  ])
  beam(rubber, sill, [
    [14, 3],
    [14, 5],
    [16, 7],
    [19, 7],
    [21, 5],
    [21, 3],
  ])
  const channel = section
  for (const [side, start, len, pivot] of [
    ['Driver', -610, 650, 95],
    ['Passenger', 60, 500, 610],
  ]) {
    const s = side === 'Driver' ? -1 : 1
    // Measure along the curved lip. The projected span is shorter than the blade.
    function surface(x) {
      const z = -1179 + 0.00036 * x * x
      const ray = new T.Raycaster(vec(x * 0.001, 2, z * 0.001), vec(0, -1, 0))
      const hit = ray.intersectObject(glass)[0]
      if (!hit) throw Error('Wiper off windscreen at ' + x)
      return vec(x, hit.point.y * 1000 + 0.19, z)
    }
    const path = [surface(start)]
    let length = 0
    while (length < len) {
      const p = path.at(-1),
        q = surface(p.x + 4),
        step = p.distanceTo(q)
      if (length + step >= len) {
        path.push(surface(p.x + (4 * (len - length)) / step))
        break
      }
      path.push(q)
      length += step
    }
    section = {
      name: side + ' lip',
      delta: [s * 0.05, -0.024, 0.05],
      description: 'A narrow rubber edge follows the glass. A flexible neck lets it tip as the arm reverses.',
    }
    beam(rubber, path, [
      [0, 0],
      [-0.32, 0.3],
      [-0.7, 3],
      [-2, 3.6],
      [-2, 4.3],
      [-0.65, 4.3],
      [-0.65, 5.3],
      [-3, 5.3],
      [-3, 7],
      [3, 7],
      [3, 5.3],
      [0.65, 5.3],
      [0.65, 4.3],
      [2, 4.3],
      [2, 3.6],
      [0.7, 3],
      [0.32, 0.3],
    ])
    section = {
      name: side + ' beam',
      delta: [s * 0.05, 0.042, 0],
      description:
        'Spring strips distribute the arm load. The tapered spoiler runs up to the centre adapter.',
    }
    beam(spring, path, [
      [-6, 7],
      [-6, 7.9],
      [6, 7.9],
      [6, 7],
    ])
    const mid = Math.round(path.length / 2)
    const axis = (i) =>
      path[Math.min(i + 1, path.length - 1)]
        .clone()
        .sub(path[Math.max(i - 1, 0)])
        .normalize()
    const at = (i, h, d = 0) => path[i].clone().addScaledVector(up, h).addScaledVector(back, d)
    for (const a of [path.slice(1, mid - 6), path.slice(mid + 7, -1)]) {
      beam(satin, a, [
        [-7, 8],
        [-7, 10],
        [-6, 11],
        [-4, 11.6],
        [-1, 13],
        [2, 16],
        [3, 18],
        [4.4, 18],
        [5, 16],
        [6, 11],
        [7, 10],
        [7, 8],
      ])
    }
    for (const i of [2, path.length - 3]) block(satin, at(i, 13.5), 17, 10, 16, 2, axis(i))
    section = {
      name: side + ' adapter',
      delta: [s * 0.05, 0.123, -0.04],
      description: 'The latch retains the blade on the arm. The transverse pin allows the blade to rock.',
    }
    const dir = axis(mid)
    beam(rubber, path.slice(mid - 7, mid + 8), [
      [-8, 7.9],
      [-8, 15],
      [-6, 17],
      [6, 17],
      [8, 15],
      [8, 7.9],
    ])
    block(satin, at(mid, 21), 43, 13, 20, 3, dir)
    block(rubber, at(mid, 27.7), 16, 1.6, 14, 0.7, dir)
    block(spring, at(mid, 29), 13, 2.5, 11, 1, dir)
    for (let j = -2; j <= 2; j++)
      block(satin, at(mid, 30.3).addScaledVector(dir, 2 * j), 0.85, 0.55, 8, 0.25, dir)
    function axle(p, r, h, direction, mat, segments = 40) {
      const q = new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), direction)
      put(mat, new T.CylinderGeometry(r, r, h, segments).applyQuaternion(q).translate(...p))
    }
    const across = dir.clone().cross(up).normalize()
    axle(at(mid, 19), 4.4, 20.4, across, rubber)
    axle(at(mid, 19), 3.1, 21, across, pin)
    axle(at(mid, 19), 1.7, 21.2, across, spring)
    // Paired moulded recesses beside the thumb pad.
    for (const j of [-1, 1]) {
      const inset = at(mid, 27.5).addScaledVector(dir, j * 14)
      block(rubber, inset, 7, 0.4, 12, 0.18, dir)
      block(satin, inset.addScaledVector(up, 0.18), 6, 0.22, 11, 0.09, dir)
    }
    section = channel
    const foot = base(pivot)
    axle(foot.clone().addScaledVector(up, 3.5), 18, 11, up, rubber)
    axle(foot.clone().addScaledVector(up, 13.45), 13, 8.9, up, spring)
    section = {
      name: side + ' arm',
      delta: [s * 0.05, 0.205, -0.08],
      description:
        'A pressed arm links the spindle and blade adapter. The hinge lets the blade lift off the windscreen.',
    }
    for (const [y, r, h, m, n] of [
      [24, 16, 12, satin],
      [31, 11, 2, pin],
      [35, 8, 6, spring, 6],
      [39, 5, 2, satin],
    ])
      axle(foot.clone().addScaledVector(up, y), r, h, up, m, n)
    const tip = at(mid, 23).addScaledVector(dir, 22)
    const root = foot.clone().addScaledVector(up, 24)
    const hinge = root.clone().lerp(tip, 0.26).addScaledVector(up, 12)
    const bend = tip.clone().addScaledVector(dir, 54).addScaledVector(up, 4)
    function span(a, b, h, d, mat) {
      const v = b.clone().sub(a)
      block(mat, a.clone().lerp(b, 0.5), v.length(), h, d, Math.min(h / 3, 3), v.normalize())
    }
    span(root.clone().lerp(hinge, 14 / root.distanceTo(hinge)), hinge, 14, 23, satin)
    span(hinge, bend, 8, 13, spring)
    span(bend, tip, 8, 14, satin)
    axle(hinge, 8.5, 24, back, satin)
    axle(hinge, 4.2, 25, back, pin)
  }
}
