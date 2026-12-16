import assert from 'node:assert/strict'
import { Raycaster, Vector3, Box3 } from 'three'
import { sectionModel } from '../src/sections.js'
import { crossing } from './intersections.mjs'
export function checkCockpit(parts) {
  const issues = []
  for (const [id, name, angle] of [
    ['dash', 'Front touchscreen', -0.21],
    ['console', 'Rear touchscreen', -0.29],
  ]) {
    const panel = parts.get(id).group.children.filter((m) => m.userData.section.name === name)
    const display = panel.find((m) => m.material.name === 'Display pixels')
    assert(display)
    const center = new Box3().setFromObject(display).getCenter(new Vector3())
    const normal = new Vector3(0, 0, 1).applyAxisAngle(new Vector3(1, 0, 0), angle)
    const skin = panel.filter((m) => m !== display)
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1]) {
        const p = new Vector3(i * 0.072, j * 0.04, 0)
          .multiplyScalar(id === 'dash' ? 2 : 1)
          .applyAxisAngle(new Vector3(1, 0, 0), angle)
          .add(center)
        const ray = new Raycaster(p.addScaledVector(normal, 0.01), normal.clone().negate())
        const gap = ray.intersectObjects(skin)[0]?.distance - ray.intersectObject(display)[0]?.distance
        if (!(gap > 0 && gap < 0.00015)) {
          issues.push(name + ' glass clearance ' + (gap * 1000).toFixed(2) + ' mm')
          break
        }
      }
  }
  const wheel = parts.get('wheel')
  const model = sectionModel({ part: wheel, parts })
  const get = (name) => [...model.items.values()].find((p) => p.name === name)?.group
  model.arrange(0)
  const xAxis = new Vector3(1, 0, 0)
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      const center = new Vector3(s * 0.119, 0.009, 0.024)
        .applyAxisAngle(xAxis, -0.285)
        .add(new Vector3(-0.396, 1.043, -0.474))
      const ray = new Raycaster(center, new Vector3(side, 0, 0), 0, 0.018)
      const end = ray.intersectObjects(get('Scroll rollers').children).at(-1)
      const socket = ray.intersectObjects(get('Spoke switches').children)[0]
      if (!end || !socket || Math.abs(end.distance - socket.distance) > 0.00015)
        issues.push('roller misses support ' + s + ' ' + side)
    }
  model.arrange(0.33)
  const rim = get('Rim & spokes')
  const grip = rim.children[0]
  const pivot = new Vector3(-0.396, 1.043, -0.474)
  if (
    pivot.clone().applyMatrix4(grip.matrixWorld).distanceTo(pivot) > 0.0001 ||
    Math.abs(grip.matrixWorld.elements[0]) > 0.001
  )
    issues.push('rim must turn 90 degrees on centre')
  for (const name of ['Steering column', 'Turn stalk', 'Column mounts'])
    if (!get(name)?.children[0].matrixWorld.equals(wheel.group.matrixWorld))
      issues.push(name + ' missing or moving')
  for (const name of ['Scroll rollers', 'Spoke switches', 'Centre pad'])
    if (!get(name)?.children[0].matrixWorld.equals(grip.matrixWorld)) issues.push(name + ' detached')
  // Check through the turn, including a 45 degree diagonal.
  const collisions = new Set()
  for (let i = 0; i <= 8; i++) {
    model.arrange((0.33 * i) / 8)
    for (const moving of ['Rim & spokes', 'Centre pad', 'Spoke switches', 'Scroll rollers']) {
      for (const m of get(moving).children) {
        const g = m.geometry.clone().applyMatrix4(m.matrixWorld)
        for (const [name, meshes] of [
          ['Turn stalk', get('Turn stalk').children],
          ['Dashboard', parts.get('dash').group.children],
          ['Steering column', get('Steering column').children],
          ...(moving === 'Scroll rollers' ? [['Bezel', get('Spoke switches').children]] : []),
        ]) {
          const pair = moving + ' strikes ' + name
          if (collisions.has(pair)) continue
          for (const n of meshes) {
            const hit = crossing(
              g,
              name === 'Bezel' ? n.geometry.clone().applyMatrix4(n.matrixWorld) : n.geometry,
            )
            if (hit) {
              collisions.add(pair)
              issues.push(pair + ' at ' + hit.toArray().map((v) => Math.round(v * 1000)))
              break
            }
          }
        }
      }
    }
  }
  model.dispose()
  const dash = parts.get('dash')
  const meshes = (name) => dash.group.children.filter((m) => m.userData.section.name === name)
  for (const [a, b] of [
    ['Pillar bolts', 'Dashboard carrier'],
    ['Pillar bolts', 'Glove compartment'],
    ['Climate bolts', 'Climate module'],
    ['Blower wheel', 'Inlet guard'],
    ['Blower wheel', 'Climate module'],
    ['Front touchscreen', 'Dashboard carrier'],
    ['Front touchscreen', 'Vent & carbon trim'],
  ]) {
    for (const m of meshes(a))
      for (const n of meshes(b)) {
        const hit = crossing(m.geometry, n.geometry)
        if (hit) collisions.add(a + ' intersects ' + b)
      }
  }
  // Sample the bearing faces of the four column saddles under the beam.
  for (const s of [-1, 1])
    for (const z of [-0.914, -0.85]) {
      const ray = new Raycaster(new Vector3(-0.396 + s * 0.053, 0.875, z), new Vector3(0, 1, 0))
      const mount = ray.intersectObjects(
        wheel.group.children.filter((m) => m.userData.section.name === 'Column mounts'),
      )[0]
      const beam = ray.intersectObjects(meshes('Dashboard carrier'))[0]
      if (!mount || !beam || Math.abs(beam.distance - mount.distance) > 0.0001)
        issues.push('unseated column bracket')
    }
  const pedals = sectionModel({ part: dash, parts })
  for (const [x, label] of [
    [-0.436, 'Brake pedal'],
    [-0.3, 'Accelerator pedal'],
  ]) {
    const pedal = [...pedals.items.values()].find((p) => p.name === label)
    if (!pedal) {
      issues.push('missing ' + label)
      continue
    }
    const axis = new Vector3(x, 0.692, -0.91)
    const arm = pedal.group.children[0]
    for (let i = 0; i <= 5; i++) {
      pedals.arrange((0.33 * i) / 5)
      const tip = new Vector3(x, 0.523, -0.851).applyMatrix4(arm.matrixWorld)
      if (axis.clone().applyMatrix4(arm.matrixWorld).distanceTo(axis) > 0.0001)
        issues.push(label + ' pivot moves')
      if (i === 5 && tip.z > -0.87) issues.push(label + ' no travel')
      for (const m of pedal.group.children) {
        const g = m.geometry.clone().applyMatrix4(m.matrixWorld)
        for (const n of dash.group.children.filter((n) => n.userData.section.name === 'Pedal support')) {
          const h = crossing(g, n.geometry)
          if (h) collisions.add(label + ' strikes bracket ' + h.toArray().map((v) => Math.round(v * 1000)))
        }
      }
    }
  }
  issues.push(...collisions)
  pedals.dispose()
  assert.deepEqual(issues, [])
}
