let brush = null,
  spaceDown = false,
  pan = null,
  lastSnapshot = '',
  unbacked = false
function updateSave() {
  const tag = $('saved110')
  tag.textContent = dirty ? '线路未保存' : unbacked ? '已编辑 · 本机缓存' : '已缓存'
  tag.classList.toggle('changed', dirty || unbacked)
}
function storeProject() {
  try {
    const raw = JSON.stringify(d)
    if (raw !== lastSnapshot) {
      if (lastSnapshot) unbacked = true
      localStorage.setItem(key, raw)
      lastSnapshot = raw
      localStorage.setItem('gk.backupPending', String(unbacked))
    }
    updateSave()
  } catch {
    $('saved110').textContent = '缓存失败，请立即备份'
    $('saved110').classList.add('changed')
  }
}
try {
  unbacked = localStorage.getItem('gk.backupPending') === 'true'
} catch {}
$('home').oninput = () => queueMicrotask(updateSave)
function control(box, title, value, choices, apply, type = 'text') {
  const label = document.createElement('label'),
    input = document.createElement(choices ? 'select' : 'input')
  label.textContent = title
  input.setAttribute('aria-label', title)
  if (choices) options(input, choices)
  else input.type = type
  input.value = value
  input.onchange = () => apply(input.value)
  box.append(label, input)
  return input
}
function bar(box) {
  const row = document.createElement('div')
  row.className = 'toolrow'
  box.append(row)
  return row
}
function groupPick() {
  const groups = new Set(
    indices()
      .map((i) => d.a[i].group)
      .filter(Boolean),
  )
  for (const o of d.a) if (groups.has(o.group)) selectedItems.add(o)
}
function shiftSet(at, ids = indices()) {
  if (!ids.length || ids.some((i) => d.a[i].locked)) return
  const items = ids.map((i) => d.a[i]),
    focus = d.a[sel]
  change(() => {
    d.a = d.a.filter((_, i) => !ids.includes(i))
    d.a.splice(Math.max(0, at - ids.filter((i) => i < at).length), 0, ...items)
    sel = d.a.indexOf(focus)
    anchor = sel
    selectedItems = new Set(items)
  })
}
function clonePage() {
  initPages()
  const item = capture(),
    uid = d.uid
  item.uid = ++d.serial
  item.label = item.label.slice(0, 50) + ' 副本 ' + item.uid
  d.saved.push(item)
  d.keep = true
  d.folderPins[item.uid] = placement(d).id
  if (d.flowSlots?.[uid]) d.flowSlots[item.uid] = clone(d.flowSlots[uid])
  choosePage(item.uid)
}
function studioPanel() {
  const box = $('tools110'),
    layers = $('layers110'),
    ids = indices(),
    o = d.a[sel]
  box.replaceChildren()
  layers.replaceChildren()
  button(layers, '复制整张画布', clonePage)
  d.a.forEach((v,i)=>layerButton(layers,v,i,ids))
  const list = ids.map((i) => d.a[i]),
    locked = list.some((v) => v.locked)
  $('fields').hidden = locked
  $('remove').disabled = locked
  if (!o) return
  const apply = (fn) => {
    if (!locked) change(() => list.forEach(fn))
  }
  const row = bar(box)
  button(row, locked ? '解锁' : '锁定', () => change(() => list.forEach((v) => (v.locked = !locked))))
  if (locked) return
  if (tall(d)) {
    control(
      box,
      '文字适配',
      o.fit || 'shrink',
      [
        ['shrink', '等比缩小'],
        ['compress', '允许横向压缩'],
      ],
      (m) => apply((v) => (v.fit = m)),
    )
    return
  }
  button(row, o.hidden ? '显示' : '隐藏', () => {
    const h = !o.hidden
    apply((v) => (v.hidden = h))
  })
  if (ids.length > 1)
    button(row, o.group ? '解组' : '组合', () => {
      const id = o.group ? null : Date.now()
      apply((v) => (v.group = id))
    })
  control(
    box,
    '组件宽度 · 已选 ' + ids.length + ' 项',
    o.sizeMode || 'default',
    [
      ['default', '模板默认'],
      ['natural', '内容宽度'],
      ['fill', '填满剩余空间'],
      ['fixed', '指定格数'],
    ],
    (mode) =>
      apply((v) => {
        if (mode === 'default') delete v.sizeMode
        else v.sizeMode = mode
        if (mode === 'fixed') v.cells = v.cells || 1
      }),
  )
  if (o.sizeMode === 'fixed') {
    const input = control(
      box,
      '格数 · 支持小数',
      o.cells,
      null,
      (s) => apply((v) => (v.cells = Math.min(32, Math.max(0.01, +s || 1)))),
      'number',
    )
    input.step = '.01'
    input.min = '.01'
    input.max = 32
  }
  if (o.t === 7)
    control(
      box,
      '自定义留白 · 牌高 %',
      o.span || 40,
      null,
      (s) =>
        apply((v) => {
          if (v.t === 7) {
            v.span = Math.max(1, Math.min(1000, +s || 1))
            v.sizeMode = 'natural'
          }
        }),
      'number',
    )
  control(
    box,
    '文字适配',
    o.fit || 'shrink',
    [
      ['shrink', '等比缩小'],
      ['compress', '允许横向压缩'],
      ['expand', '优先扩宽'],
    ],
    (m) => apply((v) => (v.fit = m)),
  )
  const texts = list.filter(v=>[1,2,3,4,5,9,10,13,16].includes(v.t))
  if(texts.length){
    const current=texts[0], mixed=texts.some(v=>(v.textMode||'default')!==(current.textMode||'default'))
    const modes=[['default','模板默认'],['white','白色'],['black','黑色'],['contrast','自动对比'],['custom','自定义']]
    const select=control(box,'文字颜色',mixed?'mixed':current.textMode||'default',
      mixed?[['mixed','多种颜色'],...modes]:modes,
      value=>{if(value!=='mixed')change(()=>texts.forEach(v=>{v.textMode=value;if(value==='custom')v.textColor||='#ffffff'}))})
    if(!mixed&&current.textMode==='custom'){
      const color=control(box,'自定义文字颜色',current.textColor||'#ffffff',null,()=>{},'color')
      let editing=false
      color.oninput=()=>{if(!editing){record();editing=true}d.keep=true;for(const v of texts)v.textColor=color.value;draw()}
      color.onchange=()=>{color.oninput();editing=false}
    }
    if(texts.some(v=>v.t===10)){
      const hint=document.createElement('small')
      hint.textContent='站台方向默认白字。浅色线路可选择黑色或自动对比。'
      box.append(hint)
    }
  }
  control(box, '统一底色', o.paint || '#ffffff', null, (c) => apply((v) => (v.paint = c)), 'color')
  const styles = bar(box)
  button(styles, '还原底色', () => apply((v) => delete v.paint))
  button(styles, '取样', () => {
    brush = {}
    for (const k of ['paint', 'fit', 'align', 'bg', 'dark', 'textMode', 'textColor']) brush[k] = o[k]
    studioPanel()
  })
  if (brush) button(styles, '套用格式', () => apply((v) => Object.assign(v, brush)))
}
$('ovZoom').onchange = (e) => ($('journey').style.zoom = +e.target.value / 100)
const stage110 = $('stage')
window.addEventListener('keydown', (e) => {
  if (e.target.matches('input,textarea,select,[contenteditable=true]')) return
  const mod = e.metaKey || e.ctrlKey,
    k = e.key.toLowerCase()
  if (mod && k === 's') {
    e.preventDefault()
    $('save').onclick()
    return
  }
  if (document.body.classList.contains('hub')) return
  if (e.code === 'Space') {
    e.preventDefault()
    spaceDown = true
    stage110.classList.add('grab')
    return
  }
  if (k === 'escape') {
    selectedItems.clear()
    sel = -1
    ui()
  }
  if (!mod) return
  if (k === '0') {
    e.preventDefault()
    scale(1)
  }
  if (tall(d) || !d.a.length) return
  if (k === 'a') {
    e.preventDefault()
    selectedItems = new Set(d.a)
    sel = 0
    ui()
  }
  if (k === 'x') {
    e.preventDefault()
    $('copy').onclick()
    $('remove').onclick()
  }
  if (['g', 'l'].includes(k) && sel >= 0) {
    e.preventDefault()
    const items = indices().map((i) => d.a[i]),
      val = k === 'l' ? !items.some((v) => v.locked) : e.shiftKey ? null : Date.now()
    change(() => items.forEach((v) => (v[k === 'l' ? 'locked' : 'group'] = val)))
  }
})
function releasePan() {
  spaceDown = false
  pan = null
  stage110.classList.remove('grab')
}
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') releasePan()
})
window.addEventListener('blur', releasePan)
stage110.addEventListener(
  'pointerdown',
  (e) => {
    if (!spaceDown && e.button !== 1) return
    e.preventDefault()
    e.stopPropagation()
    stage110.setPointerCapture(e.pointerId)
    pan = [e.clientX + stage110.scrollLeft, e.clientY + stage110.scrollTop]
  },
  true,
)
stage110.onpointermove = (e) => {
  if (pan) {
    stage110.scrollLeft = pan[0] - e.clientX
    stage110.scrollTop = pan[1] - e.clientY
  }
}
stage110.onlostpointercapture = () => (pan = null)
$('hits').oncontextmenu = (e) => {
  if (e.ctrlKey || tall(d)) return
  e.preventDefault()
  const i = Array.from($('hits').children).indexOf(e.target)
  if (i >= 0 && !indices().includes(i)) selectAt(i, {})
  const popup = document.createElement('div')
  popup.className = 'quick110'
  popup.style.left = Math.min(innerWidth - 148, e.clientX) + 'px'
  popup.style.top = Math.min(innerHeight - 200, e.clientY) + 'px'
  for (const [n, id] of [
    ['复制', 'copy'],
    ['粘贴', 'paste'],
    ['副本', 'duplicate'],
    ['删除', 'remove'],
  ])
    button(popup, n, () => $(id).click())
  document.body.append(popup)
  window.addEventListener('click', () => popup.remove(), { once: true })
}
