import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const vec = (...p) => new T.Vector3(...p)
export const tau = Math.PI * 2
export const finish = (color, metalness = 0.2, roughness = 0.35, more = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide, ...more })
export function patch(cols, rows, point) {
  const pos = [],
    ix = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const a = j * (cols + 1) + i,
        b = a + cols + 1
      pos.push(...point(i / cols, j / rows))
      if (i && j) ix.push(a - cols - 2, a - cols - 1, a, a - cols - 2, a, a - 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}
// Cubic Hermite interpolation along unevenly spaced measurements.
export function profile(rows) {
  return (x) => {
    const k = rows.length - 1
    let i = 0
    while (i < k - 1 && rows[i + 1][0] < x) i++
    const a = rows[Math.max(0, i - 1)],
      b = rows[i],
      c = rows[i + 1],
      d = rows[Math.min(k, i + 2)]
    const h = c[0] - b[0],
      u = T.MathUtils.clamp((x - b[0]) / h, 0, 1),
      v = 1 - u
    const y = b.slice(1).map((p, j) => {
      j++
      return (
        p * v * v * (1 + 2 * u) +
        c[j] * u * u * (1 + 2 * v) +
        h * u * v * (((c[j] - a[j]) * v) / (c[0] - a[0]) - ((d[j] - p) * u) / (d[0] - b[0]))
      )
    })
    return y.length === 1 ? y[0] : y
  }
}
export function batch(parts) {
  const batches = new Map()
  function push(id, mat, g) {
    if (!batches.has(id)) batches.set(id, new Map())
    const entry = batches.get(id)
    if (!entry.has(mat)) entry.set(mat, [])
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
    g.deleteAttribute('uv')
    entry.get(mat).push(g)
  }
  function flush() {
    for (const [id, entry] of batches)
      for (const [m, gs] of entry) {
        const mesh = new T.Mesh(mergeGeometries(gs), m)
        parts.get(id).group.add(mesh)
      }
    batches.clear()
  }
  return { push, flush }
}
// A tangent-plane split cannot round the silhouette of a flat wheel-arch
// flange. Interpolate radius about the axle as well as the surface normal.
// Fade the correction out across the adjacent bodywork and spoke roots.
function radialMidpoint(p, a, b, length, wheel) {
  if (wheel) p.x = T.MathUtils.clamp(p.x, Math.min(a.x, b.x), Math.max(a.x, b.x))
  if (!wheel && Math.abs(p.x) < 0.849) return
  const y = p.z < 0 ? 0.356 : 0.363,
    z = p.z < 0 ? -1.503 : 1.387
  const ra = Math.hypot(a.y - y, a.z - z),
    rb = Math.hypot(b.y - y, b.z - z)
  const min = Math.min(ra, rb),
    max = Math.max(ra, rb),
    smooth = T.MathUtils.smoothstep
  const w = wheel
    ? (1 - smooth(max - min, 0.003, 0.013)) * (1 - smooth(length, 0.055, 0.107))
    : smooth(min, 0.395, 0.42) *
      (1 - smooth(max, 0.555, 0.62)) *
      (1 - smooth(max - min, 0.053, 0.108)) *
      (1 - smooth(length, 0.135, 0.208))
  if (!w) return
  const dy = (a.y + b.y) * 0.5 - y,
    dz = (a.z + b.z) * 0.5 - z
  const r = Math.hypot(dy, dz)
  if (r < 0.022) return
  const factor = 1 + Math.min(0.006, (ra + rb) * 0.5 - r) / r
  p.y += (y + dy * factor - p.y) * w
  p.z += (z + dz * factor - p.z) * w
}

// A shared midpoint per geometric edge keeps split normal seams closed.
// Interpolate the endpoint tangent planes, limit sag on long, thin faces.
export function refine(g, levels, amount = 0.85, curve) {
  let pos = g.attributes.position,
    normal = g.attributes.normal,
    idx = g.index.array
  const P = [],
    N = [],
    weld = [],
    byPos = new Map()
  for (let i = 0; i < pos.count; i++) {
    const a = vec().fromBufferAttribute(pos, i)
    P.push(a)
    N.push(vec().fromBufferAttribute(normal, i).normalize())
    const key = a
      .toArray()
      .map((x) => Math.round(x * 100000))
      .join()
    if (!byPos.has(key)) byPos.set(key, i)
    weld.push(byPos.get(key))
  }
  for (let step = 0; step < levels; step++) {
    const points = new Map(),
      midpoints = new Map(),
      out = [],
      size = P.length
    function split(i, j) {
      const key = Math.min(i, j) * size + Math.max(i, j)
      if (midpoints.has(key)) return midpoints.get(key)
      const a = weld[i],
        b = weld[j],
        hash = Math.min(a, b) * size + Math.max(a, b)
      const point = points.get(hash)
      const n = N[i].clone().add(N[j]).normalize()
      const id = P.length
      if (point !== undefined) {
        P.push(P[point])
        weld.push(point)
      } else {
        const d = P[j].clone().sub(P[i]),
          l = d.length()
        const p = P[i].clone().lerp(P[j], 0.5)
        if (l > 0.0008 && N[i].dot(N[j]) > 0.5) {
          const sag = (N[j].dot(d) - N[i].dot(d)) * 0.125 * amount
          const limit = Math.min(0.0045, l * 0.058)
          if (Math.max(Math.abs(N[i].dot(d)), Math.abs(N[j].dot(d))) < 0.58 * l)
            p.addScaledVector(n, T.MathUtils.clamp(sag, -limit, limit))
        }
        if (curve && l > 0.0005) radialMidpoint(p, P[i], P[j], l, curve === 'wheel')
        points.set(hash, id)
        P.push(p)
        weld.push(id)
      }
      N.push(n)
      midpoints.set(key, id)
      return id
    }
    for (let k = 0; k < idx.length; k += 3) {
      const a = idx[k],
        b = idx[k + 1],
        c = idx[k + 2],
        d = split(a, b),
        e = split(b, c),
        f = split(c, a)
      out.push(a, d, f, d, b, e, f, e, c, d, e, f)
    }
    idx = out
  }
  const geometry = new T.BufferGeometry().setFromPoints(P)
  geometry.setAttribute(
    'normal',
    new T.Float32BufferAttribute(
      N.flatMap((p) => p.toArray()),
      3,
    ),
  )
  geometry.setIndex(idx)
  return geometry
}

// Slice triangles only across the bend. Matching cut planes keep adjacent
// triangles joined, including along the long edges of the rubber slots.
export function sliceAcross(g, start = -Infinity) {
  const { position, normal } = g.attributes
  const positions = [],
    normals = []
  function vertex(i) {
    const index = g.index ? g.index.getX(i) : i
    return [
      position.getX(index),
      position.getY(index),
      position.getZ(index),
      normal.getX(index),
      normal.getY(index),
      normal.getZ(index),
    ]
  }
  function emit(poly) {
    for (let k = 2; k < poly.length; k++) {
      for (const v of [poly[0], poly[k - 1], poly[k]]) {
        positions.push(v[0], v[1], v[2])
        normals.push(v[3], v[4], v[5])
      }
    }
  }
  for (let i = 0; i < (g.index?.count ?? position.count); i += 3) {
    let polygon = [vertex(i), vertex(i + 1), vertex(i + 2)]
    const x = polygon.map((p) => p[0])
    const stop = Math.max(...x)
    for (let cut = Math.max(start, 8 * (1 + Math.floor(Math.min(...x) / 8))); cut < stop; cut += 8) {
      const left = [],
        right = []
      let a = polygon.at(-1)
      for (const b of polygon) {
        if ((a[0] - cut) * (b[0] - cut) < 0) {
          const t = (cut - a[0]) / (b[0] - a[0])
          const p = a.map((v, k) => (k === 0 ? cut : v + (b[k] - v) * t))
          left.push(p)
          right.push(p)
        }
        if (b[0] <= cut) left.push(b)
        if (b[0] >= cut) right.push(b)
        a = b
      }
      emit(left)
      polygon = right
    }
    emit(polygon)
  }
  const result = new T.BufferGeometry()
  result.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  result.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  return result
}
