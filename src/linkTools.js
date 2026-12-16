import { sliceAcross } from './surfaces.js'
import * as T from 'three'
import { turned } from './turned.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Link sketches use millimetres in the right-hand axle frame.
// Reverse winding when mirroring the finished geometry for the left.
export function linkTools(s, z, { add, alloy }) {
  function put(g, m) {
    g.scale(s * 0.001, 0.001, 0.001).translate(0, 0, z)
    if (s < 0) {
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      const ix = g.index.array
      for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]
    }
    add(g, m)
  }
  const ring = (axis, p, profile, m, n = 64) => put(turned(axis, p, profile, n), m)
  const block = (p, w, h, d, r, m) => put(new RoundedBoxGeometry(w, h, d, 3, r).translate(...p), m)
  const cyl = (x, v, a, b, r, m, n = 48) =>
    put(new T.CylinderGeometry(r, r, b - a, n).translate(x, (a + b) / 2, v), m)
  function hole(shape, x, y, r) {
    // ExtrudeGeometry expects counterclockwise holes even on clockwise outlines.
    const cut = new T.Path()
    cut.absarc(x, y, r, 0, Math.PI * 2, false)
    shape.holes.push(cut)
  }
  function cast(shape, axis, a, b, r, m = alloy, bend = false) {
    let g = new T.ExtrudeGeometry(shape, {
      depth: b - a - 2 * r,
      curveSegments: 32,
      bevelEnabled: r > 0,
      bevelSize: r,
      bevelThickness: r,
      bevelSegments: 5,
    })
    g.translate(0, 0, a + r)
    if (bend) {
      // Bend the whole forging after cutting the bores so the neck stays continuous.
      g = sliceAcross(g, 624)
      const { position, normal } = g.attributes
      const curve = (x) => T.MathUtils.smoothstep(x, 624, 708)
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i),
          offset = position.getZ(i) - 9,
          t = curve(x)
        const slope = (-(51 + 0.32 * offset) * (curve(x + 0.1) - curve(x - 0.1))) / 0.2
        const n = new T.Vector3().fromBufferAttribute(normal, i)
        n.z /= 1 - 0.32 * t
        n.x -= slope * n.z
        normal.setXYZ(i, ...n.normalize())
        position.setZ(i, 9 + offset - (51 + 0.32 * offset) * t)
      }
    }

    if (axis === 'y') {
      g.rotateX(-Math.PI / 2).scale(1, 1, -1)
      // Reflect the winding for the x,z sketch plane.
      const idx = []
      for (let i = 0; i < g.attributes.position.count; i += 3) idx.push(i, i + 2, i + 1)
      g.setIndex(idx)
    }
    put(g, m)
  }
  return { put, ring, block, cyl, hole, cast }
}
