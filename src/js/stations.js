function grabStation(e,from,row,isLine=false){
if(e.button!==0||!e.isPrimary)return
e.preventDefault()
let handle=e.currentTarget,box=$(isLine?'lineList':'rows'),all=Array.from(box.children),bounds=row.getBoundingClientRect(),dy=e.clientY-bounds.top,mouse=e.clientY
let ghost=document.createElement('div'),badge=document.createElement('strong'),label=document.createElement('span')
ghost.className='rowGhost';label.textContent=isLine?titleCN(d.network[from]):draft.list[from].slice(0,3).join('　');ghost.append(badge,label)
Object.assign(ghost.style,{left:bounds.left+'px',width:bounds.width+'px',height:bounds.height+'px'})
document.body.append(ghost);row.classList.add('moving')
let target=from,raf=0,closed=false
function update(){
let b=box.getBoundingClientRect(),top=Math.max(b.top,Math.min(mouse-dy,b.bottom-bounds.height))
ghost.style.top=top+'px'
let y=top+bounds.height/2
target=all.reduce((sum,r,i)=>sum+Number(i!==from&&r.getBoundingClientRect().top+bounds.height/2<y),0)
badge.textContent=String(target+1).padStart(2,'0')
all.forEach((r,i)=>{r.classList.toggle('above',i===target&&target<from);r.classList.toggle('below',i===target&&target>from)})
}
function scroll(){
if(closed)return
let scroller=$('home'),b=scroller.getBoundingClientRect(),v=mouse<b.top+36?-10:mouse>b.bottom-36?10:0
if(v){scroller.scrollTop+=v;update()}raf=requestAnimationFrame(scroll)
}
function end(commit){
if(closed)return;closed=true;cancelAnimationFrame(raf);ghost.remove()
all.forEach(r=>r.classList.remove('above','below','moving'))
handle.onpointermove=handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=null
window.removeEventListener('keydown',escape)
if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId)
if(commit)(isLine?orderLine:reorder)(from,target)
}
function escape(ev){if(ev.key==='Escape')end(false)}
window.addEventListener('keydown',escape)
handle.setPointerCapture(e.pointerId)
handle.onpointermove=ev=>{mouse=ev.clientY;update()}
handle.onpointerup=ev=>{mouse=ev.clientY;update();end(true)}
handle.onpointercancel=handle.onlostpointercapture=()=>end(false)
update();scroll()
}
function rows(){
$('reverseStations').disabled=draft.list.length<2
let box=$('rows');box.replaceChildren()
draft.list.forEach((pair,i)=>{
let row=document.createElement('div'),n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');let grip=button(row,'⠿',()=>{});grip.className='handle';grip.title='按住拖动排序 · 键盘上下键也可移动';grip.onpointerdown=e=>grabStation(e,i,row)
grip.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();let j=i+(e.key==='ArrowUp'?-1:1);reorder(i,j);box.children[j]?.firstChild.focus()}}
row.append(n)
const id=document.createElement('input')
id.value=pair[5]||'';id.placeholder=n.textContent;id.maxLength=6;id.setAttribute('aria-label',n.textContent+' 站号')
id.oninput=()=>{pair[5]=id.value.trim();dirty=true;stationOptions()};row.append(id)
for(let j=0;j<3;j++){let a=document.createElement('input');a.value=pair[j]||'';if(j===2){a.type='number';a.min=0}a.placeholder=['中文','English','选填'][j];a.maxLength=70;a.oninput=()=>{pair[j]=a.value;dirty=true;stationOptions()};row.append(a)}
let pending=document.createElement('input');pending.type='checkbox';pending.checked=unfinished(pair);pending.setAttribute('aria-label',n.textContent+' 未完工')
pending.onchange=()=>{pair[3]=pending.checked?'pending':'';dirty=true};row.append(pending)
button(row,'×',()=>{let a=draft.list,selected=a[draft.at];a.splice(i,1);draft.at=Math.max(0,a.indexOf(selected));dirty=true;rows()});box.append(row)
});stationOptions()
}
function tint(v){
$('hexRead').textContent=v.toUpperCase();$('tint').value=v;$('hex').value=v.toUpperCase();dirty=true
let b=$('choose');b.style.setProperty('--swatch',v)
let source=[city,...Object.keys(palette)].find(k=>palette[k]?.some(a=>a[1].toUpperCase()===v.toUpperCase()))
b.textContent=source?source+' · '+palette[source].find(a=>a[1].toUpperCase()===v.toUpperCase())[0]:'自定义'
}
options($('cityPick'),[...Object.keys(palette),'自定义'].map(x=>[x,x]))
function swatches(){
let box=$('chips');box.replaceChildren();$('cityPick').value=city;$('hex').hidden=city!=='自定义'
for(let [title,value] of palette[city]||[]){let b=button(box,title,()=>{tint(value);$('palette').hidden=true});b.title=value;b.style.setProperty('--swatch',value)}
}
$('cityPick').onchange=e=>{city=e.target.value;swatches();if(city==='自定义')$('hex').select()}

$('deleteLine').onclick=()=>{
let l=find(original);if(!l)return
if(!confirm('删除 '+titleCN(l)+' 及其 '+l.list.length+' 个车站？当前画布保留原有标牌，后续不再与该线路联动。'))return
d.network=d.network.filter(v=>v!==l)
for(const item of allItems())if(item.fillLine===l.num){item.fillColor=d.colors[l.num];item.fillLine=''}
for(let o of allItems())if(o.num===l.num){o.frozen=d.colors[l.num];o.detached=true}
for(const model of Object.values(d.structures||{})){
 delete model[l.num]
 for(const a of Object.values(model))if(a.partner===l.num){delete a.partner;a.type='岛式'}
}
updateYardLines(l.num,'');delete d.colors[l.num];d.active=d.network[0]?.num||'';historyList=[];future=[];persist();editLine(d.active)
}
function editLine(n){$('deleteLine').disabled=!find(n);
stationIndex();$('loop110').checked=!!find(n)?.loop;original=n;draft=clone(find(n)||{num:'',list:[['','']],at:0});if(n)d.active=n
$('lineKind').value=draft.cn?'name':'number';$('lineCn').value=draft.cn||'';$('lineEn').value=draft.en||'';$('abbr').value=draft.abbr||'';namedUI();$('no').value=draft.cn?'':draft.num;$('lineTitle').textContent=n?'编辑线路':'新建线路';tint(d.colors[n]||'#0075bf');dirty=false
$('msg').textContent=n?'累计分选填，从首站的 0 分钟起算。同名站自动标注换乘。':'从空白线路开始：填写编号、线路色和车站中英文名，再保存线路。';$('msg').className=''
$('palette').hidden=true;lineList();rows()
}
$('stationPick').onchange=()=>{draft.at=+$('stationPick').value;dirty=true}
$('no').oninput=()=>dirty=true
$('hex').oninput=e=>{dirty=true;if(/^#[a-f0-9]{6}$/i.test(e.target.value))tint(e.target.value)}
$('choose').onclick=()=>{let box=$('palette');box.hidden=!box.hidden;if(!box.hidden)swatches()}
$('newLine').onclick=()=>{if(!dirty||saveLine()){editLine('');$('no').focus()}}
$('add').onclick=()=>{draft.list.push(['','']);dirty=true;rows();$('rows').lastChild.children[3].focus()}
$('pasteBtn').onclick=()=>$('batch').hidden=!$('batch').hidden
$('append').onclick=()=>{let data=$('bulk').value.trim().split(/\r?\n/).filter(Boolean).map(s=>{let r=s.split(/[\t,，]/);return [r[0].trim(),(r[1]||'').trim(),(r[2]||'').trim()]});draft.list=draft.list.filter(r=>r[0]||r[1]).concat(data);dirty=true;rows();$('bulk').value='';$('batch').hidden=true}
$('commit').onclick=saveLine
