let selectedItems=new Set(),anchor=-1,clipboard=[]
function indices(){
 if(sel<0||!d.a[sel])return []
 if(!selectedItems.has(d.a[sel]))return [sel]
 return d.a.flatMap((o,i)=>selectedItems.has(o)?[i]:[])
}
function selectAt(i,e){
 if(e.shiftKey&&sel>=0){
  if(anchor<0||anchor>=d.a.length)anchor=sel
  selectedItems=new Set(d.a.slice(Math.min(i,anchor),Math.max(i,anchor)+1));sel=i
 }else if(e.ctrlKey||e.metaKey){
  selectedItems=new Set(indices().map(k=>d.a[k]))
  const v=d.a[i],remove=selectedItems.has(v)
  for(const item of d.a)if(item===v||v.group&&item.group===v.group){
   if(remove)selectedItems.delete(item);else selectedItems.add(item)
  }
  sel=d.a.indexOf([...selectedItems].at(-1));anchor=sel
 }else{selectedItems=new Set([d.a[i]]);anchor=sel=i}
 groupPick();inspectorTab(true);ui()
}
function clipStatus(){
 const n=indices().length
 $('copy').disabled=!n;$('paste').disabled=!clipboard.length
 $('paste').textContent=clipboard.length?'粘贴 ('+clipboard.length+')':'粘贴'
 $('copy').textContent=n>1?'复制 ('+n+')':'复制'
 if(n>1)$('status').textContent='已选 '+n+' 个组件 · 可批量设置格宽与底色'
}
$('copy').onclick=()=>{
 const ids=indices();if(!ids.length)return
 clipboard=clone(ids.map(i=>d.a[i]));d.keep=true;pageList();persist();clipStatus()
 $('status').textContent='已复制 '+ids.length+' 个组件，可切换画布粘贴'
}
$('paste').onclick=()=>{
 if(!clipboard.length||tall(d))return
 const at=(indices().at(-1)??(d.a.length-1))+1,items=clone(clipboard)
 const groups=new Map();for(const v of items)if(v.group){if(!groups.has(v.group))groups.set(v.group,Date.now()+groups.size);v.group=groups.get(v.group)}
 change(()=>{d.a.splice(at,0,...items);selectedItems=new Set(items);anchor=at;sel=at+items.length-1})
}
$('duplicate').onclick=()=>{if(sel>=0){const old=clipboard;$('copy').onclick();$('paste').onclick();clipboard=old;clipStatus()}}
$('remove').onclick=()=>{const ids=indices();if(ids.length&&!ids.some(i=>d.a[i].locked))change(()=>{
 for(const i of ids.reverse())d.a.splice(i,1)
 selectedItems.clear();sel=Math.min(ids.at(-1),d.a.length-1);anchor=sel
})}


$('stage').onwheel=e=>{
if(!e.deltaY||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
e.preventDefault()
let box=$('stage'),before=cv.getBoundingClientRect(),fx=(e.clientX-before.left)/before.width,fy=(e.clientY-before.top)/before.height
let dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1)
scale(zoom*Math.exp(-Math.max(-140,Math.min(140,dy))*.0025))
let after=cv.getBoundingClientRect()
box.scrollLeft+=after.left+fx*after.width-e.clientX
box.scrollTop+=after.top+fy*after.height-e.clientY
}
function scale(v){zoom=Math.abs(1-v)<.00001?1:Math.max(.1,Math.min(8,v));$('art').style.width=zoom*100+'%';if(tall(d))draw();$('fit').textContent=zoom===1?'100% · 适应':Math.round(zoom*100)+'% · 复位'}
$('minus').onclick=()=>scale(zoom<=1?zoom-.1:zoom/1.25);$('plus').onclick=()=>scale(zoom<.999?zoom+.1:zoom*1.25);$('fit').onclick=()=>scale(1)
