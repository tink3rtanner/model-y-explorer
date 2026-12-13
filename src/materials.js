import * as T from 'three'
const metals = {
  Cu: ['Copper', 29, 0.36149, 'copper'],
  Al: ['Aluminium', 13, 0.4049, 'silver'],
  Fe: ['Iron', 26, 0.28665, 'steel'],
}
const roles = {
  copper: 'Cu',
  shaft: 'Fe',
  core: 'Fe',
  stator: 'Fe',
  housing: 'Al',
  bearing: 'Fe',
  can: 'Fe',
  bus: 'Cu',
  layer1: 'C',
  layer3: 'C',
  layer2: 'Cu',
  layer6: 'Al',
  flange: 'Fe',
  disc: 'Fe',
}
export function materialFor(p) {
  const symbol = p.material || roles[p.id]
  return (
    symbol && {
      type: 'lattice',
      symbol,
      label:
        symbol === 'C' ? 'Explore lithium in graphite' : symbol + ' · ' + metals[symbol][0] + ' crystal',
    }
  )
}
// Local coordinates in nm. Model lattice sites, not van der Waals radii.
export function buildLattice({ item, instances, add }, { symbol }) {
  const atom = (mat, points, r) => instances(mat, new T.SphereGeometry(r, 32, 22), points)
  function connections(mat, sites, distance, r) {
    for (let i = 0; i < sites.length; i++) {
      const a = new T.Vector3(...sites[i])
      for (const v of sites.slice(i + 1)) {
        const b = new T.Vector3(...v)
        if (Math.abs(a.distanceTo(b) - distance) > 0.0001) continue
        const mid = b.clone().lerp(a, 0.5)
        const g = new T.CylinderGeometry(r, r, distance, 10)
        g.applyQuaternion(
          new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()),
        )
        add(mat, g, mid.x, mid.y, mid.z)
      }
    }
  }
  if (symbol === 'C') {
    // Hexagon centres form a triangular lattice. One of three sublattices
    // is occupied in each gallery in the ideal stage-I structure.
    const d = 0.4305 / 3,
      h = 0.3706,
      sites = new Map(),
      lithium = []
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++) {
        const x = 1.5 * d * i,
          z = Math.sqrt(3) * d * (j + i / 2)
        if (Math.hypot(x, z) > 0.67) continue
        if ((i - j) % 3 === 0) lithium.push([x, 0, z])
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3,
            p = [x + d * Math.cos(a), 0, z + d * Math.sin(a)]
          sites.set(p.map((v) => Math.round(v * 1000)).join(','), p)
        }
      }
    for (const i of [-1, 0, 1]) {
      const points = [...sites.values()].map(([x, , z]) => [x, i * h, z])
      item(
        'carbon' + i,
        'C · Carbon sheet ' + (i + 2),
        [0, i * 0.39, 0],
        'Carbon has atomic number 6. The honeycomb sheet is one graphene layer. Each interior carbon has three neighbours within the sheet.',
      )
      atom('graphite', points, 0.043)
      connections('steel', points, d, 0.013)
      if (i === 1) continue
      item(
        'lithium' + i,
        'Li · Lithium layer ' + (i + 2),
        [0, (i + 0.5) * 0.39, 0],
        'Lithium has atomic number 3. During charging, lithium enters the spaces between the carbon sheets. In the ideal bulk compound there is one lithium per six carbons.',
      )
      atom(
        'amber',
        lithium.map(([x, , z]) => [x, (i + 0.5) * h, z]),
        0.082,
      )
    }
    return {
      dir: [-0.58, 0.57, -1],
      title: 'Lithium in graphite',
      short: 'LiC₆',
      meta: 'LiC₆ · Stage I',
      spread: 0.57,
      refs: ['graphite'],
      text: 'An ideal fully lithiated graphite example. Amber sites mark lithium between carbon sheets. The finite edges, atom sizes and layer separation are illustrative. Actual anode formulation is unknown.',
    }
  }
  const [name, number, a, colour] = metals[symbol]
  const bcc = symbol === 'Fe'
  const sites = []
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++)
      for (let k = -2; k <= 2; k++) {
        if (bcc ? (i - j) % 2 || (j - k) % 2 : (i + j + k) % 2) continue
        sites.push([(i * a) / 2, (j * a) / 2, (k * a) / 2])
      }
  for (let j = -2; j <= 2; j++) {
    const layer = sites.filter((p) => p[1] === (j * a) / 2)
    item(
      'plane' + j,
      symbol + ' · Plane ' + (j + 3),
      [0, j * 0.125, 0],
      (j % 2 === 0
        ? 'This plane passes through corners of the conventional unit cell.'
        : bcc
          ? 'The cell centre is occupied by one atom.'
          : 'This plane passes through the centres of four side faces.') +
        ' Each bulk atom has ' +
        (bcc ? 8 : 12) +
        ' nearest neighbours.',
    )
    atom(colour, layer, a * 0.177)
  }
  item(
    'neighbours',
    'Neighbour connections',
    [0, 0, 0],
    'The thin lines mark the shortest spacing between sites in the assembled lattice. They are guides, not physical rods.',
  )
  connections('paint', sites, a * (bcc ? Math.sqrt(3) / 2 : Math.SQRT1_2), 0.0055)
  return {
    dir: [-0.71, 0.59, -1],
    spread: 0,
    title: name + ' crystal',
    short: symbol,
    meta: symbol + ' · Atomic number ' + number,
    refs: [symbol],
    text:
      'Pure ' +
      name.toLowerCase() +
      ' has a ' +
      (bcc ? 'body' : 'face') +
      '-centred cubic structure at room temperature. The cube edge is ' +
      (a * 1000).toFixed(1) +
      ' pm. Separate the planes with the slider. This ideal crystal omits alloying elements and defects.',
  }
}
