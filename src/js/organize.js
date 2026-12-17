function capture(){return clone({a:d.a,w:d.w,h:d.h,r:d.r,label:d.label,kind:d.kind,uid:d.uid,packing:d.packing||'center'})}
// Match old batch filenames and station / line labels once. Persist the result by canvas ID.
function organize(){
 const pending=[...d.saved,d].filter(p=>!Object.hasOwn(d.folderPins,p.uid))
 if(!pending.length)return
 const stations=[...new Set(d.network.flatMap(l=>l.list.map(row=>row[0])))].filter(Boolean).sort((a,b)=>b.length-a.length)
 const routes=d.network.slice().sort((a,b)=>titleCN(b).length-titleCN(a).length)
 for(const p of pending){
  const label=String(p.label||'').normalize('NFKC'),ctx=pageContext(p)
  const words=label.split(/[\s_·/|,，、:：()【】\[\]—-]+/).filter(Boolean)
  const generic=templates.some(t=>t&&label.startsWith(t+' '))||/^(导视|画布) *[0-9]+$/.test(label)
  const station=!generic&&stations.find(n=>words.includes(n)||words.includes(n+'站')||n.length>1&&label.startsWith(n+'站'))
  const route=!generic&&routes.find(l=>words.includes(titleCN(l))||words.includes(titleEN(l))||words.includes(l.num+'号线')||words.includes('L'+l.num)||label.startsWith(titleCN(l)))
  const st=station||(!route&&ctx.station),line=route?.num||ctx.line
  if(!station&&!route){
   const existing=placement(p).id
   if(existing){d.folderPins[p.uid]=existing;continue}
  }
  const type=st?'station':'line',key=st||line
  if(!key){
   const legacy=label.match(/^([0-9]+号线|[^_ /]{2,16}站)(?=[_ /·-])/)
   if(!legacy)continue
   const name=legacy[1]
   let f=d.folders.find(f=>f.name===name)
   if(!f){f={id:'f'+ ++d.folderSerial,name,type:'custom',key:''};d.folders.push(f)}
   d.folderPins[p.uid]=f.id;continue
  }
  const name=st||titleCN(find(line))
  let folder=d.folders.find(f=>f.type===type&&f.key===key)||d.folders.find(f=>f.name===name)
  if(!folder){
   folder={id:'f'+ ++d.folderSerial,type,key,name};d.folders.push(folder)
  }
  d.folderPins[p.uid]=folder.id
 }
}
$('searchPages').oninput=()=>pageList()
$('locate').onclick=()=>{$('searchPages').value='';treePage=null;pageList();$('folderTree').querySelector?.('[aria-current=true]')?.scrollIntoView({block:'center'})}
$('foldAll').onclick=()=>{
 $('searchPages').value=''
 if(folded.size)folded.clear()
 else for(const id of ['',...d.folders.map(f=>f.id)])folded.add(id)
 pageList()
}

function initPages(){
initFolders()
if(Array.isArray(d.saved)){
 const used=new Set([d.uid||1]);let serial=Math.max(d.serial||1,d.uid||1,...d.saved.map(p=>Number(p.uid)||0))
 for(const p of d.saved){
  if(!p.uid||used.has(p.uid))p.uid=++serial
  used.add(p.uid);p.label=p.label||'导视 '+p.uid
 }
}
d.saved=d.saved||[];d.uid=d.uid||1;d.serial=Math.max(d.serial||1,d.uid,...d.saved.map(b=>b.uid));d.label=d.label||'导视 '+d.uid
}
