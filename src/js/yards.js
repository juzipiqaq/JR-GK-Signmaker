// The editor keeps a bounded, session-only history. A split also changes signs and folders.
const yardPast = [],
  yardFuture = []
let yardFocus = { sid: '', area: 0, at: 0 }
function yardButtons() {
  $('yardUndo').disabled = !yardPast.length
  $('yardRedo').disabled = !yardFuture.length
}
function clearYardHistory() {
  yardPast.length = yardFuture.length = 0
  yardFocus = { sid: '', area: 0, at: 0 }
  yardButtons()
}
function yardState() {
  return { data: clone(d), focus: { ...yardFocus } }
}
function checkpoint() {
  yardPast.push(yardState())
  if (yardPast.length > 40) yardPast.shift()
  yardFuture.length = 0
  yardButtons()
}
function yardTravel(from, to) {
  if (!from.length || $('structure').hidden) return
  to.push(yardState())
  const state = from.pop()
  d = state.data
  yardFocus = state.focus
  selectedItems.clear()
  sel = -1
  historyList = []
  future = []
  showStation(yardFocus.sid)
  persist()
}
$('yardUndo').onclick = () => yardTravel(yardPast, yardFuture)
$('yardRedo').onclick = () => yardTravel(yardFuture, yardPast)
function face111(num, no, flip) {
  return { num, no, dir: flip ? 'left' : 'right', track: '正线', dest: '', trackNo: '' }
}
function makePlatform(num, i) {
  return {
    level: 0,
    angle: 0,
    x: 400,
    y: 100 + i * 135,
    type: '岛式',
    faces: [face111(num, String(2 * i + 1), false), face111(num, String(2 * i + 2), true)],
  }
}
function yardsFor(sid, links) {
  d.yards ??= {}
  if (d.yards[sid]?.length) return d.yards[sid]
  const legacy = d.structures?.[sid] || {},
    platforms = []
  for (const { l } of links) {
    if (
      links.some(
        (e) => e.l !== l && legacy[e.l.num]?.type === '同台换乘' && legacy[e.l.num].partner === l.num,
      )
    )
      continue
    const old = legacy[l.num],
      p = makePlatform(l.num, platforms.length)
    if (old) {
      const tags = String(old.tag || '')
        .split(/[/／、]/)
        .map((t) => t.trim())
      for (const k of ['x', 'y', 'level', 'angle', 'type']) if (old[k] != null) p[k] = old[k]
      p.faces = [
        face111(l.num, tags[0] || p.faces[0].no, !!+old.flip),
        face111((old.type === '同台换乘' && old.partner) || l.num, tags[1] || p.faces[1].no, !+old.flip),
      ]
      if (old.type === '单侧') p.faces.pop()
      if (old.type === '同台换乘') p.type = '岛式'
    }
    platforms.push(p)
  }
  return (d.yards[sid] = [{ name: '主站场', platforms }])
}
function updateYardLines(old, next) {
  for (const areas of Object.values(d.yards || {}))
    for (const area of areas) {
      if (area.layers) {
        for (const v of area.layers) if (v.kind === 'rail' && v.num === old) v.num = next
        continue
      }
      for (const p of area.platforms) for (const f of [...p.faces, p.spare]) if (f?.num === old) f.num = next
    }
}
function splitYards(sid, next, num) {
  const areas = d.yards?.[sid]
  if (!areas) return
  const subset = (keep) =>
    areas.map((area) =>
      area.layers
        ? subsetLayers(area, keep, keep({ num: null }))
        : {
            name: area.name,
            platforms: area.platforms.flatMap((p) => {
              const faces = p.faces.filter(keep)
              return faces.length
                ? [
                    {
                      ...p,
                      spare: p.spare && keep(p.spare) ? p.spare : undefined,
                      faces,
                      type: faces.length === 1 ? '单侧' : p.type,
                    },
                  ]
                : []
            }),
          },
    )
  d.yards[next] = subset((f) => f.num === num)
  d.yards[sid] = subset((f) => f.num !== num)
}
function mergeYards(sid, other) {
  const idx = stationIndex(),
    dest = yardsFor(sid, idx.get(sid)),
    extra = yardsFor(other, idx.get(other))
  for (const a of extra) dest.push({ ...a, name: a.name + ' · ' + other })
  delete d.yards[other]
}
