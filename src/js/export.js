function stamp(t=new Date()){let str= [t.getFullYear(),t.getMonth()+1,t.getDate(),t.getHours(),t.getMinutes(),t.getSeconds()].map(n=>String(n).padStart(2,'0')).join('');return str.slice(0,8)+'_'+str.slice(8)}
function filename(ext){
if(ext==='json')return '导视工坊_'+stamp()+'.json'
let o=d.a.find(v=>v.num)||d.a[0]||{},tag=o.t===11||o.t===12?(o.reverse?'逆行':'顺行')+(o.vertical?(o.leftward?'向上':'向下'):o.leftward?'向左':'向右'):''
let parts=[d.label,o.lineCN,o.station||([3,4,9].includes(o.t)?'':o.cn||names[o.t]),o.square?'':tag]
return parts.filter(Boolean).join('_').replace(/[\\/:*?"<>|]/g,'-').slice(0,78)+'_'+lines+'x'+cv.height/d.r+'.png'
}
function download(blob,ext,name=filename(ext)){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function exportName(base,rename,note){
let clean=v=>v.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').replace(/[. ]+$/g,'')
let a=clean(rename.replace(/\.png\s*$/i,''))||base.slice(0,-4),b=clean(note)
const dim=base.match(/_\d+x\d+\.png$/i)?.[0].slice(0,-4)||''
if(dim)a=a.replace(/_\d+x\d+$/i,'')
let chars=Array.from(a),enc=new TextEncoder(),tail=(b?'_'+b:'')+dim
while(chars.length&&enc.encode(chars.join('')+tail).length>250)chars.pop()
return chars.join('')+tail+'.png'
}
function exitNote(model=d){
 const notes=[]
 for(const o of model.a){
  if(o.t===17&&(!o.part||o.part==='exit'))notes.push(o.exitMode==='text'?o.exitText:o.exitCode)
  if(o.t===9||([3,4].includes(o.t)&&!o.wayfinding&&!/改札/.test(o.cn))){
   const value=o.numbered?o.code:o.cn
   const match=String(value||'').match(/(?:^|出入口|入口|出口|\s)([a-z]{0,3}\d+[a-z]?)(?=号|口|出|入|\s|$)/i)
   notes.push(match?.[1]||value)
  }
  if(o.t===21&&o.mode!=='line')for(const g of o.groups)notes.push(g.code||g.cn)
 }
 return [...new Set(notes.filter(Boolean))].join('、').slice(0,36)
}
function previewExport(){
let base=filename('png'),name=exportName(base,$('pngName').value,$('pngNote').value)
$('pngPreview').textContent=name;$('doExport').textContent=name===base?'直接导出':'确认导出'
return name
}
$('pngName').oninput=$('pngNote').oninput=previewExport
$('cancelExport').onclick=()=>$('exportDialog').close()
$('exportBtn').onclick=()=>{
if(d.a.some(o=>o.t===14&&!iconImgs[o.icon]?.naturalWidth))return alert('设施图标尚未加载完成')
draw();$('pngName').value='';$('pngNote').value=exitNote();$('pngName').placeholder=filename('png').slice(0,-4);previewExport();$('exportDialog').showModal()
}
$('exportForm').onsubmit=e=>{
e.preventDefault();let name=previewExport();$('exportDialog').close()
cv.toBlob(b=>b?download(b,'png',name):alert('画布过宽，请减少组件或降低精度'))
}
$('openFile').onclick=()=>$('file').click()
$('file').onchange=async e=>{try{let v=JSON.parse(await e.target.files[0].text());if((v.saved&&(!Array.isArray(v.saved)||v.saved.some(p=>!Array.isArray(p.a)||p.a.some(o=>!names[o.t]))))||![2,4].includes(v.version)||!Array.isArray(v.a)||!v.colors||![128,256,512].includes(v.r)||!(v.h>=50&&v.h<=100)||!(v.w>=0&&v.w<=32)||v.a.some(o=>!names[o.t]||o.t===1&&typeof o.num!=='string'))throw Error();adopt(v);historyList=[];future=[];editor()}catch{alert('请选择导视工坊的 JSON 工程。旧工程可用自由排版.html 打开。')}e.target.value=''}
document.onkeydown=e=>{if(tall(d)&&!((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'))return;if($('resetBox').open||$('folderDlg').open||$('batchDlg').open||$('exportDialog').open||document.body.classList.contains('hub')||e.target.matches('input,textarea')||e.target.matches('select')&&!(e.metaKey||e.ctrlKey))return;let m=e.metaKey||e.ctrlKey,id=m&&e.key.toLowerCase()==='z'?(e.shiftKey?'redo':'undo'):m&&['c','v','d'].includes(e.key.toLowerCase())?({c:'copy',v:'paste',d:'duplicate'})[e.key.toLowerCase()]:['Backspace','Delete'].includes(e.key)?'remove':null;if(id){e.preventDefault();$(id).click()}}
