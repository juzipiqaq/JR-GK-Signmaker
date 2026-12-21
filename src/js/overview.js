// Station overview uses the same renderers as the editor and PNG output.
const stages=['站台','楼梯与通道','闸内站厅','改札','闸外与出入口']
const stageKinds=[[18,19,26,13,10,11,12,17],[9,20],[2],[5],[4,21,22],[14,23,25],[8],[24],[6,16],[7,15]]
function boardPages(){return [...d.saved,d].filter(p=>p.a.length).sort((a,b)=>a.uid-b.uid)}
function stationCaption(row){
 return d.network.some(l=>l.list.some(r=>r[0]===row[0]&&r[4]!==row[4]))?row[0]+' · '+row[4]:row[0]
}
function atStation(p){
 const f=d.folders.find(v=>v.id===placement(p).id)
 const name=f?.type==='station'?f.key:d.flowSlots?.[p.uid]?.station||pageContext(p).station||''
 for(const o of p.a){
  if(o.detached||![9,10,11,12,17].includes(o.t))continue
  const l=find(o.num),row=l?.list.find(r=>o.sid&&r[4]===o.sid)||l?.list[o.at]
  if(row&&row[0]===name)return stationCaption(row)
 }
 return name
}
function boardSlot(p){
 const saved=d.flowSlots?.[p.uid]?.slot
 if(Number.isInteger(saved)&&saved>=0&&saved<10)return saved
 let k=stageKinds.findIndex(a=>a.includes(p.kind))
 if(k<0)k=p.a.some(o=>[11,12].includes(o.t))?0:2
 return k
}
function setSlot(p,patch){
 d.flowSlots??={};d.flowSlots[p.uid]={...d.flowSlots[p.uid],...patch}
 if(p===d)d.keep=true
 historyList=[];future=[];persist()
}
function bindStation(p,station){
 const f=d.folders.find(v=>v.id===placement(p).id)
 if(f?.type==='station'&&f.key!==station)d.folderPins[p.uid]=d.folders.find(v=>v.type==='station'&&v.key===station)?.id||''
 setSlot(p,{station})
}
function overview(){
 if(dirty&&!saveLine())return
 if(d.a.length)d.keep=true
 hideManager();initPages();organize();$('home').hidden=true;document.body.classList.add('hub');$('back').hidden=false;$('overview').hidden=false
 const pick=$('ovStation'),old=pick.value
 const stations=[...new Set([...d.network.flatMap(l=>l.list.map(stationCaption)),...d.folders.filter(f=>f.type==='station').map(f=>f.key),...boardPages().map(atStation)].filter(Boolean))]
 pick.replaceChildren();options(pick,[...stations.map(n=>[n,n]),['','未关联车站']])
 pick.value=[atStation(d),old,active()?.list[active()?.at]?.[0],stations[0]].find(n=>stations.includes(n))||''
 persist();showJourney()
}
function showJourney(){
 const station=$('ovStation').value,container=$('journey'),link=$('ovAdd'),pages=boardPages(),here=pages.filter(p=>atStation(p)===station)
 container.replaceChildren();link.replaceChildren()
 options(link,[['','选择其他画布…'],...pages.filter(p=>!here.includes(p)).map(p=>[p.uid,(atStation(p)||'未关联')+' · '+p.label])])
 $('ovAssign').disabled=!station;$('ovZip').disabled=!here.length||exporting
 $('ovCount').textContent=(station||'未关联车站')+' · '+here.length+' 张导视　点击预览打开画布'
 $('ovInfo').textContent=''
 const cells=[]
 stages.forEach((name,i)=>{
  const band=document.createElement('div'),title=document.createElement('h3'),row=document.createElement('div')
  band.className='ovBand';title.textContent=name;row.className='flow'
  for(const slot of [i,i+5]){const cell=document.createElement('div');cell.className='routeCell';cells[slot]=cell;row.append(cell)}
  band.append(title,row);container.append(band)
 })
 for(const p of here){
  const card=document.createElement('div'),preview=document.createElement('canvas'),name=document.createElement('input'),folder=document.createElement('select'),slot=document.createElement('select')
  card.className='signCard'+(tall(p)?' vertical':'')
  renderSign({...d,...p,r:128},preview,preview.getContext('2d'))
  preview.title='打开 '+p.label;preview.onclick=()=>p===d?editor():choosePage(p.uid)
  name.value=p.label;name.maxLength=60;name.setAttribute('aria-label','导视名称')
  name.onchange=()=>{p.label=name.value.trim()||p.label;name.value=p.label;preview.title='打开 '+p.label;setSlot(p,{})}
  folder.setAttribute('aria-label','项目文件夹');slot.setAttribute('aria-label','动线位置')
  options(folder,[['','未归类'],...d.folders.map(f=>[f.id,f.name])]);folder.value=placement(p).id
  folder.onchange=()=>{
   const prev=atStation(p),f=d.folders.find(v=>v.id===folder.value)
   d.folderPins[p.uid]=folder.value;setSlot(p,{station:f?.type==='station'?f.key:prev});showJourney()
  }
  options(slot,Array.from({length:10},(_,i)=>[i,(i<5?'↑ 乘车 · ':'↓ 降车 · ')+stages[i%5]]))
  slot.value=boardSlot(p);slot.onchange=()=>{setSlot(p,{slot:+slot.value});showJourney()}
  card.append(preview,name,folder,slot);cells[boardSlot(p)].append(card)
 }
}
$('overviewBtn').onclick=overview;$('ovStation').onchange=showJourney
$('ovAssign').onclick=()=>{
 const p=boardPages().find(p=>p.uid===+$('ovAdd').value),station=$('ovStation').value
 if(!p||!station)return
 if(atStation(p)&&!confirm('将「'+p.label+'」从 '+atStation(p)+' 调整到 '+station+'？'))return
 bindStation(p,station);showJourney()
}
$('ovZip').onclick=async()=>{
 const station=$('ovStation').value,pages=boardPages().filter(p=>atStation(p)===station)
 if(!pages.length||exporting)return
 const out=$('ovInfo'),canvas=document.createElement('canvas'),zip=makeZip()
 exporting=true;$('ovZip').disabled=true
 try{
  if(document.fonts)await document.fonts.ready
  let i=0
  for(const p of pages){
   out.textContent='正在导出 '+(++i)+' / '+pages.length
   if(p.a.some(o=>o.t===14&&!iconImgs[o.icon]?.naturalWidth))throw Error('设施图标尚未加载')
   const model={...d,...p}
   renderSign(model,canvas,canvas.getContext('2d'))
   const dims=canvas.width/model.r+'x'+canvas.height/model.r
   const name=exportName('导视_'+dims+'.png',String(i).padStart(3,'0')+'_'+p.label,exitNote(p))
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
   if(!blob)throw Error('无法生成 '+p.label)
   zip.add((boardSlot(p)<5?'乘车':'降车')+'/'+name,new Uint8Array(await blob.arrayBuffer()))
  }
  download(zip.finish(),'zip',(station||'未关联').replace(/[\\/:*?"<>|]/g,'-')+'_'+stamp()+'.zip')
  out.textContent='已生成 '+i+' 张 PNG，已发起 ZIP 下载。'
 }catch(e){out.textContent='导出失败 · '+e.message}
 finally{canvas.width=1;exporting=false;$('ovZip').disabled=false}
}
