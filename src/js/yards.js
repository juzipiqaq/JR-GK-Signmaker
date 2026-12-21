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
    for (const area of areas)
      for (const p of area.platforms) for (const f of [...p.faces, p.spare]) if (f?.num === old) f.num = next
}
function splitYards(sid, next, num) {
  const areas = d.yards?.[sid]
  if (!areas) return
  const subset = (keep) =>
    areas.map((area) => ({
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
    }))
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
function editYards(sid, links, panel) {
  const areas = yardsFor(sid, links),
    pick = $('yardPick'),
    floor = $('floorView'),
    canvas = $('plan')
  if (yardFocus.sid !== sid) {
    yardFocus = { sid, area: 0, at: 0 }
    floor.value = 'all'
  }
  const state = yardFocus
  state.area = Math.max(0, Math.min(state.area, areas.length - 1))
  const area = areas[state.area],
    ps = area.platforms
  state.at = Math.max(0, Math.min(state.at, ps.length - 1))
  const p = ps[state.at]
  const refresh = () => {
    persist()
    showStation(sid)
  }
  const act = (fn) => {
    checkpoint()
    fn()
    refresh()
  }
  const select = (el, opts, val) => {
    el.replaceChildren()
    options(el, opts)
    el.value = String(val)
  }
  select(
    pick,
    areas.map((a, i) => [i, a.name]),
    state.area,
  )
  pick.onchange = () => {
    state.area = +pick.value
    state.at = 0
    floor.value = 'all'
    showStation(sid)
  }
  $('newYard').onclick = () =>
    act(() => {
      state.area = areas.length
      state.at = 0
      areas.push({ name: '站场 ' + (areas.length + 1), platforms: [] })
      floor.value = 'all'
    })
  const levels = [...new Set(ps.map((a) => a.level))].sort((a, b) => b - a)
  select(
    floor,
    [['all', '全部楼层'], ...levels.map((v) => [v, v + ' 层'])],
    levels.map(String).includes(floor.value) ? floor.value : 'all',
  )
  floor.onchange = () => {
    const i = ps.findIndex((a) => String(a.level) === floor.value)
    if (i >= 0) state.at = i
    showStation(sid)
  }
  const head = document.createElement('h3')
  head.textContent = '站场与站台'
  panel.append(head)
  control(panel, '站场名称', area.name, null, (v) => {
    if (v.trim()) {
      checkpoint()
      area.name = v.trim()
      select(
        pick,
        areas.map((a, i) => [i, a.name]),
        state.area,
      )
      persist()
    } else refresh()
  })
  if (areas.length > 1)
    button(panel, '删除此站场', () => {
      if (confirm('删除「' + area.name + '」及其中 ' + ps.length + ' 个站台？'))
        act(() => areas.splice(state.area, 1))
    })
  const tools = bar(panel)
  button(tools, '＋ 新建站台', () =>
    act(() => {
      const i = ps.length,
        a = makePlatform(links[0].l.num, i)
      a.level = floor.value === 'all' ? (p?.level ?? 0) : +floor.value
      const used = new Set(areas.flatMap((y) => y.platforms.flatMap((b) => b.faces.map((f) => f.no))))
      let n = 1
      for (const f of a.faces) {
        while (used.has(String(n))) n++
        f.no = String(n++)
      }
      state.at = i
      ps.push(a)
    }),
  )
  if (p) {
    button(tools, '删除站台', () => {
      if (confirm('删除选中的站台及各侧股道？')) act(() => ps.splice(state.at, 1))
    })
    const platformLabel = (a, i) =>
      i +
      1 +
      ' · ' +
      a.type +
      '　' +
      (a.type === '通过线' ? '' : a.faces.map((f) => f.no || '—').join(' / ')) +
      '　' +
      a.level +
      ' 层'
    const platformPick = control(
      panel,
      '选择站台',
      state.at,
      ps.map((a, i) => [i, platformLabel(a, i)]),
      (v) => {
        state.at = +v
        floor.value = 'all'
        showStation(sid)
      },
    )
    const field = (box, obj, k, label, opts, after) =>
      control(box, label, obj[k], opts, (v) => {
        if (!opts) {
          checkpoint()
          obj[k] = v.trim()
          persist()
          drawYard(canvas, ps, state, floor, refresh)
          if (k === 'no') {
            box.firstChild.textContent =
              (p.faces[0] === obj ? 'A 面' : 'B 面') + ' · ' + (obj.no || '未编号') + ' 号站台'
            platformPick.options[state.at].textContent = platformLabel(p, state.at)
          }
          return
        }
        act(() => {
          obj[k] = ['angle', 'level'].includes(k) ? +v : v.trim()
          after?.()
        })
      })
    field(
      panel,
      p,
      'type',
      '布局',
      ['岛式', '侧式', '单侧', '通过线'].map((v) => [v, v]),
      () => {
        if (['单侧', '通过线'].includes(p.type)) {
          p.spare = p.faces[1] || p.spare
          p.faces.length = 1
        } else if (p.faces.length === 1) p.faces.push(p.spare || face111(p.faces[0].num, '', true))
      },
    )
    field(
      panel,
      p,
      'level',
      '楼层',
      Array.from({ length: 31 }, (_, i) => [i - 15, i - 15]),
      () => (floor.value = 'all'),
    )
    field(
      panel,
      p,
      'angle',
      '旋转',
      Array.from({ length: 8 }, (_, i) => [i * 45, i * 45 + '°']),
      () => {
        const t = (p.angle * Math.PI) / 180,
          dx = Math.abs(Math.cos(t)) * 200 + Math.abs(Math.sin(t)) * 66,
          dy = Math.abs(Math.sin(t)) * 200 + Math.abs(Math.cos(t)) * 66
        p.x = Math.max(dx, Math.min(800 - dx, p.x))
        p.y = Math.max(dy, p.y)
      },
    )
    if (areas.length > 1)
      control(
        panel,
        '移动站台到',
        state.area,
        areas.map((a, i) => [i, a.name]),
        (v) => {
          if (+v === state.area) return
          act(() => {
            ps.splice(state.at, 1)
            state.area = +v
            const target = areas[state.area].platforms
            state.at = target.length
            p.y = 215 + 135 * state.at
            target.push(p)
            floor.value = 'all'
          })
        },
      )
    p.faces.forEach((f, i) => {
      const b = document.createElement('details'),
        h = document.createElement('summary')
      b.open = true
      h.textContent =
        p.type === '通过线' ? '无站台股道' : (i ? 'B 面' : 'A 面') + ' · ' + (f.no || '未编号') + ' 号站台'
      h.style.borderLeft = '5px solid ' + (d.colors[f.num] || '#8292a6')
      b.append(h)
      panel.append(b)
      if (p.type !== '通过线') field(b, f, 'no', '站台面编号')
      field(
        b,
        f,
        'num',
        '服务线路',
        [['', '未分配'], ...links.map(({ l }) => [l.num, titleCN(l)])],
        () => (f.dest = ''),
      )
      field(b, f, 'trackNo', '股道编号')
      field(
        b,
        f,
        'track',
        '股道类型',
        ['正线', '侧线', '到发线', '存车线'].map((v) => [v, v]),
      )
      field(b, f, 'dir', '行车方向', [
        ['right', '向右 →'],
        ['left', '向左 ←'],
        ['both', '双向 ↔'],
      ])
      const line = find(f.num)
      if (line) field(b, f, 'dest', '方向标注', [['', '跟随行车方向'], ...directions(line)])
    })
  } else {
    const note = document.createElement('p')
    note.textContent = '此站场为空。新建站台后可分别设置每侧的线路和编号。'
    panel.append(note)
  }
  drawYard(canvas, ps, state, floor, refresh)
}
function drawYard(canvas, ps, state, floor, refresh) {
  canvas.height = Math.max(
    600,
    ...ps.map((a) => Math.ceil(a.y + Math.abs(Math.sin((a.angle * Math.PI) / 180)) * 200 + 90)),
  )
  const visible = () =>
    ps
      .filter((a) => floor.value === 'all' || String(a.level) === floor.value)
      .sort((a, b) => a.level - b.level)
  const c = canvas.getContext('2d')
  function paint() {
    c.clearRect(0, 0, 800, canvas.height)
    for (const a of visible()) {
      c.save()
      c.translate(a.x, a.y)
      c.rotate((a.angle * Math.PI) / 180)
      const side = a.type === '侧式',
        pass = a.type === '通过线'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = font(14, 600)
      const deck = (y, label) => {
        c.fillStyle = '#dce4ef'
        c.fillRect(-180, y - 15, 360, 30)
        c.fillStyle = '#17243b'
        c.fillText(label, 0, y, 350)
      }
      const ids = a.faces.map((f) => f.no || '—')
      if (side) {
        deck(-47, ids[0] + ' 站台 · ' + a.level + ' 层')
        deck(47, ids[1] + ' 站台 · ' + a.level + ' 层')
      } else if (!pass) deck(0, ids.join(' / ') + '　' + a.type + ' · ' + a.level + ' 层')
      a.faces.forEach((f, i) => {
        const line = find(f.num),
          y = pass ? 0 : (i ? 1 : -1) * (side ? 15 : 34),
          color = d.colors[f.num] || '#52627b'
        const dest = f.dest || (f.dir === 'both' ? 'none' : f.dir === 'left' ? 'first' : 'last')
        const end =
          line?.loop && ['first', 'last'].includes(dest)
            ? dest === 'first'
              ? '内环'
              : '外环'
            : endStop(line, dest)?.[0] || ''
        c.fillStyle = color
        c.fillRect(-195, y - 12, 390, 24)
        c.fillStyle = contrast(color)
        c.fillText(
          [
            f.dir === 'right' ? '' : '◀',
            pass ? '' : (f.no || '—') + '台',
            line ? titleCN(line) : '未分配',
            f.trackNo,
            f.track,
            end,
            f.dir === 'left' ? '' : '▶',
          ]
            .filter(Boolean)
            .join('  '),
          0,
          y,
          376,
        )
        if (f.track !== '正线') {
          c.strokeStyle = c.fillStyle
          c.setLineDash([8, 6])
          c.beginPath()
          c.moveTo(-194, y + 10)
          c.lineTo(194, y + 10)
          c.stroke()
          c.setLineDash([])
        }
      })
      if (ps[state.at] === a) {
        c.strokeStyle = '#2385fa'
        c.lineWidth = 2
        c.strokeRect(-201, -66, 402, 132)
      }
      c.restore()
    }
  }
  const point = (e) => {
    const r = canvas.getBoundingClientRect()
    return [((e.clientX - r.left) * 800) / r.width, ((e.clientY - r.top) * canvas.height) / r.height]
  }
  let drag
  canvas.onpointerdown = (e) => {
    const [x, y] = point(e),
      a = visible()
        .reverse()
        .find((a) => {
          const t = (a.angle * Math.PI) / 180,
            u = x - a.x,
            v = y - a.y
          return (
            Math.abs(u * Math.cos(t) + v * Math.sin(t)) < 200 &&
            Math.abs(v * Math.cos(t) - u * Math.sin(t)) < (a.type === '通过线' ? 15 : 65)
          )
        })
    if (!a) return
    state.at = ps.indexOf(a)
    drag = { a, x: x - a.x, y: y - a.y }
    canvas.setPointerCapture(e.pointerId)
    paint()
  }
  canvas.onpointermove = (e) => {
    if (!drag) return
    const [x, y] = point(e),
      { a } = drag
    if (!drag.started) {
      checkpoint()
      drag.started = true
    }
    const t = (a.angle * Math.PI) / 180,
      dx = Math.abs(Math.cos(t)) * 200 + Math.abs(Math.sin(t)) * 66,
      dy = Math.abs(Math.sin(t)) * 200 + Math.abs(Math.cos(t)) * 66
    a.x = Math.max(dx, Math.min(800 - dx, x - drag.x))
    a.y = Math.max(dy, Math.min(canvas.height - dy, y - drag.y))
    paint()
  }
  canvas.onpointerup = canvas.onpointercancel = () => {
    if (drag) {
      drag = null
      refresh()
    }
  }
  paint()
}
