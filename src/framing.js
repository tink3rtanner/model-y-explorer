import { Vector3, Box3 } from 'three'

// Keep support points in 26 directions instead of projecting every triangle
// on a slider event. These stay in each component's local coordinates.
export function prepareBounds(parts) {
  const axes = []
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) if (i || j || k) axes.push(new Vector3(i, j, k))
  const point = new Vector3()
  for (const p of parts.values()) {
    const max = axes.map(() => -Infinity),
      support = axes.map(() => new Vector3())
    for (const o of p.group.children) {
      const pos = o.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i)
        for (let j = 0; j < axes.length; j++) {
          const d = axes[j].dot(point)
          if (d > max[j]) {
            max[j] = d
            support[j].copy(point)
          }
        }
      }
    }
    p.support = support
  }
}

// Compute a single orthographic window in world units for the entire stroke.
// For an assembly animation include both ends of the travel in the same shot.
export function frameFor(parts, dir, room, screenHeight, part = null, sweep = false) {
  const right = new Vector3(dir.z, 0, -dir.x).normalize(),
    up = dir.clone().cross(right)
  const points = [],
    bounds = new Box3()
  const project = (p) => {
    const q = new Vector3(p.dot(right), p.dot(up), p.dot(dir))
    points.push(q)
    bounds.expandByPoint(q)
  }
  for (const p of parts.values()) {
    if (part ? p !== part : !p.group.visible) continue
    for (const v of p.support) {
      if (sweep) {
        if (p.route) for (const d of p.route) project(v.clone().add(d))
        else {
          project(v)
          project(v.clone().add(p.delta))
        }
      } else project(v.clone().add(p.group.position))
    }
  }
  if (!points.length) return [new Vector3(0, 0.8, 0), 20]
  const center = bounds.getCenter(new Vector3())
  const size = bounds.getSize(new Vector3())
  const height = screenHeight * Math.max(size.x / room.width, size.y / room.height)
  const aim = dir
    .clone()
    .multiplyScalar(center.z)
    .addScaledVector(right, center.x)
    .addScaledVector(up, center.y)
  return [aim, Math.max(0.008, height)]
}
