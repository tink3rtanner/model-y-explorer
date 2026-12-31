import { checkFrontCradle } from './checks/frontCradle.mjs'
import { checkHarness } from './checks/harness.mjs'
import { checkRearCradle } from './checks/rearCradle.mjs'
import { checkRearLinks } from './checks/rearLinks.mjs'
import { checkSteering } from './checks/steering.mjs'
import { checkCockpit } from './checks/cockpit.mjs'
import { checkBrakes } from './checks/brakes.mjs'
import { checkFan } from './checks/cooling.mjs'
import { checkSuspension } from './checks/suspension.mjs'
import { checkSeats, checkExtension } from './checks/seats.mjs'
import { checkConsoleTravel, checkRearConsole, checkSockets } from './checks/consoleTravel.mjs'
import { checkOptics } from './checks/optics.mjs'
import { checkMatches } from './checks/matches.mjs'
import { checkExterior } from './checks/exterior.mjs'
import { checkSkins } from './checks/skins.mjs'
import { checkClearances } from './checks/clearance.mjs'
import assert from 'node:assert/strict'
import { parts } from './checks/assembly.mjs'
const fmt = (v) =>
  v
    .toArray()
    .map((n) => Math.round(n * 1000))
    .join(',')
for (const [id, { box, group }] of parts) {
  if (process.env.VERBOSE) console.log(id, fmt(box.min), fmt(box.max))
  assert.ok(!box.isEmpty() && group.children.length)
  assert.ok(box.min.toArray().every(Number.isFinite) && box.max.toArray().every(Number.isFinite))
}
console.log(parts.size, 'assemblies checked')
checkSuspension(parts)
checkSteering(parts)
checkRearLinks(parts)
checkRearCradle(parts)
checkFrontCradle(parts)
checkHarness(parts)
checkBrakes(parts)
checkCockpit(parts)
checkSeats(parts)
checkSockets(parts)
checkOptics(parts)
checkSkins(parts)
checkExterior(parts)
const report = checkMatches(parts)
console.log(Object.values(report).flat().length, 'measurements across', Object.keys(report).length, 'parts')
const span = (id, axis) => parts.get(id).box.max[axis] - parts.get(id).box.min[axis]
function checkLength(actual, mm) {
  assert.ok(Math.abs(actual * 1000 - mm) < 2.5, 'Expected ' + mm + ' mm, found ' + actual * 1000)
}
checkLength(parts.get('roof').box.max.y, 1611)
checkLength(parts.get('rear').box.max.z - parts.get('splitter').box.min.z, 4796)
checkLength(parts.get('tyrerl').center.z - parts.get('tyrefl').center.z, 2890)
checkLength(parts.get('tyrefr').center.x - parts.get('tyrefl').center.x, 1636)
checkLength(parts.get('tyrerr').center.x - parts.get('tyrerl').center.x, 1622)
checkLength(span('tyrefl', 'x'), 255)
checkLength(span('tyrerl', 'x'), 275)
checkLength(span('rotorfl', 'y'), 355)
checkLength(span('rotorrl', 'y'), 335)
checkLength(parts.get('pack').box.min.y, 151)
checkLength(parts.get('flDoorr').box.max.x - parts.get('flDoorl').box.min.x, 2129)
checkLength(
  Math.max(...[...parts.values()].filter((p) => !p.id.startsWith('flDoor')).map((p) => p.box.max.x)) * 2,
  1920,
)
// Regression checks for the supplied catalogue and service-photo comparisons.
const bounds = (id) => parts.get(id).box
for (const side of ['l', 'r']) {
  checkLength(span('rimr' + side, 'x') - span('rimf' + side, 'x'), 25.4)
  checkLength(span('rimr' + side, 'y') - span('rimf' + side, 'y'), 0)
}
assert(bounds('frontShield').min.z > bounds('splitter').max.z)
assert(bounds('rearShield').max.z - bounds('diffuser').min.z < 0.05)
assert(bounds('diffuser').min.z < bounds('tyrerl').max.z)
assert(span('brace', 'y') < 0.12 && span('brace', 'z') < 0.12)
assert(span('compressor', 'x') < 0.4)
for (const end of ['front', 'rear']) {
  assert(bounds(end + 'Gear').max.x <= bounds(end + 'Motor').min.x + 0.01)
}
// Keep the underside of the cooling module above the rising front
// undertray. The bottom of the fan motor is particularly close to it.
for (const mesh of parts.get('fan').group.children) {
  const pos = mesh.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = Math.max(0, Math.min(1, (-pos.getZ(i) - 1.64) / 0.65))
    const tray = 0.161 + 0.114 * t * t * (3 - 2 * t) + 0.015
    assert(pos.getY(i) > tray, 'Fan protrudes through the front aero shield')
  }
}
console.log('Scale and fan clearance checks passed.')

import { detailFor, buildDetail, layoutCells } from './src/detailModels.js'
import { materialFor } from './src/materials.js'
import { frameFor } from './src/framing.js'

let levels = 0
const seen = new Set()
function verifyStudy(config) {
  const key = [
    config.type,
    config.front,
    config.part?.id,
    config.symbol,
    config.type === 'module' ? config.mod : '',
  ].join(':')
  if (seen.has(key)) return
  seen.add(key)
  const model = buildDetail(config)
  if (config.type === 'sections' && config.part.id === 'fan') checkFan(model, parts)
  if (config.type === 'sections' && config.part.id === 'bench') checkRearConsole(model)
  if (config.type === 'sections' && /^seat[LR]$/.test(config.part.id)) checkExtension(model)
  levels++
  const children = []
  for (const p of model.items.values()) {
    assert(p.group.children.length > 0, key + ' ' + p.id)
    assert(
      p.support.every((v) => v.toArray().every(Number.isFinite)),
      key + ' ' + p.id,
    )
    if (p.next) children.push(p.next)
    if (materialFor(p)) children.push(materialFor(p))
  }
  if (config.type === 'group') assert.equal(children.filter((c) => c.type === 'cell').length, 46)
  if (config.type === 'module') assert.equal(children.length, config.mod === 1 || config.mod === 4 ? 23 : 25)
  if (config.type === 'sections' && config.part.id === 'rimfl') assert.equal(model.items.size, 13)
  if (config.type === 'gear') {
    model.advance(9 / 0.67)
    for (const [id, rotations] of [
      ['input', 9],
      ['counter', -3],
      ['output', 1],
      ['carrier', 1],
    ])
      assert(Math.abs(model.items.get(id).pivot.rotation.x - rotations * Math.PI * 2) < 1e-9)
  }
  const shot = (t) => {
    model.arrange(t)
    const [pos, h] = frameFor(model.items, model.dir, { width: 950, height: 540 }, 800, null, true)
    assert(Number.isFinite(h) && h > 0)
    return [...pos.toArray(), h]
  }
  assert.deepEqual(shot(1), shot(0), key + ' changes scale')
  model.dispose()
  for (const next of children) verifyStudy(next)
}
for (const p of parts.values()) {
  const config = detailFor(p.id, parts)
  if (config) verifyStudy(config)
}
for (const key of ['fl', 'fr', 'rl', 'rr']) {
  const inserts = parts.get('aero' + key).group.children
  assert.equal(inserts.length, 10)
  assert.equal(inserts.filter((m) => m.userData.insert === 'Large').length, 5)
}
let total = 0
for (let i = 1; i < 5; i++) {
  const cells = layoutCells(i)
  assert.equal(cells.length, [0, 1058, 1150, 1150, 1058][i])
  total += cells.length
  for (let j = 0; j < cells.length; j++) {
    const [x, , z] = cells[j]
    for (let k = j + 1; k < cells.length && cells[k][2] - z < 21; k++)
      assert(Math.hypot(cells[k][0] - x, cells[k][2] - z) >= 21, 'Overlapping cells')
  }
}
assert.equal(total, 4416)
console.log(levels, 'detail models checked,', total, 'cell locations.')

// A collapsed cell must still be at its original location after every
// ancestor is replaced with its higher-detail geometry.
import { locate } from './src/context.js'
import { positionOnPath } from './src/travel.js'
import { Vector3 } from 'three'
const battery = parts.get('pack')
positionOnPath(battery, 0.44)
const nested = []
function mount(config, source, parent, spread) {
  const model = buildDetail(config)
  if (config.type === 'sections' && config.part.id === 'bench') checkRearConsole(model)
  if (config.type === 'sections' && /^seat[LR]$/.test(config.part.id)) checkExtension(model)
  locate(model, source, parent)
  model.arrange(spread)
  nested.push(model)
  return model
}
const pack = mount(detailFor('pack', parts), battery, null, 0.65)
for (const i of [1, 2, 3, 4]) {
  const modulePart = pack.items.get('m' + i)
  const moduleModel = mount(modulePart.next, modulePart, pack, 0.72)
  for (const j of [1, 12, i === 1 || i === 4 ? 23 : 25]) {
    const groupPart = moduleModel.items.get('g' + j)
    const group = mount(groupPart.next, groupPart, moduleModel, 0.52)
    for (const k of [1, 23, 46]) {
      const cellPart = group.items.get('c' + k)
      const expected = new Vector3(...layoutCells(i)[46 * (j - 1) + k - 1])
        .multiplyScalar(0.001)
        .add(pack.root.position)
        .add(modulePart.datum)
        .addScaledVector(modulePart.group.position, pack.factor)
        .addScaledVector(groupPart.group.position, moduleModel.factor)
        .addScaledVector(cellPart.group.position, group.factor)
      const model = { config: cellPart.next, scale: 0.034, root: group.root.clone(false) }
      locate(model, cellPart, group)
      assert(model.root.position.distanceTo(expected) < 1e-7)
      assert(Math.abs(model.factor * model.scale - 0.001) < 1e-10)
    }
  }
}
for (const model of nested) model.dispose()
const layers = buildDetail({ type: 'roll' })
let previous = -Infinity
for (const p of layers.items.values()) {
  const pos = p.group.children[0].geometry.attributes.position
  let min = Infinity,
    max = -Infinity
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(pos.getY(i)) > 27) continue
    const radius = Math.hypot(pos.getX(i), 50 + pos.getZ(i))
    min = Math.min(radius, min)
    max = Math.max(radius, max)
  }
  assert(min > previous - 0.03, 'Winding layers intersect')
  previous = max
}
layers.dispose()
console.log('Cell alignment and electrode stack checked.')

checkClearances(parts)

// Validate catalogue bindings offline. Live access to some documents
// depends on the reader's market, login and the publisher's redirects.
import { records } from './src/evidence.js'
import { links, checkCatalogue } from './checks/sources.mjs'
checkCatalogue()
for (const [id, values] of Object.entries(report))
  for (const { ref } of values)
    assert(
      records.get(id).some((row) => row.refs.includes(ref)),
      id + ' lacks measurement reference ' + ref,
    )
for (const id of parts.keys()) assert(records.has(id), 'Missing design note for ' + id)
for (const [id, rows] of records) {
  assert(parts.has(id), id)
  for (const row of rows)
    for (const ref of row.refs) {
      assert(links[ref], ref)
      assert.equal(new URL(links[ref]).protocol, 'https:')
    }
}
console.log(records.size, 'parts with design notes checked')

// A flat painted disc would pass an overall extent check. Probe the
// cup floors and the actual punched voids independently of their inserts.
import { Raycaster } from 'three'
for (const x of [-0.043, 0.043]) {
  const ray = new Raycaster(new Vector3(x, 0.74, -0.183), new Vector3(0, -1, 0))
  checkLength(ray.intersectObject(parts.get('console').group)[0].point.y, 608)
}
for (const front of [true, false]) {
  const model = buildDetail({ type: 'rotor', front })
  model.arrange(0)
  model.root.updateMatrixWorld()
  const ray = new Raycaster(
    new Vector3(-4, (front ? 0 : -15) * model.scale, 61 * model.scale),
    new Vector3(1, 0, 0),
  )
  const hits = (id) => ray.intersectObject(model.items.get(id).group).length
  assert.equal(hits('core'), 0)
  assert(hits('field') > 0)
  model.dispose()
}
for (const side of ['fl', 'fr', 'rl', 'rr']) {
  const ray = new Raycaster(
    new Vector3(
      -2,
      ...parts
        .get('tyre' + side)
        .center.toArray()
        .slice(1),
    ),
    new Vector3(1, 0, 0),
  )
  for (const prefix of ['hub', 'knuckle'])
    assert.equal(ray.intersectObject(parts.get(prefix + side).group).length, 0)
}

// Count hexagonal heads independently of the study labels. Each closed
// six-sided cylinder has 24 triangles including both end caps.
for (const [id, name, n] of [
  ['frontShield', 'Seven panel bolts', 7],
  ['frontShield', 'Two stud nuts', 2],
  ['rearShield', 'Eleven shield bolts', 11],
  ['frontInverter', 'Gearcase flange', 12],
  ['rearInverter', 'Gearcase flange', 9],
  ['spoiler', 'Four bolts', 4],
]) {
  const heads = parts.get(id).group.children.filter((m) => m.userData.section?.name === name)
  assert(
    heads.some((m) => m.geometry.index.count === n * 72),
    id + ' ' + name,
  )
}
const consoleStudy = buildDetail(detailFor('console', parts))
checkConsoleTravel(consoleStudy)
const armrest = [...consoleStudy.items.values()].find((item) => item.name === 'Padded armrest')
consoleStudy.arrange(0.33)
assert(armrest.group.children[0].rotation.x > 1)
consoleStudy.arrange(0)
assert.equal(armrest.group.children[0].rotation.x, 0)
consoleStudy.dispose()
