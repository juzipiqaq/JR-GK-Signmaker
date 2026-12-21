let managing=false,treeEditing=null
const checks=new Set()
function refreshChecks(){
 $('delMany').disabled=!checks.size;$('delMany').textContent='删除所选'+(checks.size?' ('+checks.size+')':'')
}
$('delMany').onclick=()=>{
 if(!checks.size||!confirm('确定删除所选的 '+checks.size+' 张画布？文件夹和线路将保留。'))return
 d.saved=d.saved.filter(p=>!checks.has(p.uid))
 for(const id of checks){delete d.folderPins[id];delete d.flowSlots?.[id]}
 if(checks.has(d.uid)){
  const next=d.saved.pop()||{uid:++d.serial,label:'导视 1',a:[],w:0,h:70,r:d.r,kind:null}
  Object.assign(d,{packing:'center',kind:null},next);d.keep=!!d.a.length;sel=d.a.length?0:-1
 }
 checks.clear();treeEditing=null;historyList=[];future=[];pageList();persist()
}
function hideManager(){$('structure').hidden=true;$('overview').hidden=true;checks.clear();managing=false;$('manager').hidden=true}
function openManager(){$('structure').hidden=true;
 if(dirty&&!saveLine())return
 if(d.a.length)d.keep=true
 $('overview').hidden=true;treeEditing=null;managing=true;$('home').hidden=true;$('manager').hidden=false;document.body.classList.add('hub');$('back').hidden=false
 treePage=null;pageList();persist()
}
$('manage').onclick=openManager
$('editCanvas').onclick=()=>editor()
$('addCanvas').onclick=()=>{if(d.a.length||d.kind!=null)d.keep=true;load(3);d.keep=true;ui()}
$('folderSelect').onchange=e=>{
 const p=[...d.saved,d].find(p=>placement(p).id===e.target.value)
 if(p&&p.uid!==d.uid)choosePage(p.uid)
}
function pageList(){
initPages();organize();$('keepPage').hidden=d.keep!==false;let b=$('pages');b.replaceChildren();const pages=[...d.saved,d].sort((a,b)=>a.uid-b.uid);drawFolders(pages)
const current=placement(d).id,folders=$('folderSelect'),counts=new Map()
for(const p of pages){const id=placement(p).id;counts.set(id,(counts.get(id)||0)+1)}
folders.replaceChildren()
options(folders,[...d.folders,{id:'',name:'未归类'}].filter(f=>counts.has(f.id)).map(f=>[f.id,f.name+' ('+counts.get(f.id)+')']))
folders.value=current
options(b,pages.filter(v=>placement(v).id===current).map(v=>[v.uid,(v.keep===false?'预览 · ':'')+v.label]));b.value=d.uid
if(managing){
 const c=$('thumb');renderSign({...d,r:128},c,c.getContext('2d'))
 $('meta').textContent=(templates[d.kind]||'自由画布')+' · '+c.width/128+' × '+c.height/128+' 格'
 if(treeEditing!==d.uid){$('pageName').value=d.label;treeEditing=d.uid}
}
}
function allItems(){return [...d.a,...(d.saved||[]).flatMap(p=>p.a)]}
function choosePage(id,drop=false){
let i=d.saved.findIndex(v=>v.uid===id);if(i<0)return
$('searchPages').value='';let next=d.saved.splice(i,1)[0];if(!drop&&(d.keep!==false||d.a.length||d.kind!=null))d.saved.push(capture());Object.assign(d,{packing:'center'},next);d.keep=true;sel=d.a.length?0:-1;historyList=[];future=[];if(managing){treeEditing=null;pageList();persist()}else editor()
}
$('keepPage').onclick=()=>{d.keep=true;pageList();persist()}
$('pages').onchange=e=>choosePage(+e.target.value)
$('pageName').oninput=e=>{d.keep=true;d.label=e.target.value.trim()||'导视 '+d.uid;for(let snap of [...historyList,...future])if(snap.uid===d.uid){snap.label=d.label;snap.keep=true};pageList();persist()}
$('removePage').onclick=()=>{if(!confirm('删除「'+d.label+'」？'))return
delete d.flowSlots?.[d.uid];delete d.folderPins[d.uid];if(d.saved.length)choosePage(d.saved.at(-1).uid,true);else{d.a=[];d.keep=false;d.kind=3;d.packing='center';d.label=nextLabel(3);treeEditing=null;historyList=[];future=[];sel=-1;ui()}}
