import { Line3, Matrix4, Vector3 } from 'three'
import { MeshBVH } from 'three-mesh-bvh'

// Each vehicle mesh is already expressed in assembled vehicle coordinates.
// Use indirect indexing so a scan cannot reorder the model's triangles.
const trees = new WeakMap()
function bounds(geometry) {
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  return geometry.boundingBox
}
function tree(geometry) {
  if (!trees.has(geometry)) trees.set(geometry, new MeshBVH(geometry, { indirect: true }))
  return trees.get(geometry)
}
const line = new Line3(),
  normal = new Vector3(),
  identity = new Matrix4()
function crossesPlane(a, b) {
  b.getNormal(normal)
  const x = normal.dot(b.a),
    u = normal.dot(a.a) - x,
    v = normal.dot(a.b) - x,
    w = normal.dot(a.c) - x
  return Math.min(u, v, w) < -1e-6 && Math.max(u, v, w) > 1e-6
}
export function crossing(a, b) {
  if (!bounds(a).intersectsBox(bounds(b))) return
  let hit
  tree(a).bvhcast(tree(b), identity, {
    intersectsTriangles(x, y) {
      if (
        !crossesPlane(x, y) ||
        !crossesPlane(y, x) ||
        !x.intersectsTriangle(y, line, true) ||
        line.distance() < 0.00005
      )
        return false
      hit = line.getCenter(new Vector3())
      return true
    },
  })
  return hit
}
export function scan(parts) {
  const rows = []
  const items = [...parts.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'))
  for (const [i, a] of items.entries())
    for (const b of items.slice(i + 1)) {
      if (!a.box.intersectsBox(b.box)) continue
      search: for (const x of a.group.children)
        for (const y of b.group.children) {
          const hit = crossing(x.geometry, y.geometry)
          if (!hit) continue
          rows.push({
            pair: a.id + ' ' + b.id,
            mm: hit.toArray().map((v) => Math.round(v * 1000)),
            sections: [x.userData.section?.name, y.userData.section?.name],
          })
          break search
        }
    }
  return rows
}
