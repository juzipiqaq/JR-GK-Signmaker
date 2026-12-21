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
  if (!$('structure').hidden) return
  if (dirty && !saveLine()) return
  hideManager()
  $('home').hidden = true
  document.body.classList.add('hub')
  $('structure').hidden = false
  clearYardHistory()
  showStation(active()?.list[active()?.at]?.[4])
}
$('stationId').onchange = (e) => showStation(e.target.value)
function showStation(id) {
  yardButtons()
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
  for (const id of ['newYard', 'floors113', 'overlay113', 'addDeck', 'addRail', 'floorView', 'yardPick'])
    $(id).disabled = !links
  if (!links) {
    for (const id of ['yardInfo', 'layerList', 'layerFields', 'layerCount']) $(id).replaceChildren()
    $('yardStatus').textContent = '请先在首页保存线路及车站。'
    $('stationMeta').open = true
  }
  if (!links) {
    $('yardPick').replaceChildren()
    $('floorView').replaceChildren()
  }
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
    checkpoint()
    renameStop(sid, cn.value.trim(), en.value.trim())
    structureChange()
  })
  if (links.length > 1)
    for (const e of links)
      button(panel, '拆分 ' + titleCN(e.l), () => {
        if (!confirm('将此线路的同名站拆成独立站点？')) return
        checkpoint()
        const next = newStationId()
        splitYards(sid, next, e.l.num)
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
      checkpoint()
      mergeYards(sid, other)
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
  editYards(sid, links, panel)
}
