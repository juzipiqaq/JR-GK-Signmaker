let d={version:4,h:70,r:128,w:0,a:[],colors:{},network:[],active:''},sel=-1,historyList=[],future=[],drag=null,layout=[],zoom=1,lines=0
const key='tangren.sign.v4',find=n=>d.network.find(v=>v.num===n),active=()=>find(d.active)||d.network[0]
const titleCN=l=>l?.cn||((l?.num||'')+'号线'),titleEN=l=>l?.en||('Line '+(l?.num||'')),short=l=>l?.abbr||l?.num||''
function autoOrder(){if(!d.manual)d.network.sort((a,b)=>Number(!!a.cn)-Number(!!b.cn)||a.num.localeCompare(b.num,'en',{numeric:true}))}
const unfinished=row=>row?.[3]==='pending'
function stationNo(row,i){return String(row?.[5]??'').trim()||String(i+1).padStart(2,'0')}
function running(line){return (line?.list||[]).filter(row=>!unfinished(row))}
function endStop(line,end){
 const open=running(line)
 return end==='none'?null:end==='first'?open[0]:end?.startsWith('s:')?open.find(a=>a[0]===end.slice(2))||open.at(-1):open.at(-1)
}
function directions(line){
 const a=running(line)
 if(line.loop)return [['first','内环'],['last','外环'],...a.map(([n,en])=>['s:'+n,n+' / '+en]),['none','不显示']]
 return [['first','首站 · '+(a[0]?.[0]||'暂无开通站')],['last','末站 · '+(a.at(-1)?.[0]||'暂无开通站')],...a.map(([n,en])=>['s:'+n,n+' / '+en]),['none','不显示']]
}
function platformText(o,line){
 if(o.end==='custom')return
 if(line.loop&&['first','last'].includes(o.end)){o.cn=o.end==='first'?'内环':'外环';o.en=o.end==='first'?'Inner Loop':'Outer Loop';return}
 if(o.end?.startsWith('s:')&&!line.list.some(a=>a[0]===o.end.slice(2)))o.end='last'
 const dest=endStop(line,o.end)
 o.cn=dest?dest[0]+' 方向':'';o.en=dest?'For '+dest[1]:''
}
function sync(o,line,at=line?.at||0){
if(!line){o.num='';if(o.t===17){o.cn='本站';o.en='Station'}if(o.t===11||o.t===12)Object.assign(o,{cn:'请在首页新建线路',en:'',code:'',before:'',after:'',stops:'',english:[]});return}
if([9,10,11,12,17].includes(o.t))o.sid=line.list[at]?.[4]
delete o.detached;delete o.frozen;o.num=line.num;o.lineCN=titleCN(line);o.lineEN=titleEN(line);o.abbr=short(line);o.named=!!line.cn
if(o.t===2||o.wayfinding){o.end=o.end||'custom';platformText(o,line);return}
if(o.t===17){o.at=Math.max(0,Math.min(at,line.list.length-1));const st=line.list[o.at];o.cn=st?.[0]||'本站';o.en=st?.[1]||'Station';o.code=stationNo(st,o.at);return}
if(o.t===10){o.end=o.end||(o.side==='left'?'first':'last');o.at=Math.max(0,Math.min(at,line.list.length-1));o.station=line.list[o.at]?.[0]||'';platformText(o,line);return}
if(o.t===9){o.at=Math.min(at,Math.max(0,line.list.length-1));o.station=line.list[o.at]?.[0]||'';o.stationEn=line.list[o.at]?.[1]||'';return}
if(!line.list.length){if([11,12].includes(o.t))Object.assign(o,{cn:'待添加车站',en:'',stops:'',before:'',after:'',be:'',ae:'',code:'',english:[]});return}
at=Math.max(0,Math.min(line.list.length-1,at))
let list=line.list,prev=list[at-1]||(line.loop?list.at(-1):null),next=list[at+1]||(line.loop?list[0]:null)
if(o.t===11&&o.at!==at){o.reading=o.prevRead=o.nextRead=''}
if(o.t===11||o.t===12)Object.assign(o,{at,cn:list[at][0],en:list[at][1],code:stationNo(list[at],at),beforeCode:prev?stationNo(prev,at?at-1:list.length-1):'',afterCode:next?stationNo(next,(at+1)%list.length):'',before:prev?.[0]||'',after:next?.[0]||'',be:prev?.[1]||'',ae:next?.[1]||'',stops:list.map(v=>v[0]).join(','),english:list.map(v=>v[1]),current:String(at+1)})
}
