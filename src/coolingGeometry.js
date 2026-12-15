import { Matrix4, Vector3 } from 'three'
// Keep the tilted module and the animation on the same datum.
export const stackTransform = new Matrix4()
  .makeTranslation(0, 0.372, -1.942)
  .multiply(new Matrix4().makeRotationX(1.811))
  .multiply(new Matrix4().makeTranslation(0, -0.413, 2.019))
export const hub = [0.039, 0.418, -1.956]
export function fanDrive(group) {
  const pivot = new Vector3(...hub).applyMatrix4(stackTransform)
  const axis = new Vector3(0, 0, 1).transformDirection(stackTransform)
  let turns = 0
  return (dt) => {
    turns += dt * 0.5
    for (const m of group.children) {
      m.quaternion.setFromAxisAngle(axis, turns * 2 * Math.PI)
      m.position.copy(pivot).negate().applyQuaternion(m.quaternion).add(pivot)
    }
    group.updateMatrixWorld()
    return turns
  }
}
