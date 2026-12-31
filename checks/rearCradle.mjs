import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { crossing } from './intersections.mjs'

export function checkRearCradle(parts) {
  const sub = parts.get('rearSub').group.children
  const issues = []
  for (const id of ['frame', 'pack', 'rearMotor', 'rearGear', 'rearInverter', 'cables']) {
    if (sub.some((a) => parts.get(id).group.children.some((b) => crossing(a.geometry, b.geometry))))
      issues.push('cradle penetrates ' + id)
  }
  // Probe opposing surfaces from the same datum. A miss also fails.
  function contact(id, name, p, axis) {
    const ray = new Raycaster(new Vector3(...p), new Vector3(...axis))
    const surfaces = ray.intersectObjects(sub.filter((m) => m.userData.section.name === name))
    const face = ray.intersectObjects(parts.get(id).group.children)[0]
    if (!face || !surfaces.some((h) => Math.abs(h.distance - face.distance) < 0.0005))
      issues.push(name + ' unseated on ' + id + ' at ' + p)
  }
  for (const s of [-1, 1])
    for (const z of [1.019, 1.755]) contact('frame', 'Body bushings', [s * 0.53 + 0.011, 0.29, z], [0, 1, 0])
  contact('rearInverter', 'Drive unit supports', [-0.49, 0.33, 1.16], [1, 0, 0])
  contact('rearMotor', 'Drive unit supports', [0.49, 0.395, 1.194], [-1, 0, 0])
  contact('rearGear', 'Drive unit supports', [0, 0.363, 1.65], [0, 0, -1])
  // Each ear needs a welded foot. Test both sections through the intended weld.
  for (const [x, z] of [
    [0.41, 1.166],
    [0.35, 1.222],
    [-0.421, 1.132],
    [-0.411, 1.188],
    [0.028, 1.68],
    [-0.028, 1.68],
  ]) {
    const ray = new Raycaster(new Vector3(x, 0, z), new Vector3(0, 1, 0))
    const heights = (name) =>
      ray.intersectObjects(sub.filter((m) => m.userData.section.name === name)).map((hit) => hit.point.y)
    const rails = heights('Cradle rails')
    if (!heights('Drive unit supports').some((y) => y >= Math.min(...rails) && y <= Math.max(...rails)))
      issues.push('missing weld at ' + [x, z])
  }
  assert.deepEqual(issues, [])
}
