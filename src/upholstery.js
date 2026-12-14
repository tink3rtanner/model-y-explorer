import * as T from 'three'
import { tau, profile, vec } from './surfaces.js'

// Interpolate the squared radii at the caps. A linear radius ending at
// zero makes a cone and pinches all the normals into a visible bullseye.
export function upholstery(x, rows, horizontal) {
  const shape = profile(rows),
    start = rows[0][0],
    end = rows.at(-1)[0]
  const power = (t) => Math.sign(t) * Math.abs(t) ** 0.61
  function point(u, v) {
    const z = start + v * (end - start)
    let [a, b, c, d] = shape(z)
    const first = z < rows[1][0],
      last = z > rows.at(-2)[0]
    if (first || last) {
      const [station, , width, , height] = first ? rows[1] : rows.at(-2)
      const t = (z - station) / ((first ? start : end) - station)
      const factor = Math.sqrt(Math.max(0, 1 - t * t))
      b = width * factor
      d = height * factor
    }
    const lateral = x + a + b * power(Math.cos(u * tau)),
      depth = c + d * power(Math.sin(u * tau))
    return horizontal ? [lateral, depth, z] : [lateral, z, depth]
  }
  // Share both poles and the closing meridian. Concentrate samples at
  // the ends so short returns occupy several rows even on a long squab.
  const n = 88,
    k = 72,
    positions = point(0, 0),
    indices = []
  const vertex = (i, j) => (j === 0 ? 0 : j === k ? 1 + (k - 1) * n : 1 + (j - 1) * n + (i % n))
  for (let j = 1; j <= k; j++) {
    const v = (1 - Math.cos((Math.PI * j) / k)) / 2
    for (let i = 0; i < n; i++) {
      if (j !== k || i === 0) positions.push(...point(i / n, v))
      const a = vertex(i, j - 1),
        b = vertex(i + 1, j - 1),
        c = vertex(i + 1, j),
        d = vertex(i, j)
      if (j > 1) indices.push(a, b, c)
      if (j < k) indices.push(a, c, d)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setIndex(horizontal ? indices : indices.reverse())
  geometry.computeVertexNormals()
  return { geometry, point }
}

// Stitch pitch follows arc length, including around curved shoulders.
// Each thread dives into the surface at both ends.
export function topstitch(point, u) {
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 64 }, (_, i) => vec(...point(u, 0.058 + (0.884 * i) / 63))),
  )
  const count = Math.ceil(path.getLength() / 5.3)
  const positions = [],
    indices = []
  for (let i = 0; i < count; i++) {
    const a = path.getPointAt((i + 0.1) / count),
      b = path.getPointAt((i + 0.88) / count)
    const axis = b.clone().sub(a).normalize()
    const normal = vec(1, 0, 0).cross(axis).normalize()
    const cross = normal.clone().cross(axis)
    for (let j = 0; j < 3; j++)
      for (let h = 0; h < 6; h++) {
        const r = j === 1 ? 0.62 : 0.28
        const p = a
          .clone()
          .lerp(b, j / 2)
          .addScaledVector(normal, r * Math.sin((tau * h) / 6))
          .addScaledVector(cross, r * Math.cos((tau * h) / 6))
        positions.push(...p.toArray())
        if (j) {
          const v = i * 18 + j * 6 + h,
            w = i * 18 + j * 6 + ((h + 1) % 6)
          indices.push(v - 6, w - 6, w, v - 6, w, v)
        }
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// A planar repeat stretches across the curved returns. Keep the same
// indexed cushion intact and fade both colour and relief into plain trim.
// A subclass keeps this shader on the inspector's cloned materials too.
export class VentedTrim extends T.MeshStandardMaterial {
  onBeforeCompile(shader) {
    shader.vertexShader =
      'attribute float perforation; varying float vent;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvent=perforation;')
    shader.fragmentShader =
      'varying float vent;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          'diffuseColor.rgb *= mix(vec3(1.),texture2D(map,vMapUv).rgb,vent);',
        )
        .replace(
          '#include <normal_fragment_maps>',
          'normal=perturbNormalArb(-vViewPosition,normal,vent*dHdxy_fwd(),faceDirection);',
        )
  }
}
export function limitPerforations(g, horizontal) {
  const n = g.attributes.normal
  const weight = Float32Array.from({ length: n.count }, (_, i) => {
    const projection = horizontal ? n.getY(i) : -n.getZ(i)
    return T.MathUtils.smoothstep(projection, 0.48, 0.85)
  })
  g.setAttribute('perforation', new T.BufferAttribute(weight, 1))
}
