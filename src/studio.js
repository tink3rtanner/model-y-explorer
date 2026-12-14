import * as T from 'three'
export function light(renderer, scene) {
  // Wide diffusers, horizon strip and black flags reflected in the clear coat.
  const w = 1024,
    h = 512,
    data = new Uint16Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = (i / w - 0.5) * 2 * Math.PI,
        b = (j / h - 0.5) * Math.PI
      const x = Math.cos(a) * Math.cos(b),
        y = Math.sin(b),
        z = Math.sin(a) * Math.cos(b)
      const ramp = T.MathUtils.smoothstep
      const band = (start, end, fade, t) => ramp(t, start - fade, start) * (1 - ramp(t, end, end + fade))
      // Large curved cyclorama with a black belt and smaller specular
      // strips. Soft-edged gradients give the glass something to reflect.
      let l = 0.12 + 0.47 * ramp(y, 0.04, 0.94) + 0.36 * ramp(-y, 0.02, 0.72)
      l += 0.83 * band(0.59, 1, 0.26, y)
      l += 2.64 * band(0.23, 0.4, 0.145, y + 0.16 * z) * band(-0.85, 0.8, 0.16, z)
      l += 3.4 * band(0.45, 0.89, 0.065, y) * band(-0.31, 0.012, 0.09, z) * ramp(-x, 0.02, 0.22)
      l += 5.3 * band(0.16, 0.89, 0.046, y) * band(-0.4, 0.14, 0.06, x) * ramp(z, 0.3, 0.68)
      l += 1.33 * band(0.11, 0.55, 0.075, y) * ramp(-z, 0.61, 0.83)
      // Low strip boxes reflect along the sill, bumper and wheel lips.
      l += 1.48 * band(-0.48, -0.33, 0.19, y + 0.04 * x)
      l += 2.4 * band(-0.715, -0.64, 0.085, y + 0.085 * z) * band(-0.6, 0.5, 0.21, z)
      l += 1.35 * band(0.57, 0.68, 0.05, y - 0.075 * x) * ramp(-z, 0.12, 0.6)
      l *= 1 - 0.58 * band(0.44, 0.58, 0.105, y + 0.14 * z) * ramp(-x, 0.06, 0.44)
      l += 1.43 * band(0.03, 0.057, 0.014, y + 0.06 * x) * band(-0.88, 0.44, 0.06, z)
      l *= 1 - 0.79 * band(-0.246, -0.037, 0.055, y)
      const k = 4 * (j * w + i)
      for (let c = 0; c < 4; c++)
        data[k + c] = T.DataUtils.toHalfFloat(c === 3 ? 1 : l * [0.96, 0.99, 1.04][c])
    }
  const env = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType)
  env.mapping = T.EquirectangularReflectionMapping
  env.needsUpdate = true
  const gen = new T.PMREMGenerator(renderer)
  scene.environment = gen.fromEquirectangular(env).texture
  env.dispose()
  gen.dispose()
  scene.environmentIntensity = 0.72
  const key = new T.DirectionalLight(0xfff9f1, 2.64)
  key.position.set(-4, 7, -4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 18 })
  key.shadow.normalBias = 0.009
  key.shadow.bias = -0.00022
  key.shadow.radius = 3
  scene.add(key, key.target)
  const rim = new T.DirectionalLight(0xdbeaff, 1.91)
  rim.position.set(3, 4, 5)
  scene.add(rim)
  const lift = new T.DirectionalLight(0xe3edff, 0)
  lift.position.set(-3, -5, 2)
  scene.add(lift)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  return (centre, span, elevation) => {
    lift.intensity = 4.2 * T.MathUtils.smoothstep(-elevation, 0, 0.65)
    const r = Math.min(5.4, Math.max(0.025, span * 0.75))
    const c = key.shadow.camera
    if (Math.abs(r - c.right) < 0.00001 && key.target.position.distanceTo(centre) < 0.0001) return
    key.position.set(-4, 7, -4).add(centre)
    key.target.position.copy(centre)
    Object.assign(c, {
      left: -r,
      right: r,
      top: r,
      bottom: -r,
      near: Math.max(0.01, 9 - r * 2),
      far: 9 + r * 2,
    })
    c.updateProjectionMatrix()
    key.shadow.bias = -0.00013
    key.shadow.normalBias = 0.00135 * r
    renderer.shadowMap.needsUpdate = true
  }
}
export function shadows(scene) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d'),
    grad = ctx.createRadialGradient(128, 128, 1, 128, 128, 128)
  grad.addColorStop(0, '#101c2eff')
  grad.addColorStop(0.44, '#14243cd0')
  grad.addColorStop(0.76, '#14243c38')
  grad.addColorStop(1, '#14243c00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return Array.from({ length: 6 }, (_, i) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }),
    )
    m.rotation.x = -Math.PI / 2
    scene.add(m)
    return m
  })
}
