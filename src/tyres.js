import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import { finish, tau } from './surfaces.js'

// A developed tread pattern. The circumferential channels are also in the
// section, so they retain their depth when viewed along the wheel axis.
function tread(width) {
  if (typeof document === 'undefined') return {}
  const c = document.createElement('canvas'),
    g = c.getContext('2d')
  c.width = 4096
  c.height = 1024
  g.fillStyle = '#bcbcbc'
  g.fillRect(0, 0, c.width, c.height)
  g.lineCap = 'round'
  for (let i = -1; i <= 72; i++) {
    const x = (i * 4096) / 72
    for (const s of [-1, 1]) {
      g.save()
      g.translate(x + (s > 0 ? 0 : 24), 512)
      g.scale(s, s)
      g.strokeStyle = '#252525'
      g.lineWidth = 7
      g.beginPath()
      g.moveTo(1, 139)
      g.quadraticCurveTo(12, 182, 13, 262)
      g.stroke()
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(27, 164)
      g.lineTo(34, 242)
      g.stroke()
      g.beginPath()
      g.moveTo(-3, 48)
      g.lineTo(12, 91)
      g.lineTo(12, 126)
      g.stroke()
      g.lineWidth = 1.6
      g.beginPath()
      g.moveTo(-6, 2)
      g.lineTo(6, 36)
      g.stroke()
      g.strokeStyle = '#969696'
      for (let j = 0; j < 7; j++) ((g.fillStyle = '#969696'), g.fillRect(j * 8, 301, 2, 83))
      g.restore()
    }
  }
  for (const s of [-1, 1]) {
    g.save()
    g.translate(2048, 512)
    g.scale(s, s)
    g.strokeStyle = '#686868'
    for (const y of [-288, -293, -391, -413, -450]) {
      g.beginPath()
      g.moveTo(-2048, y)
      g.lineTo(2048, y)
      g.stroke()
    }
    g.translate(0, -684)
    g.rotate(Math.PI)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#353535'
    for (const x of [-1024, 1024]) {
      g.fillRect(x - 341, -381, 682, 74)
      g.fillStyle = '#c0c0c0'
      g.fillRect(x - 340, -380, 680, 72)
      g.fillStyle = '#fdfdfd'
      g.font = 'bold italic 54px Arial'
      g.fillText(width + ' / 35 R 21', x, -342)
      g.font = 'bold 22px Arial'
      g.fillText(width === 255 ? '98W XL   •   TUBELESS' : '103W XL   •   TUBELESS', x + 525, -341)
      g.fillStyle = '#353535'
    }
    g.restore()
  }
  const tex = new T.CanvasTexture(c)
  tex.anisotropy = 8
  tex.wrapS = T.RepeatWrapping
  return { map: tex, bumpMap: tex, bumpScale: 0.00095 }
}

// Radial machining lines on the friction band. A mipmapped texture
// keeps the grooves from aliasing when the disc occupies only a few pixels.
function machining() {
  if (typeof document === 'undefined') return {}
  const c = document.createElement('canvas'),
    g = c.getContext('2d')
  c.width = c.height = 1024
  for (let r = 513; r > 0; r--) {
    const l = Math.round(179 + 12 * Math.sin(r * 2.71) + 4 * Math.sin(r * 0.32) + 5 * Math.sin(r * 0.069))
    g.fillStyle = 'rgb(' + [l, l, l].join(',') + ')'
    g.beginPath()
    g.arc(512, 512, r, 0, tau)
    g.fill()
  }
  g.globalCompositeOperation = 'multiply'
  const sheen = g.createConicGradient(0, 512, 512)
  for (let i = 0; i <= 12; i++) sheen.addColorStop(i / 12, i % 2 ? '#fff' : '#a3a3a3')
  g.fillStyle = sheen
  g.fillRect(0, 0, 1024, 1024)
  const map = new T.CanvasTexture(c)
  map.anisotropy = 8
  return { map, roughnessMap: map }
}

// The cap detail is a shallow stamping. Use closed contours and real
// bevels so the metal edge catches the light from oblique views.
function emblem() {
  const crown = new T.Shape()
  crown.moveTo(-14, 10.7)
  crown.quadraticCurveTo(0, 16, 14, 10.7)
  crown.lineTo(13.35, 9.15)
  crown.quadraticCurveTo(0, 14.1, -13.35, 9.15)
  crown.closePath()
  const t = new T.Shape()
  t.moveTo(0, -16.3)
  t.lineTo(-1.98, 6.98)
  t.quadraticCurveTo(-7.2, 6.98, -7.4, 4.27)
  t.quadraticCurveTo(-11.1, 5.45, -12.9, 8.2)
  t.quadraticCurveTo(-7, 10.38, -2.22, 10.3)
  t.lineTo(0, 7.44)
  t.lineTo(2.22, 10.3)
  t.quadraticCurveTo(7, 10.38, 12.9, 8.2)
  t.quadraticCurveTo(11.1, 5.45, 7.4, 4.27)
  t.quadraticCurveTo(7.2, 6.98, 1.98, 6.98)
  t.closePath()
  return new T.ExtrudeGeometry([t, crown], {
    depth: 0.42,
    bevelSegments: 4,
    bevelThickness: 0.14,
    bevelSize: 0.13,
    curveSegments: 28,
  }).scale(0.001, 0.001, 0.001)
}
export function wheels(parts) {
  const lip = finish(0x5e6169, 0.84, 0.23),
    stem = finish(0x15171a, 0.3, 0.35),
    metal = finish(0xc2c5ca, 0.68, 0.49, machining()),
    enamel = finish(0x15171c, 0.32, 0.265),
    nickel = finish(0xb8bec7, 0.69, 0.27),
    barrel = finish(0x292c31, 0.46, 0.46)
  const dark = finish(0x55565b, 0.72, 0.39)
  for (const front of [true, false]) {
    const width = front ? 255 : 275,
      w = width / 2,
      r = 266.7 + width * 0.35
    const compound = finish(0x25272b, 0.04, 0.62, tread(width))
    const outline = [
      [267, w - 13],
      [273, w - 7],
      [277, w - 5],
      [280, w - 2],
      [284, w - 0.9],
      [289, w - 1.5],
      [296, w - 0.3],
      [305, w],
      [315, w - 0.5],
      [r - 32, w - 1.6],
      [r - 24, w - 3],
      [r - 17, w - 5],
      [r - 11, w - 8],
      [r - 7, w - 12],
      [r - 4, w - 17],
      [r - 2.8, w - 23],
    ]
    for (const k of [0.57, 0.19]) {
      const x = k * w,
        d = 2.6 * k * k
      outline.push(
        [r - d - 0.47, x + 8],
        [r - d - 0.25, x + 5.5],
        [r - d - 1, x + 4.6],
        [r - d - 7, x + 3.2],
        [r - d - 8, x + 2],
        [r - d - 8, x - 2],
        [r - d - 7, x - 3.1],
        [r - d - 0.8, x - 4.6],
        [r - d, x - 5.4],
      )
    }
    const reflect = (points) =>
      points
        .slice()
        .reverse()
        .map(([a, b]) => [a, -b])
    const curve = [...reflect(outline), [r, 0], ...outline.slice().reverse()]
    const inner = [
      [267, w - 20],
      [272, w - 21],
      [291, w - 13],
      [314, w - 12],
      [r - 33, w - 17],
      [r - 22, w - 24],
      [r - 18, w - 37],
    ]
    const section = [...curve, ...inner, [r - 17, 0], ...reflect(inner), curve[0]]
    for (const sign of [-1, 1]) {
      const key = (front ? 'f' : 'r') + (sign < 0 ? 'l' : 'r'),
        cx = sign * (front ? 0.818 : 0.811),
        cy = front ? 0.356 : 0.363,
        cz = front ? -1.503 : 1.387
      function put(id, mat, geo) {
        geo.translate(cx, cy, cz)
        parts.get(id + key).group.add(new T.Mesh(geo, mat))
      }
      const geo = new T.LatheGeometry(
        section.map(([a, b]) => new T.Vector2(a * 0.001, b * 0.001)),
        224,
      ).rotateZ(-Math.PI / 2)
      const uv = geo.attributes.uv
      for (let j = 0; j < uv.count; j++) {
        const i = j % section.length,
          [radius, x] = section[i]
        const d = radius < r - 15 ? 265 + (r - 15 - radius) * 2.83 : (Math.abs(x) * 241) / (w - 7)
        uv.setY(j, i < curve.length ? 0.5 + (Math.sign(x) * d) / 1024 : 0.985)
      }
      put('tyre', compound, geo)
      const depth = (v) => sign * v - cx
      const face = depth(0.917)
      put(
        'cap',
        enamel,
        new T.CylinderGeometry(0.032, 0.0328, 0.0035, 112)
          .rotateZ((-sign * Math.PI) / 2)
          .translate(face, 0, 0),
      )
      put(
        'cap',
        lip,
        new T.TorusGeometry(0.0312, 0.00048, 12, 136)
          .rotateY(Math.PI / 2)
          .translate(face + sign * 0.0016, 0, 0),
      )
      put(
        'cap',
        nickel,
        emblem()
          .rotateY((sign * Math.PI) / 2)
          .translate(face + sign * 0.00182, 0, 0),
      )
      const retainers = []
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5
        for (const [length, x, r] of [
          [0.012, 0.008, 0.028],
          [0.003, 0.014, 0.0295],
        ])
          retainers.push(
            new T.BoxGeometry(length, 0.003, 0.009)
              .rotateX(a)
              .translate(face - sign * x, r * Math.cos(a), r * Math.sin(a)),
          )
      }
      put('cap', stem, mergeGeometries(retainers))
      // PF-C01..03: the offset is measured from the wheel centre
      // plane to the back face of the wheel, not to the centre cap.
      const offset = front ? 0.04 : 0.048,
        seatWidth = (front ? 9.5 : 10.5) * 0.0254
      for (const side of [-1, 1]) {
        const bead = (side * seatWidth) / 2
        const profile = [
          [0.259, bead - side * 0.018],
          [0.264, bead - side * 0.014],
          [0.2667, bead],
          [0.272, bead + side * 0.002],
          [0.276, bead + side * 0.006],
          [0.259, bead + side * 0.006],
          [0.259, bead - side * 0.018],
        ]
        put(
          'rim',
          barrel,
          new T.LatheGeometry(
            profile.map(([r, x]) => new T.Vector2(r, x)),
            192,
          ).rotateZ(-Math.PI / 2),
        )
      }
      // Use the same five hole axes as the wheel bearing. The boss
      // radius, central clearance and hat web are reconstructed.
      function flange(radius, bore, start, end) {
        const plate = new T.Shape()
        plate.absarc(0, 0, radius, 0, tau)
        for (let i = -1; i < 5; i++) {
          const a = (i * tau) / 5,
            path = new T.Path()
          path.absarc(
            i < 0 ? 0 : -sign * 0.057 * Math.sin(a),
            i < 0 ? 0 : 0.057 * Math.cos(a),
            i < 0 ? bore : 0.0085,
            0,
            tau,
            true,
          )
          plate.holes.push(path)
        }
        return new T.ExtrudeGeometry(plate, { depth: end - start, curveSegments: 40, bevelEnabled: false })
          .rotateY((sign * Math.PI) / 2)
          .translate(start * sign, 0, 0)
      }
      put('rim', barrel, flange(0.082, 0.0335, offset, 0.894 - Math.abs(cx)))
      const liner = [
        [0.256, front ? 0.684 : 0.667],
        [0.253, front ? 0.696 : 0.679],
        [0.252, 0.752],
        [0.251, 0.831],
        [0.25, 0.87],
        [0.248, 0.89],
        [0.244, 0.907],
        [0.238, 0.915],
      ]
      put(
        'rim',
        barrel,
        new T.LatheGeometry(
          liner.map(([r, x]) => new T.Vector2(r, depth(x))),
          192,
        ).rotateZ(-Math.PI / 2),
      )
      const rimX = sign * (front ? 0.129 : 0.142)
      put('rim', lip, new T.TorusGeometry(0.279, 0.0023, 16, 224).rotateY(Math.PI / 2).translate(rimX, 0, 0))
      const valve = (a, b, l, d, n, m) =>
        put(
          'rim',
          m,
          new T.CylinderGeometry(a, b, l, n)
            .rotateZ((-sign * Math.PI) / 2)
            .translate(sign * d, -0.222, 0.109),
        )
      valve(0.005, 0.008, 0.014, 0.106, 36, stem)
      valve(0.0047, 0.0047, 0.01, 0.117, 36, lip)
      // Retention plate and pin details sit on the outboard face.
      const enamelRed = finish(0xc21625, 0.35, 0.26)
      const plateX = sign * 0.903 - cx
      const plate = new T.Shape()
      plate.moveTo(-0.023, -0.065)
      plate.quadraticCurveTo(-0.053, 0, -0.023, 0.065)
      plate.lineTo(0.003, 0.065)
      plate.quadraticCurveTo(-0.019, 0, 0.003, -0.065)
      plate.closePath()
      put(
        'cal',
        enamelRed,
        new T.ExtrudeGeometry(plate, {
          depth: 0.002,
          bevelThickness: 0.001,
          bevelSize: 0.001,
          bevelSegments: 3,
        })
          .rotateY(Math.PI / 2)
          .translate(plateX, 0, 0.137),
      )
      const fasteners = []
      for (const h of front ? [-0.052, 0.052] : [0.052]) {
        fasteners.push(
          new T.CylinderGeometry(0.005, 0.005, 0.009, 6)
            .rotateZ(Math.PI / 2)
            .translate(plateX + sign * 0.002, h, 0.155),
        )
      }
      put('cal', lip, mergeGeometries(fasteners))
      // The disc hat sits flush against the wheel mounting plane.
      const disc = front ? 0.1775 : 0.1675,
        half = front ? 0.0125 : 0.01,
        thickness = front ? 0.01 : 0.009
      const center = sign * 0.859 - cx
      // Widen only the caliper throat around the new backing plates.
      // Fade out before the outside of the casting and bridge.
      for (const m of parts.get('cal' + key).group.children) {
        const pos = m.geometry.attributes.position
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i),
            d = x - cx - center
          const radius = Math.hypot(pos.getY(i) - cy, pos.getZ(i) - cz)
          const amount = 1 - T.MathUtils.smoothstep(radius, disc - 0.003, disc + 0.009)
          const seat = half + thickness + 0.004
          if (Math.abs(d) < seat) pos.setX(i, x + Math.sign(d) * (seat - Math.abs(d)) * amount)
        }
        m.geometry.computeVertexNormals()
      }
      const discGroup = parts.get('rotor' + key).group
      discGroup.clear()
      put('rotor', barrel, flange(0.099, 0.0335, 0.8495 - Math.abs(cx), offset))
      put(
        'rotor',
        dark,
        new T.LatheGeometry(
          [
            [0.096, -half],
            [0.107, -half],
            [0.107, half],
            [0.096, half],
            [0.096, -half],
          ].map(([r, x]) => new T.Vector2(r, x)),
          160,
        )
          .rotateZ(-Math.PI / 2)
          .translate(center, 0, 0),
      )
      const gap = half - 0.0068
      const vanes = []
      for (let i = 0; i < 48; i++) {
        const a = (i * tau) / 48
        vanes.push(
          new T.BoxGeometry(gap * 2, 0.0038, disc - 0.113)
            .rotateX(0.24)
            .translate(0, 0, (disc + 0.107) / 2)
            .rotateX(a)
            .translate(center, 0, 0),
        )
      }
      put('rotor', barrel, mergeGeometries(vanes))
      const pad = parts.get('pads' + key)
      pad.group.clear()
      pad.source = 'schematic'
      function sector(x, r, R, depth, start, end) {
        const path = new T.Shape()
        path.absarc(0, 0, R, start, end, false)
        path.absarc(0, 0, r, end, start, true)
        path.closePath()
        return new T.ExtrudeGeometry(path, {
          depth: depth - 0.001,
          curveSegments: 40,
          bevelThickness: 0.0005,
          bevelSize: 0.0004,
          bevelSegments: 2,
        })
          .translate(0, 0, -depth / 2)
          .rotateY(-Math.PI / 2)
          .translate(x, 0, 0)
      }
      for (const k of [-1, 1]) {
        const dx = center + k * half
        const ring = new T.Shape()
        ring.absarc(0, 0, disc, 0, tau)
        const bore = new T.Path()
        bore.absarc(0, 0, 0.107, 0, tau, true)
        ring.holes.push(bore)
        put(
          'rotor',
          dark,
          new T.ExtrudeGeometry(ring, { depth: 0.0068, curveSegments: 96, bevelEnabled: false })
            .translate(0, 0, -0.0034)
            .rotateY(Math.PI / 2)
            .translate(dx - k * 0.0034, 0, 0),
        )
        for (const [r0, r1, x, mat] of [
          [0.107, disc - 0.0005, 0.00005, metal],
          [0.108, 0.109, 0.00012, dark],
          [disc - 0.004, disc - 0.003, 0.00012, dark],
        ]) {
          put(
            'rotor',
            mat,
            new T.RingGeometry(r0, r1, 208).rotateY((k * Math.PI) / 2).translate(dx + k * x, 0, 0),
          )
        }
        // Two chamfered blocks separated by a radial dust slot.
        for (const side of [-1, 1]) {
          const a = side * 0.204
          put(
            'pads',
            stem,
            sector(dx + k * (0.00055 + thickness / 2), 0.121, disc - 0.006, thickness, a - 0.19, a + 0.19),
          )
        }
        const base = dx + k * (thickness + 0.0016)
        put('pads', lip, sector(base, 0.117, disc - 0.003, 0.002, -0.395, 0.395))
        put('pads', barrel, sector(base + k * 0.0012, 0.122, disc - 0.006, 0.0011, -0.36, 0.36))
      }
    }
  }
}

// PF-C14. Place four moulded retainers on the reverse of each insert.
// Use the actual trimmed face for handedness and depth. Hook dimensions
// and stations are schematic. Each clip travels with its own insert.
export function insertClips(geometry, large, code) {
  const front = code[0] === 'f',
    side = code[1] === 'l' ? -1 : 1
  const cy = front ? 0.356 : 0.363,
    cz = front ? -1.503 : 1.387
  const p = geometry.attributes.position
  geometry.computeBoundingBox()
  const c = geometry.boundingBox.getCenter(new T.Vector3())
  const axis = Math.atan2(c.y - cy, c.z - cz)
  const pieces = [geometry]
  for (const r of large ? [0.182, 0.241] : [0.232, 0.254])
    for (const s of [-1, 1]) {
      const angle = axis + s * (large ? (r < 0.2 ? 0.139 : 0.218) : 0.113)
      const y = cy + Math.sin(angle) * r,
        z = cz + Math.cos(angle) * r
      let min = Infinity,
        base = 0
      for (let i = 0; i < p.count; i++) {
        const d = (p.getY(i) - y) ** 2 + (p.getZ(i) - z) ** 2
        const x = p.getX(i) * side
        if (d < min) {
          min = d
          base = x
        }
      }
      function tab(depth, width, height, offset, lip) {
        const g = new T.BoxGeometry(depth, width, height)
        g.translate(side * (base - offset), s * lip, 0)
          .rotateX(-angle)
          .translate(0, y, z)
        g.deleteAttribute('uv')
        if (!geometry.index) pieces.push(g.toNonIndexed())
        else pieces.push(g)
      }
      tab(0.014, 0.002, 0.009, 0.009, 0)
      tab(0.003, 0.0045, 0.009, 0.015, 0.00125)
      tab(0.009, 0.005, 0.0016, 0.006, -0.0015)
    }
  return mergeGeometries(pieces)
}
