import { Vector3 } from 'three'

// Use the working face as the first view. The manual projection menu
// and free orbit still take priority once the study is open.
export function inspectionAngle(id) {
  const s = id.endsWith('r') ? 1 : -1
  const choices = [
    [/^linksr/, [s * 0.11, 0.95, -0.53]],
    [/^(upperr|upperFore|fore|toe)/, [s * 0.2, 0.7, -1]],
    [/^upperf/, [s * 0.74, 0.95, 0.12]],
    [/^rack$/, [0.17, 0.62, -1]],
    [/^linksf/, [s * 0.1, 0.25, -1]],
    [/^aftf/, [s * 0.38, 1, 0.34]],
    [/^console$/, [-1, 1.1, 0.63]],
    [/^wheel$/, [-0.32, 0.48, 1]],
    [/^dash$/, [-0.38, 0.37, 1]],
    [/^bench|^seat/, [id === 'seatR' ? 0.59 : -0.59, 0.44, -1]],
    [/^(frontShield|rearShield|valance|ski|diffuser)/, [-0.28, -1, 0.46]],
    [/^(front|rear)(Motor|Gear)$/, [1, 0.5, -0.65]],
    [/^(front|rear)Inverter$/, [-1, 0.44, -0.48]],
    [/^(cargo|cover|frunk|pack|frontSub|rearSub|filter|shutter|pcs)/, [-0.57, 1, 0.64]],
    [/^hood$/, [-0.32, -0.86, -0.51]],
    [/^hatch$/, [-0.44, 0.25, -1]],
    [/^port$/, [-1, 0.34, 0.29]],
    [/^corner/, [s, 0.3, 0.56]],
    [/^lamp/, [s * 0.52, 0.22, -1]],
    [/^controller$/, [-0.45, 0.8, -1]],
    [/^fan$/, [0.31, -1, 0.43]],
    [/^(radiator|thermal|compressor|bottle|lv|brace|lines|coolant|cables)/, [-0.44, 0.86, -1]],
    [
      /^(cap|rim|tyre|aero|rotor|cal|pads|hub|knuckle|damper|spring|liner|links|upper|toe|fore|aft|shaft)/,
      [s, 0.38, -0.53],
    ],
    [/^spoiler$/, [-0.45, -0.65, 1]],
    [/^(rear|tail|mirror)/, [-0.52, 0.32, 1]],
    [/^(flDoor|rlDoor|fg[lr]|rg[lr]|qGlass|sill|quarter|fender|lamp)/, [s, 0.37, -0.51]],
    [/^(wind|roof|hood|wiper|rails)/, [-0.46, 0.96, -0.75]],
    [/^(rack|anti|beam|bar|bumper|splitter)/, [0.48, 0.39, -1]],
  ]
  return new Vector3(...(choices.find(([re]) => re.test(id))?.[1] || [-0.73, 0.51, -1])).normalize()
}
