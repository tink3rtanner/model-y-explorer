import * as T from 'three'
import { profile, patch, batch, finish, vec, tau } from './surfaces.js'
const gloss = finish(0x10151d, 0.34, 0.172),
  gasket = finish(0x11151c, 0.08, 0.55)
const pillar = finish(0x0d141a, 0.36, 0.112)
const mirror = finish(0xd7e0e6, 0.95, 0.065)
const camera = finish(0x0a2435, 0.72, 0.09)
const frontPane = finish(0x20313c, 0.27, 0.125, {
  transparent: true,
  opacity: 0.83,
  depthWrite: true,
  forceSinglePass: true,
})
const backPane = finish(0x111d26, 0.25, 0.14, {
  transparent: true,
  opacity: 0.91,
  depthWrite: true,
  forceSinglePass: true,
})
// The light opening, header garnish, beltline and centre appliqué are
// generated from the same station curves so that no daylight shows through.
const crown = profile([
  [-945, 1053, 793],
  [-845, 1151, 777],
  [-747, 1226, 755],
  [-666, 1275, 741],
  [-513, 1365, 718],
  [-354, 1432, 694],
  [-210, 1480, 673],
  [12, 1521, 659],
  [228, 1536, 650],
  [456, 1535, 640],
  [688, 1518, 633],
  [910, 1490, 627],
  [1093, 1457, 626],
  [1276, 1415, 623],
  [1515, 1343, 613],
  [1618, 1311, 611],
])
const belt = profile([
  [-945, 1053, 797],
  [-771, 1061, 788],
  [-463, 1079, 793],
  [-145, 1095, 795],
  [51, 1108, 796],
  [247, 1121, 792],
  [380, 1127, 786],
  [596, 1130, 776],
  [755, 1138, 758],
  [1010, 1160, 735],
  [1134, 1177, 717],
  [1220, 1187, 706],
  [1345, 1212, 683],
  [1446, 1252, 657],
  [1530, 1290, 634],
  [1618, 1311, 611],
])
const beltSkin = profile([
  [-945, 1034, 807],
  [-775, 1044, 811],
  [-463, 1060, 826],
  [-146, 1075, 830],
  [49, 1084, 832],
  [245, 1093, 831],
  [374, 1099, 826],
  [758, 1125, 785],
  [1010, 1147, 760],
  [1136, 1164, 746],
  [1224, 1170, 740],
  [1345, 1195, 708],
  [1447, 1233, 681],
  [1536, 1274, 653],
  [1622, 1312, 620],
])
const outer = profile([
  [-961, 1062, 789],
  [-853, 1164, 772],
  [-760, 1231, 758],
  [-530, 1374, 726],
  [-380, 1441, 702],
  [-213, 1494, 688],
  [10, 1535, 666],
  [231, 1553, 660],
  [458, 1555, 650],
  [692, 1539, 644],
  [916, 1512, 640],
  [1097, 1480, 637],
  [1276, 1435, 632],
  [1528, 1356, 625],
  [1622, 1328, 620],
])
const mix = T.MathUtils.lerp
const edge = (a, b, u, v) => mix(mix(a[0], a[1], v), mix(b[0], b[1], v), u)
export function glazing(parts) {
  const { push, flush } = batch(parts)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r',
      door = 'flDoor' + side,
      rear = 'rlDoor' + side
    const pt = (x, y, z) => [(x * s) / 1000, y / 1000, z / 1000]
    function at(z, v, offset = 0) {
      const [bottom, x0] = belt(z),
        [top, x1] = crown(z)
      const sag = (top - bottom) * 0.026
      return pt(mix(x0, x1, v) + 4 * v * (1 - v) * sag + offset, mix(bottom, top, v), z)
    }
    function pane(id, a, b, m, n = 40, off = 0) {
      push(
        id,
        m,
        patch(n, 22, (u, v) => at(edge(a, b, u, v), v, off)),
      )
      // Polished top edge and ceramic border on the fixed quarter light.
      if (m === frontPane || m === backPane) {
        const fixed = id.startsWith('qGlass')
        for (const top of [0, 1]) {
          push(
            id,
            fixed || !top ? gasket : gloss,
            patch(n, 4, (u, w) => {
              const v = top ? 1 - w * (fixed ? 0.055 : 0.007) : w * 0.041
              return at(edge(a, b, u, v), v, off - 0.0005 + 0.15 * Math.sin(w * Math.PI))
            }),
          )
        }
      }
      for (const k of [0, 1]) {
        push(
          id,
          gasket,
          patch(2, 22, (u, v) => at(edge(a, b, k, v) + (k ? 1 : -1) * u * 2, v, off - u * 4)),
        )
        push(
          id,
          gasket,
          patch(n, 2, (u, v) => at(edge(a, b, u, k), k, off - v * 4)),
        )
      }
    }
    pane(door, [-945, -945], [-739, -666], gloss, 14)
    pane('fg' + side, [-739, -666], [196, 310], frontPane)
    pane('rg' + side, [325, 388], [1121, 1161], backPane)
    pane('qGlass' + side, [1144, 1181], [1617, 1617], backPane, 26)
    pane(rear, [1119, 1160], [1146, 1183], gloss, 5, 1)
    // Bonded glass borders. Separate backing under the pillar camera.
    pane('frame', [180, 294], [341, 404], gasket, 9, -5)
    pane('frame', [198, 312], [323, 386], pillar, 14, 1.5)
    for (const a of [
      [196, 310],
      [323, 386],
    ])
      pane(
        'frame',
        a,
        a.map((x) => x + 3),
        gasket,
        2,
        0.5,
      )
    const p = vec(...at(331, 0.825, 2.1))
    for (const [r, d, m] of [
      [0.018, 0, gloss],
      [0.013, 0.0004, gasket],
      [0.009, 0.0008, camera],
      [0.004, 0.001, gasket],
    ]) {
      const g = new T.CylinderGeometry(r, r, 0.001, 48).rotateZ(-s * 1.185)
      push('frame', m, g.translate(p.x + s * d, p.y + 0.4 * d, p.z))
    }
    // Continuous black upper reveal and weatherstrip behind the roof flange.
    for (const [id, start, end] of [['rails', -945, 1618]]) {
      for (const [m, low, high, dx] of [
        [gasket, -0.31, 0.21, -4],
        [gloss, 0, 1, 0],
        [gasket, 0.94, 1.13, -2],
      ]) {
        push(
          id,
          m,
          patch(145, 5, (u, v) => {
            const z = mix(start, end, u),
              [y, x] = crown(z),
              [Y, X] = outer(z),
              t = mix(low, high, v)
            return pt(mix(x, X, t) + Math.sin(Math.PI * v) * 1.55 + dx, mix(y, Y, t), z)
          }),
        )
      }
      push(
        id,
        gasket,
        patch(145, 3, (u, v) => {
          const z = mix(start, end, u),
            [y, x] = outer(z)
          return pt(x - 42 * v, y - 9 * v, z)
        }),
      )
    }
    for (const [id, start, end] of [
      [door, -945, 251],
      [rear, 251, 1218],
      ['qGlass' + side, 1218, 1618],
    ]) {
      for (const [m, lo, hi, dx] of [
        [gasket, -0.25, 0.14, -5],
        [gloss, 0, 0.94, 0],
        [gasket, 0.91, 1.08, -1],
      ]) {
        push(
          id,
          m,
          patch(62, 6, (u, v) => {
            const z = mix(start, end, u),
              [y, x] = beltSkin(z),
              [Y, X] = belt(z),
              t = mix(lo, hi, v)
            return pt(
              mix(x, X, t) + Math.sin(Math.PI * v) * 3.1 + dx + Math.max(0, 1 - t) * 6,
              mix(y, Y, t) - 2 * (1 - t),
              z,
            )
          }),
        )
      }
    }
    // Dark channel directly behind the split between the closures.
    const gap = profile([
      [303, 875, 180],
      [338, 881, 174],
      [425, 910, 157],
      [490, 929, 152],
      [581, 912, 154],
      [636, 915, 157],
      [830, 920, 177],
      [922, 917, 190],
      [973, 894, 207],
      [1005, 876, 220],
      [1062, 842, 235],
      [1095, 828, 247],
      [1126, 791, 256],
    ])
    push(
      door,
      gasket,
      patch(4, 85, (u, v) => {
        const y = mix(302, 1126, v),
          [x, z] = gap(y)
        return pt(x - 7 - 8 * Math.abs(u - 0.5), y, z + (u - 0.5) * 39)
      }),
    )
    // Rounded, swept mirror housing, lower shell, bezel and recessed glass.
    const outline = [
      [883, 1086],
      [890, 1132],
      [916, 1169],
      [964, 1194],
      [1011, 1194],
      [1047, 1174],
      [1063.65, 1137],
      [1061, 1100],
      [1051, 1078],
      [1004, 1066],
      [928, 1068],
      [897, 1072],
    ]
    const contour = new T.CatmullRomCurve3(
      outline.map(([x, y]) => vec(x, y, 0)),
      true,
    )
    function shell(u, r, z) {
      const q = contour.getPoint(u)
      const x = mix(975, q.x, r),
        y = mix(1127, q.y, r)
      return pt(x, y, z + (x - 975) * 0.31 + (y - 1127) * 0.074)
    }
    for (const [z1, z2, r1, r2, m] of [
      [-782, -668, 0.001, 1, gloss],
      [-668, -664, 1, 0.998, gasket],
      [-664, -653, 0.998, 0.985, gloss],
      [-653, -650, 0.985, 0.928, gasket],
      [-650, -655, 0.928, 0.91, gasket],
      [-655, -657, 0.91, 0.001, mirror],
    ]) {
      push(
        door,
        m,
        patch(72, z1 === -782 ? 26 : 5, (u, v) => {
          const angle = (v * Math.PI) / 2
          return z1 === -782
            ? shell(u, mix(r1, r2, Math.sin(angle)), mix(z1, z2, 1 - Math.cos(angle)))
            : shell(u, mix(r1, r2, v), mix(z1, z2, v))
        }),
      )
    }
    const profileStem = profile([
      [782, 1091, -796, 19, 57],
      [807, 1088, -788, 22, 54],
      [856, 1086, -763, 16, 38],
      [895, 1084, -741, 17, 41],
      [943, 1088, -715, 24, 47],
    ])
    push(
      door,
      gloss,
      patch(38, 28, (u, v) => {
        const x = 782 + 161 * v,
          [y, z, h, w] = profileStem(x)
        return pt(x, y + h * Math.cos(u * tau), z + w * Math.sin(u * tau))
      }),
    )
    // Body-side seals sit behind the moving glass.
    push(
      door,
      gasket,
      patch(14, 10, (u, v) => pt(782 + v * 15, 1032 + 52 * v, -954 + u * 216)),
    )
  }
  flush()
}
