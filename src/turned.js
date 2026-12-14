import { LatheGeometry, Vector2 } from 'three'

// Section points are [axial distance, radius]. Close inside the bore
// so light can pass through a sleeve even when viewed end-on.
export function turned(axis, center, points, segments = 48) {
  const g = new LatheGeometry(
    [...points, points[0]].map(([d, r]) => new Vector2(r, d)),
    segments,
  )
  if (axis === 'x') g.rotateZ(-Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  return g.translate(...center)
}
