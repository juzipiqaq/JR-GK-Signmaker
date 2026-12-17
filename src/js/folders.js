function initFolders(){
 if(!Array.isArray(d.folders))d.folders=[]
 d.folders=d.folders.filter(f=>f&&typeof f.id==='string'&&/^f\d+$/.test(f.id)&&typeof f.name==='string'&&['line','station','custom'].includes(f.type))
 if(!d.folderPins||typeof d.folderPins!=='object'||Array.isArray(d.folderPins))d.folderPins={}
 d.folderSerial=Math.max(Number(d.folderSerial)||0,...d.folders.map(f=>Number(f.id.slice(1))))
}
function pageContext(p){
 const linked=p.a.filter(o=>!o.detached&&(linkTypes.includes(o.t)||o.wayfinding)&&o.num&&find(o.num))
 const stations=new Set(),lines=new Set()
 for(const item of p.a)if(item.t===21&&item.mode==='line')for(const g of item.groups)for(const k of g.routes)if(find(k))lines.add(k)
 for(const o of linked){
  lines.add(o.num)
  const station=[11,12,17].includes(o.t)?o.cn:[9,10].includes(o.t)?o.station:''
  if(station&&find(o.num).list.some(row=>row[0]===station))stations.add(station)
 }
 return {station:stations.size===1?[...stations][0]:'',line:lines.size===1?[...lines][0]:''}
}
function placement(p){
 const pin=d.folderPins[p.uid]
 if(pin===''||d.folders.some(f=>f.id===pin))return {id:pin,manual:true}
 const ctx=pageContext(p)
 for(const type of ['station','line']){
  const match=ctx[type]&&d.folders.find(f=>f.type===type&&f.key===ctx[type])
  if(match)return {id:match.id,manual:false}
 }
 return {id:'',manual:false}
}
let folderDrag=null,editingFolder=null,treePage=null,treeFolder=null
const folded=new Set()
function folderChange(fn){
 record();fn();pageList();persist()
 $('undo').disabled=false;$('redo').disabled=true
}
function moveCanvas(uid,target){
 if(![d,...d.saved].some(p=>p.uid===uid))return
 if(target!=='auto'&&target!==''&&!d.folders.some(f=>f.id===target))return
 folderChange(()=>{
  if(target==='auto')delete d.folderPins[uid]
  else {d.folderPins[uid]=target;if(uid===d.uid)d.keep=true}
  folded.delete(placement(uid===d.uid?d:d.saved.find(p=>p.uid===uid)).id)
 })
}
let lastClick=null
function drawFolders(pages){refreshChecks()
 const tree=$('folderTree'),pick=$('pageFolder'),scroll=tree.scrollTop
 folderDrag=null
 const groups=new Map([...d.folders.map(f=>[f.id,[]]),['',[]]])
 for(const p of pages){
  const entry=placement(p)
  groups.get(entry.id).push({p,manual:entry.manual})
 }
 const current=placement(d)
 const reveal=treePage!==d.uid||treeFolder!==current.id
 if(reveal)folded.delete(current.id)
 treePage=d.uid;treeFolder=current.id
 tree.replaceChildren();pick.replaceChildren()
 const query=$('searchPages').value.trim().toLowerCase();let hits=0
 options(pick,[...d.folders.map(f=>[f.id,f.name]),['','未归类']])
 pick.value=current.id
 let selected
 for(const f of [...d.folders,{id:'',name:'未归类'}]){
  const items=groups.get(f.id).filter(({p})=>!query||[f.name,p.label].some(x=>String(x).toLowerCase().includes(query)))
  hits+=items.length
  if(query&&!items.length&&!f.name.toLowerCase().includes(query))continue
  const group=document.createElement('div'),head=document.createElement('div'),body=document.createElement('div')
  group.className='projectGroup';head.className='folderHead';body.className='projectRows'
  tree.append(group);group.append(head,body)
  const toggle=button(head,'',()=>{
   if(folded.has(f.id))folded.delete(f.id);else folded.add(f.id)
   display()
  })
  toggle.className='folderToggle'
  const title=document.createElement('span'),count=document.createElement('small')
  title.textContent=f.name;count.textContent=items.length;toggle.append(title,count)
  toggle.title=f.name+' · '+(f.type==='line'?'线路 '+f.key:f.type==='station'?'车站 '+f.key:f.id?'自定义':'拖到这里可固定为未归类')
  function display(){body.hidden=!query&&folded.has(f.id);toggle.setAttribute('aria-expanded',String(!body.hidden))}
  display()
  if(f.id){
   const add=button(head,'＋',()=>{if(d.a.length||d.kind!=null)d.keep=true;load(3);moveCanvas(d.uid,f.id);ui()})
   add.title='在「'+f.name+'」新建空白导视';add.setAttribute('aria-label',add.title)
   const edit=button(head,'⋯',()=>folderDialog(f))
   edit.className='editFolder';edit.title='编辑文件夹 '+f.name;edit.setAttribute('aria-label',edit.title)
  }
  group.ondragover=e=>{
   if(folderDrag===null)return
   e.preventDefault();e.dataTransfer.dropEffect='move';head.classList.add('dropHere')
   const view=$('manager');if(e.clientY<110)view.scrollTop-=16;if(e.clientY>innerHeight-50)view.scrollTop+=16
  }
  group.ondragleave=e=>{if(!group.contains(e.relatedTarget))head.classList.remove('dropHere')}
  group.ondrop=e=>{
   if(folderDrag===null)return
   e.preventDefault();const uid=folderDrag;folderDrag=null;moveCanvas(uid,f.id)
  }
  for(const {p,manual} of items){
   const row=button(body,'',e=>{
    if(e?.ctrlKey||e?.metaKey||e?.shiftKey){check.checked=!check.checked;check.onchange();return}
    if(e?.detail===2||lastClick?.id===p.uid&&Date.now()-lastClick.time<450){lastClick=null;if(p.uid!==d.uid)choosePage(p.uid);editor();return}
    lastClick={id:p.uid,time:Date.now()};if(p.uid!==d.uid)choosePage(p.uid)
   })
   const check=document.createElement('input');check.type='checkbox';check.checked=checks.has(p.uid);check.setAttribute('aria-label','选择 '+p.label)
   check.onclick=e=>e.stopPropagation();check.ondblclick=e=>e.stopPropagation()
   check.onchange=()=>{if(check.checked)checks.add(p.uid);else checks.delete(p.uid);refreshChecks()}
   row.append(check)
   row.ondblclick=()=>{if(managing){if(d.uid!==p.uid)choosePage(p.uid);editor()}}
   row.className='projectItem';row.draggable=true
   const name=document.createElement('span');name.textContent=(p.keep===false?'预览 · ':'')+p.label
   row.append(name)

   row.title=p.label+' · 拖至文件夹标题即可移动'
   if(p.uid===d.uid){selected=row;row.setAttribute('aria-current','true')}
   row.ondragstart=e=>{folderDrag=p.uid;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-signmaker-canvas',String(p.uid));row.classList.add('dragging')}
   row.ondragend=()=>{folderDrag=null;row.classList.remove('dragging');tree.querySelectorAll('.dropHere').forEach(el=>el.classList.remove('dropHere'))}
  }
 }
 if(query&&!tree.children.length){const msg=document.createElement('p');msg.textContent='没有匹配项，清除搜索或点击定位。';tree.append(msg)}
 $('matchCount').textContent=query?hits+' 个结果':d.folders.length+' 个文件夹 · '+pages.length+' 张'
 $('foldAll').textContent=folded.size?'展开':'折叠'
 tree.scrollTop=scroll
 if(reveal&&selected&&managing){
  const box=$('manager').getBoundingClientRect(),r=selected.getBoundingClientRect()
  if(r.bottom>box.bottom)$('manager').scrollTop+=r.bottom-box.bottom
  else if(r.top<box.top+38)$('manager').scrollTop-=box.top+38-r.top
 }
}
function folderChoices(type){
 if(type==='line')return d.network.map(l=>[l.num,titleCN(l)])
 if(type==='station')return [...new Set(d.network.flatMap(l=>l.list.map(r=>r[0])).filter(Boolean))].map(n=>[n,n])
 return []
}
function showFolderKeys(){
 const type=$('folderType').value,pick=$('folderKey'),pairs=folderChoices(type)
 const same=editingFolder?.type===type,preferred=same?editingFolder.key:pageContext(d)[type]
 if(same&&preferred&&!pairs.some(([key])=>key===preferred))pairs.push([preferred,preferred+'（已移除）'])
 pick.replaceChildren();options(pick,pairs)
 if(pairs.some(([key])=>key===preferred))pick.value=preferred
 $('keyField').hidden=type==='custom'
 $('folderKeyLabel').textContent=type==='line'?'匹配线路':'匹配车站（同名站合并）'
 $('folderHint').textContent=type==='custom'?'仅通过拖动或手动选择归类。':pairs.length?'仅整理尚未归类的画布，已移动的画布保持原位。':'请先在首页保存线路和车站，或选择自定义文件夹。'
 $('folderSubmit').disabled=type!=='custom'&&!pairs.length
 $('folderError').textContent=''
 suggestFolderName()
}
function suggestFolderName(){
 const pick=$('folderKey')
 $('folderName').placeholder=$('folderType').value==='custom'?'填写文件夹名称':pick.selectedOptions[0]?.text||'文件夹名称'
}
function folderDialog(f=null){
 editingFolder=f
 $('folderHeading').textContent=f?'编辑项目文件夹':'新建项目文件夹'
 $('deleteFolder').hidden=!f
 $('folderType').value=f?.type||(!d.network.length?'custom':pageContext(d).station?'station':'line')
 $('folderName').value=f?.name||''
 showFolderKeys();$('folderDlg').showModal()
}
$('newFolder').onclick=()=>folderDialog()
$('pageFolder').onchange=e=>moveCanvas(d.uid,e.target.value)
$('folderType').onchange=showFolderKeys
$('folderKey').onchange=suggestFolderName
$('cancelFolder').onclick=()=>$('folderDlg').close()
$('folderForm').onsubmit=e=>{
 e.preventDefault()
 const type=$('folderType').value,key=type==='custom'?'':$('folderKey').value
 const name=$('folderName').value.trim()||(type==='custom'?'':$('folderKey').selectedOptions[0]?.text)
 const others=d.folders.filter(f=>f!==editingFolder)
 const error=message=>{$('folderError').textContent=message}
 if(!name||(!key&&type!=='custom'))return error('请选择匹配项并填写文件夹名称。')
 if(others.some(f=>f.name===name)||name==='未归类')return error('该名称已使用，请换一个名称。')
 if(type!=='custom'&&others.some(f=>f.type===type&&f.key===key))return error('该匹配项已有文件夹，请编辑已有文件夹。')
 folderChange(()=>{
  const item=editingFolder||{id:'f'+ ++d.folderSerial}
  Object.assign(item,{type,key,name})
  if(!editingFolder)d.folders.push(item)
  folded.delete(item.id)
 })
 $('folderDlg').close()
}
$('deleteFolder').onclick=()=>{
 if(!editingFolder||!confirm('删除此文件夹？画布将保留在未归类中。'))return
 folderChange(()=>{
  d.folders=d.folders.filter(f=>f.id!==editingFolder.id)
  for(const [uid,id] of Object.entries(d.folderPins))if(id===editingFolder.id)d.folderPins[uid]=''
 })
 $('folderDlg').close()
}
