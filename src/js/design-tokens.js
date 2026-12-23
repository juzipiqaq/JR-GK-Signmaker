const DESIGN = Object.freeze({
  height: 100,
  cn: 29,
  en: 21.75,
  baseCN: 46,
  baseEN: 71,
  number: 82,
  arrow: 64,
  band: 30,
  pad: 12,
  ring: 0.8,
  wallCN: 9,
  wallEN: 6.75,
})
const BAND = DESIGN.band
const fills = Object.freeze({ white: '#ffffff', yellow: '#ffda00', gray: '#30363b', green: '#16834c' })
function contrast(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : 'white'
}
function textInk(item, fallback, background) {
  if (item.textMode === 'white') return '#ffffff'
  if (item.textMode === 'black') return '#000000'
  if (item.textMode === 'custom' && /^#[a-f0-9]{6}$/i.test(item.textColor)) return item.textColor
  if (item.textMode === 'contrast' && background) return contrast(background)
  return fallback
}
function fitLabel(c, s, x, y, max, mode) {
  if (!s || max <= 0) return
  const measured = c.measureText(String(s)).width
  if (mode === 'compress' || measured <= max) return c.fillText(s, x, y, max)
  const ratio = max / measured
  c.save()
  c.translate(x, y)
  c.scale(ratio, ratio)
  c.fillText(s, 0, 0, measured + 0.01)
  c.restore()
}
function componentUnits(o, unit) {
  if (o.hidden) return 0
  if (o.sizeMode === 'fixed') return Math.min(32, Math.max(0.01, +o.cells || 1)) * unit
  if (o.t === 7 && o.span) return +o.span
  if (o.fit === 'expand' && [2, 3, 5, 10, 13, 17].includes(o.t)) {
    const text = Math.max(measure(o.cn || '', 29), measure(o.en || '', DESIGN.en))
    return Math.max(width(o), text + (o.t === 10 ? 220 : o.t === 17 ? 200 : 24))
  }
  return width(o)
}
function fillItem(o) {
  if (o.hidden) return false
  if (o.sizeMode) return o.sizeMode === 'fill'
  return o.stretch || [3, 9, 10].includes(o.t)
}
