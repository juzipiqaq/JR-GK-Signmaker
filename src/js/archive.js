function makeZip(){
let chunks=[],entries=[],offset=0
let table=Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);return i})
let now=new Date(),time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),date=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate()
function header(...values){let a=[];for(let v of values){if(Array.isArray(v)){let n=v[0];a.push(n&255,n>>>8&255,n>>>16&255,n>>>24)}else a.push(v&255,v>>>8&255)}return new Uint8Array(a)}
return {
add(path,bytes){
let name=new TextEncoder().encode(path),crc=-1
for(let b of bytes)crc=(crc>>>8)^table[(crc^b)&255]
let fields=[20,2048,0,time,date,[~crc],[bytes.length],[bytes.length],name.length,0]
let local=header([0x04034b50],...fields)
chunks.push(local,name,bytes)
entries.push(header([0x02014b50],20,...fields,0,0,0,[0],[offset]),name)
offset+=local.length+name.length+bytes.length
if(offset>0xf0000000)throw Error('压缩包过大，请分批导出。')
},
finish(){let count=entries.length/2
return new Blob([...chunks,...entries,header([0x06054b50],0,0,count,count,[entries.reduce((n,e)=>n+e.length,0)],[offset],0)],{type:'application/zip'})}
}
}
async function freshFolder(parent,base){
for(let i=0;i<1000;i++){
let name=base+(i?'_'+i:'')
try{await parent.getDirectoryHandle(name)}catch(e){
if(e.name==='TypeMismatchError')continue
if(e.name!=='NotFoundError')throw e
return parent.getDirectoryHandle(name,{create:true})
}
}
throw Error('无法创建新的目录。')
}
async function runBatch(toFolder){
if(exporting)return
let p=batchPlan();if(p.err)return
let done=0,root,zip,canvas=document.createElement('canvas'),subfolders=new Map(),status=$('bStatus'),progress=$('bProgress')
let base='导视工坊_'+titleCN(p.line).slice(0,32).replace(/[\\/:*?"<>|\x00-\x1f]/g,'-')+'_'+stamp()
exporting=true;stopBatch=false
for(let k of ['bForm','bFolder','bZip','bClose'])$(k).disabled=true
try{
if(toFolder){
let parent=await window.showDirectoryPicker({id:'sign-png',mode:'readwrite'})
root=await freshFolder(parent,base)
}else zip=makeZip()
$('bStop').hidden=false;progress.hidden=false;progress.max=p.items.length;progress.value=0
if(document.fonts)await document.fonts.ready
for(let item of p.items){
if(stopBatch)break
status.textContent=(done+1)+' / '+p.items.length+'　'+item.name
paintBatch(canvas,p,item)
let blob=await new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error('PNG 生成失败，请降低输出精度。')),'image/png'))
if(toFolder){
if(!subfolders.has(item.folder))subfolders.set(item.folder,await root.getDirectoryHandle(item.folder,{create:true}))
let handle=await subfolders.get(item.folder).getFileHandle(item.name,{create:true}),writer=await handle.createWritable()
try{await writer.write(blob);await writer.close()}catch(e){try{await writer.abort()}catch{}throw e}
}else zip.add(base+'/'+item.folder+'/'+item.name,new Uint8Array(await blob.arrayBuffer()))
progress.value=++done
}
if(zip&&done)download(zip.finish(),'zip',base+(stopBatch?'_部分':'')+'.zip')
status.textContent=(stopBatch?'已停止。':'')+(root?'已写入 '+root.name+'，共 '+done+' 张 PNG。':done?'已生成包含 '+done+' 张 PNG 的 ZIP，已发起下载。':'已取消。')
}catch(e){
status.textContent=e.name==='AbortError'&&!root?'已取消选择文件夹。':(root?'已写入 '+done+' 张，保存在 '+root.name+'。':'')+'导出失败，'+(e.message||e.name)+(toFolder?' 可改用 ZIP 下载。':'')
}finally{
canvas.width=canvas.height=1;exporting=false;$('bStop').hidden=true
for(let k of ['bForm','bFolder','bZip','bClose'])$(k).disabled=false
}
}
$('bFolder').onclick=()=>runBatch(true);$('bZip').onclick=()=>runBatch(false)
