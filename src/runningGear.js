import { turned } from './turned.js'
import * as T from 'three'

// Distinct link topologies per the 2025+ suspension component tables.
// Angles and centre lines illustrate the interfaces, not alignment values.
export function runningGear({
  section,
  component,
  attach,
  box,
  rod,
  pipe,
  bolt,
  beam,
  add,
  alloy,
  steel,
  bright,
  dark,
  rubber,
}) {
  const both = [-1, 1]
  function bushing([x, y, z], r = 0.032, m = alloy) {
    // Pressed shell, bonded rubber and a chamfered through sleeve.
    for (const [l, out, inside, mat] of [
      [0.028, 1, 0.78, m],
      [0.031, 0.78, 0.42, rubber],
      [0.035, 0.42, 0.21, bright],
    ]) {
      const a = out * r,
        b = inside * r,
        e = 0.04 * r
      add(
        turned(
          'z',
          [x, y, z],
          [
            [-l, b + e],
            [-l + e, b],
            [l - e, b],
            [l, b + e],
            [l, a - e],
            [l - e, a],
            [-l + e, a],
            [-l, a - e],
          ],
          32,
        ),
        mat,
      )
    }
    for (const sign of both)
      add(new T.TorusGeometry(0.62 * r, 0.047 * r, 8, 32).translate(x, y, z + sign * 0.031), rubber)
  }
  function joint([x, y, z], sign = 1) {
    for (const [start, end, r, m] of [
      [-0.021, 0.012, 0.028, alloy],
      [0.012, 0.033, 0.023, rubber],
      [0.033, 0.039, 0.022, steel],
      [0.039, 0.06, 0.011, bright],
      [0.06, 0.071, 0.014, steel],
    ])
      rod(m, [x, y + start * sign, z], [x, y + end * sign, z], r, r, start === 0.06 ? 6 : 18)
  }
  for (const f of [true, false]) {
    const a = f ? 'f' : 'r',
      base = f ? 'front' : 'rear',
      z = f ? -1.503 : 1.387,
      y = f ? 0.356 : 0.363,
      d = f ? -1 : 1
    component(
      'anti' + a,
      4,
      (f ? 'Front' : 'Rear') + ' stabiliser bar',
      [0, -0.45, d * 0.93],
      'A bent torsion bar runs across the subframe. Short drop links connect it to the suspension on each side. Opposite wheel movements twist the bar and resist body roll.',
      f?'frontSub damperfl damperfr':'rearSub knucklerl knucklerr',
    )
    // The front bar must pass behind the cooling stack. Keep the
    // centre return over the steering rack, below the luggage tub.
    const reach = f ? 0.113 : 0.306,
      barY = f ? 0.443 : 0.369
    const path = f
      ? [
          [0.627, 0.373, 0.114],
          [0.588, 0.372, 0.112],
          [0.496, 0.366, 0.104],
          [0.435, 0.369, 0.093],
          [0.362, barY,reach], [0.352, barY, reach],[0.286,barY,reach],
          [0.267, barY, reach],
          [0.163, 0.485, 0.161],
        ]
      : [
          [.652,.395,.182],
          [.615,.399,.213],
          [.564,.393,.261],
          [.471,.396,.27],
          [.397,barY,reach],
          [.379,barY,reach],
          [.312,barY,reach],
          [.284,barY,reach],
          [.176,barY,.316],
        ]
    section(
      'Torsion tube',
      [0, 0, 0],
      'The hollow centre section twists when the two wheels move in opposite directions.',
      'Fe',
    )
    const curve = new T.CatmullRomCurve3([
      ...path.map(([x, h, l]) => new T.Vector3(-x, h, z + d * l)),
      ...path
        .slice()
        .reverse()
        .map(([x, h, l]) => new T.Vector3(x, h, z + d * l)),
    ])
    const outer = f ? 0.0155 : 0.0121,
      inner = outer - (f ? 0.0047 : 0.0042)
    add(new T.TubeGeometry(curve, 260, outer, 48), dark)
    add(new T.TubeGeometry(curve, 260, inner, 48), steel)
    for (const t of [0, 1]) {
      const rim = new T.RingGeometry(inner, outer, 48)
      rim.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), curve.getTangent(t)))
      add(rim.translate(...curve.getPoint(t).toArray()), bright)
    }
    const strutX = f ? 0.535 : 0.607,
      strutZ = f ? 0.009 : 0.104, clampX=f?.319:.344
    for (const s of both) {
      section(
        (s < 0 ? 'Left' : 'Right') + ' clamp',
        [s * 0.086, 0.117, 0],
        'An elastomer seat isolates the tube from the mounting saddle.',
      )
      add(
        turned(
          'x',
          [s * clampX, barY, z + d * reach],
          [
            [-0.023, 0.031],
            [0.023, 0.031],
            [0.023, 0.036],
            [-0.023, 0.036],
          ],
        ),
        alloy,
      )
      // A split rubber bush, rolled edges and a pressed saddle sit
      // around the tube. Keep the saddle base below the bore.
      const axis=[s*clampX,barY,z+d*reach]
      const bore=outer+.0008
      add(turned('x',axis,[[-.028,bore],[.028,bore],[.028,.03],[.027,.033],[.024,.033],[.023,.0308],[-.023,.0308],[-.024,.033],[-.027,.033],[-.028,.03]],80),rubber)
      box(steel,s*clampX,barY-.041,z+d*reach,.046,.01,.118,.004)
      for(const k of both){
        box(alloy,s*clampX,barY-.024,z+d*reach+k*.029,.043,.032,.006,.002)
      }
      section('Clamp fasteners',[0,.203,0],'Two mounting fasteners per saddle. Positions are estimated.','Fe')
      for(const k of both){
        const lx=s*clampX,lz=z+d*reach+k*.047
        rod(bright,[lx,barY-.036,lz],[lx,barY-.033,lz],.011)
        rod(steel,[lx,barY-.033,lz],[lx,barY-.022,lz],.0085,.0085,6)
      }
      section(
        (s < 0 ? 'Left' : 'Right') + ' drop link',
        [s * 0.16, -0.115, 0],
        'The short link transfers suspension travel to the bar end.',
      )
      // The front link terminates at the strut fork, the rear
      // at the knuckle. Both pins face their respective mating boss.
      const u=path[0].map((v,i)=>i===0?s*v:i===2?z+d*v:v)
      const v=f?[s*.573,.389,-1.568]:[s*.679,.443,1.477]
      rod(steel,u,v,.0075)
      for(const [i,p] of [u,v].entries()){
        const [x,y,h]=p
        const sign=i===0?s:(f?-s:s)
        const end=i===0?.033:f?.0235:.0264
        add(new T.SphereGeometry(.016,40,24).scale(.86,1,1).translate(...p),dark)
        const stem=(m,a,b,r,r2=r,n=40)=>rod(m,[x+sign*a,y,h],[x+sign*b,y,h],r,r2,n)
        stem(alloy,-.014,-.009,.013,.016)
        stem(rubber,.006,.017,.015,.011)
        stem(steel,.015,.017,.012)
        stem(bright,.017,end,.0065)
        stem(steel,-.02,-.014,.009,.009,6)
      }
    }
    for (const s of both) {
      const code = a + (s < 0 ? 'l' : 'r'),
        loc = (f ? 'Front' : 'Rear') + (s < 0 ? ' left' : ' right')
      const pt = (x, h, l) => [x * s, h, z + l],
        kn = 'knuckle' + code,
        lower = 'links' + code,
        up = 'upper' + code,
        spring = 'spring' + code,
        damper = 'damper' + code
      const L = pt(0.74, y - 0.108, 0.047),
        U = pt(f ? 0.643 : 0.714, y + (f ? 0.266 : 0.16), 0)
      component(
        kn,
        4,
        loc + ' knuckle',
        [s * 0.61, -0.069, d * 0.234],
        'This upright holds the wheel bearing and the caliper mounts. ' +
          (f
            ? 'The steering tie rod pulls its forward arm.'
            : 'The toe link positions the rear of the upright.'),
        'hub' + code + ' ' + lower + ' ' + up + ' cal' + code + (f ? ' rack' : ' toe' + code),
      )
      const upright = [pt(0.734, y + 0.082, 0)]
      if (f) upright.push(pt(0.674, y + 0.164, 0), pt(0.644, y + 0.207, 0))
      upright.push(U)
      const sweep = (pts) =>
        new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))).getPoints(36).map((p) => p.toArray())
      beam(alloy, sweep(upright), 0.079, 0.049, [0, 0, 1])
      // Land every web on the outside of the annulus. Running a beam
      // through the wheel centre would close the bore behind the bearing.
      beam(alloy, [L, pt(0.734, y - 0.08, 0.031)], 0.062, 0.04, [0, 0, 1])
      for (const k of both)
        beam(
          alloy,
          [pt(0.741, y + k * 0.08, 0.092), pt(0.743, y + k * 0.069, 0.059)],
          0.036,
          0.036,
          [1, 0, 0],
        )
      beam(alloy, [pt(0.736, y - 0.073, -0.049), pt(0.727, y - 0.099, -0.047), L], 0.047, 0.034, [1, 0, 0])
      beam(
        steel,
        [pt(0.749, y, f ? -0.085 : 0.085), pt(0.751, y, f ? -0.125 : 0.126)],
        0.033,
        0.031,
        [0, 1, 0],
      )
      for (const k of both) {
        rod(alloy, pt(0.718, y + k * 0.08, 0.092), pt(0.816, y + k * 0.08, 0.107), 0.021)
        rod(steel, pt(0.706, y + k * 0.08, 0.09), pt(0.728, y + k * 0.08, 0.092), 0.013, 0.013, 6)
      }
      const collar = (m, profile) =>
        add(
          turned(
            'x',
            [0, y, z],
            profile.map(([x, r]) => [x * s, r]),
            64,
          ),
          m,
        )
      collar(alloy, [
        [0.718, 0.062],
        [0.774, 0.062],
        [0.774, 0.085],
        [0.768, 0.09],
        [0.722, 0.094],
        [0.718, 0.09],
      ])
      collar(steel, [
        [0.767, 0.06],
        [0.776, 0.06],
        [0.776, 0.067],
        [0.767, 0.067],
      ])
      for (const k of both)
        for (const n of both) {
          const a = pt(0.761, y + k * 0.058, n * 0.054),
            b = pt(0.782, y + k * 0.058, n * 0.054)
          rod(alloy, a, b, 0.016, 0.013)
          rod(steel, b, pt(0.788, y + k * 0.058, n * 0.054), 0.009, 0.009, 6)
        }
      for (let j = 0; j < 8; j++) {
        const c = Math.cos((Math.PI * j) / 4),
          n = Math.sin((Math.PI * j) / 4)
        rod(alloy, pt(0.775, y + 0.066 * c, 0.066 * n), pt(0.753, y + 0.096 * c, 0.096 * n), 0.009)
      }
      component(
        'hub' + code,
        4,
        loc + ' hub & bearing',
        [s * 0.794, -0.122, d * 0.31],
        'The bearing sits in the knuckle. The splined half-shaft drives the wheel flange through its centre. Five studs locate the wheel and disc.',
        kn + ' shaft' + code + ' rotor' + code + ' rim' + code,
      )
      for (const [x1, x2, r, mat] of [
        [0.715, 0.79, 0.0595, steel],
        [0.79, 0.801, 0.073, rubber],
        [0.796, 0.835, 0.059, alloy],
        [0.831, 0.848, 0.087, steel],
        [0.848, 0.872, 0.033, bright],
        [0.871, 0.88, 0.025, dark],
      ]) {
        const bore = 0.0195
        collar(mat, [
          [x1, bore],
          [x2, bore],
          [x2, r - 0.002],
          [x2 - 0.002, r],
          [x1 + 0.002, r],
          [x1, r - 0.002],
        ])
      }
      for (const radius of [0.041, 0.075, 0.083])
        add(new T.TorusGeometry(radius, 0.0012, 8, 64).rotateY(Math.PI / 2).translate(s * 0.848, y, z), alloy)
      for (let j = 0; j < 5; j++) {
        const q = j * Math.PI * 0.4,
          h = y + 0.057 * Math.cos(q),
          l = 0.057 * Math.sin(q)
        rod(bright, pt(0.826, h, l), pt(0.894, h, l), 0.007)
        rod(steel, pt(0.822, h, l), pt(0.832, h, l), 0.013, 0.013, 6)
        for (let k = 0; k < 5; k++)
          rod(steel, pt(0.875 + k * 0.004, h, l), pt(0.876 + k * 0.004, h, l), 0.0078)
      }
      function clevis(start, end, m, curved = false) {
        const at = (t) => start.map((v, i) => v + (end[i] - v) * t)
        const shoulder = at(0.769)
        if (curved) {
          const mid = at(0.39)
          mid[1] += 0.016
          beam(m, [start, mid, shoulder], 0.047, 0.021, [0, 0, 1])
          for (const k of both)
            beam(
              m,
              [start, mid, shoulder].map(([x, y, z]) => [x, y + 0.008, z + k * 0.019]),
              0.008,
              0.017,
              [0, 0, 1],
            )
        } else rod(m, start, shoulder, 0.017, 0.018)
        bushing(start, 0.035, m)
        for (const k of both) {
          const off = (p) => [p[0], p[1], p[2] + k * 0.033]
          beam(m, [shoulder, off(at(0.84)), off(end)], 0.009, 0.038, [0, 0, 1])
        }
        bushing(end, 0.024, steel)
        const [x, y, z] = end
        rod(bright, [x, y, z - 0.048], [x, y, z + 0.048], 0.009)
        rod(steel, [x, y, z - 0.049], [x, y, z - 0.039], 0.014, 0.014, 6)
      }
      function link(id, label, delta, desc, start, end, m = alloy) {
        component(id + code, 4, loc + ' ' + label, delta, desc, base + 'Sub ' + kn + ' ' + lower)
        if (!f) return clevis(start, end, id === 'upperFore' ? alloy : dark, id === 'upperFore')
        const mid = start.map((v, i) => (v + end[i]) * 0.5)
        mid[1] += 0.019
        beam(m, [start, mid, end], 0.052, 0.031, [0, 0, 1])
        rod(steel, [start[0], start[1] + 0.012, start[2]], [mid[0], mid[1] + 0.015, mid[2]], 0.006)
        for (const [r, h, mat] of [
          [0.05, 0.032, alloy],
          [0.038, 0.035, rubber],
          [0.016, 0.043, bright],
        ]) {
          const [x, y, z] = start
          rod(mat, [x, y - h, z], [x, y + h, z], r, r, 24)
        }
        joint(end, -1)
      }
      component(
        lower,
        4,
        loc + (f ? ' lateral link' : ' lower aft link'),
        [s * 0.448, -0.559, d * 0.19],
        f
          ? 'The lateral link locates the bottom of the front knuckle and carries the damper fork. Its outer ball joint sits beside the compliance link joint.'
          : 'This wide lower arm carries the separate rear spring and damper. Its inner end pivots on the subframe.',
        base + 'Sub ' + kn + ' ' + damper + ' ' + spring + ' anti' + a,
      )
      const A = pt(0.39, 0.244, 0.109)
      beam(
        f ? alloy : dark,
        [A, pt(0.491, 0.234, 0.115), pt(0.593, 0.224, 0.106), L],
        f ? 0.077 : 0.135,
        0.047,
        [0, 0, 1],
      )
      bushing(A, 0.043)
      if (f) joint(L, -1)
      else bushing(L, 0.04, dark)
      for (const k of both)
        beam(
          f ? alloy : dark,
          [
            pt(0.423, 0.265, 0.116 + k * 0.036),
            pt(0.549, 0.264, 0.108 + k * 0.057),
            pt(0.703, 0.269, 0.062 + k * 0.025),
          ],
          0.012,
          0.034,
          [0, 0, 1],
        )
      if (!f){
        const centre=[s*.497,0,z+.109]
        add(turned('y',centre,[[.244,.032],[.244,.073],[.294,.075],[.298,.072],[.298,.032]],88),dark)
        for(const k of both){
          const pin=z+.104+k*.041
          beam(dark,[[s*.607,.232,pin],[s*.607,.305,pin]],.036,.01,[1,0,0])
          add(turned('z',[s*.607,.313,pin],[[-.005,.007],[-.005,.021],[.005,.021],[.005,.007]]),dark)
        }
      }
      component(
        up,
        4,
        loc + (f ? ' upper wishbone' : ' upper aft link'),
        [s * 0.542, 0.301, d * 0.13],
        f
          ? 'Two inner pivots on the upper mount let the wishbone swing around the coil spring. Its outer ball joint guides the top of the knuckle.'
          : 'The upper aft link locates the top of the knuckle in conjunction with the upper fore link.',
        kn + ' ' + damper + (f ? ' frame' : ' rearSub upperFore' + code),
      )
      for (const k of f ? both : []) {
        const p = pt(0.49, U[1] + 0.011, k * 0.152)
        beam(
          dark,
          sweep([p, pt(0.578, U[1] + 0.027, k * 0.144), pt(0.638, U[1] + 0.016, k * 0.087), U]),
          0.045,
          0.029,
          [0, 1, 0],
        )
        bushing(p, 0.034, dark)
      }
      if (f) joint(U, -1)
      else{
        const pivot=pt(.49,U[1]+.011,.152)
        bushing(pivot,.035,dark)
        beam(dark,sweep([pivot,pt(.557,.523,.172),pt(.627,.505,.172),pt(.69,.51,.115),U]),.035,.03,[0,1,0])
        bushing(U,.024,steel)
      }
      if (f) {
        link(
          'aft',
          'compliance link',
          [s * 0.338, -0.362, 0.18],
          'This second lower link runs diagonally from its large inboard bushing to the front knuckle. It reacts fore and aft loads.',
          pt(0.446, 0.267, 0.287),
          pt(0.735, 0.248, -0.043),
        )
      } else {
        link(
          'fore',
          'lower fore link',
          [s * 0.326, -0.412, -0.213],
          'The lower fore link reaches forward from the bottom of the rear knuckle to the subframe.',
          pt(0.436, 0.277, -0.284),
          pt(0.73, 0.258, -0.066),
        )
        link(
          'toe',
          'toe link',
          [s * 0.532, -0.201, 0.59],
          'The toe link controls the angle of the rear wheel when viewed from above.',
          pt(0.419, 0.359, 0.238),
          pt(0.746, 0.351, 0.119),
          dark,
        )
        link(
          'upperFore',
          'upper fore link',
          [s * 0.382, 0.151, -0.227],
          'The forward upper link and its rear counterpart constrain the top of the wheel carrier as the suspension travels.',
          pt(0.453, 0.46, -0.212),
          pt(0.723, 0.494, -0.048),
          dark,
        )
      }
      const x = strutX * s,
        l = z + strutZ
      component(
        damper,
        4,
        loc + ' adaptive damper',
        [s * 0.625, 0.492, d * 0.552],
        'An electronically controlled valve varies the damping force. ' +
          (f
            ? 'The front damper runs through the coil. Its fork bridges the half-shaft.'
            : 'The rear damper stands outboard of the separate spring on the lower aft link.'),
        lower + ' ' + spring + ' ' + up + ' frame',
      )
      section(
        f ? 'Lower fork' : 'Lower eye',
        [0, -0.222, 0],
        'The lower mounting point transfers damper force to the suspension link.',
        'Fe',
      )
      const shaft = (y1, y2, r, m, r2 = r) => rod(m, [x, y1, l], [x, y2, l], r, r2, 24)
      if (f) {
        for (const k of both)
          beam(
            alloy,
            [
              [x, 0.265, l + k * 0.069],
              [x, 0.401, l + k * 0.076],
              [x, 0.457, l],
            ],
            0.028,
            0.029,
            [1, 0, 0],
          )
        bushing([x, 0.265, l])
      } else bushing([x, .313, l],.029)
      section(
        'Damper body',
        [0, -0.082, 0],
        'The cylinder contains the hydraulic fluid. Damping resists the velocity of the suspension movement.',
        'Fe',
      )
      // A bored cylinder with separate gland, wiper and retaining bands.
      const sleeve=(m,profile)=>add(turned('y',[x,0,l],profile,88),m)
      const foot=f?.441:.341
      sleeve(dark,[[foot,0],[foot,.029],[foot+.006,.032],[.592,.032],[.592,.026],[foot+.024,.026],[foot+.024,0]])
      sleeve(steel,[[.592,.0154],[.592,.036],[.595,.037],[.614,.037],[.62,.033],[.622,.026],[.622,.0154]])
      sleeve(bright,[[.622,.016],[.622,.026],[.624,.026],[.628,.023],[.628,.016]])
      sleeve(rubber,[[.628,.0153],[.628,.021],[.631,.02],[.632,.0153]])
      for(const h of [.584,.597,.606]){
        const r=h<.59?.032:.037
        sleeve(alloy,[[h,r],[h+.0004,r+.001],[h+.002,r+.001],[h+.0024,r]])
      }
      section(
        'Piston rod',
        [0, 0.061, 0],
        'The polished rod moves through the seal at the upper end of the cylinder.',
        'Fe',
      )
      sleeve(bright,[[.552,0],[.552,.014],[.553,.015],[.819,.015],[.82,.013],[.82,0]])
      section(
        'Dust boot',
        [s * 0.14, 0.089, 0],
        'The pleated boot shields the exposed rod and seal from road debris.',
      )
      // The inner contour follows the pleats rather than tapering
      // through the gland. Form a small rolled lip at each crest.
      const folds=[[.61,.041],[.619,.041],[.626,.037]]
      for(let i=0;i<13;i++){
        const t=.626+i*.013,r=.037-.00055*i
        for(const [dy,dr] of [[.001,0],[.004,.0045],[.005,.005],[.007,.005],[.008,.0045],[.012,-.00055]])
          folds.push([t+dy,r+dr])
      }
      folds.push([.799,.029],[.802,.029])
      sleeve(rubber,[...folds,...folds.slice().reverse().map(([h,r])=>[h,r-.0018])])
      section(
        'Upper mount',
        [0, 0.252, 0],
        'An elastomer isolator limits the vibration passing into the body.',
      )
      sleeve(rubber,[[.802,.0155],[.802,.034],[.807,.037],[.812,.037],[.812,.05],[.831,.05],[.831,.0155]])
      sleeve(alloy,[[.831,.017],[.831,.07],[.834,.075],[.847,.075],[.85,.07],[.85,.017]])
      sleeve(steel,[[.85,.016],[.85,.033],[.854,.034],[.859,.024],[.859,.016]])
      shaft(.82,.867,.012,bright)
      if(f)section('Mount nuts',[0,.315,0],'Three nuts secure the front strut to the upper arm mount.','Fe')
      for(let j=0;j<(f?3:2);j++){
        const a=j*Math.PI*(f?2/3:1)+(f?0:Math.PI/2)
        const dx=x+.058*Math.cos(a),dz=l+.058*Math.sin(a)
        rod(steel,[dx,.85,dz],[dx,.853,dz],.012)
        rod(bright,[dx,.853,dz],[dx,.865,dz],.009,.009,6)
        rod(steel,[dx,.865,dz],[dx,.867,dz],.005)
      }
      section(
        'Valve & lead',
        [-s * 0.167, 0, 0],
        'An electrical signal changes the restriction to fluid flow and therefore the damping force.',
      )
      const h=f?.464:.422
      // Route the pigtail below the front perch and away from the
      // separate rear spring. Connector and valve shapes are illustrative.
      for(const [lo,hi,r,m] of [[.026,.04,.018,steel],[.04,.057,.016,dark],[.057,.061,.015,bright],[.061,.073,.013,rubber]])
        rod(m,[x,h,l-lo],[x,h,l-hi],r)
      const plug=[x+s*(f?.08:0),h+.089,l-.107]
      pipe(rubber,.004,[x,h,l-.073],[x,h,l-.105],[x+s*(f?.06:0),h+.025,l-.122],plug)
      box(dark,...plug,.021,.033,.022,.004)
      box(steel,plug[0],plug[1]+.013,plug[2],.024,.006,.025,.002)
      component(
        spring,
        4,
        loc + ' coil spring',
        [s * (f ? 0.814 : 0.286), f ? 0.694 : 0.211, d * (f ? 0.664 : 0.34)],
        f
          ? 'The front spring sits concentrically around the damper between its lower perch and the top mount.'
          : 'The rear spring sits inboard of the damper. Its lower seat is formed into the wide aft link.',
        damper + ' ' + lower + ' frame',
      )
      section(
        'Helical spring',
        [0, 0, 0],
        'The coil stores energy as the suspension compresses. Spring steel is an iron-based alloy.',
        'Fe',
      )
      const sx = f ? x : s * 0.497,
        sz = f ? l : z + 0.109,
        b=f?.501:.311,t=f?.797:.476,r=f?.06:.059
      const wire=f?.009:.008
      const pts=[]
      for(let j=0;j<=240;j++){
        const q=j/240,ang=q*Math.PI*(f?12.5:9.75)
        // Close the end turns gradually, with a level tangent where
        // the wire touches the isolator. Pitch and turns are estimates.
        const rise=q-.9*Math.sin(q*2*Math.PI)/(2*Math.PI)
        const radius=r*(.94+.06*Math.sin(Math.PI*q))
        pts.push(new T.Vector3(sx+s*radius*Math.cos(ang),b+wire+(t-b-2*wire)*rise,sz+radius*Math.sin(ang)))
      }
      const coil=new T.TubeGeometry(new T.CatmullRomCurve3(pts),512,wire,28)
      // Seal the cut ends of the wire instead of leaving an open pipe.
      for(const end of [0,512]){
        const p=pts[end?240:0]
        const cap=new T.CircleGeometry(wire,28)
        cap.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),coil.tangents[end].clone().multiplyScalar(end?1:-1)))
        add(cap.translate(...p.toArray()),steel)
      }
      add(coil,dark)
      for(const yy of [b,t]){
        const sign=yy===b?-1:1
        section((yy===b?'Lower':'Upper')+' spring seat',[0,sign*.127,0],'A rubber pad supports the end turn inside a rolled steel perch.')
        const seat=(mat,p)=>add(turned('y',[sx,yy,sz],p.map(([v,r])=>[v*sign,r]),112),mat)
        const hole=f?.038:.026
        seat(steel,[[.005,hole],[.005,.069],[-.003,.071],[-.003,.074],[.008,.074],[.013,.064],[.013,hole]])
        seat(rubber,[[0,.043],[0,.068],[.005,.068],[.005,.042],[.002,.042]])
        for(const rad of [.04,.061])add(new T.TorusGeometry(rad,.0014,10,96).rotateX(Math.PI/2).translate(sx,yy+sign*.013,sz),steel)
      }
    }
  }
}
