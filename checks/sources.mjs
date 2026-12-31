import { readFileSync } from 'node:fs'
const csv = readFileSync(new URL('../research/sources.csv', import.meta.url), 'utf8')
export const links = Object.fromEntries(
  [...csv.matchAll(/^([A-Z]+-S[0-9]+),(https:\/\/[^,\r\n]+)/gm)].map(([, id, url]) => [id, url]),
)

import { sources } from '../src/references.js'
for (const key of [
  'surface',
  'storage',
  'charging',
  'controls',
  'screens',
  'blades',
  'rearLowerAft',
  'rearUpperAft',
  'rearLowerFore',
  'rearToe',
  'rearKnuckle',
  'rearLinks',
  'upperArm',
  'tieRod',
  'steeringGear',
  'lateralLink',
  'complianceLink',
])
  links[key] = sources[key][1]

links['SU-S02'] =
  'https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-263F3B76-62DC-46FC-A437-7537F5B2D615.html'
links['SU-S01'] =
  'https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-BA800B7D-F837-4F86-9D4B-DC0CC96B13E4.html'
// Supplemental service pages beyond the original research branch.
links['ST-S01'] =
  'https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-3F9833FE-DE38-440F-866F-761B76F5924C.html'
links['ST-S02'] =
  'https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-A419C971-3658-4377-8E02-88D270328490.html'

// Tie handed and variant-dependent records to the specific catalogue
// claim, including its sources. Do not accept an unrelated valid SKU.
import assert from 'node:assert/strict'
import { records } from '../src/evidence.js'
export function checkCatalogue() {
  const ledger = readFileSync(new URL('../research/parts.csv', import.meta.url), 'utf8')
  const claims = new Map(ledger.split(/\r?\n/).map((line) => [line.split(',')[0], line]))
  for (const [ids, key] of [
    ['rotorfl rotorfr', 'PF-C09'],
    ['rotorrl rotorrr', 'PF-C10'],
    ['calfl calfr', 'PF-C11'],
    ['calrl calrr', 'PF-C12'],
    ['frontGear rearGear', 'DU-C20'],
  ]) {
    const claim = claims.get(key)
    const numbers = claim.match(/\b\d{7}-\d{2}-[A-Z]\b/g)
    for (const [index, id] of ids.split(' ').entries()) {
      const number = numbers[id.startsWith('cal') ? index : 0]
      const row = records.get(id).find((row) => row.number === number)
      assert(row, id + ' missing ' + number + ' from ' + key)
      assert(
        row.refs.some((ref) => claim.includes(ref)),
        key + ' missing reference',
      )
    }
  }
  assert(
    !records.get('lines').some((row) => row.number === '1501256-98-M'),
    'Compressor SKU on refrigerant lines',
  )
}
