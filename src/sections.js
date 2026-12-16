import { glovePivot } from './glovebox.js'
import { pressPedal } from './pedals.js'
import { steer } from './steering.js'
import { brakeDrive } from './hub.js'
import { fanDrive } from './coolingGeometry.js'
import { rearPivot, stowAngle } from './console.js'
import { studyReferences } from './references.js'
import { inspectionAngle } from './inspection.js'
import * as T from 'three'
const vec = (...v) => new T.Vector3(...v)
export const hasSections = (p) => p?.group.children.some((m) => m.userData.section)
export function sectionModel({ part, parts }) {
  const consoleStudy = part.id === 'console'
  const rearStudy = part.id === 'bench'
  const seatStudy = /^seat[LR]$/.test(part.id)
  const steering = part.id === 'wheel'
  const dashboard = part.id === 'dash'
  const moving = dashboard || steering || consoleStudy || seatStudy || rearStudy
  const door = /^[fr]lDoor/.test(part.id)
  const left = part.id.endsWith('l') ? -1 : 1
  const front = part.id.startsWith('f')
  const brake = /^cal[fr][lr]$/.test(part.id)
  const wheel = /^(rim|cap|aero|tyre)/.test(part.id)
  const root = new T.Group(),
    items = new Map(),
    materials = new Map()
  function append(mesh, { name, delta, description, material, next }) {
    if (!items.has(name)) {
      const group = new T.Group(),
        id = brake && name === 'Ventilated disc' ? 'disc' : 'piece' + items.size
      root.add(group)
      items.set(name, { id, group, name, delta: vec(...delta), description, material, next })
    }
    const base = mesh.userData.mat
    if (!materials.has(base)) materials.set(base, base.clone())
    const copy = new T.Mesh(mesh.geometry, materials.get(base))
    copy.castShadow = !base.transparent
    copy.receiveShadow = true
    copy.userData.item = items.get(name)
    items.get(name).group.add(copy)
  }
  const code = part.id.slice(-2),
    s = code[1] === 'l' ? -1 : 1
  if (brake) {
    for (const prefix of ['cal', 'pads', 'rotor', 'hub']) {
      const p = parts.get(prefix + code)
      for (const mesh of p.group.children) append(mesh, mesh.userData.section)
    }
  } else if (wheel) {
    for (const [id, name, d, description, material] of [
      [
        'rim',
        'Forged wheel',
        0,
        'The spokes connect the barrel and hub face. The aluminium crystal is a material example.',
        'Al',
      ],
      ['tyre', 'Tyre', -0.42, parts.get('tyre' + code).description],
      ['cap', 'Centre cap', 0.502, parts.get('cap' + code).description],
      ['aero', 'Aero insert', 0.259, 'One of ten trim pieces clipped into the forged wheel.'],
    ]) {
      const meshes = parts.get(id + code).group.children
      let large = 0,
        small = 0
      for (const m of meshes) {
        const tag = m.userData.insert
        const title = tag ? (tag === 'Large' ? 'Large insert ' + ++large : 'Small insert ' + ++small) : name
        const dir = vec(s * d, 0, 0)
        if (tag) {
          const offset = new T.Box3().setFromObject(m).getCenter(vec()).sub(part.center)
          offset.x = 0
          offset.normalize().multiplyScalar(tag === 'Large' ? 0.13 : 0.086)
          dir.add(offset)
        }
        append(m, { name: title, delta: dir.toArray(), description, material })
      }
    }
  } else {
    if (door) {
      const glass = parts.get(part.id[0] + 'g' + part.id.at(-1))
      for (const m of glass.group.children)
        append(m, {
          name: 'Frameless glass',
          delta: [left * 0.26, 0.363, 0],
          description: glass.description,
        })
    }
    for (const m of [...part.group.children, ...(part.internals || [])])
      if (m.userData.section) append(m, m.userData.section)
  }
  for (const p of items.values()) {
    const bounds = new T.Box3().setFromObject(p.group)
    p.support = []
    for (const x of [bounds.min.x, bounds.max.x])
      for (const y of [bounds.min.y, bounds.max.y])
        for (const z of [bounds.min.z, bounds.max.z]) p.support.push(vec(x, y, z))
  }
  const dir = door ? vec(-left, 0.349, -0.74) : wheel ? vec(s * 0.79, 0.32, -1) : inspectionAngle(part.id)
  return {
    advance: brake
      ? brakeDrive(items, code[0] === 'f')
      : part.id === 'fan'
        ? fanDrive(items.get('Impeller').group)
        : undefined,
    scale: 0.001,
    config: { type: 'sections', part, parts },
    root,
    items: new Map([...items.values()].map((p) => [p.id, p])),
    dir: dir.normalize(),
    title: brake ? (code[0] === 'f' ? 'Front' : 'Rear') + ' brake' : wheel ? '21″ Arachnid 2.0' : part.name,
    short: brake
      ? 'Brake'
      : door
        ? 'Door'
        : wheel
          ? 'Wheel'
          : part.id === 'frame'
            ? 'Structure'
            : part.id.startsWith('seat')
              ? 'Seat'
              : part.name.split(' & ')[0],
    meta: items.size + ' components',
    text: dashboard
      ? 'The first third of the slider opens the glovebox and moves the pedals. Continue to separate the climate unit, screen and trim. Pedal travel is illustrative.'
      : steering
        ? 'Use the first third of the slider to turn the wheel a quarter turn. Continue to separate the controls, rim and column. The stalk stays fixed.'
        : brake
          ? 'Spin the hub or separate the pads, disc and bearing. The caliper stays fixed as the studs and inner ring turn. Disc and lining dimensions follow Tesla’s specifications. Castings, threads and bearing internals are illustrative.'
          : rearStudy
            ? 'Lower the centre armrest with the first third of the slider to reveal the cupholders. Continue to separate the rear seats.'
            : seatStudy
              ? 'The first third of the slider extends the thigh support. Continue to separate the upholstery, switches, carriage and base. Travel and internal geometry are illustrative.'
              : consoleStudy
                ? 'The first third of the slider opens both compartments. Continue to separate the carrier, charging pads and rear controls. Shapes, hinges and display graphics are illustrative.'
                : door
                  ? 'The guides, motor and panel follow Tesla’s left door photos. Hardware is enlarged and mirrored for the right side.'
                  : wheel
                    ? 'Select the tyre, cap, rim or any of the ten individual trim inserts.'
                    : 'Select a component to see its role in the assembly. The separation paths illustrate how these pieces relate.',
    refs: steering
      ? ['controls']
      : part.id === 'dash'
        ? ['screens', 'storage', 'cabin']
        : brake
          ? ['specs']
          : consoleStudy
            ? ['storage', 'charging', 'cupholders']
            : door
              ? [front ? 'frontDoor' : 'rearDoor', ...(front ? ['speaker'] : [])]
              : wheel
                ? ['wheels']
                : studyReferences(part),
    spread: moving ? 0.32 : 0.83,
    arrange(t) {
      for (const p of items.values()) {
        const split = moving ? T.MathUtils.smoothstep(t, 0.33, 1) : t
        p.group.position.copy(p.delta).multiplyScalar(split)
        if (seatStudy && (p.name === 'Thigh extension' || p.name === 'Sliding carriage')) {
          p.group.position.z -= 0.052 * T.MathUtils.smoothstep(t, 0, 0.33) * (1 - split)
        }
        if (!moving) continue
        const open = T.MathUtils.smoothstep(t, 0, 0.33) * (1 - split)
        if (steering) steer(p, open)
        if (dashboard) {
          pressPedal(p, open)
          if (p.name === 'Glove compartment')
            for (const m of p.group.children)
              if (m.material.name === 'Compartment light') m.material.emissiveIntensity = open * 1.6
          if (p.name === 'Glovebox door')
            for (const m of p.group.children) {
              m.rotation.x = open * 0.93
              m.position.copy(glovePivot).negate().applyQuaternion(m.quaternion).add(glovePivot)
            }
        }
        if (p.name === 'Sliding cover') p.group.position.z -= 0.184 * open
        if (p.name === 'Padded armrest' || p.name === 'Folding centre armrest') {
          // The front edge lifts about the fixed rear hinge. Move each
          // child around that datum without mutating shared car geometry.
          for (const m of p.group.children) {
            const pivot = rearStudy ? vec(...rearPivot) : vec(0, 0.747, 0.205)
            m.rotation.x = open ? open * (rearStudy ? -stowAngle : 1.08) : 0
            m.position.copy(pivot).negate().applyQuaternion(m.quaternion).add(pivot)
          }
        }
      }
      root.updateMatrixWorld()
    },
    dispose() {
      root.removeFromParent()
      materials.forEach((m) => m.dispose())
    },
  }
}
