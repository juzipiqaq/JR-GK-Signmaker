function inspectorTab(component) {
  $('partPanel').hidden = !component
  $('boardPanel').hidden = component
  $('partTab').setAttribute('aria-pressed', String(component))
  $('boardTab').setAttribute('aria-pressed', String(!component))
}
$('partTab').onclick = () => inspectorTab(true)
$('boardTab').onclick = () => inspectorTab(false)
const guide112 = [
  [
    '快速上手',
    [
      [
        '建立线路',
        '首页填写线路和中英文站名，点击「保存线路」。站号留空会按站序生成，手填的站号会随车站移动。',
      ],
      [
        '制作第一张导视',
        '在「本站」选择车站，再选择模板生成导视。点击牌面上的文字、图标或左侧图层，即可修改属性。',
      ],
      [
        '导出与备份',
        '导出 PNG 用于游戏内展示。点击「保存工程」下载可继续编辑的 JSON，换设备或更新版本前请先备份。',
      ],
    ],
  ],
  [
    '车站结构',
    [
      [
        '按楼层或叠层查看',
        '按楼层时各层分区显示，可单选楼层。叠层时各层共用坐标，高层压在低层上。被遮住的图层可从左侧选择。',
      ],
      [
        '吸附和复制',
        '线路靠近同层空闲站台面会吸附，按住 Option 或 Alt 可自由移动。选中站台按 ⌘ D 或 Ctrl D 复制，也可以选择连同线路复制。',
      ],
      ['按站场布置', '首次打开车站时会生成基础布局。可以删除所有图层从空白开始，也可以为其他区域新建站场。'],
      [
        '站台和线路分别编辑',
        '新建站台，设置站台名称和两侧编号。再新建线路，在属性中选择服务线路、正线或侧线、股道编号与方向。此操作不会新建首页的运营线路。',
      ],
      [
        '贴附或自由放置',
        '选择线路的「贴附站台」，指定空闲的 A 面或 B 面。站台移动时线路跟随，拖开线路即可分离。两侧分配给不同运营线路可表示同台换乘。',
      ],
      [
        '撤销与拆分',
        '在「站名与换乘关系」中拆分同名车站。车站页可撤销最近 40 步，离开后再进入会开始新的撤销记录。',
      ],
    ],
  ],
  [
    '画布排版',
    [
      [
        '七格牌面示例',
        '在「画布设置」选择七格。把图标固定为一格，出口选择「填满剩余空间」，它会占据其余六格。',
      ],
      [
        '长文字处理',
        '默认等比缩小。保持字高可选横向压缩，想保留字形可选择优先扩宽。安全线与背景预览不会导出。',
      ],
      ['调整图层', '点选图层可直接编辑细分隔线或留白。点击锁形图标防止误改。多选后可批量调整颜色和宽度。'],
    ],
  ],
  [
    '项目与导出',
    [
      ['整理项目', '在「项目」中按车站或线路建立文件夹，拖动画布调整分类，双击画布打开。'],
      [
        '将画布加入本站总览',
        '把已有画布纳入当前车站的动线预览与批量导出。画布的车站文件夹可能变化，牌面文字保持原样。',
      ],
      ['批量导出', '在总览选择车站并下载该站的全部导视。首页的线路批量导出则根据站序生成站名牌和站序图。'],
    ],
  ],
  [
    '快捷键',
    [
      ['撤销 / 重做', '⌘ Z|⌘ Shift Z'],
      ['删除所选图层', 'Delete|Backspace'],
      ['缩放 / 平移', '滚轮|空格拖动'],
      ['多选 / 连选', '⌘ 点击|Shift 点击'],
      ['全选 / 取消选择', '⌘ A|Esc'],
      ['复制 / 粘贴 / 剪切', '⌘ C|⌘ V|⌘ X'],
      ['制作副本', '⌘ D'],
      ['组合 / 解组', '⌘ G|⌘ Shift G'],
      ['锁定 / 解锁', '⌘ L'],
      ['画布复位', '⌘ 0'],
      ['保存工程', '⌘ S'],
    ],
  ],
]
function guideShow(i) {
  const tabs = $('guideTabs'),
    page = $('guidePage')
  tabs.replaceChildren()
  page.replaceChildren()
  guide112.forEach(([name], j) =>
    button(tabs, name, () => guideShow(j)).setAttribute('aria-pressed', String(i === j)),
  )
  const keyboard = i === guide112.length - 1
  if (keyboard) {
    const note = document.createElement('p')
    note.textContent = 'Windows 用 Ctrl 代替 ⌘。输入框内优先编辑文字。'
    page.append(note)
  }
  guide112[i][1].forEach(([name, body], j) => {
    const row = document.createElement('div'),
      title = document.createElement('strong')
    title.textContent = name
    row.append(title)
    if (keyboard) {
      row.className = 'shortcut112'
      for (const key of body.split('|')) {
        const cap = document.createElement('kbd')
        cap.textContent = key
        row.append(cap)
      }
    } else {
      row.className = 'step112'
      row.dataset.step = String(j + 1).padStart(2, '0')
      const desc = document.createElement('p')
      desc.textContent = body
      row.append(desc)
    }
    page.append(row)
  })
  page.scrollTop = 0
}
function openGuide112() {
  guideShow(!$('structure').hidden ? 1 : document.body.classList.contains('hub') ? 0 : 2)
  $('manual111').showModal()
}
$('help111').onclick = $('helpCanvas').onclick = $('yardHelp').onclick = openGuide112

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
    if (!$('structure').hidden && ['Backspace', 'Delete'].includes(e.key) && !e.target.matches('select')) {
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!e.repeat) $('deleteLayer112')?.click()
      return
    }
    if (!$('structure').hidden && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      const action = $('duplicateDeck113')
      if (action) {
        e.preventDefault()
        e.stopImmediatePropagation()
        if (!e.repeat) action.click()
      }
      return
    }
    if (e.key === '?') {
      e.preventDefault()
      openGuide112()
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
