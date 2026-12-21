function ui(){if(!selectedItems.has(d.a[sel])){selectedItems.clear();anchor=sel}pageList();$('pageName').value=d.label;
$('zh').value=d.zh||'Source Han Sans SC';$('en').value=d.en||'Frutiger'
$('current').replaceChildren();options($('current'),d.network.map(l=>[l.num,titleCN(l)]));$('current').value=d.active

let o=d.a[sel],f=$('fields');f.replaceChildren();$('ops').style.display=o?'flex':'none'
$('packing').value=d.packing||'center';$('widths').value=d.w;$('heightSel').value=d.h;$('res').value=d.r
$('status').textContent=o?'已选择　'+(o.yellow?'出口箭头':o.part?names[18+partNames.indexOf(o.part)]:names[o.t])+'　/　'+(sel+1):'拖入组件，自动对齐'
function field(label,key,choices){
let l=document.createElement('label'),b=document.createElement(choices?'select':key==='stops'?'textarea':'input');l.textContent=label;b.setAttribute('aria-label',label);f.append(l,b)
if(choices)options(b,choices);else b.maxLength=key==='num'?4:key==='stops'?800:64
b.value=o[key]??'';b.onfocus=record;b.oninput=()=>{if(d.keep===false){d.keep=true;pageList()}if(key==='bg'||key==='dark')delete o.paint;o[key]=key==='dir'?+b.value:['compact','yellow','inside','numbered','dark','reverse','leftward'].includes(key)?b.value==='true':b.value;draw()}
if(key==='station')b.onchange=pageList
if(key==='num')b.onchange=()=>{o.num=o.num.trim()||'2';ui()}
if(key==='end')b.onchange=()=>{
 const line=find(o.num)
 if(o.end==='custom'){o.cn=o.manualCN??o.cn;o.en=o.manualEN??o.en}
 else if(line)platformText(o,line)
 ui()
}
if(['cn','en'].includes(key)&&([2,10].includes(o.t)||o.wayfinding))b.oninput=()=>{
 o[key]=b.value;o.end='custom';o.manualCN=o.cn;o.manualEN=o.en;d.keep=true
 if(directionPick)directionPick.value='custom'
 pageList();draw()
}
if(key==='fillLine')b.onchange=()=>{o.fillColor=d.colors[o.fillLine];ui()}
if(key==='exitMode'||key==='bg'&&o.t===7)b.onchange=()=>ui()
if(key==='dock')b.onchange=()=>{
 if(o.dock==='left'){
  d.a.splice(sel,1);d.a.unshift(o);sel=0
 }else if(o.dock==='right'){
  d.a.splice(sel,1);d.a.push(o);sel=d.a.length-1
 }
 ui()
}

if(key==='lanes')b.onchange=()=>ui()
if(key==='numbered')b.onchange=()=>{if(o.t===9){o.code=o.code||'1';ui();return}if(o.numbered){o.old=[o.cn,o.en];o.cn='出口';o.en='Exit';o.code=o.code||'1'}else [o.cn,o.en]=o.old||['东口','East Exit'];ui()}
if(key==='inside')b.onchange=()=>{if(['East Exit','East Entrance'].includes(o.en))o.en=o.inside?'East Exit':'East Entrance';ui()}
}
let directionPick
if(!o)f.innerHTML='<p>从左侧拖入组件，或选择牌面上的内容。</p>'
else if(o.t===21)wallControls(f,o)
else if(o.t===0){o.turn=o.turn||'';field('箭头类型','turn',[['','直行'],['left','圆弧左掉头'],['right','圆弧右掉头']]);field('箭头方向','dir',Array.from('↑↗→↘↓↙←↖').map((s,i)=>[i,s]));o.yellow=!!o.yellow;field('背景','yellow',[[false,'普通 · 白'],[true,'出口 · 黄']])}
else {
let linked=o.detached?null:find(o.num)
if((linkTypes.includes(o.t)||o.wayfinding)&&o.part!=='exit'){
let b=document.createElement('select');b.setAttribute('aria-label','关联线路');options(b,[...(!linked?[['','首页添加或选择线路']]:[]),...d.network.map(v=>[v.num,titleCN(v)+' · '+v.list.length+' 站'])]);b.value=linked?o.num:''
b.onchange=()=>{if(b.value)change(()=>{d.active=b.value;sync(o,active())})};f.append(b)
if(linked&&localTypes.includes(o.t)&&linked.list.length){let pick=document.createElement('select');pick.setAttribute('aria-label','本站');options(pick,linked.list.map(([n,e],i)=>[i,(i+1)+' · '+n+' / '+e]));pick.value=o.at??linked.at;pick.onchange=()=>change(()=>{linked.at=+pick.value;sync(o,linked)});f.append(pick)}
}
if(o.t===7){o.bg=o.bg||'white';o.span=o.span||'40';field('留白底色','bg',[['white','白色'],['yellow','出口黄'],['gray','JR 深灰'],['green','入口绿'],['line','线路色']]);if(o.bg==='line'){if(!find(o.fillLine)&&!o.fillColor)o.fillLine=active()?.num||'';field('取色线路','fillLine',d.network.length?d.network.map(l=>[l.num,titleCN(l)]):[['','请先在首页创建线路']])}field('宽度 · 相对牌高','span',[10,20,30,40,50,75,100,150,200].map(n=>[n,n+'%']))}
if(o.t===16)field('站台号 · 如 1·2','track')
if(o.t===17){
 o.bg=o.bg||'white';field('标牌底色','bg',[['white','白色'],['gray','JR 深灰']])
 if(!o.part||o.part==='circle')field('圆标线路名','compact',[[false,'显示'],[true,'隐藏']])
 if(!o.part)button(f,'拆分为独立组件',()=>change(()=>{
  const lines=[linked,...d.network.filter(l=>l!==linked&&l.list.some(row=>o.sid?row[4]===o.sid:row[0]===o.cn))].filter(Boolean)
  const circles=lines.length?lines.map(l=>{
   const item={...o,part:'circle'};sync(item,l,l===linked?o.at:l.list.findIndex(row=>o.sid?row[4]===o.sid:row[0]===o.cn));return item
  }):[{...o,part:'circle'}]
  d.a.splice(sel,1,...circles,{...o,part:'name'},{...o,part:'exit',num:''})
 }))
 if(!o.part||o.part==='exit'){
 field('出入口形式','exitMode',[['number','编号'],['text','文字']])
 if(o.exitMode==='text'){field('出入口名称','exitText');field('英文名称','exitEn')}else field('出入口号','exitCode')
 }
 if(!linked&&o.part!=='exit'){field('站名','cn');field('英文站名','en')}
}
if(o.t===6){o.bg=o.bg||'white';field('分隔线样式','bg',[['white','白底灰线'],['gray','深灰底白线']])}
if([1,2,5].includes(o.t)){o.bg=o.bg||'white';field('组件底色','bg',[['white','白色'],['gray','JR 深灰'],['yellow','出口黄'],['green','入口绿']])}
if(o.t===9){o.dir=o.dir??0;field('箭头方向','dir',Array.from('↑↗→↘↓↙←↖').map((v,i)=>[i,v]));if(+o.lanes===1){field('左侧站名','station');field('站名英文','stationEn')}
o.numbered=!!o.numbered;field('出入口类型','numbered',[[false,'方位 · 东口 / 西口'],[true,'编号 · 1 / A2']]);if(o.numbered)field('出入口编号','code')}
if(o.t===13){field('改札名称','cn');field('English','en');field('底色','bg',[['white','白色'],['yellow','黄色'],['gray','深灰']])}
if(o.t===14){field('设施','icon',artData.map(([title],i)=>[i,title]));o.bg=o.bg||'white';field('底色','bg',[['white','白色'],['yellow','黄色'],['gray','深灰'],['green','绿色']])}
if(o.t===11){field('站号字母 · 默认用线路缩写','prefix');field('本站读音 · 可选','reading');if(!o.square){field('前一序号站读音 · 可选','prevRead');field('后一序号站读音 · 可选','nextRead')}}
if(o.t===1)field('线路标识对齐','side',[['auto','随位置镜像'],['left','左对齐'],['right','右对齐']])
if((o.t===3||o.t===4)&&!o.wayfinding){o.t=3;o.numbered=!!o.numbered;field('黄底出口类型','numbered',[[false,'方向出口 / 改札'],[true,'编号出口']]);if(o.numbered)field('出口编号 · 如 A2','code')}
if(o.t===9){field('观看位置','inside',[[false,'闸外 · 绿色'],[true,'闸内 · 黄色']]);field('通道数','lanes',[[1,'整牌'],[2,'双通道'],[3,'三通道'],[4,'四通道']])}
if([2,10].includes(o.t)||o.wayfinding){
 if(linked?.list.length){
  o.end=o.end||'custom'
  const opts=[...directions(linked),['custom','手动输入']]
  if(!opts.some(([v])=>v===o.end))o.end='custom'
  field('方向预设','end',opts);directionPick=f.children[f.children.length-1]
 }
 if(o.t===10){
  field('站台号','track');field('站台号位置','side',[['left','左'],['right','右']])
  if(!o.hall)field('底色','dark',[[false,'线路色'],[true,'JR 深灰']])
 }
 field('方向文字','cn');field('方向英文','en')
}
if(!linked&&o.t===11){field('站序号','code');field('上一站','before');field('下一站','after')}
if(o.t===12){if(!linked){field('站名顺序 · 逗号分隔，最多 100 站','stops');field('本站是第几站','current')}}
if([11,12].includes(o.t)&&!o.square){
o.reverse=!!o.reverse;o.leftward=o.leftward??(o.t===11&&o.reverse)
field('运行顺序','reverse',[[false,'顺行 · 首站至末站'],[true,'逆行 · 末站至首站']])
field('箭头方向','leftward',o.vertical?[[false,'向下 ↓'],[true,'向上 ↑']]:[[false,'向右 →'],[true,'向左 ←']])
}
if([3,5].includes(o.t)&&!o.wayfinding||o.t===9&&!o.numbered||o.t===11&&!linked){field(o.t===9?'出入口名称':'中文 / 日文','cn');field(o.t===9?'出入口英文':'English','en')}
if([2,3,5,13].includes(o.t)&&!o.numbered){o.align=o.align||'left';field('对齐方式','align',[['left','左对齐'],['center','居中'],['right','右对齐']])}
}
if(o&&tall(d)){field('最小高度','rows',Array.from({length:30},(_,i)=>[i+2,(i+2)+' 格']))}
if(o&&!tall(d)){o.dock=o.dock||'flow';field('组件贴边','dock',[['flow','随画布排列'],['left','移到最左端'],['right','移到最右端']])}
let p=document.createElement('p');p.textContent=o?(o.part?names[18+partNames.indexOf(o.part)]:names[o.t])+' · 宽度及间距自动计算':'';f.append(p);clipStatus();studioPanel();draw()
}
options($('widths'),[[0,'自动适配'],...Array.from({length:32},(_,i)=>[i+1,i+1+' 格'])])
options($('heightSel'),[50,60,65,70,75,80,90,100].map(x=>[x,x+'%']))
for(let [id,k] of [['widths','w'],['heightSel','h'],['res','r']])$(id).onchange=e=>change(()=>d[k]=+e.target.value)
$('packing').onchange=e=>change(()=>{d.packing=e.target.value;d.a.forEach(o=>delete o.dock)})
$('grid').onchange=draw
$('undo').onclick=()=>travel(historyList,future);$('redo').onclick=()=>travel(future,historyList)
function move(j){const ids=indices();shiftSet(j<sel?ids[0]-1:ids.at(-1)+2)}
$('prev').onclick=()=>move(sel-1);$('next').onclick=()=>move(sel+1)
// Selection lives only in the editor. The clipboard survives canvas switches.
