// Positions are local to a floor. Attachments are resolved from stable layer IDs.
const floor112 = (n) => (+n === 0 ? 'G' : n > 0 ? n + 'F' : 'B' + Math.abs(n))
const yardLevels = (layers) => [...new Set(layers.map((v) => v.level))].sort((a, b) => b - a)
const deckNo = (n) => String(n || '').replace(/站台$/, '') + '站台'
const deckTitle = (v) => [v.a, v.b].filter(Boolean).map(deckNo).join(' · ') || '未编号站台'
function dockTitle(layers, v) {
  const p = layers.find((x) => x.id === v.dock)
  if (!p) return ''
  const n = v.side < 0 ? p.a : p.b
  return n ? deckNo(n) : p.name
}
function layer112(area, kind, level, x, y) {
  const id = 'y' + ++area.serial
  const v = { id, kind, level, x, y, angle: 0, name: '' }
  if (kind === 'rail') Object.assign(v, face111('', '', false), { dock: '', side: 1 })
  else Object.assign(v, { a: '', b: '', shape: '岛式' })
  area.layers.push(v)
  return v
}
function followDeck(layers, v) {
  const deck = layers.find((p) => p.kind === 'deck' && p.id === v.dock)
  if (!deck) return
  const t = (deck.angle * Math.PI) / 180
  v.x = deck.x - Math.sin(t) * v.side * 46
  v.y = deck.y + Math.cos(t) * v.side * 46
  v.angle = deck.angle
  v.level = deck.level
}
function moveDeck(layers, v) {
  for (const track of layers) if (track.dock === v.id) followDeck(layers, track)
}
function migrateArea(area) {
  if (Array.isArray(area.layers)) {
    for (const v of area.layers) if (v.kind === 'deck' && !v.customName) v.name = deckTitle(v)
    return area.layers
  }
  area.layers = []
  area.serial = 0
  for (const p of area.platforms || []) {
    const pair = p.type === '侧式'
    const createDeck = (offset, faces, i) => {
      const t = (p.angle * Math.PI) / 180
      const deck = layer112(area, 'deck', p.level, p.x - Math.sin(t) * offset, p.y + Math.cos(t) * offset)
      Object.assign(deck, {
        angle: p.angle,
        shape: faces.length > 1 ? '岛式' : p.type,
        a: pair && i === 0 ? '' : faces[0].no,
        b: pair && i === 0 ? faces[0].no : faces[1]?.no || '',
        name: faces.map((f) => deckNo(f.no)).join(' · '),
      })
      return deck
    }
    const shared = pair || p.type === '通过线' ? null : createDeck(0, p.faces)
    p.faces.forEach((face, i) => {
      const deck = pair ? createDeck(i ? 92 : -92, [face], i) : shared
      const rail = layer112(area, 'rail', p.level, p.x, p.y)
      Object.assign(rail, face, {
        angle: p.angle,
        name: face.trackNo ? face.trackNo + ' 道' : deck ? deckNo(face.no) + '线路' : '通过线',
        dock: deck?.id || '',
        side: (i ? 1 : -1) * (pair ? -1 : 1),
      })
      followDeck(area.layers, rail)
    })
  }
  delete area.platforms
  return area.layers
}
function subsetLayers(area, keep, retain) {
  const rails = area.layers.filter((v) => v.kind === 'rail' && keep(v))
  const layers = area.layers.filter((v) =>
    v.kind === 'rail'
      ? rails.includes(v)
      : rails.some((r) => r.dock === v.id) || (retain && !area.layers.some((r) => r.dock === v.id)),
  )
  return { ...area, layers: clone(layers) }
}
function removeLayer(area, v) {
  area.layers = area.layers.filter((x) => x !== v)
  for (const x of area.layers)
    if (x.dock === v.id) {
      x.dock = ''
      if (!x.customName) x.name = '线路 ' + x.id.slice(1)
    }
}
function yardScene(area, state, select, finished) {
  const canvas = $('plan'),
    layers = area.layers,
    all = state.floor === 'all'
  const overlay = state.overlay && all
  const levels = all ? yardLevels(layers) : [+state.floor]
  const offsets = new Map()
  let height = 0
  if (overlay && levels.length) {
    const pad = (v) => Math.abs(Math.sin((v.angle * Math.PI) / 180)) * 212 + 42
    const origin = 44 - Math.min(0, ...layers.map((v) => v.y - pad(v)))
    for (const n of levels) offsets.set(n, origin)
    height = origin + Math.max(460, ...layers.map((v) => v.y + pad(v) + 55))
  } else
    for (const n of levels) {
      const items = layers.filter((v) => v.level === n)
      const pad = (v) => Math.abs(Math.sin((v.angle * Math.PI) / 180)) * 212 + 42
      const top = Math.min(0, ...items.map((v) => v.y - pad(v)))
      offsets.set(n, height + 44 - top)
      height +=
        Math.max(all && levels.length > 1 ? 230 : 460, ...items.map((v) => v.y + pad(v) + 55)) - top + 44
    }
  height = Math.max(440, height)
  const scale = Math.min(2, 12000 / height)
  canvas.width = 800 * scale
  canvas.height = height * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  const visible = layers.filter((v) => offsets.has(v.level))
  if (overlay) visible.sort((a, b) => a.level - b.level)
  canvas.dataset.origin = String(offsets.get(layers.find((v) => v.id === state.id)?.level) || 0)
  const dark = document.documentElement.dataset.theme === 'dark'
  const text = dark ? '#dce6f8' : '#475a74',
    blue = dark ? '#80b8ff' : '#1768d5'
  function paint() {
    c.clearRect(0, 0, 800, height)
    c.textBaseline = 'middle'
    if (overlay && levels.length) {
      c.fillStyle = dark ? '#263346' : '#ecf1f8'
      c.fillRect(0, 0, 800, 40)
      c.fillStyle = text
      c.font = font(15, 600)
      c.textAlign = 'left'
      c.fillText('叠层视图　' + levels.map(floor112).join('  ›  ') + '　 ·　上层至下层', 18, 20, 760)
    } else
      for (const n of levels) {
        const y =
          offsets.get(n) +
          Math.min(
            0,
            ...visible
              .filter((v) => v.level === n)
              .map((v) => v.y - Math.abs(Math.sin((v.angle * Math.PI) / 180)) * 212 - 42),
          ) -
          22
        c.fillStyle = dark ? '#263346' : '#ecf1f8'
        c.fillRect(0, y - 22, 800, 40)
        c.fillStyle = text
        c.font = font(15, 600)
        c.textAlign = 'left'
        c.fillText(floor112(n) + (n === 0 ? '    地面层' : ''), 18, y)
      }
    if (!visible.length) {
      c.textAlign = 'center'
      c.font = font(17, 500)
      c.fillStyle = text
      c.fillText('从上方新建站台或线路，开始布置站场', 400, 215)
    }
    for (const v of visible) {
      const rail = v.kind === 'rail',
        w = rail ? 416 : 362,
        h = rail ? 32 : 54
      c.save()
      if (overlay && levels.length > 1) c.globalAlpha = v.level === levels[0] ? 0.88 : 0.75
      c.translate(v.x, v.y + offsets.get(v.level))
      c.rotate((v.angle * Math.PI) / 180)
      const color = rail ? d.colors[v.num] || '#526781' : dark ? '#394b65' : '#e0e8f3'
      c.fillStyle = color
      c.fillRect(-w / 2, -h / 2, w, h)
      c.fillStyle = rail ? contrast(color) : dark ? 'white' : '#20334b'
      c.font = font(15, 600)
      c.textAlign = 'center'
      if (rail) {
        const l = find(v.num),
          dest = v.dest || (v.dir === 'both' ? 'none' : v.dir === 'left' ? 'first' : 'last')
        const end =
          l?.loop && ['first', 'last'].includes(dest)
            ? dest === 'first'
              ? '内环'
              : '外环'
            : endStop(l, dest)?.[0]
        const linkedName = dockTitle(layers, v)
        const label = [
          v.name,
          linkedName && !v.name.includes(linkedName) ? linkedName : '',
          l ? titleCN(l) : '未分配',
          v.trackNo ? v.trackNo + ' 道' : '',
          v.track,
          end,
        ]
          .filter(Boolean)
          .join('  ·  ')
        label113(c, v, label, 0, 0, 356, 15, 600)
        if (v.dir !== 'right') c.fillText('◀', -190, 0)
        if (v.dir !== 'left') c.fillText('▶', 190, 0)
        if (v.track !== '正线') {
          c.strokeStyle = c.fillStyle
          c.setLineDash([8, 6])
          c.beginPath()
          c.moveTo(-205, 13)
          c.lineTo(205, 13)
          c.stroke()
          c.setLineDash([])
        }
      } else {
        paintPlatform113(c, v, c.fillStyle, blue)
      }
      if (overlay && levels.length > 1) {
        c.save()
        c.translate(-w / 2 - 17, 0)
        c.rotate((-v.angle * Math.PI) / 180)
        c.globalAlpha = 1
        c.fillStyle = dark ? '#acbcd3' : '#425572'
        c.fillRect(-15, -10, 30, 20)
        c.fillStyle = dark ? '#0c1828' : 'white'
        c.font = font(12, 600)
        c.fillText(floor112(v.level), 0, 0, 28)
        c.restore()
      }
      if (drag?.slot?.p === v) {
        c.fillStyle = '#14b886'
        c.fillRect(-180, drag.slot.side * 25 - 2, 360, 4)
      }
      if (state.id === v.id) {
        c.strokeStyle = blue
        c.lineWidth = 2.5
        c.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6)
      }
      c.restore()
    }
  }
  const point = (e) => {
    const r = canvas.getBoundingClientRect()
    return [((e.clientX - r.left) * 800) / r.width, ((e.clientY - r.top) * height) / r.height]
  }
  let drag
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    const [x, y] = point(e)
    const hit = visible
      .slice()
      .reverse()
      .find((v) => {
        const t = (v.angle * Math.PI) / 180,
          u = x - v.x,
          b = y - v.y - offsets.get(v.level),
          rail = v.kind === 'rail'
        return (
          Math.abs(u * Math.cos(t) + b * Math.sin(t)) < (rail ? 208 : 181) &&
          Math.abs(b * Math.cos(t) - u * Math.sin(t)) < (rail ? 17 : 28)
        )
      })
    canvas.focus({ preventScroll: true })
    if (!hit) {
      select('')
      return
    }
    state.id = hit.id
    drag = { x, y, hit, ox: hit.x, oy: hit.y }
    canvas.setPointerCapture(e.pointerId)
    paint()
  }
  canvas.onpointermove = (e) => {
    if (!drag) return
    const [x, y] = point(e),
      { hit: v, ox, oy } = drag
    if (!drag.started) {
      if (Math.hypot(x - drag.x, y - drag.y) < 4) return
      checkpoint()
      drag.started = true
    }
    const t = (v.angle * Math.PI) / 180,
      limit = Math.abs(Math.cos(t)) * 210 + Math.abs(Math.sin(t)) * 65
    const px = Math.max(limit, Math.min(800 - limit, ox + x - drag.x))
    const py = Math.max(55, Math.min(Math.max(oy, height - offsets.get(v.level) - 35), oy + y - drag.y))
    if (v.kind === 'deck') {
      v.x = px
      v.y = py
      moveDeck(layers, v)
    } else {
      drag.slot = railDrag113(layers, v, px, py, e.altKey)
      $('yardStatus').textContent = drag.slot
        ? '已吸附 · ' + drag.slot.p.name + ' · ' + (drag.slot.side < 0 ? 'A 面' : 'B 面')
        : '自由移动 · 靠近同层空闲站台面可吸附'
    }
    paint()
  }
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      () => {
        if (!drag) return
        const moved = drag.started
        drag = null
        if (moved) finished()
        else select(state.id)
      }
  paint()
}
