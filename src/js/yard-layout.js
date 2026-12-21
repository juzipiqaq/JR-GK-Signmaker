// Test distance in the platform's coordinate system, independent of its rotation.
function findDock113(layers, rail, x, y) {
  let best = null
  for (const p of layers) {
    if (p.kind !== 'deck' || p.level !== rail.level) continue
    const a = (p.angle * Math.PI) / 180,
      dx = x - p.x,
      dy = y - p.y
    const along = Math.abs(dx * Math.cos(a) + dy * Math.sin(a))
    const normal = dy * Math.cos(a) - dx * Math.sin(a)
    for (const side of [-1, 1]) {
      const held = rail.dock === p.id && rail.side === side
      const gap = Math.abs(normal - side * 46)
      if (gap > (held ? 44 : 31) || along > (held ? 188 : 158)) continue
      if (layers.some((r) => r !== rail && r.dock === p.id && r.side === side)) continue
      const score = gap + along * 0.22 - (held ? 9 : 0)
      if (!best || score < best.score) best = { p, side, score }
    }
  }
  return best
}
function railDrag113(layers, v, x, y, free) {
  const slot = free ? null : findDock113(layers, v, x, y)
  if (slot) {
    v.dock = slot.p.id
    v.side = slot.side
    followDeck(layers, v)
  } else {
    v.dock = ''
    v.x = x
    v.y = y
  }
  if (!v.customName && !v.trackNo) v.name = slot ? dockTitle(layers, v) + '线路' : '线路 ' + v.id.slice(1)
  return slot
}
function copyDeck113(area, source, withRails) {
  const layers = area.layers,
    copy = clone(source)
  const taken = new Set(
    layers
      .filter((x) => x.kind === 'deck')
      .flatMap((x) => [x.a, x.b])
      .map((x) => String(x).replace(/站台$/, '')),
  )
  for (const key of ['a', 'b']) {
    if (!copy[key]) continue
    let n = 1
    while (taken.has(String(n))) n++
    copy[key] = String(n)
    taken.add(copy[key])
  }
  copy.id = 'y' + ++area.serial
  copy.name = copy.customName ? source.name + ' 副本' : deckTitle(copy)
  const vertical = source.angle % 180 === 90
  const peers = layers.filter((x) => x.level === source.level)
  let placed = false
  if (vertical)
    for (const delta of [150, -150, 300, -300, 450, -450]) {
      const x = source.x + delta
      if (x > 76 && x < 724 && peers.every((p) => Math.abs(p.x - x) > 77 || Math.abs(p.y - source.y) > 430)) {
        copy.x = x
        placed = true
        break
      }
    }
  if (!placed) {
    const extent = (v) => Math.abs(Math.sin((v.angle * Math.PI) / 180)) * 208 + 68
    copy.y = Math.max(...peers.map((v) => v.y + extent(v))) + extent(copy) + 12
  }
  layers.push(copy)
  if (withRails)
    for (const rail of layers.filter((r) => r.dock === source.id)) {
      const r = { ...rail, id: 'y' + ++area.serial, dock: copy.id }
      followDeck(layers, r)
      r.name = r.customName ? r.name + ' 副本' : dockTitle(layers, r) + '线路'
      layers.push(r)
    }
  return copy
}
function label113(c, v, value, x, y, width, size, weight = 500) {
  const angle = ((v.angle % 360) + 360) % 360
  c.save()
  c.translate(x, y)
  if (angle === 90 || angle === 270) {
    // Individual glyphs stay upright and are read from top to bottom on both vertical orientations.
    c.rotate((-angle * Math.PI) / 180)
    const chars = Array.from(value.replace(/\s*·\s*/g, '·'))
    const step = Math.min(size + 1, width / Math.max(chars.length, 1))
    c.font = font(Math.min(size, step), weight)
    chars.forEach((s, i) => c.fillText(s, 0, (i - (chars.length - 1) / 2) * step, size + 1))
  } else {
    if (angle > 90 && angle < 270) c.rotate(Math.PI)
    c.font = font(size, weight)
    c.fillText(value, 0, 0, width)
  }
  c.restore()
}
function paintPlatform113(c, v, color, accent) {
  const label = v.customName ? v.name : v.shape + '站台'
  c.fillStyle = color
  label113(c, v, label, 0, 0, 238, 15, 600)
  for (const side of [-1, 1]) {
    const num = String((side < 0 ? v.a : v.b) || '').replace(/站台$/, '')
    if (!num) continue
    const edge = side * 16
    c.fillStyle = accent
    c.fillRect(-166, edge - 10, 40, 20)
    c.fillRect(126, edge - 10, 40, 20)
    c.fillStyle = contrast(accent)
    for (const x of [-146, 146]) {
      c.save()
      c.translate(x, edge)
      c.rotate((-v.angle * Math.PI) / 180)
      c.font = font(15, 700)
      c.fillText(num, 0, 0, v.angle % 180 ? 18 : 36)
      c.restore()
    }
  }
}
