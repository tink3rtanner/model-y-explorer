import assert from 'node:assert/strict'
import { MeshBVH } from 'three-mesh-bvh'
import { Raycaster, Vector3, Matrix4 } from 'three'
import { crossing } from './intersections.mjs'

export function checkHarness(parts) {
  const problems = []
  const meshes = (id, section) =>
    parts.get(id).group.children.filter((m) => !section || m.userData.section?.name === section)
  for (const [id, others] of [
    [
      'cables',
      [
        'aftfl',
        'frame',
        'cover',
        'pcs',
        'pack',
        'frontInverter',
        'rearInverter',
        'rearGear',
        'frontSub',
        'ski',
        'rearSub',
        'frontShield',
        'rearShield',
      ],
    ],
    ['ski', ['pack']],
    ['frontSub', ['pack']],
    ['frontGear', ['frontInverter']],
    ['rearGear', ['rearInverter']],
  ]) {
    for (const other of others)
      if (meshes(id).some((a) => meshes(other).some((b) => crossing(a.geometry, b.geometry))))
        problems.push(id + ' cuts ' + other)
  }
  // The feed must be sandwiched between the removable ski and enclosure.
  for (const x of [-0.034, 0.034])
    for (const z of [-0.9, -0.4, 0, 0.4, 0.8]) {
      const ray = new Raycaster(new Vector3(x, 0, z), new Vector3(0, 1, 0))
      const hits = (id, section) => ray.intersectObjects(meshes(id, section)).map((h) => h.distance)
      const cable = hits('cables', 'Front pair')
      if (cable.length < 2 || !(Math.max(...hits('ski')) < cable[0] && Math.max(...cable) < hits('pack')[0]))
        problems.push('feed outside tunnel ' + [x, z])
    }

  // Cast from outside both solids. The case must actually meet the plug.
  function seats(a, b, p, dir) {
    const ray = new Raycaster(new Vector3(...p), new Vector3(...dir))
    const left = ray.intersectObjects(meshes(...a))
    const right = ray.intersectObjects(meshes(...b))[0]
    if (!right || !left.some((hit) => Math.abs(hit.distance - right.distance) < 0.0001))
      problems.push(a + ' does not seat on ' + b)
  }
  seats(['cables', 'Battery plugs'], ['pack'], [-0.166, 0, 0.922], [0, 1, 0])
  seats(['cables', 'Battery plugs'], ['pack'], [-0.32, 0.333, 1.04], [0, 0, -1])
  for (const side of ['front', 'rear']) {
    const f = side === 'front',
      name = f ? 'Front' : 'Rear'
    seats(
      ['cables', name + ' plug'],
      [side + 'Inverter', 'Connector block'],
      [-0.51, f ? 0.421 : 0.428, f ? -1.239 : 1.123],
      [1, 0, 0],
    )
    seats(
      [side + 'Inverter', 'Gearcase flange'],
      [side + 'Gear'],
      [-0.2, (f ? 0.388 : 0.395) + 0.05, f ? -1.31 : 1.194],
      [1, 0, 0],
    )
    // The bracket washer sits flush against the projecting ear.
    seats(
      ['cables', name + ' bracket bolt'],
      ['cables', name + ' plug'],
      [-0.51, f ? 0.421 : 0.428, (f ? -1.239 : 1.123) + 0.026],
      [1, 0, 0],
    )
    const wires = meshes('cables', name + ' pair')
    assert.equal(wires.length, 2, name + ' needs two independent jackets')
    const [a, b] = wires.map((m) => m.geometry)
    const tree = new MeshBVH(a, { indirect: true })
    b.boundsTree = new MeshBVH(b, { indirect: true })
    const gap = tree.closestPointToGeometry(b, new Matrix4(), {}, {}, 0, 0.002)
    if (gap && gap.distance < 0.002) problems.push(name + ' jackets closer than 2 mm')
  }
  assert.deepEqual(problems, [])
}
