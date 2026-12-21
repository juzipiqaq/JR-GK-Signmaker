let draft,original,dirty=false
let preferences={}
try{preferences=JSON.parse(localStorage.getItem('tangren.fonts')||'{}')}catch{}
function adopt(v){checks.clear();lastClick=null;clipboard=[];selectedItems.clear();$('searchPages').value='';folded.clear();treePage=null;d=v;Object.assign(d,preferences);for(let o of d.a)if(o.t===9&&!o.num)sync(o,d.network?.find(l=>l.num===d.active)||d.network?.[0]);d.version=4;d.network=d.network||[];d.active=d.active||d.network[0]?.num||'';sel=-1;dirty=false;stationIndex();initPages();autoOrder();organize()
for(let o of allItems())if(o.t===10&&!o.end&&!o.detached&&find(o.num))sync(o,find(o.num),o.at??find(o.num).at)}
function showError(s){$('msg').textContent=s;$('msg').className='error';return false}
function saveLine(){
let named=$('lineKind').value==='name',abbr=$('abbr').value.trim().toUpperCase(),n=named?abbr:$('no').value.trim()
let cn=named?$('lineCn').value.trim():'',en=named?$('lineEn').value.trim():''
if(named&&(!cn||!en||!abbr))return showError('请填写线路中英文名称及缩写，例如 大江户线、Oedo Line、E。')
if(abbr&&!/^[A-Z][A-Z0-9]{0,4}$/.test(abbr))return showError('缩写请用字母开头的 1 至 5 位字母或数字。')
if(cn&&!/[线線]$/.test(cn))cn+='线'
if(en&&!/line$/i.test(en))en+=' Line'
if(!n||!/^[-0-9A-Za-z一-鿿]+$/.test(n)||Object.hasOwn(Object.prototype,n))return showError('请输入线路编号，例如 2 或 A。')
if(n!==original&&find(n))return showError('该线路号已存在，请换一个编号。')
let list=draft.list.map(pair=>pair.map(t=>String(t??'').trim())).filter(a=>a[0]||a[1])
if(list.some(r=>r[5]&&!/^[a-zA-Z0-9-]{1,6}$/.test(r[5])))return showError('站号请填 1–6 位字母、数字或短横线。')
if(new Set(list.map((r,i)=>stationNo(r,i).toUpperCase())).size!==list.length)return showError('本线路的站号重复，请检查自定义站号和自动站号。')
if(list.some(v=>!v[0]||!v[1]||/[,，、；;]/.test(v[0])))return showError('请补齐每个车站的中英文名，中文名中请勿使用分隔符。')
if(!list.length&&allItems().some(o=>o.num===original&&[11,12,17].includes(o.t)))return showError('当前站牌正在使用此线路，请保留至少一站。');if(list.length>100)return showError('每条线路最多 100 站。')
if(!/^#[a-f0-9]{6}$/i.test($('hex').value))return showError('色号格式应为 #0075BF。')
if(list.some(v=>v[2]&&(!Number.isFinite(+v[2])||+v[2]<0)))return showError('累计分钟请填写非负数字，或留空。')
let old=find(original),at=Math.max(0,Math.min(list.length-1,draft.list.slice(0,draft.at).filter(a=>a[0].trim()||a[1].trim()).length)),v={num:n,list,at,abbr,cn,en,loop:!!$('loop110').checked}
if(dirty||!old){historyList=[];future=[]
if(old)for(const row of list){
 const orig=old.list.find(a=>a[4]&&a[4]===row[4])
 if(orig&&(orig[0]!==row[0]||orig[1]!==row[1]))renameStop(row[4],row[0],row[1])
}
if(old)d.network[d.network.indexOf(old)]=v;else d.network.push(v)
stationIndex();d.colors[n]=$('tint').value
if(old&&original!==n){
 updateYardLines(original,n)
 for(const map of Object.values(d.structures||{})){
 if(map[original]){map[n]=map[original];delete map[original]}
 for(const a of Object.values(map))if(a.partner===original)a.partner=n
 }
 for(const item of allItems())if(item.t===21)for(const g of item.groups){g.routes=g.routes.map(k=>k===original?n:k);if(g.ends?.[original]){g.ends[n]=g.ends[original];delete g.ends[original]}}
 for(const item of allItems())if(item.fillLine===original)item.fillLine=n
 delete d.colors[original]
 for(const f of d.folders||[])if(f.type==='line'&&f.key===original){
  if(d.folders.some(other=>other!==f&&other.type==='line'&&other.key===n)){f.type='custom';f.key=''}
  else {f.key=n;if(f.name===titleCN(old)&&!d.folders.some(other=>other!==f&&other.name===titleCN(v)))f.name=titleCN(v)}
 }
}
for(let o of allItems())if(!o.detached&&(o.num===original||o.num===n)){
let index=o.sid?v.list.findIndex(a=>a[4]===o.sid):v.list.findIndex(a=>a[0]===([9,10].includes(o.t)?o.station:o.cn))
sync(o,v,index<0?o.at??at:index)
}
refreshStationRefs()
}else old.at=at
$('deleteLine').disabled=false;d.active=n;dirty=false;original=n;draft=clone(find(n));lineList();persist();rows();$('msg').textContent='已保存 '+titleCN(v)+' · '+list.length+' 站';$('msg').className='';return true
}
function button(parent,label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
function namedUI(){let named=$('lineKind').value==='name';$('named').hidden=named===false;$('no').hidden=$('numLabel').hidden=named;$('abbr').placeholder=named?'缩写 · E':'缩写（可选）'}
$('lineKind').onchange=()=>{namedUI();dirty=true}
for(let id of ['lineCn','lineEn','abbr'])$(id).oninput=()=>dirty=true
$('autoLines').onclick=()=>{d.manual=false;historyList=[];future=[];lineList();persist()}
function orderLine(from,to){if(from===to||to<0||to>=d.network.length)return;historyList=[];future=[];d.manual=true;d.network.splice(to,0,d.network.splice(from,1)[0]);lineList();persist()}
function lineList(){autoOrder();
let box=$('lineList');box.replaceChildren()
for(let [i,l] of d.network.entries()){let row=document.createElement('div');box.append(row);let handle=button(row,'⠿',()=>{});handle.className='handle';handle.title='拖动线路';handle.onpointerdown=e=>grabStation(e,i,row,true);let b=button(row,titleCN(l)+' · '+l.list.length+' 站',()=>{if(!dirty||saveLine())editLine(l.num)});b.style.setProperty('--line',d.colors[l.num]);if(l.num===original)b.className='selected'}
}
function stationOptions(){let p=$('stationPick');p.replaceChildren();options(p,draft.list.map(([cn,en],i)=>[i,stationNo(draft.list[i],i)+' · '+(cn||'未命名')+'  '+en]));p.value=draft.at}
function reorder(from,to){
let arr=draft.list,selected=arr[draft.at]
if(from===to||from<0||to<0||to>=arr.length)return
let item=arr.splice(from,1)[0];arr.splice(to,0,item)
draft.at=Math.max(0,arr.indexOf(selected));dirty=true;rows()
}
function reverseStationData(list,at){
 if(list.length<2)return {list,at,converted:false}
 const values=list.map(pair=>String(pair[2]??'').trim())
 const hasTimes=values.some(Boolean)
 let result=list.map(pair=>[...pair]),converted=false
 if(hasTimes){
  let indexes=list.map((pair,i)=>[pair,i]).filter(([pair])=>String(pair[0]??'').trim()||String(pair[1]??'').trim()).map(([,i])=>i)
  if(!indexes.length) return {error:'请先填写车站名称，再反转站序。'}
  let first=indexes[0],last=indexes.at(-1)
  let times=values.map(v=>v===''?null:Number(v))
  if(times[first]===null)times[first]=0
  let known=times.filter(v=>v!==null)
  if(times[last]===null||known.some((v,i)=>!Number.isFinite(v)||v<0||(i>0&&v<known[i-1])))return {error:'累计分钟暂时无法反向换算。请补齐末站的累计分钟，并确保已填写的时间按站序递增（或全部留空），再反转站序。'}
  const total=times[last]
  if(known.some(v=>v>total))return {error:'累计分钟超过末站时间，请核对后再反转站序。'}
  for(let i=0;i<result.length;i++)if(times[i]!==null)result[i][2]=String(Number((total-times[i]).toPrecision(12)))
  converted=true
 }
 result.reverse()
 return {list:result,at:Math.max(0,Math.min(result.length-1,result.length-1-(Number.isInteger(at)?at:0))),converted}
}
$('reverseStations').onclick=()=>{
 const reversed=reverseStationData(draft.list,draft.at)
 if(reversed.error){showError(reversed.error);return}
 if(draft.list.length<2)return
 draft.list=reversed.list;draft.at=reversed.at;dirty=true;rows()
 $('msg').textContent='已反转站序'+(reversed.converted?'并重新计算累计分钟':'')+'，保留当前本站。点击「保存线路」生效。';$('msg').className=''
}
