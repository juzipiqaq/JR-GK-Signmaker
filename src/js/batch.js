const bd=$('batchDlg'),hasPicker=typeof window.showDirectoryPicker==='function'
let exporting=false,stopBatch=false
function batchStations(mode='all'){
let line=find($('bLine').value),box=$('bStations')
box.replaceChildren()
line?.list.forEach(([cn,en],i)=>{
let label=document.createElement('label'),check=document.createElement('input'),name=document.createElement('span')
check.type='checkbox';check.value=i;check.checked=mode==='all'||mode==='one'&&i===line.at
name.textContent=stationNo(line.list[i],i)+'　'+cn+' · '+en
label.append(check,name);box.append(label)
})
previewBatch()
}
function batchPlan(){
let line=find($('bLine').value),items=[],indexes=Array.from($('bStations').querySelectorAll('input:checked'),b=>+b.value)
let dirs=[0,1,2,3].filter(i=>$('b'+i).checked),kinds=[12,17,18].filter((n,i)=>$(['bA','bB','bMap'][i]).checked)
let directional=kinds.some(n=>n!==17),err=!line?'请先添加线路。':!indexes.length?'请选择车站。':!kinds.length?'请选择导出类型。':directional&&!dirs.length?'请选择至少一个方向。':''
if(!err)for(let n of kinds)for(let at of indexes)for(let dir of n===17?[-1]:dirs){
let reverse=dir>=2,leftward=dir%2===1,tag=dir<0?'':(reverse?'逆行':'顺行')+(leftward?'向左':'向右')
let label=[line.list[at][5]||String(at+1).padStart(line.list.length===100?3:2,'0'),titleCN(line).slice(0,22),line.list[at][0].slice(0,26),templates[n],tag].filter(Boolean).join('_')
let dim=n===17?1:n===12?3:Math.ceil(Math.max(300,54+line.list.length*20)/100);let name=exportName('导视_'+dim+'x1.png',label,$('bSuffix').value)
items.push({n,at,reverse,leftward,folder:templates[n],name})
}
return {line,items,err,directional,count:indexes.length,res:+$('bRes').value}
}
function previewBatch(){
let p=batchPlan()
$('bDirection').hidden=!p.directional
$('bCount').textContent=p.err||p.count+' 站　·　共 '+p.items.length+' 张 PNG'
$('bExample').textContent=p.items.length?'示例　'+p.items[0].name:''
$('bZip').disabled=$('bFolder').disabled=!!p.err
$('bStatus').textContent=hasPicker?'选择目标文件夹后，将新建带时间的子文件夹，按类型分类。':'当前浏览器无法直接选择文件夹。可下载 ZIP 后解压，或在桌面 Chrome、Edge 中打开。'
$('bProgress').hidden=true
}
function openBatch(){
if(document.body.classList.contains('hub')&&dirty&&!saveLine())return
let list=d.network.filter(l=>l.list.length)
if(!list.length)return alert('请先在线路首页保存至少一个车站。')
let pick=$('bLine');pick.replaceChildren();options(pick,list.map(l=>[l.num,titleCN(l)+' · '+l.list.length+' 站']))
pick.value=list.find(l=>l.num===d.active)?.num||list[0].num
$('bRes').value=d.r;$('bFolder').hidden=!hasPicker
batchStations();bd.showModal()
}
$('batchHome').onclick=$('batchEditor').onclick=openBatch
$('bLine').onchange=()=>batchStations()
$('bForm').oninput=ev=>{if(ev.target!==$('bLine'))previewBatch()}
$('bAll').onclick=()=>batchStations();$('bNone').onclick=()=>batchStations('none');$('bOne').onclick=()=>batchStations('one')
$('bClose').onclick=()=>bd.close()
bd.oncancel=e=>{if(exporting)e.preventDefault()}
$('bStop').onclick=()=>{stopBatch=true;$('bStatus').textContent='正在完成当前文件…'}
function paintBatch(target,p,item){
let o=preset(item.n)[0]
sync(o,p.line,item.at)
o.reverse=item.reverse;o.leftward=item.leftward
let w=item.n===12?3:item.n===17?1:3
return renderSign({...d,a:[o],kind:item.n,w,h:100,r:p.res},target,target.getContext('2d'))
}
