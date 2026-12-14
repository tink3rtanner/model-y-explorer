import { Vector3 } from 'three'

// Draw nominal dimensions only on square-on elevations. Project the
// datums through the real camera, including offsets and cursor zoom.
export function dimensions(svg, camera, dir, w, h, enabled) {
  svg.replaceChildren()
  const side = Math.abs(dir.x) > 0.999999,
    end = Math.abs(dir.z) > 0.999999
  if (!enabled || (!side && !end)) return false
  const project = (x, y, z) => {
    const p = new Vector3(x, y, z).project(camera)
    return [((p.x + 1) * w) / 2, ((1 - p.y) * h) / 2]
  }
  const [cx, ground] = project(0, 0, 0),
    top = project(0, 1.611, 0)[1]
  const length = (side ? 4.796 : 2.129) * camera.zoom * h
  const a = cx - length / 2,
    b = cx + length / 2
  if (a < 20 || b > w - 20 || ground > h - 163 || top < 129 || length < 240) return false
  let markup = ''
  function line(x, y, u, v, kind = '') {
    markup += '<path class="' + kind + '" d="M' + x + ' ' + y + 'L' + u + ' ' + v + '"/>'
  }
  function label(x, y, value, vertical = false) {
    const width = value.length * 6.7 + 18
    markup +=
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') rotate(' +
      (vertical ? -90 : 0) +
      ')"><rect x="' +
      -width / 2 +
      '" y="-10" width="' +
      width +
      '" height="20" rx="5"/><text y="4">' +
      value +
      '</text></g>'
  }
  function span(left, right, y, ref, value) {
    line(left, y, right, y)
    for (const x of [left, right]) {
      line(x, ref, x, y + Math.sign(y - ref) * 7, 'extension')
      line(x - 4, y + 4, x + 4, y - 4)
    }
    label((left + right) / 2, y, value)
  }
  span(a, b, top - 29, top + 9, side ? '4,796 mm' : '2,129 mm · mirrors')
  if (side) {
    const axles = [-1.503, 1.387].map((z) => project(0, 0, z)[0]).sort((x, y) => x - y)
    span(...axles, ground + 29, project(0, 0.356, 0)[1], '2,890 mm')
    if (length > 610) {
      span(a, axles[0], ground + 29, ground - 12, dir.x < 0 ? '895' : '1,011')
      span(axles[1], b, ground + 29, ground - 12, dir.x < 0 ? '1,011' : '895')
    }
  } else {
    const front = dir.z < 0,
      track = front ? 1.636 : 1.622
    span(
      cx - (track * h * camera.zoom) / 2,
      cx + (track * h * camera.zoom) / 2,
      ground + 29,
      ground - 24,
      front ? '1,636 mm · front track' : '1,622 mm · rear track',
    )
  }
  if (a > 62 && ground - top > 104) {
    line(a - 29, top, a - 29, ground)
    for (const y of [top, ground]) {
      line(a - 36, y, cx, y, 'extension')
      line(a - 33, y + 4, a - 25, y - 4)
    }
    label(a - 29, (top + ground) / 2, '1,611 mm', true)
  }
  svg.innerHTML = markup
  return true
}
