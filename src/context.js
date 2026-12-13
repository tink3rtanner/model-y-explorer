import * as T from 'three'

// Draw the surrounding assembly into a separate depth layer. A solid
// depth test keeps the far doors and buried fasteners from turning the
// ghost into an opaque pile of overlapping transparent triangles.
function wash(alpha) {
  const m = new T.MeshBasicMaterial({
    color: 0xa0b2c6,
    transparent: true,
    opacity: alpha,
    depthWrite: true,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float edge;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    vec3 gn=normal;
    #ifdef USE_INSTANCING
     gn=mat3(instanceMatrix)*gn;
    #endif
    edge=1.-abs(normalize(normalMatrix*gn).z);
    #include <begin_vertex>
   `,
      )
    shader.fragmentShader =
      'varying float edge;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    float f=clamp(edge,0.,1.);
    diffuseColor.rgb=mix(vec3(.45,.55,.66),vec3(.05,.14,.245),f);
    diffuseColor.a*=.5+1.7*f*f;
   `,
      )
  }
  return m
}
export const faded = wash(0.142),
  far = wash(0.046),
  near = wash(0.128)
export function layer(mesh, mat) {
  const ghost = mat === faded || mat === far || mat === near
  if (!mesh.userData.finish) mesh.userData.finish = { material: mesh.material, shadow: mesh.castShadow }
  mesh.layers.set(ghost ? 1 : 0)
  mesh.material = mat || mesh.userData.finish.material
  mesh.castShadow = !ghost && mesh.userData.finish.shadow
}
export function overlay(renderer, scene, camera, enabled) {
  if (!enabled) {
    renderer.render(scene, camera)
    return
  }
  renderer.autoClear = false
  renderer.clear()
  const update = renderer.shadowMap.needsUpdate
  renderer.shadowMap.needsUpdate = false
  camera.layers.set(1)
  renderer.render(scene, camera)
  renderer.clearDepth()
  camera.layers.set(0)
  renderer.shadowMap.needsUpdate = update
  renderer.render(scene, camera)
  renderer.autoClear = true
}
const vector = (...v) => new T.Vector3(...v)
function centre(p) {
  return new T.Box3().setFromPoints(p.support).getCenter(vector()).add(p.group.position)
}
export function locate(model, p, parent) {
  const type = model.config.type
  const factor = type === 'lattice' ? 0.008 : type === 'roll' ? 0.015 : 0.001 / model.scale
  model.factor = factor
  model.root.scale.setScalar(factor)
  if (parent) {
    const offset = p.datum
      ? p.datum.clone().addScaledVector(p.group.position, parent.factor)
      : centre(p).multiplyScalar(parent.factor)
    model.root.position.copy(offset).add(parent.root.position)
  } else {
    const origin = model.root.position
    origin.copy(p.group.position)
    if (type === 'pack') origin.add(vector(0, 0.219, -0.03))
    else if (type === 'brake') {
      const axle = model.config.front
      origin.add(vector(p.center.x < 0 ? -0.859 : 0.863, axle ? 0.356 : 0.363, axle ? -1.503 : 1.387))
    } else if (type !== 'sections') origin.add(p.center)
  }
  model.root.updateMatrixWorld()
}
export function hideReplaced(model, selected, p) {
  if (p === selected) return true
  const { type, part } = model.config
  const suffix = selected.id.slice(-2)
  if (type === 'brake') return /^(cal|rotor|pads|hub)/.test(p.id) && p.id.endsWith(suffix)
  if (type !== 'sections') return false
  if (/^(aero|cap|rim|tyre)/.test(part.id))
    return /^(aero|cap|rim|tyre)/.test(p.id) && p.id.endsWith(suffix)
  if (part.id.includes('Door')) return p === part || p.id === part.id[0] + 'g' + part.id.at(-1)
  return false
}
// The covers stay pickable in x-ray, with visible interior parts taking
// priority. Use semantic IDs for compounds and the largest skin for sections.
const covers = {
  pack: ['lid', 'tray'],
  module: ['carrier', 'flex', 'channels'],
  group: ['bus'],
  cell: ['can', 'wrap'],
  motor: ['housing'],
  rotor: ['core'],
  brake: ['caliper'],
  gear: ['carrier'],
  roll: ['layer1'],
}
export function shadeAssembly(model, focus, shade, xray = false) {
  for (const p of model.items.values()) {
    p.group.visible = true
    const wheel = model.short === 'Wheel'
    const shell = wheel
      ? p.name === 'Tyre' || p.name.includes('insert')
      : (covers[model.config.type]?.includes(p.id) ?? (p.id === 'piece0' || p.name === 'Door shell & trim'))
    const wash = focus ? p !== focus : xray && shell
    p.group.traverse((m) => {
      if (m.isMesh) layer(m, wash ? shade : null)
    })
  }
}
