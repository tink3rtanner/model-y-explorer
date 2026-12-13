import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { BoxGeometry, SphereGeometry, TorusGeometry } from 'three'
import { scan, crossing } from './intersections.mjs'

export function checkClearances(parts) {
  const cube = new BoxGeometry(1, 1, 1)
  assert(crossing(cube, new BoxGeometry(1, 1, 1).translate(0.6, 0.2, 0.2)))
  assert(!crossing(cube, new BoxGeometry(1, 1, 1).translate(0, 1, 0)), 'coplanar seating surface')
  assert(!crossing(new TorusGeometry(1, 0.1), new SphereGeometry(0.45)), 'empty centre of a ring')
  const rows = scan(parts)
  const known = new Set(
    readFileSync(new URL('./known-crossings.txt', import.meta.url), 'utf8')
      .trim()
      .split(/\r?\n/),
  )
  const failures = []
  for (const row of rows) {
    const ids = row.pair.split(' ')
    const contains = (re) => ids.some((id) => re.test(id))
    if (
      !known.has(row.pair) ||
      (contains(/^tyre/) && !contains(/^rim/)) ||
      (contains(/^rim/) && contains(/^(knuckle|upper|spring|.*Shield)/)) ||
      (contains(/Shield$/) && contains(/^(fan|shutter|radiator|pack|frontSub|rearSub)$/)) ||
      (contains(/^fan$/) && contains(/^(antif|frontSub|rack)$/)) ||
      (contains(/^rack$/) && contains(/^(radiator|shutter)$/))
    )
      failures.push(row.pair + ' at ' + row.mm.join(',') + ' mm')
  }
  assert.equal(failures.length, 0, failures.join('\n'))
  console.log('Wheel, undertray and cooling clearances passed.')
  const current = new Set(rows.map((r) => r.pair))
  const stale = [...known].filter((pair) => !current.has(pair))
  assert.deepEqual(stale, [], 'Remove resolved pairs from checks/known-crossings.txt so they stay fixed')
  console.log(
    (parts.size * (parts.size - 1)) / 2,
    'assembled pairs checked,',
    rows.length,
    'known crossings.',
  )
  return rows
}
