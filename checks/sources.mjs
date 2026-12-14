import { readFileSync } from 'node:fs'
const csv = readFileSync(new URL('../research/sources.csv', import.meta.url), 'utf8')
export const links = Object.fromEntries(
  [...csv.matchAll(/^([A-Z]+-S[0-9]+),(https:\/\/[^,\r\n]+)/gm)].map(([, id, url]) => [id, url]),
)

import { sources } from '../src/references.js'
for (const key of ['surface', 'storage', 'charging']) links[key] = sources[key][1]
