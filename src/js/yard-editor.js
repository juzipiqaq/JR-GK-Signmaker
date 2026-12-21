function editYards(sid, links) {
  const areas = yardsFor(sid, links)
  if (yardFocus.sid !== sid) yardFocus = { sid, area: 0, id: null, floor: 'all' }
  const state = yardFocus
  state.area = Math.max(0, Math.min(areas.length - 1, state.area))
  const area = areas[state.area],
    layers = migrateArea(area)
  const levels = yardLevels(layers)
  if (!levels.map(String).includes(state.floor)) state.floor = 'all'
  const shown = layers.filter((v) => state.floor === 'all' || v.level === +state.floor)
  if (state.id == null) state.id = shown[0]?.id || ''
  const v = shown.find((x) => x.id === state.id)
  const panel = $('layerFields'),
    tree = $('layerList'),
    info = $('yardInfo'),
    pick = $('yardPick'),
    floor = $('floorView')
  const redraw = () => editYards(sid, links)
  const select = (id) => {
    state.id = id
    redraw()
  }
  const save = () => {
    persist()
    redraw()
  }
  const act = (fn) => {
    checkpoint()
    fn()
    save()
  }
  const choose = (el, items, value) => {
    el.replaceChildren()
    options(el, items)
    el.value = String(value)
  }
  const label = (box, txt) => {
    let b = document.createElement('small')
    b.textContent = txt
    box.append(b)
  }
  const status = $('yardStatus')
  const names = areas.map((a, i) => [i, a.name])
  choose(pick, names, state.area)
  choose(floor, [['all', '全部楼层'], ...levels.map((z) => [z, floor112(z)])], state.floor)
  const mode = (overlay) => {
    state.overlay = overlay
    state.floor = 'all'
    redraw()
  }
  $('floors113').onclick = () => mode(false)
  $('overlay113').onclick = () => mode(true)
  $('overlay113').setAttribute('aria-pressed', String(!!state.overlay))
  $('floors113').setAttribute('aria-pressed', String(!state.overlay))
  floor.hidden = !!state.overlay
  pick.onchange = () => {
    state.area = +pick.value
    state.id = null
    state.floor = 'all'
    redraw()
  }
  floor.onchange = () => {
    state.floor = floor.value
    select(null)
  }
  $('newYard').onclick = () =>
    act(() => {
      state.area = areas.length
      areas.push({ name: '站场 ' + (state.area + 1), layers: [], serial: 0 })
      state.floor = 'all'
      state.id = ''
    })
  info.replaceChildren()
  panel.replaceChildren()
  tree.replaceChildren()
  function rename(box, key, obj, title) {
    const input = control(box, title, obj[key], null, (s) => {
      const name = s.trim()
      if (!name || obj[key] === name) {
        input.value = obj[key]
        return
      }
      checkpoint()
      obj[key] = name
      if (key === 'name' && obj !== area) obj.customName = true
      persist()
      if (obj === area) pick.options[state.area].textContent = name
      else {
        const b = tree.querySelector('[aria-pressed=true] strong')
        if (b) b.textContent = name
        draw()
      }
    })
    input.maxLength = 48
  }
  rename(info, 'name', area, '站场名称')
  if (areas.length > 1)
    button(info, '删除此站场', () => {
      if (confirm('删除「' + area.name + '」及其中的 ' + layers.length + ' 个图层？'))
        act(() => {
          areas.splice(state.area, 1)
          state.id = null
          state.floor = 'all'
        })
    }).className = 'danger112'
  function add(kind) {
    act(() => {
      const n = state.floor === 'all' ? (v?.level ?? 0) : +state.floor
      const group = layers.filter((p) => p.level === n)
      let y = 110
      while (group.some((p) => Math.abs(p.y - y) < 80)) y += 110
      const item = layer112(area, kind, n, 400, y)
      let id = 1
      if (kind === 'deck') {
        const nums = new Set(layers.flatMap((q) => [q.a, q.b]))
        while (nums.has(String(id)) || nums.has(String(id + 1))) id += 2
        item.a = String(id)
        item.b = String(id + 1)
        item.name = deckTitle(item)
      } else {
        while (layers.some((p) => p.name === '线路 ' + id)) id++
        item.name = '线路 ' + id
        item.num = links[0].l.num
      }
      state.id = item.id
    })
    $('plan').focus({ preventScroll: true })
  }
  $('addDeck').onclick = () => add('deck')
  $('addRail').onclick = () => add('rail')
  $('layerCount').textContent = shown.length + ' 个'
  for (const z of yardLevels(shown)) {
    label(tree, floor112(z))
    for (const item of shown.filter((p) => p.level === z).reverse()) {
      const b = button(tree, '', () => {
        select(item.id)
        $('plan').focus({ preventScroll: true })
      })
      b.setAttribute('aria-pressed', String(item === v))
      const dot = document.createElement('i'),
        name = document.createElement('strong')
      dot.style.background = item.kind === 'deck' ? '#90a4bd' : d.colors[item.num] || '#697a90'
      name.textContent = item.name
      b.append(dot, name)
      label(b, item.kind === 'deck' ? '站台' : item.dock ? '已贴附' : '线路')
    }
  }
  const draw = () => yardScene(area, state, select, save)
  draw()
  status.textContent =
    (v ? floor112(v.level) + '　·　' : '') + '拖到同层站台旁自动吸附　·　按住 Option / Alt 自由拖动'
  if (!v) {
    label(panel, '选择图层以编辑名称、楼层和方向。')
    return
  }
  const rail = v.kind === 'rail',
    attached = rail && !!v.dock
  const title = document.createElement('h3')
  title.textContent = rail ? '线路' : '站台'
  panel.append(title)
  rename(panel, 'name', v, rail ? '线路图层名称' : '站台名称')
  function field(key, title, opts, after) {
    const el = control(panel, title, v[key] ?? '', opts, (val) => {
      const result = ['angle', 'level', 'side'].includes(key) ? Number(val) : val.trim()
      if (v[key] === result) return
      const mutate = () => {
        const prev = deckTitle(v)
        v[key] = result
        if (!rail && ['a', 'b'].includes(key) && !v.customName && v.name === prev) {
          v.name = deckTitle(v)
          panel.querySelector('input').value = v.name
          tree.querySelector('[aria-pressed=true] strong').textContent = v.name
        }
        after?.()
        if (!rail) {
          moveDeck(layers, v)
          for (const line of layers)
            if (line.dock === v.id && !line.customName && !line.trackNo)
              line.name = dockTitle(layers, line) + '线路'
        } else followDeck(layers, v)
      }
      if (opts) act(mutate)
      else {
        checkpoint()
        mutate()
        persist()
        draw()
      }
    })
    if (!opts) el.maxLength = 32
    return el
  }
  const deck = layers.find((p) => p.id === v.dock)
  if (!rail) {
    const duplicate = (withRails) => {
      act(() => {
        state.id = copyDeck113(area, v, withRails).id
      })
      $('plan').focus({ preventScroll: true })
      const sheet = $('plan').parentElement
      const dupe = area.layers.find((o) => o.id === state.id)
      if (dupe && sheet)
        sheet.scrollTop =
          ((dupe.y + Number($('plan').dataset.origin || 0)) * $('plan').clientWidth) / 800 -
          sheet.clientHeight / 2
    }
    const actions = bar(panel)
    button(actions, '复制站台', () => duplicate(false)).id = 'duplicateDeck113'
    if (layers.some((o) => o.dock === v.id))
      button(actions, '连同线路复制', () => duplicate(true)).id = 'duplicateAll113'
  }
  if (rail) {
    const slots = [['', '自由放置']]
    for (const p of layers.filter((p) => p.kind === 'deck'))
      for (const side of [-1, 1]) {
        const clash = layers.some((r) => r !== v && r.dock === p.id && r.side === side)
        if (!clash)
          slots.push([
            p.id + ':' + side,
            (p.customName ? p.name : p.shape) +
              ' · ' +
              (side < 0 ? 'A 面' : 'B 面') +
              ' ' +
              ((side < 0 ? p.a : p.b) ? deckNo(side < 0 ? p.a : p.b) : p.name) +
              ' · ' +
              floor112(p.level),
          ])
      }
    control(panel, '贴附站台', deck ? v.dock + ':' + v.side : '', slots, (val) =>
      act(() => {
        const [id, side] = val.split(':')
        v.dock = id
        if (id) {
          v.side = +side
          followDeck(layers, v)
          state.floor = 'all'
        }
        if (!v.customName) v.name = id ? dockTitle(layers, v) + '线路' : '线路 ' + v.id.slice(1)
      }),
    )
    if (deck) label(panel, '跟随站台移动与旋转。拖离站台或按住 Option / Alt 拖动可分离。')
    else label(panel, '拖至同层空闲站台面可自动贴附，也可在此指定站台面。')
    field(
      'num',
      '服务线路',
      [['', '未分配'], ...links.map(({ l }) => [l.num, titleCN(l)])],
      () => (v.dest = ''),
    )
    field(
      'track',
      '股道类型',
      ['正线', '侧线', '到发线', '存车线', '通过线'].map((k) => [k, k]),
    )
    field('trackNo', '股道编号')
    field('dir', '行车方向', [
      ['right', '向右 →'],
      ['left', '向左 ←'],
      ['both', '双向 ↔'],
    ])
    const l = find(v.num)
    if (l) field('dest', '方向标注', [['', '跟随行车方向'], ...directions(l)])
  } else {
    field(
      'shape',
      '站台类型',
      ['岛式', '侧式', '单侧'].map((k) => [k, k]),
    )
    for (const [key, side] of [
      ['a', -1],
      ['b', 1],
    ]) {
      field(key, key.toUpperCase() + ' 面站台编号')
      const track = layers.find((p) => p.dock === v.id && p.side === side)
      if (track) button(panel, '编辑 ' + track.name + ' ↗', () => select(track.id))
    }
  }
  if (!attached) {
    field(
      'level',
      '楼层',
      Array.from({ length: 31 }, (_, i) => [15 - i, floor112(15 - i)]),
      () => (state.floor = 'all'),
    )
    field(
      'angle',
      '旋转',
      Array.from({ length: 8 }, (_, i) => [45 * i, 45 * i + '°']),
      () => (v.x = Math.min(580, Math.max(220, v.x))),
    )
    if (areas.length > 1)
      control(panel, '移至站场', state.area, names, (val) =>
        act(() => {
          const target = areas[+val],
            to = migrateArea(target),
            bundle = layers.filter((p) => p === v || p.dock === v.id)
          area.layers = layers.filter((p) => !bundle.includes(p))
          const id = 'y' + ++target.serial
          v.id = id
          for (const p of bundle) {
            if (p !== v) {
              p.id = 'y' + ++target.serial
              p.dock = id
            }
            to.push(p)
          }
          state.area = +val
          state.id = id
          state.floor = 'all'
        }),
      )
  }
  const tools = bar(panel)
  function shift(by) {
    act(() => {
      const i = layers.indexOf(v)
      layers.splice(i, 1)
      layers.splice(i + by, 0, v)
    })
  }
  button(tools, '上移一层', () => shift(1)).disabled = v === layers.at(-1)
  button(tools, '下移一层', () => shift(-1)).disabled = v === layers[0]
  const del = button(panel, rail ? '删除线路图层' : '删除站台', () =>
    act(() => {
      removeLayer(area, v)
      state.id = ''
    }),
  )
  del.id = 'deleteLayer112'
  del.className = 'danger112'
  if (!rail) label(panel, '删除站台后，已贴附的线路保留在原位。')
}
