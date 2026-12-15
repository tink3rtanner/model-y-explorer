import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { detailFor, buildDetail } from '../src/detailModels.js'
import { hideReplaced, locate } from '../src/context.js'
import { crossing } from './intersections.mjs'

export function checkBrakes(parts) {
  for (const code of ['fl', 'fr', 'rl', 'rr']) {
    const s = code.endsWith('l') ? -1 : 1,
      front = code.startsWith('f')
    const y = front ? 0.356 : 0.363,
      z = front ? -1.503 : 1.387
    const corner = ['cal', 'rotor', 'pads', 'hub'].map((id) => parts.get(id + code))
    for (const p of corner) {
      const model = buildDetail(detailFor(p.id, parts))
      model.arrange(0)
      locate(model, p)
      const expected = new Set(corner.flatMap((q) => q.group.children.map((m) => m.geometry)))
      const seen = []
      model.root.traverse((m) => {
        if (!m.isMesh) return
        assert(expected.has(m.geometry), p.id + ' changes geometry on opening')
        assert(m.matrixWorld.equals(p.group.matrixWorld), p.id + ' shifts the fitted brake')
        seen.push(m.geometry)
      })
      assert.equal(seen.length, expected.size)
      for (const q of corner) assert(hideReplaced(model, p, q))
      if (p === corner[0]) {
        const group = (name) => [...model.items.values()].find((i) => i.name === name).group
        const spin = ['Ventilated disc', 'Wheel studs', 'Hub flange', 'Inner race']
        assert(model.advance, 'missing drive')
        for (let i = 1; i <= 4; i++) {
          model.advance(0.25)
          const pose = group(spin[0]).children[0].matrixWorld
          const centre = new Vector3(0, y, z)
          assert(centre.clone().applyMatrix4(pose).distanceTo(centre) < 1e-8, 'eccentric axle')
          for (const name of spin)
            for (const mesh of group(name).children) assert(mesh.matrixWorld.equals(pose), name + ' slips')
          for (const name of ['Outer race', 'Inner brake pad', 'Caliper housing'])
            for (const mesh of group(name).children)
              assert(mesh.matrixWorld.equals(p.group.matrixWorld), name + ' moved')
          const test = new Vector3(0, 1, 0).transformDirection(pose)
          assert(Math.abs(test.y - Math.cos((i * Math.PI) / 8)) < 1e-6, 'wrong hub speed')
          const rolling = group('Rolling elements').children[0]
          assert(!rolling.matrixWorld.equals(pose) && !rolling.matrixWorld.equals(p.group.matrixWorld))
          const balls = rolling.geometry.clone().applyMatrix4(rolling.matrixWorld)
          for (const name of ['Inner race', 'Outer race', 'Bearing cage'])
            for (const mesh of group(name).children) {
              const race = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
              assert(!crossing(balls, race), 'rolling elements penetrate ' + name)
            }
        }
      }
      model.dispose()
    }
    const cal = corner[0].group.children
    // A reflection reverses winding. Check the actual outside face,
    // since double-sided materials can hide an inverted triangle.
    const probeFace = new Raycaster(new Vector3(s, y, z + 0.16), new Vector3(-s, 0, 0))
    const face = probeFace.intersectObjects(cal.filter((m) => m.userData.section.name === 'Face plate'))[0]
    assert(face?.face.normal.x * s > 0.99, code + ' inverted caliper plate')
    for (const h of front ? [-0.052, 0.052] : [0.052]) {
      const ray = new Raycaster(new Vector3(0, y + h, z + 0.155), new Vector3(s, 0, 0))
      const plate = cal.filter((m) => m.userData.section.name === 'Face plate')
      assert(plate.length && !ray.intersectObjects(plate).length, code + ' face plate lacks a bolt bore')
    }
    for (const h of [-0.08, 0.08]) {
      const probe = new Raycaster(new Vector3(0, y + h, z + 0.107), new Vector3(s, 0, 0))
      const upright = probe.intersectObject(parts.get('knuckle' + code).group).at(-1)
      const seat = probe.intersectObjects(cal)[0]
      assert(Math.abs(seat.distance - upright.distance) < 0.0001, code + ' caliper mount floats')
    }
    const hub = corner[3].group.children
    const section = (name) => hub.filter((m) => m.userData.section?.name === name)
    const flange = section('Hub flange'),
      studs = section('Wheel studs')
    assert(flange.length && studs.length, 'missing machined flange and studs')
    for (const stud of studs)
      for (const plate of flange) assert(!crossing(stud.geometry, plate.geometry), 'stud hits flange')
    for (let i = 0; i < 5; i++) {
      const q = i * Math.PI * 0.4
      const ray = new Raycaster(
        new Vector3(s * 0.825, y + 0.057 * Math.cos(q), z + 0.057 * Math.sin(q)),
        new Vector3(s, 0, 0),
        0,
        0.068,
      )
      for (const g of [flange, corner[1].group.children, parts.get('rim' + code).group.children])
        assert(!ray.intersectObjects(g).length, 'blocked stud bore ' + code)
      assert(ray.intersectObjects(studs).length, 'missing stud ' + code)
    }
    // The hat must seat against the flange and the wheel face.
    const ray = new Raycaster(new Vector3(s * 0.82, y + 0.07, z), new Vector3(s, 0, 0))
    const hits = [flange, corner[1].group.children, parts.get('rim' + code).group.children].map((g) =>
      ray.intersectObjects(g),
    )
    for (const i of [0, 1])
      assert(
        Math.abs(hits[i].at(-1).distance - hits[i + 1][0].distance) < 0.00005,
        'gap at wheel face ' + code,
      )
  }
}
