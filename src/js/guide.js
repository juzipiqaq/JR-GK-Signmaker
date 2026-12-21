function inspectorTab(component) {
  $('partPanel').hidden = !component
  $('boardPanel').hidden = component
  $('partTab').setAttribute('aria-pressed', String(component))
  $('boardTab').setAttribute('aria-pressed', String(!component))
}
$('partTab').onclick = () => inspectorTab(true)
$('boardTab').onclick = () => inspectorTab(false)
$('help111').onclick = $('helpCanvas').onclick = () => $('manual111').showModal()
$('closeManual').onclick = () => $('manual111').close()
window.addEventListener(
  'keydown',
  (e) => {
    if ($('manual111').open) {
      e.stopImmediatePropagation()
      return
    }
    if (e.target.matches('input,textarea,[contenteditable=true]') || document.querySelector('dialog[open]'))
      return
    if (e.key === '?') {
      e.preventDefault()
      $('manual111').showModal()
      return
    }
    if (!$('structure').hidden && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      e.stopImmediatePropagation()
      $(e.shiftKey ? 'yardRedo' : 'yardUndo').click()
    }
  },
  true,
)
function layerButton(layers, v, i, ids) {
  const line = document.createElement('div')
  line.className = 'layer111'
  const entry = button(
    line,
    (v.hidden ? '◌ ' : '') + (v.group ? '▣ ' : '') + (i + 1) + ' · ' + (v.cn || names[v.t]),
    (e) => selectAt(i, e),
  )
  entry.className = ids.includes(i) ? 'picked' : ''
  const lock = button(line, '', () => change(() => (v.locked = !v.locked)))
  lock.title = v.locked ? '解锁图层' : '锁定图层'
  lock.setAttribute('aria-label', lock.title + ' ' + (i + 1))
  lock.setAttribute('aria-pressed', String(!!v.locked))
  lock.innerHTML =
    '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M12 15v2M8 10V6a4 4 0 0 1 8 0' +
    (v.locked ? 'v4' : '') +
    '"/></svg>'
  layers.append(line)
}
