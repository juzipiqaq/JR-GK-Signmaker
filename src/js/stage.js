$('previewBg').onchange=e=>$('sheet').style.background=e.target.value
$('safe110').onchange=e=>$('sheet').classList.toggle('guides',e.target.checked)
function draw(){
let rendered=renderSign(d,cv,ctx)
let {W,H,Y,min,rows=1}=rendered
$('stage').classList.toggle('tall',rows>1);$('work').classList.toggle('tall',rows>1)
$('stage').style.setProperty('--tallWidth','min(95%, '+(68*rendered.lines/rows*zoom)+'vh)')
$('sheet').style.setProperty('--guide-y',(Y+.05*H)/cv.height*100+'%')
$('sheet').style.setProperty('--guide-x',.05*H/W*100+'%')
lines=rendered.lines;layout=rendered.layout
$('boardInfo').textContent=lines+' × '+rows+' 格　'+W+' × '+cv.height+' px'
const chosen=d.a[sel],range=layout[sel]
$('partInfo').textContent=indices().length>1?'已选 '+indices().length+' 项 · 批量编辑':chosen&&range?(chosen.locked?'已锁定 · ':'')+(chosen.cn||names[chosen.t])+'　'+Number(((range.end-range.start)*lines).toFixed(2))+' 格':'请选择组件或图层'
persist()
$('hits').replaceChildren()
layout.forEach(({start,end},i)=>{let el=document.createElement('div');Object.assign(el.style,{left:start*100+'%',width:(end-start)*100+'%',top:Y/d.r*100+'%',height:H/cv.height*100+'%'});el.draggable=!tall(d)&&!d.a[i].locked;el.className=i===sel?'active':selectedItems.has(d.a[i])?'multi':'';el.onclick=e=>selectAt(i,e);el.oncontextmenu=e=>{if(e.ctrlKey){e.preventDefault();selectAt(i,e)}};el.ondragstart=e=>begin(e,{i});el.ondragend=finish;$('hits').append(el)})
$('grids').style.background=$('grid').checked?'linear-gradient(to right,var(--gridline,#33507933) 1px,transparent 1px) 0 0 / '+100/lines+'% 100%':'none'
if(rows>1&&$('grid').checked)$('grids').style.background='linear-gradient(to bottom,#33507933 1px,transparent 1px) 0 0/100% '+100/rows+'%,linear-gradient(to right,#33507933 1px,transparent 1px) 0 0/'+100/lines+'% 100%'
$('size').textContent=lines+' × '+rows+' 格　 /　'+W+' × '+cv.height+' px'
$('note').classList.toggle('overflow-warning',Boolean(d.w&&min>d.w))
$('note').style.fontWeight=d.w&&min>d.w?'600':''
$('note').textContent=(d.w&&min>d.w?'内容过宽，已自动扩至 '+min+' 格　·　':'')+'牌面 '+H+' px　·　上下透明 '+Y+' / '+(d.r-H-Y)+' px'
if(rows>1)$('note').textContent='纵向 · '+rows+' 格高，随内容自动增高'
$('out').textContent='导出 '+W+' × '+cv.height+' px。网格和选框不会导出。'
$('undo').disabled=!historyList.length;$('redo').disabled=!future.length
}
function begin(e,obj){drag=obj;e.dataTransfer.setData('text/plain','component');e.dataTransfer.effectAllowed='copyMove'}
function finish(){drag=null;$('cue').hidden=true}
function slot(e){let b=cv.getBoundingClientRect(),p=(e.clientX-b.left)/b.width,j=layout.findIndex(l=>p<(l.start+l.end)/2);return j<0?layout.length:j}
$('sheet').ondragover=e=>{if(!drag||tall(d))return;e.preventDefault();let j=slot(e);$('cue').hidden=false;$('cue').style.left=100*(layout[j]?.start??layout.at(-1)?.end??.5)+'%'}
$('sheet').ondrop=e=>{if(!drag||tall(d))return;e.preventDefault();let j=slot(e),{i,t}=drag;finish();if(i!=null){if(!indices().includes(i))selectAt(i,{});return shiftSet(j)}change(()=>{let o=i==null?make(t):d.a.splice(i,1)[0];if(i<j)j--;d.a.splice(j,0,o);sel=j})}
