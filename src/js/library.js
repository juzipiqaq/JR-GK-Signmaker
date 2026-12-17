function librarySample(t){
 const o=t===13?ticketGate():raw(t)
 const example={num:'1',list:[['西','West'],['中','Central'],['东','East']],at:1,abbr:'A'}
 if(o.num)sync(o,example)
 
 if(t===2){o.cn='方向';o.en='For'}
 if(t===7)o.span='100'
 if(t===9){o.lanes='1';o.cn='入口';o.en='Entrance';o.station='本站';o.stationEn='Station'}
 const canvas=document.createElement('canvas')
 const units=t===6?75:t===9?285:t===10?335:t===12?500:t===17?300:Math.max(100,width(o))
 renderSign({a:[o],network:[example],colors:{'1':'#0075bf'},w:0,r:120,h:100,sample:true,sampleUnits:units},canvas,canvas.getContext('2d'))
 canvas.setAttribute('aria-hidden','true')
 return canvas
}
function buildLibrary(){
$('library').replaceChildren()
for(const [title,types] of [['方向与文字',[0,8,2,5]],['线路与站台',[1,16,10,12]],['车站标牌',[11,17,18,19]],['出入口与改札',[3,20,13,9]],['排版辅助',[6,7]]]){
 const head=document.createElement('strong');head.className='libraryHeading';head.textContent=title;$('library').append(head)
 types.forEach(t=>{
 const b=button($('library'),names[t],()=>change(()=>{sel=sel<0?d.a.length:sel+1;d.a.splice(sel,0,make(t))}))
 b.prepend(librarySample(t));b.draggable=true;b.ondragstart=e=>begin(e,{t});b.ondragend=finish
})
}}
function options(el,arr){arr.forEach(([v,s])=>el.add(new Option(s,v)))}
function contrast(hex){let [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16));return r*.299+g*.587+b*.114>155?'#111':'white'}
