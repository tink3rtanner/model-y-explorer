import * as T from 'three'
import { finish, tau, patch } from './surfaces.js'
import { turned } from './turned.js'
const graphite = finish(0x202329, 0.56, 0.31),
  seal = finish(0x090d12, 0.08, 0.59)
const bright = finish(0xcad3dc, 0.9, 0.21),
  satin = finish(0x747e89, 0.81, 0.32)
const coating = finish(0x254161, 0.68, 0.18)
const glass = finish(0x426ca6, 0.79, 0.085, {
  transparent: true,
  opacity: 0.48,
  depthWrite: false,
  forceSinglePass: true,
})
glass.name = 'Optical glass'
// Dimensions in mm. Local negative Z points out through the lens.
// Keep the entire stack coaxial, including the glass and retaining lip.
export function projector(emit) {
  const ring = (m, p, n = 128) => emit(m, turned('z', [0, 0, 0], p, n))
  const around = (m, g, r, a, z) => emit(m, g.translate(r, 0, z).rotateZ(a))
  ring(graphite, [
    [-6, 13],
    [-6, 16.4],
    [-5.4, 17],
    [-3.6, 17],
    [-3.3, 16.5],
    [2, 16.5],
    [3, 16],
    [3, 13],
  ])
  ring(seal, [
    [-6.4, 14.8],
    [-6.4, 16],
    [-6, 16.3],
    [-6, 14.8],
  ])
  ring(satin, [
    [-8, 11.8],
    [-8, 13.7],
    [-7.65, 14.1],
    [-6, 15],
    [-5.9, 13],
    [-5.9, 11.8],
  ])
  ring(bright, [
    [-8.2, 13.15],
    [-8.2, 13.55],
    [-8, 13.7],
    [-8, 13.15],
  ])
  ring(graphite, [
    [-10, 10],
    [-10, 11.2],
    [-9.6, 11.7],
    [-7, 11.7],
    [-7, 10],
  ])
  ring(seal, [
    [-10.25, 9.6],
    [-10.25, 10.1],
    [-9, 10.1],
    [-9, 9.6],
  ])
  for (const r of [10.45, 10.9, 12.25, 12.65]) {
    const z = r > 12 ? -8 : -10
    ring(seal, [
      [z - 0.08, r],
      [z - 0.08, r + 0.12],
      [z, r + 0.12],
      [z, r],
    ])
  }
  // Scalloped heat sink, spring retainers and recessed hex sockets.
  for (let i = 0; i < 48; i++)
    around(graphite, new T.BoxGeometry(1.5, 0.68, 4.7), 16.95, (i * tau) / 48, -0.55)
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3 + Math.PI / 6
    around(graphite, new T.BoxGeometry(3, 4.4, 1.9), 15, a, -7.18)
    around(
      satin,
      turned(
        'z',
        [0, 0, 0],
        [
          [-8.8, 0.62],
          [-8.8, 1.22],
          [-8.6, 1.42],
          [-8.1, 1.42],
          [-8.1, 0.62],
        ],
        36,
      ),
      15,
      a,
      -0.05,
    )
    around(seal, new T.CylinderGeometry(0.7, 0.7, 0.45, 6).rotateX(Math.PI / 2), 15, a, -8.41)
  }
  // Individual reflective facets converge on a recessed emitter and shield.
  for (let i = 0; i < 32; i++)
    emit(
      i % 2 ? bright : satin,
      patch(2, 8, (u, v) => {
        const a = (tau * (i + u)) / 32,
          r = 3 + v * 7.1
        return [r * Math.cos(a), r * Math.sin(a), 1 - 8 * v * v + 0.16 * Math.sin(Math.PI * u)]
      }),
    )
  ring(coating, [
    [1, 0],
    [1, 3],
    [2, 3],
    [2, 0],
  ])
  emit(bright, new T.BoxGeometry(3.2, 1.4, 0.4).translate(0, 0.35, 0.72))
  emit(graphite, new T.BoxGeometry(9, 1.9, 0.32).translate(0, -1.4, -0.5))
  // One continuous convex face to avoid overlapping transparent backfaces.
  const curve = Array.from({ length: 33 }, (_, i) => {
    const r = (9.68 * i) / 32
    return new T.Vector2(r, -15.6 + 14 - Math.sqrt(196 - r * r))
  })
  curve.push(new T.Vector2(9.68, -10.15))
  emit(glass, new T.LatheGeometry(curve, 128).rotateX(Math.PI / 2))
}

const cameraGlass = glass.clone()
cameraGlass.name = 'Camera glass'
cameraGlass.opacity = 0.52
// Same local optical axis as the lamps. The pillar version sits almost
// flush in the trim, while the forward cameras have a deeper barrel.
export function cameraLens(emit) {
  const ring = (m, p) => emit(m, turned('z', [0, 0, 0], p, 96))
  ring(graphite, [
    [0, 0],
    [6, 0],
    [6, 14],
    [4, 15],
    [-3, 15],
    [-4, 14],
    [-4, 11],
    [-3, 10],
    [0, 10],
  ])
  ring(seal, [
    [-3, 9],
    [-3, 11],
    [-5, 11],
    [-5, 9],
  ])
  ring(satin, [
    [-5.4, 9],
    [-5.4, 9.65],
    [-5, 10],
    [-5, 9],
  ])
  ring(graphite, [
    [0, 3],
    [0, 9],
    [-6, 9],
    [-6.8, 8.2],
    [-6.8, 7.2],
    [-6, 7.2],
  ])
  for (const r of [4, 5, 6]) {
    const z = 3 - r
    ring(coating, [
      [z, r],
      [z, r + 0.38],
      [z + 0.5, r + 0.38],
      [z + 0.5, r],
    ])
  }
  ring(seal, [
    [-0.15, 0],
    [-0.15, 3.5],
    [0, 3.5],
    [0, 0],
  ])
  const curve = Array.from({ length: 25 }, (_, i) => {
    const r = (i * 7.25) / 24
    return new T.Vector2(r, 1.6 - Math.sqrt(121 - r * r))
  })
  emit(cameraGlass, new T.LatheGeometry(curve, 96).rotateX(Math.PI / 2))
}
