import * as T from 'three'

// Original example interfaces drawn at runtime. The illustrated map and
// temperatures are fictional, not a vehicle state or a software replica.
export function screenGlass(rear) {
  const mat = new T.MeshStandardMaterial({ color: 0x101823, metalness: 0.15, roughness: 0.15 })
  if (typeof document === 'undefined') return mat
  const c = document.createElement('canvas')
  c.width = 2048
  c.height = 1152
  const g = c.getContext('2d')
  g.scale(2, 2)
  const rect = (x, y, w, h, r, color) => {
    g.fillStyle = color
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fill()
  }
  const label = (s, x, y, size = 22, color = '#f2f6fa') => {
    g.fillStyle = color
    g.font = '500 ' + size + 'px sans-serif'
    g.textAlign = 'center'
    g.fillText(s, x, y)
  }
  const stroke = (points, color, width) => {
    g.beginPath()
    g.strokeStyle = color
    g.lineWidth = width
    for (const [x, y] of points) g.lineTo(x, y)
    g.stroke()
  }
  rect(0, 0, 1024, 576, 0, '#10151c')
  if (rear) {
    label('REAR CLIMATE', 512, 68, 26, '#aabccc')
    for (const s of [-1, 1]) {
      const x = 512 + s * 287
      g.beginPath()
      g.arc(x, 279, 151, 0.7 * Math.PI, 2.3 * Math.PI)
      g.lineWidth = 9
      g.strokeStyle = '#34475b'
      g.stroke()
      g.beginPath()
      g.arc(x, 279, 151, 0.7 * Math.PI, 1.55 * Math.PI)
      g.strokeStyle = '#7acfff'
      g.stroke()
      label('21°', x, 304, 85)
      label('−       +', x, 398, 41)
    }
    label('AUTO', 512, 294, 30, '#83c6ff')
    label('Climate                 Media                 Settings', 512, 532, 30)
  } else {
    g.save()
    g.beginPath()
    g.rect(368, 0, 656, 510)
    g.clip()
    rect(368, 0, 656, 510, 0, '#293746')
    for (let i = -5; i < 10; i++) {
      stroke(
        [
          [371, 74 * i],
          [1024, 74 * i + 176],
        ],
        '#364758',
        8,
      )
      stroke(
        [
          [380 + 83 * i, 0],
          [383 + 83 * i - 136, 510],
        ],
        '#364758',
        6,
      )
    }
    stroke(
      [
        [1006, 0],
        [860, 136],
        [871, 245],
        [824, 510],
      ],
      '#214e69',
      68,
    )
    stroke(
      [
        [387, 394],
        [558, 333],
        [750, 104],
        [917, 92],
        [1024, 6],
      ],
      '#7a8997',
      13,
    )
    stroke(
      [
        [594, 512],
        [668, 248],
        [750, 104],
        [917, 92],
        [1024, 6],
      ],
      '#78b9ff',
      9,
    )
    rect(399, 26, 295, 55, 22, '#131e29')
    label('Search destinations', 545, 62, 21)
    g.fillStyle = '#f7f9fc'
    g.beginPath()
    g.moveTo(669, 216)
    g.lineTo(641, 275)
    g.lineTo(665, 265)
    g.lineTo(683, 278)
    g.fill()
    g.restore()
    label('P', 58, 63, 32)
    label('82%', 295, 63, 24, '#99d7b1')
    label('0', 185, 181, 92)
    label('MPH', 185, 212, 18, '#92a3b5')
    rect(131, 256, 108, 207, 43, '#b2d5ed')
    rect(140, 291, 90, 126, 30, '#233345')
    rect(145, 320, 80, 66, 18, '#101921')
    for (const x of [119, 236]) rect(x, 303, 16, 10, 4, '#b5d4e8')
    label('21°           Climate            Music           Phone            21°', 512, 553, 26)
  }
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  mat.emissive.setHex(0xffffff)
  mat.emissiveMap = texture
  mat.emissiveIntensity = 0.85
  return mat
}

// Size the active rectangle by its diagonal before cutting the corners.
// Mount pixels on the same plane as the cover, with a sub-pixel depth bias.
export function glassFace(put, display, rear) {
  const diagonal = (rear ? 8 : 16) * 25.4
  const unit = diagonal / Math.hypot(16, 9),
    w = 16 * unit,
    h = 9 * unit
  const r = rear ? 4.5 : 6
  const face = new T.Shape()
  face.moveTo(-w / 2 + r, -h / 2)
  for (const [x, y, a] of [
    [1, -1, -1],
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
  ])
    face.absarc(x * (w / 2 - r), y * (h / 2 - r), r, (a * Math.PI) / 2, ((a + 1) * Math.PI) / 2)
  face.closePath()
  const g = new T.ShapeGeometry(face, 12)
  const { position, uv } = g.attributes
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5)
  display.name = 'Display pixels'
  const [angle, y, z, d] = rear ? [-0.29, 668, 266, 3] : [-0.21, 1001, -578, 10.5]
  put(display, g.translate(0, 0, d + 0.08).rotateX(angle), 0, y, z)
}
