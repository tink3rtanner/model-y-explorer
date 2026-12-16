import assert from 'node:assert/strict'
import { DoubleSide, Ray, Vector3 } from 'three'
import { MeshBVH } from 'three-mesh-bvh'

// Cast through finished bodywork from the outside. Glass counts as a
// surface even when transparent. Look for internal hardware in front of
// the exterior, including in seams where a pairwise crossing can miss it.
export function checkExterior(parts) {
  const trees = new Map()
  const problems = []
  function view(label, axis, sign, a, lo, hi, b, start, end, step) {
    const ray = new Ray(new Vector3(), new Vector3())
    ray.origin[axis] = 4 * sign
    ray.direction[axis] = -sign
    const leaks = new Map()
    const panels = [...parts.values()].filter(
      (p) => p.box.max[a] >= lo && p.box.min[a] <= hi && p.box.max[b] >= start && p.box.min[b] <= end,
    )
    panels.sort((p, q) => (sign > 0 ? q.box.max[axis] - p.box.max[axis] : p.box.min[axis] - q.box.min[axis]))
    const point = new Vector3()
    for (let i = lo; i <= hi; i += step)
      for (let j = start; j <= end; j += step) {
        // Stay below the sloping A-pillar at the front of the door.
        if (label === 'side' && j > 1.29 + 0.5 * (i + 0.84)) continue
        ray.origin[a] = i
        ray.origin[b] = j
        let depth = Infinity,
          part,
          section
        for (const p of panels) {
          if (!ray.intersectBox(p.box, point) || 4 - sign * point[axis] > depth) continue
          for (const m of p.group.children) {
            if (!trees.has(m)) trees.set(m, new MeshBVH(m.geometry, { indirect: true }))
            const hit = trees.get(m).raycastFirst(ray, DoubleSide, 0, depth)
            if (hit && hit.distance < depth) {
              depth = hit.distance
              part = p
              section = m.userData.section?.name
            }
          }
        }
        if (
          !part ||
          part.cat >= 2 ||
          /^(beam|brace|rearBeam)$/.test(part.id) ||
          (part.id === 'frame' && section !== 'Centre pillar trim') ||
          /^(Inner reinforcement|Latch loop|Bonding strips|Inner carrier & latch|Inner flange|Camera shroud|Projector study)$/.test(
            section,
          )
        ) {
          const key = (part?.id ?? 'gap') + ' ' + (section || '')
          const row = leaks.get(key) ?? {
            count: 0,
            location: (part ? ray.at(depth, point) : ray.origin).toArray().map((v) => Math.round(v * 1000)),
          }
          row.count++
          leaks.set(key, row)
        }
      }
    for (const [name, row] of leaks)
      problems.push(label + ' ' + name + ' ' + row.count + ' hits, first at ' + row.location + ' mm')
  }
  // Beyond the main roof grid, the bonnet and glass diverge at the cowl ends.
  for (const sign of [-1, 1]) {
    const [lo, hi] = sign < 0 ? [-0.63, -0.4] : [0.4, 0.63]
    view('cowl', 'y', 1, 'x', lo, hi, 'z', -1.22, -1.08, 0.002)
  }
  view('top', 'y', 1, 'x', -0.53, 0.53, 'z', -2.11, 1.97, 0.005)
  for (const s of [-1, 1]) view('side', 'x', s, 'z', -0.84, 0.81, 'y', 0.395, 1.35, 0.005)
  view('rear', 'z', 1, 'x', -0.55, 0.55, 'y', 0.68, 1.33, 0.005)
  view('front', 'z', -1, 'x', -0.61, 0.61, 'y', 0.53, 1.3, 0.004)
  assert.equal(problems.length, 0, problems.join('\n'))
}
