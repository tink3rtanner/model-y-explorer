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
  const hub = new Vector3(-0.396, 1.043, -0.474)
  for (const depth of [-70, -65, -55]) {
    const origin = new Vector3(0, 0, depth * 0.001).applyAxisAngle(xAxis, -0.285).add(hub)
    const probe = new Raycaster(origin, new Vector3(-1, 0, 0), 0, 0.065)
    const collar = probe.intersectObjects(get('Steering column').children).at(-1)
    const stalk = probe.intersectObjects(get('Turn stalk').children)[0]
    if (!stalk || !collar || Math.abs(stalk.distance - collar.distance) > 0.00008)
      issues.push('stalk gap at ' + depth)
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
  // Allow a component's own mouldings to meet. Independently
  // explodable components must not cut through one another.
  for (const part of [wheel, dash]) {
    const meshes = part.group.children
    for (const [i, a] of meshes.entries())
      for (const b of meshes.slice(i + 1)) {
        const left = a.userData.section.name,
          right = b.userData.section.name
        if (left !== right && crossing(a.geometry, b.geometry)) collisions.add(left + ' intersects ' + right)
      }
  }
  const meshes = (name) => dash.group.children.filter((m) => m.userData.section.name === name)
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
    // Probe across the metal face and the centre grip separately.
    // A wide triangle can bridge the crown even if all vertices fit.
    pedals.arrange(0)
    const brake = label === 'Brake pedal'
    for (const [row, depth] of [
      [0, 9],
      [6, 6.54],
    ]) {
      const errors = []
      for (let u = brake ? -38 : -12; u <= (brake ? 38 : 12); u += 2) {
        const point = new Vector3(u, row, 15)
          .multiplyScalar(0.001)
          .applyAxisAngle(new Vector3(1, 0, 0), -0.35)
          .add(new Vector3(x, 0.523, -0.851))
        const normal = new Vector3(0, 0, -1).applyAxisAngle(new Vector3(1, 0, 0), -0.35)
        const hit = new Raycaster(point, normal).intersectObjects(pedal.group.children)[0]
        const target = 15 - depth + (u * u) / (brake ? 640 : 460)
        errors.push(hit ? Math.abs(hit.distance * 1000 - target) : Infinity)
      }
      if (Math.max(...errors) > 0.06)
        issues.push(label + ' row ' + row + ' crown error ' + Math.max(...errors).toFixed(3) + ' mm')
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
  const lamp = [...pedals.items.values()]
    .find((p) => p.name === 'Glove compartment')
    .group.children.find((m) => m.material.name === 'Compartment light')
  const door = [...pedals.items.values()].find((p) => p.name === 'Glovebox door')
  if (!door) issues.push('missing glovebox door')
  else {
    // Probe the two latch legs from outside the skin, then the return.
    for (const x of [0.378, 0.392]) {
      const hits = new Raycaster(new Vector3(x, 0.876, -0.7), new Vector3(0, 0, -1)).intersectObjects(
        meshes('Glovebox door'),
      )
      const distances = hits.map((h) => h.distance)
      if (distances.length < 4 || distances[2] - distances[1] > 0.0001) issues.push('floating glovebox latch')
    }
    const axis = new Vector3(0.39, 0.79, -0.789)
    for (let i = 0; i <= 10; i++) {
      pedals.arrange(0.033 * i)
      if (i === 0 || i === 10) assert.equal(lamp.material.emissiveIntensity > 0, i === 10)
      for (const m of door.group.children) {
        if (axis.clone().applyMatrix4(m.matrixWorld).distanceTo(axis) > 0.0001)
          issues.push('glovebox hinge shifted')
        const moving = m.geometry.clone().applyMatrix4(m.matrixWorld)
        for (const n of dash.group.children) {
          if (n.userData.section.name === 'Glovebox door') continue
          if (crossing(moving, n.geometry)) collisions.add('door strikes ' + n.userData.section.name)
        }
      }
      const ray = new Raycaster(new Vector3(0.39, 0.864, -0.5), new Vector3(0, 0, -1))
      if (i === 0 || i === 10) {
        const block = ray.intersectObjects(door.group.children).length
        if (Boolean(block) !== (i === 0)) issues.push('glovebox access at ' + i)
      }
    }
  }
  issues.push(...collisions)
  pedals.dispose()
  assert.deepEqual(issues, [])
}
