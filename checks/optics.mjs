import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
// Both handed projector banks must have a continuous curved glass face,
// an unobstructed aperture and a recessed reflector behind the glass.
export function checkOptics(parts) {
  for (const [id, count] of [
    ['bumper', 1],
    ['wind', 3],
    ['frame', 2],
  ]) {
    const glass = parts.get(id).group.children.filter((m) => m.material.name === 'Camera glass')
    const centres = []
    for (const m of glass) {
      assert(m.material.transparent)
      const pos = m.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const v = new Vector3().fromBufferAttribute(pos, i)
        if (!centres.some((p) => p.distanceTo(v) < 0.018)) centres.push(v)
      }
    }
    assert.equal(centres.length, count, id + ' missing camera lenses')
  }
  for (const s of [-1, 1]) {
    const id = s < 0 ? 'lampl' : 'lampr'
    const meshes = parts.get(id).group.children.filter((m) => m.userData.section?.name === 'Projector study')
    const axis = new Vector3(0, 0, -1).applyAxisAngle(new Vector3(0, 1, 0), -s * 0.58)
    for (const [x, y, z] of [
      [696, 622, -2172],
      [738, 624, -2141],
      [777, 625, -2108],
    ]) {
      const centre = new Vector3(s * x, y, z).multiplyScalar(0.001)
      const ray = new Raycaster(centre.clone().addScaledVector(axis, 0.04), axis.clone().negate())
      const hits = ray.intersectObjects(meshes)
      assert(hits[0]?.object.material.transparent, id + ' opaque dome')
      const behind = hits.find((h) => !h.object.material.transparent)
      assert(behind && behind.distance - hits[0].distance > 0.009, id + ' missing optical cavity')
      for (const r of [0.004, 0.008]) {
        const depth = []
        for (let i = 0; i < 32; i++) {
          const radial = new Vector3(0, r, 0).applyAxisAngle(axis, (i * Math.PI) / 16)
          ray.ray.origin.copy(centre).addScaledVector(axis, 0.04).add(radial)
          const face = ray.intersectObjects(meshes)[0]
          assert(face?.object.material.transparent, id + ' aperture obscured')
          depth.push(face.distance)
        }
        assert(Math.max(...depth) - Math.min(...depth) < 0.00001, id + ' eccentric lens')
        assert(Math.min(...depth) > hits[0].distance + 0.00025, id + ' flat lens')
      }
    }
  }
}
