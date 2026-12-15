import assert from 'node:assert/strict'
import { crossing } from './intersections.mjs'
import { stackTransform } from '../src/coolingGeometry.js'
import { Vector3, Raycaster } from 'three'

export function checkFan(model, parts) {
  model.arrange(0)
  const rotor = [...model.items.values()].find((p) => p.name === 'Impeller')
  const fixed = [...model.items.values()].filter((p) => p !== rotor).flatMap((p) => p.group.children)
  for (const [a, b] of [
    ['radiator', 'fan'],
    ['radiator', 'shutter'],
    ['frontSub', 'radiator'],
  ]) {
    for (const m of parts.get(a).group.children)
      for (const n of parts.get(b).group.children)
        assert.ok(!crossing(m.geometry, n.geometry), a + ' crosses ' + b)
  }
  // A spindle should bridge each side gap at every blade centre.
  const blades = parts.get('shutter').group.children.filter((m) => m.userData.section?.name === 'Louvres')
  for (let j = 0; j < 6; j++)
    for (const side of [-1, 1]) {
      const start = new Vector3(0.372 * side, 0.244 + j * 0.059, -2.07).applyMatrix4(stackTransform)
      const ray = new Raycaster(start, new Vector3(0, 0, -1).transformDirection(stackTransform), 0, 0.038)
      assert.ok(ray.intersectObjects(blades).length, 'unsupported louvre ' + j + ' on side ' + side)
    }
  // Sample a full revolution, including intermediate angles between blade positions.
  let previous
  for (let i = 0; i <= 36; i++) {
    if (i) assert.ok(Math.abs(model.advance(1 / 18) - i / 36) < 1e-6)
    const tip = new Vector3()
      .fromBufferAttribute(rotor.group.children.at(-1).geometry.attributes.position, 0)
      .applyMatrix4(rotor.group.children.at(-1).matrixWorld)
    if (previous) assert.ok(previous.distanceTo(tip) > 0.004, 'impeller must rotate')
    previous = tip
    for (const m of rotor.group.children) {
      const g = m.geometry.clone().applyMatrix4(m.matrixWorld)
      for (const n of fixed)
        assert.ok(
          !crossing(g, n.geometry),
          'impeller strikes ' + n.userData.item.name + ' at ' + i * 10 + ' degrees',
        )
      g.dispose()
    }
  }
}
