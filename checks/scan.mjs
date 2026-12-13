import { parts } from './assembly.mjs'
import { scan } from './intersections.mjs'
const rows = scan(parts)
console.log(rows.length, 'pairs with intersecting surfaces')
for (const { pair, mm, sections } of rows)
  console.log(pair, mm.join(','), sections.filter(Boolean).join(' / '))
