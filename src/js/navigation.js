function home(){hideManager();buildLibrary();$('fontMsg').textContent='';$('zh').value=d.zh||'Source Han Sans SC';$('en').value=d.en||'Frutiger';fonts();document.body.classList.add('hub');$('back').hidden=false;editLine(active()?.num||'')}
function editor(){hideManager();if(tall(d))sel=0;document.body.classList.remove('hub');$('home').hidden=true;$('back').hidden=false;ui();fonts()}
$('homeBtn').onclick=()=>{if(!$('structure').hidden||!$('overview').hidden||managing||!document.body.classList.contains('hub')){$('home').hidden=false;home()}}
$('back').onclick=()=>{if(!dirty||saveLine())editor()}
$('blank').onclick=()=>{if(!dirty||saveLine())load(3)}
$('sign').onclick=()=>{let n=+$('genType').value||12;if(saveLine()){if(!active().list.length)return showError('请先添加至少一个车站。');load(n)}}
$('current').onchange=e=>{let o=d.a[sel];if(o&&(linkTypes.includes(o.t)||o.wayfinding))change(()=>{d.active=e.target.value;sync(o,active())});else{d.active=e.target.value;persist()}}
$('collapse').onclick=()=>$('work').classList.toggle('closed')
$('empty').onclick=()=>load(3)
for(let [id,items] of [['inbound',[21,22,4,5,2,20,9,10,11,12,17,18]],['outbound',[14,8,6,16,7,15]],['walls',[23,24,25,26]]])for(let i of items)button($(id),templates[i],()=>load(i)).className='tpl'
for(let side of ['L','R']){
let grip=$('drag'+side),k=side==='L'?'--lw':'--rw'
function setWidth(v){$('work').style.setProperty(k,Math.round(Math.min(innerWidth*.36,Math.max(185,v)))+'px')}
try{let v=+localStorage.getItem('tr'+k);if(v)setWidth(v)}catch{}
grip.onpointerdown=e=>{e.preventDefault();grip.setPointerCapture(e.pointerId);grip.onpointermove=p=>setWidth(side==='L'?p.clientX:innerWidth-p.clientX);grip.onlostpointercapture=()=>{grip.onpointermove=null;try{localStorage.setItem('tr'+k,parseFloat($('work').style.getPropertyValue(k)))}catch{}}}
}
