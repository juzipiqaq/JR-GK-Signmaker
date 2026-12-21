let checkCanvas=document.createElement('canvas').getContext('2d')
function available(name,txt){return ['monospace','serif'].some(f=>{checkCanvas.font='64px '+f;let a=checkCanvas.measureText(txt).width;checkCanvas.font='64px "'+name+'",'+f;return a!==checkCanvas.measureText(txt).width})}
function fonts(){
const guess=(list,str)=>list.find(n=>available(n,str))||'系统默认'
 const ch=guess(hanStack(),'车站东口東京'),en=guess(latinStack(),'01234MWag')
 $('actual').textContent='中文首选 '+hanStack()[0]+' → 预计 '+ch+'\n英文首选 '+latinStack()[0]+' → 预计 '+en+'\n通过字宽估算。缺少字体时浏览器会按字符回退，保存设置不会安装字体。'
 $('fontDemo').style.fontFamily=fontStack()
}
for(let k of ['zh','en'])$(k).onchange=()=>{$('fontMsg').textContent='尚未保存，当前字体保持不变。'}
$('fontSave').onclick=()=>{
preferences={zh:$('zh').value,en:$('en').value}
Object.assign(d,preferences);fonts();buildLibrary();draw()
try{localStorage.setItem('tangren.fonts',JSON.stringify(preferences));$('fontMsg').textContent='已保存并应用到全部画布。'}
catch{$('fontMsg').textContent='已应用到本工程。浏览器无法保存偏好，请保存工程。'}
}
$('save').onclick=()=>{if(document.body.classList.contains('hub')&&dirty&&!saveLine())return;download(new Blob([JSON.stringify(d)],{type:'application/json'}), 'json');unbacked=false;try{localStorage.setItem('gk.backupPending','false')}catch{}updateSave()}
