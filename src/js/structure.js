// The fifth station field is a persistent ID. Existing four-field rows migrate by name once.
function stationIndex() {
  d.stationSerial = +d.stationSerial || 0
  const index = new Map(),
    byName = new Map()
  for (const row of d.network.flatMap((l) => l.list)) {
    if (/^ST\d+$/.test(row[4])) {
      byName.set(row[0], row[4])
      d.stationSerial = Math.max(d.stationSerial, +row[4].slice(2))
    }
  }
  for (const l of d.network)
    for (const row of l.list) {
      if (!/^ST\d+$/.test(row[4])) row[4] = byName.get(row[0]) || newStationId()
      byName.set(row[0], row[4])
      if (!index.has(row[4])) index.set(row[4], [])
      index.get(row[4]).push({ l, row })
    }
  d.structures ??= {}
  return index
}
function newStationId() {
  return 'ST' + String(++d.stationSerial).padStart(4, '0')
}
function sameStop(a, b) {
  return !!a && !!b && (a[4] && b[4] ? a[4] === b[4] : a[0] === b[0])
}
function refreshStationRefs() {
  const index = stationIndex()
  for (const o of allItems()) {
    const l = find(o.num)
    if (!l || o.detached) continue
    const at = l.list.findIndex((r) => r[4] === o.sid)
    if ([9, 10, 11, 12, 17].includes(o.t)) {
      const i = at >= 0 ? at : (o.at ?? l.at)
      if (l.list[i]) sync(o, l, i)
    } else if (o.t === 2 || o.wayfinding) sync(o, l)
  }
  return index
}
function renameStop(id, cn, en) {
  const entries = stationIndex().get(id)
  if (!entries) return
  const before = entries[0].row[0]
  for (const { row } of entries) {
    row[0] = cn
    row[1] = en
  }
  if (before !== cn) {
    for (const o of allItems()) {
      if (o.end === 's:' + before && entries.some((e) => e.l.num === o.num)) o.end = 's:' + cn
      if (o.t === 21)
        for (const g of o.groups)
          for (const { l } of entries) if (g.ends?.[l.num] === 's:' + before) g.ends[l.num] = 's:' + cn
    }
    if (!d.network.some((l) => l.list.some((r) => r[0] === before))) {
      for (const f of d.folders || [])
        if (f.type === 'station' && f.key === before) {
          f.key = cn
          if (f.name === before) f.name = cn
        }
      for (const slot of Object.values(d.flowSlots || {})) if (slot.station === before) slot.station = cn
    }
  }
}
function structureChange() {
  historyList = []
  future = []
  refreshStationRefs()
  persist()
  showStation($('stationId').value)
}
$('loop110').onchange = () => {
  dirty = true
  updateSave()
}
$('stations110').onclick = () => {
  if (dirty && !saveLine()) return
  hideManager()
  $('home').hidden = true
  document.body.classList.add('hub')
  $('structure').hidden = false
  showStation(active()?.list[active()?.at]?.[4])
}
$('stationId').onchange = (e) => showStation(e.target.value)
function showStation(id) {
  const index = stationIndex(),
    pick = $('stationId'),
    panel = $('platforms')
  pick.replaceChildren()
  panel.replaceChildren()
  options(
    pick,
    [...index].map(([sid, entries]) => [
      sid,
      entries[0].row[0] + ' · ' + sid + ' · ' + entries.map((e) => titleCN(e.l)).join(' / '),
    ]),
  )
  if (index.has(id)) pick.value = id
  const links = index.get(pick.value)
  $('plan').hidden = !links
  if (!links) {
    panel.textContent = '请先在首页保存线路及车站。'
    return
  }
  const sid = pick.value,
    row = links[0].row
  const cn = control(panel, '中文站名', row[0], null, () => {}),
    en = control(panel, '英文站名', row[1], null, () => {})
  button(panel, '同步站名到关联线路', () => {
    if (!cn.value.trim() || !en.value.trim() || /[,，、；;]/.test(cn.value))
      return alert('请填写有效的中英文站名')
    renameStop(sid, cn.value.trim(), en.value.trim())
    structureChange()
  })
  if (links.length > 1)
    for (const e of links)
      button(panel, '拆分 ' + titleCN(e.l), () => {
        if (!confirm('将此线路的同名站拆成独立站点？')) return
        const next = newStationId()
        e.row[4] = next
        for (const o of allItems()) if (o.sid === sid && o.num === e.l.num) o.sid = next
        if (d.structures[sid]?.[e.l.num]) {
          d.structures[next] = { [e.l.num]: d.structures[sid][e.l.num] }
          delete d.structures[sid][e.l.num]
        }
        for (const model of [d.structures[sid], d.structures[next]])
          for (const a of Object.values(model || {})) {
            if (a.partner && !model[a.partner]) {
              delete a.partner
              a.type = '岛式'
            }
          }
        structureChange()
      })
  for (const [other, entries] of index) {
    if (other === sid || entries[0].row[0] !== row[0] || entries.some((e) => links.some((q) => e.l === q.l)))
      continue
    button(panel, '合并同名站 ' + other + ' · ' + entries.map((e) => titleCN(e.l)).join(' / '), () => {
      if (!confirm('确认将 ' + other + ' 合并到 ' + sid + ' 并使用本站中英文名称？')) return
      for (const e of entries) {
        e.row[4] = sid
        e.row[1] = row[1]
      }
      for (const o of allItems()) if (o.sid === other) o.sid = sid
      Object.assign((d.structures[sid] ??= {}), d.structures[other] || {})
      delete d.structures[other]
      for (const slot of Object.values(d.flowSlots || {}))
        if ([other, sid].some((id) => slot.station === row[0] + ' · ' + id)) slot.station = row[0]
      structureChange()
    })
  }
  const model = (d.structures[sid] ??= {})
  const layers = links.map(({ l }, i) => {
    const a = (model[l.num] ??= {
      level: -1 - i,
      angle: (i % 2) * 90,
      type: '岛式',
      x: 400,
      y: 300,
      flip: '0',
      tag: String(i * 2 + 1) + ' / ' + (i * 2 + 2),
    })
    return { l, a }
  })
  const filter = $('floorView'),
    old = filter.value
  filter.replaceChildren()
  options(filter, [
    ['all', '全部楼层'],
    ...[...new Set(layers.map((v) => v.a.level))].sort((a, b) => b - a).map((v) => [v, '楼层 ' + v]),
  ])
  filter.value = layers.some((v) => String(v.a.level) === old) ? old : 'all'
  filter.onchange = paint
  let chosen = 0
  layers.forEach(({ l, a }, i) => {
    const box = document.createElement('details'),
      head = document.createElement('summary')
    head.textContent = titleCN(l)
    head.style.borderLeft = '6px solid ' + d.colors[l.num]
    box.append(head)
    panel.append(box)
    box.open = i === 0
    head.onclick = () => {
      chosen = i
      filter.value = 'all'
      paint()
    }
    function prop(title, k, opts) {
      control(box, title, a[k], opts, (v) => {
        a[k] = ['level', 'angle'].includes(k) ? Number(v) : v
        if (a.type === '同台换乘' && model[a.partner])
          Object.assign(model[a.partner], { angle: a.angle, level: a.level, x: a.x, y: a.y })
        if (k === 'level' || k === 'type') {
          structureChange()
          $('platforms').querySelectorAll('details')[i].open = true
        } else {
          chosen = i
          paint()
          persist()
        }
      })
    }
    prop(
      '楼层',
      'level',
      Array.from({ length: 16 }, (_, j) => [j - 10, j - 10]),
    )
    prop(
      '布局',
      'type',
      ['岛式', '侧式', '同台换乘', '单侧'].map((v) => [v, v]),
    )
    prop(
      '旋转',
      'angle',
      Array.from({ length: 8 }, (_, j) => [45 * j, 45 * j + '°']),
    )
    prop('行车方向', 'flip', [
      [0, '上轨向右 →'],
      [1, '上轨向左 ←'],
    ])
    prop('站台编号', 'tag', null)
    if (a.type === '同台换乘')
      control(
        box,
        '另一侧线路',
        a.partner || '',
        [['', '选择换乘线路'], ...links.filter((e) => e.l !== l).map((e) => [e.l.num, titleCN(e.l)])],
        (v) => {
          a.partner = v
          if (v) {
            const other = model[v]
            other.level = a.level
            other.x = a.x
            other.y = a.y
            other.angle = a.angle
          }
          structureChange()
        },
      )
  })
  const canvas = $('plan'),
    c = canvas.getContext('2d')
  function visible() {
    return layers
      .filter(
        ({ a }) =>
          (filter.value === 'all' || a.level === +filter.value) &&
          !layers.some(
            (q) =>
              q.a.type === '同台换乘' &&
              q.a.partner &&
              q.a.partner === layers.find((v) => v.a === a).l.num &&
              q.a.level === a.level &&
              q.a.x === a.x &&
              q.a.y === a.y &&
              q.a.partner !== q.l.num &&
              a.type !== '同台换乘',
          ),
      )
      .sort((u, v) => u.a.level - v.a.level)
  }
  function paint() {
    c.clearRect(0, 0, 800, 600)
    for (const { a, l } of visible()) {
      c.save()
      c.translate(a.x, a.y)
      c.rotate((a.angle * Math.PI) / 180)
      const side = a.type === '侧式',
        single = a.type === '单侧'
      c.fillStyle = '#cbd5e1'
      if (side) {
        c.fillRect(-173, -66, 346, 35)
        c.fillRect(-173, 31, 346, 35)
      } else c.fillRect(-173, -19, 346, 38)
      c.font = font(15, 600)
      c.textAlign = 'center'
      c.fillStyle = '#14233a'
      c.fillText(a.type + '   ' + a.tag + '   /   ' + a.level + ' 层', 0, side ? -43 : 5, 324)
      for (const dir of single ? [-1] : [-1, 1]) {
        const line = dir === 1 && a.type === '同台换乘' ? find(a.partner) || l : l
        const y = dir * (side ? 14 : 36),
          right = (dir === -1) !== (+a.flip === 1),
          color = d.colors[line.num] || '#135ab7'
        c.fillStyle = color
        c.fillRect(-195, y - 12, 390, 24)
        c.fillStyle = contrast(color)
        const end = line.loop ? (right ? '外环' : '内环') : endStop(line, right ? 'last' : 'first')?.[0] || ''
        c.fillText((right ? '' : '◀  ') + titleCN(line) + ' · ' + end + (right ? '  ▶' : ''), 0, y + 5, 374)
      }
      if (layers[chosen].a === a) {
        c.strokeStyle = '#2283fb'
        c.setLineDash([5, 5])
        c.strokeRect(-202, -72, 404, 144)
      }
      c.restore()
    }
  }
  const point = (e) => {
    const b = canvas.getBoundingClientRect()
    return [((e.clientX - b.left) * 800) / b.width, ((e.clientY - b.top) * 600) / b.height]
  }
  let dragPlan
  canvas.onpointerdown = (e) => {
    const [x, y] = point(e)
    const hit = visible()
      .reverse()
      .find(({ a }) => {
        const t = (a.angle * Math.PI) / 180,
          X = x - a.x,
          Y = y - a.y
        return (
          Math.abs(X * Math.cos(t) + Y * Math.sin(t)) < 203 &&
          Math.abs(Y * Math.cos(t) - X * Math.sin(t)) < 73
        )
      })
    if (!hit) return
    chosen = layers.indexOf(hit)
    dragPlan = [x - hit.a.x, y - hit.a.y]
    canvas.setPointerCapture(e.pointerId)
    paint()
  }
  canvas.onpointermove = (e) => {
    if (!dragPlan) return
    const [x, y] = point(e),
      a = layers[chosen].a
    a.x = Math.max(60, Math.min(740, Math.round((x - dragPlan[0]) / 10) * 10))
    a.y = Math.max(60, Math.min(540, Math.round((y - dragPlan[1]) / 10) * 10))
    if (a.partner && a.type === '同台换乘' && model[a.partner])
      Object.assign(model[a.partner], { x: a.x, y: a.y })
    paint()
  }
  canvas.onlostpointercapture = () => {
    dragPlan = null
    persist()
  }
  paint()
  persist()
}
