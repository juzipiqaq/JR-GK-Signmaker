const releases=[
 {version:'V1.0.0',date:'2026-12-16',headline:'首个正式版 · 支持整条线路批量导出',items:[
 '批量导出站名牌A、站名牌B和站序图。可选车站、运行方向和精度，按类型保存到指定文件夹或下载 ZIP。',
 '管理编号线路和命名线路，拖动调整站序。选择本站后，自动填写中英文站名、相邻站和换乘站号。',
 '用站厅、闸机和站台模板制作导视。拖入箭头和设施图标即可自动对齐，线路色和字体在首页统一设置。',
 '在同一工程中保存多张画布。支持导出透明 PNG、添加文件名备注和保存 JSON 工程。'
 ]},
 {version:'V1.0.1',date:'2026-12-16',headline:'站序列表完整展开',items:[
 '将「本站」、模板选择、生成导视和批量导出移到编辑线路区顶部，避免遮挡车站。',
 '取消站序列表的独立滚动条，所有车站随首页自然展开。拖动站点靠近页面上下边缘时，页面自动滚动。'
 ]},
 {version:'V1.0.2',date:'2026-12-16',headline:'全新外观模式 · 一键反转站序',items:[
 '产品更名为「导视工坊」，网页标题、应用名称及新导出的工程和批量文件采用新名称。',
 '右上角新增白昼模式、暗夜模式和跟随系统三种外观选项；自动记住选择，主题仅影响编辑器界面，不改变导出的导视图片。',
 '新增反转站序按钮，一键将首末站和全部中间站反向排列，保留当前本站；累计分钟可换算时自动以新首站为零。',
 '移除内置示例线路及原有示例站名，新用户从空白线路库开始；保留现有浏览器保存数据与 JSON 工程兼容性。'
 ]},
 {version:'V1.1.0',local:true,date:'2026-12-16',headline:'项目文件夹与画布自动归类（本地草稿）',items:[
 '在画布左上角新建线路、车站或自定义文件夹。自动归类优先匹配本站，再匹配线路。',
 '拖动画布至文件夹标题即可手动固定位置，也可以选择「恢复自动归类」。文件夹随工程一起保存。',
 '导入旧版站台画布时保留原本站序号，避免按线路当前站误归类。',
 '更新概要与历史记录移至线路首页底部。'
 ]},
 {version:'V1.0.3',date:'2026-12-16',headline:'站厅、站台与车站标牌',items:[
 '画布左上角支持项目文件夹，手动归类优先于车站和线路。更新记录移至首页底部。',
 '调整乘车、降车动线及模板命名，新增多线路站厅指引、站厅站台指引 A 和车站标牌 A。车站标牌按中文站名匹配换乘线路。',
 '统一深灰底、白色图标和线路色带。优化站台方向间距、常规体进出站口和组件缩略图。',
 '新增线路与目的地预设、手动方向、组件贴边、底色及线路色留白。站序图移除顶部两侧方向和站台号。',
 '新画布按模板复用空缺编号，现有名称保持不变。'
 ]},
 {version:'V1.0.4',date:'2026-12-16',headline:'项目整理、跨画布复制与车站标牌 B',items:[
 '按旧名称和线路资料首次归类，支持搜索、折叠和拖动调整。新建空白导视置顶。',
 'Shift 连选，Ctrl 或 ⌘ 点选多个组件。复制后可切换画布粘贴。',
 '新增三格宽、70% 高的车站标牌 B，支持拆分圆形线路图标、站名与出口，缩小出口号码。',
 '调整站台出站与换乘模板，统一线路与方向的双语字号和基线。合并历史更新，简化首页与画布导航。'
 ]},
 {version:'V1.0.4',date:'2026-12-16',headline:'项目管理、墙面指引与纵向站序图',items:[
 '项目管理独立成页。画布按文件夹切换，组件库与设施图标随侧栏宽度排列。',
 '新增墙面指引出口 A、出口 B 和线路 A，支持多组方向与双语内容。',
 '横向站序图从三格起自动加宽，新增同风格的纵向站序图。',
 '导出自动识别出入口编号或名称，备注位于文件尺寸之前。'
 ]},
 {version:'V1.0.5',date:'2026-12-16',headline:'车站动线总览与整站导出',items:[
 '新增总览，按站查看乘车和降车动线，可重命名、归类、调整位置、打包导出已有画布。',
 '项目列表完整展开，支持双击打开和多选删除。首页增加备份与重置。',
 '墙面牌默认三格高，窄牌居中半格，线路下方显示各自方向。纵向站序图采用实心三角箭头。',
 '站序支持未完工状态，运行方向默认取已开通端点。新增 JR 线路参考色、组件分组与字体回退说明。'
 ]},
 {version:'V1.0.5',date:'2026-12-16',headline:'车站总览、整站导出与首页布局优化',items:[
 '线路列表完整展开，拖动排序时随首页滚动。全局字体独立显示在线路区和更新概要之间。',
 '首页、项目与总览的操作按钮按文字宽度排列。'
 ]},
 {version:'V1.1.0',date:'2026-12-21',headline:'车站结构、环线和画布精细排版',items:[
 '新增车站 ID、全局站名管理、分层站台示意图和环线试验功能。',
 '独立设置组件格宽、剩余空间填充及文字压缩方式。统一墙面字号，修正未完工站后的箭头。',
 '新增安全线和透明区域底色预览，不影响 PNG 导出。',
 '新增图层、多选配色、组合与锁定、画布副本、平移及总览缩放。红色状态提醒备份。'
 ]},
 {version:'V1.1.1',date:'2026-12-21',headline:'多站场、站台面编号与结构撤销',items:[
 '支持同站多站场、同线多站台和独立站台面，可分别选择线路、编号、正侧线与方向。',
 '车站结构支持撤销与重做，首页可设置线路内车站编号，留空自动编号。',
 '重新分组画布设置与组件属性，图层增加锁形按钮。新增操作指南与总览归属说明。'
 ]}
]
function showChanges(){
 const latest=releases[releases.length-1]
 document.title='导视工坊 '+latest.version
 $('appVersion').textContent=latest.version
 $('changes').replaceChildren()
 const history=document.createElement('details'),heading=document.createElement('summary')
 heading.textContent='历史更新';history.append(heading)
 for(const release of [...releases].reverse().filter(r=>!r.local)){
  if(releases.findLast(r=>!r.local&&r.version===release.version)!==release)continue
  let block=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('ul')
  block.open=release===latest
  summary.textContent=block.open?'更新概要':''
  for(const [tag,cls,value] of [['span','releaseBadge',release.version],['time','',release.date],['span','headline',release.headline]]){
   let part=document.createElement(tag);part.className=cls;part.textContent=value;summary.append(part)
  }
  for(const item of releases.filter(r=>!r.local&&r.version===release.version).reverse().flatMap(r=>r.items)){let li=document.createElement('li');li.textContent=item;list.append(li)}
  block.append(summary,list);(block.open?$('changes'):history).append(block)
 }
 $('changes').append(history)
}
showChanges()
