export function split(v, ix) {
  const parent = Array.from({ length: v.count }, (_, i) => i),
    byPos = new Map()
  function root(i) {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]]
    return i
  }
  for (let i = 0; i < v.count; i++) {
    const k = [v.getX(i), v.getY(i), v.getZ(i)].map((n) => Math.round(n * 10000)).join(',')
    if (byPos.has(k)) parent[i] = byPos.get(k)
    else byPos.set(k, i)
  }
  for (let i = 0; i < ix.length; i += 3) {
    const r = root(ix[i])
    parent[root(ix[i + 1])] = r
    parent[root(ix[i + 2])] = r
  }
  const groups = new Map()
  for (const i of ix) {
    const r = root(i)
    if (!groups.has(r)) groups.set(r, [])
    groups.get(r).push(i)
  }
  return [...groups.values()].sort((a, b) => b.length - a.length)
}
