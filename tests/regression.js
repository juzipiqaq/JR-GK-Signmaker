{
function paint(model=d){let cc=cv.getContext('2d'),texts=[],rects=[],arcs=[];cc.fillText=(...v)=>texts.push(Object.assign([cc.fillStyle,...v],{align:cc.textAlign}));cc.fillRect=(...v)=>rects.push([cc.fillStyle,...v]);cc.arc=(...v)=>arcs.push(v);return {...renderSign(model,cv,cc),texts,rects,arcs}}
function setF(label,v){let b=$('fields').children.find(b=>b['aria-label']===label);if(!b)throw Error(label);b.value=v;b.oninput();b.onchange?.()}
adopt(clone(oldProject))
{
 const color='#ec3642'
 for(const side of ['left','right']){
  const o={...platform(side,'1'),lineCN:'1号线',lineEN:'Line 1',dark:true}
  const model={...d,colors:{1:color},a:[o],w:3,h:70}
  const out=paint(model),stripe=out.rects.find(r=>r[0]===color)
  const labels=out.texts.filter(t=>[o.lineCN,o.lineEN].includes(t[1]))
  const target=side==='left'?stripe[1]-12:stripe[1]+BAND+12
  assert(labels.length===2&&labels.every(t=>Math.abs(t[2]-target)<.001&&t.align===(side==='left'?'right':'left')),'line labels face band '+side)
  o.dark=false
  assert(paint(model).texts.every(t=>t[0]==='#ffffff'),'line background stays white '+side)
  o.textMode='contrast'
  assert(paint(model).texts.every(t=>t[0]==='#000000'),'optional contrast '+side)
  o.textMode='custom';o.textColor='#12aaff';o.dark=true
  assert(paint(model).texts.every(t=>t[0]==='#12aaff'),'custom color on gray '+side)
 }
}
for(let k=2;k<=21;k++){
 load(k);for(let i=0;i<d.a.length;i++){sel=i;ui()}
 let v=paint();if(!v.layout.every(x=>x.start>=-1e-6&&x.end<=1.00001)||v.texts.some(a=>a[1]===undefined||!Number.isFinite(a[2]+a[3])||a[4]<=0))throw Error('layout '+k+JSON.stringify(v.texts))
 if([2,9,10,11,20,21].includes(k))print(k+' '+v.lines+' '+d.h)
}
assert(paint().arcs.length===4&&paint().lines===3&&d.h===100,'station badges')
setF('标牌底色','gray');setF('出入口形式','text');setF('出入口名称','南门')
assert(paint().texts.some(t=>t[1]==='南门')&&paint().rects.some(r=>r[0]===fills.gray),'dark text exit')
for(const [k,i] of [[8,3],[11,0],[15,1],[20,0]]){
 load(k);sel=i;ui();setF('方向预设','s:甲');assert(d.a[i].cn==='甲 方向','preset '+k)
 setF('方向文字','手写');setF('方向英文','Manual');sync(d.a[i],find('2'));adopt(JSON.parse(JSON.stringify(d)));sel=i;ui();setF('方向预设','last');setF('方向预设','custom');assert(d.a[i].cn==='手写'&&d.a[i].en==='Manual','manual '+k)
}
load(2);assert(d.a[3].num==='2'&&d.a[1].num==='1'&&paint().lines===7,'multi')
const m=paint({...d,a:[A(),A()],w:7,h:70,packing:'edges'})
assert(m.layout[0].start===0&&m.layout[1].end===1,'edges')
iconImgs[0].naturalWidth=400;paint({...d,a:[{t:14,icon:0,bg:'gray'}]});assert(whiteIcons.has(iconImgs[0]),'mask')
d.saved=[1,3].map(i=>({label:templates[2]+' '+i}));assert(nextLabel(2)===templates[2]+' 2','reuse')
}
{
adopt(clone(oldProject));load(22)
let cc=cv.getContext('2d'),labels=[];cc.fillText=(v,...args)=>labels.push(v)
let out=renderSign(d,cv,cc)
assert(out.lines===3&&out.H===Math.round(.7*d.r)&&!labels.includes('1号线')&&labels.includes('B5')&&labels.includes('甲'),'compact contents')
$('searchPages').value='乙';$('searchPages').oninput();assert($('folderTree').children.length===1,'filter')
$('locate').onclick();assert($('searchPages').value==='','locate')
load(10);let pos=[];cc.fillText=(t,x,y)=>pos.push([t,y,cc.font]);renderSign(d,cv,cc)
assert(pos[1][1]===pos[3][1]&&pos[1][2]===pos[3][2]&&pos[2][1]===pos[4][1]&&pos[2][2]===pos[4][2],'consistent bilingual baselines')
}
{
if(typeof globalThis.TextEncoder==='undefined')globalThis.TextEncoder=class{encode(s){return unescape(encodeURIComponent(s))}}
adopt(clone(oldProject));openManager();assert(managing&&$('pages').children.length===1,'manager grouping');choosePage(2);assert(managing&&$('thumb').height===128,'manager preview');$('editCanvas').onclick();assert(!managing,'open canvas')
for(const [n,x,y] of [[18,3,1],[23,1,3],[24,2,3],[25,1,3],[26,1,3]]){
 load(n);assert(cv.width===x*d.r&&cv.height===y*d.r,'dimensions '+n+' '+cv.width+'x'+cv.height)
 d.keep=true;adopt(JSON.parse(JSON.stringify(d)));sel=0;ui()
 if(n===24){
  d.a[0].groups[0].code='A4';assert(exportName(filename('png'),'test.png',exitNote())==='test_A4_2x3.png','filename')
  d.a[0].groups[0].details='a|b\n'.repeat(26);draw();assert(cv.height>5*d.r,'auto wall height')
 }
}
load(21);assert(exitNote()==='B5'&&exportName(filename('png'),'',exitNote()).endsWith('_B5_3x1.png'),'board note')
d.network[0].list=Array.from({length:35},(_,i)=>['站'+i,'Station '+i,''+i]);d.active='1';load(18);assert(cv.width>3*d.r,'long route');load(26);assert(cv.height>3*d.r,'tall route')
}
{
adopt(clone(oldProject));load(24);d.a[0].groups[0].code='C2';d.keep=true;let u=d.uid;load(26);d.keep=true
openManager();choosePage(u);assert(managing&&$('thumb').width===256&&$('thumb').height===384,'wall thumb')
adopt(JSON.parse(JSON.stringify(d)));editor()
assert(cv.height===3*d.r&&exitNote()==='C2'&&sel===0,'wall roundtrip')
load(4);d.a[0].cn='B12号入口';assert(exitNote()==='B12','entrance number')
}
{
adopt(clone(oldProject));d.network[0].list.push(['丙','C','6','pending'])
assert(endStop(active(),'last')[0]==='乙','open terminus')
load(11);assert(d.a[0].cn==='乙 方向','direction fallback')
for(let k of [18,26,25,23,24]){
 load(k);d.keep=true;const log=[],c=cv.getContext('2d');c.fillText=(v,...args)=>log.push(v)
 const result=renderSign(d,cv,c)
 if([18,26].includes(k))assert(log.includes('丙（未完工）'),'pending '+k)
 if(k===25)assert(log.includes('乙 方向'),'wall terminus')
}
overview();assert($('journey').children.length===5&&$('ovStation').value==='甲','overview station')
const target=d.saved[0];setSlot(target,{slot:8});assert(boardSlot(target)===8,'position')
openManager();checks.add(d.uid);checks.add(d.saved[0].uid);const n=d.saved.length;$('delMany').onclick();assert(d.saved.length===n-2,'remove selected')
$('resetAll').onclick();$('noReset').onclick();assert(d.network.length===2,'cancel reset')
$('yesReset').onclick();assert(!d.network.length&&!d.saved.length&&!d.a.length,'reset')
}
{
adopt(clone(oldProject))
const [one,two]=d.network
assert(one.list[0][4]&&sameStop(one.list[0],two.list[0]),'migrate shared station')
two.list[0][4]=newStationId()
assert(!sameStop(one.list[0],two.list[0])&&stationCaption(one.list[0])!==stationCaption(two.list[0]),'split namesakes')
const id=one.list[0][4]
renameStop(id,'新站','New')
assert(one.list[0][0]==='新站'&&two.list[0][0]==='甲','rename separate station')
one.loop=true
d.structures[id]={'1':{type:'岛式',level:-2}}
adopt(JSON.parse(JSON.stringify(d)))
assert(find('1').loop&&find('1').list[0][4]===id&&d.structures[id]['1'].level===-2,'persist station layout and loop')
load(4);d.w=7;d.a.push({...A(),sizeMode:'fixed',cells:1});ui()
assert(Math.abs(layout[0].end-6/7)<1e-6&&layout[1].end===1&&cv.width===896,'fill six of seven cells')
d.a[0].sizeMode='fixed';d.a[0].cells=6;ui()
assert(Math.abs(layout[1].start-6/7)<1e-6&&cv.width===896,'explicit six plus one')
assert(componentUnits({t:7,span:3.5},100)===3.5&&componentUnits({t:7,sizeMode:'fixed',cells:.25},100)===25,'fractional spacers')
assert(contrast('#30363b')==='white'&&contrast('#ffda00')==='#000000','automatic foreground')
}
{
adopt(clone(oldProject))
const l=find('1'),row=l.list[0],sid=row[4]
row[5]='A8'
assert(stationNo(row,0)==='A8'&&stationNo(l.list[1],1)==='02','manual and automatic codes')
assert(reverseStationData(l.list,0).list[1][5]==='A8','code survives reversal')
l.loop=true;load(12)
assert(d.a[0].code==='A8'&&d.a[0].beforeCode==='02','loop neighbor code')
d.structures[sid]={'1':{type:'同台换乘',partner:'2',tag:'4 / 7',level:-1,angle:90,x:400,y:300}}
const areas=yardsFor(sid,stationIndex().get(sid)),faces=areas[0].platforms[0].faces
assert(areas[0].platforms.length===1&&faces[1].num==='2'&&faces[1].no==='7','migrate legacy platform')
areas.push({name:'东',platforms:[makePlatform('1',0),makePlatform('1',1)]})
const next=newStationId()
splitYards(sid,next,'1')
assert(d.yards[next][1].platforms.length===2&&d.yards[sid][0].platforms[0].faces[0].num==='2','separate line across yards')
updateYardLines('1','8')
adopt(JSON.parse(JSON.stringify(d)))
assert(d.yards[next][1].platforms[1].faces[1].num==='8','save yard after renumbering')
}
{
const a={name:'主站场',platforms:[makePlatform('1',0)]}
const layers=migrateArea(a),[deck,track,b]=layers
assert(migrateArea(a)===layers&&layers.length===3,'migrate one platform into three independent layers once')
assert(track.dock===deck.id&&track.side!==b.side&&dockTitle(layers,b)==='2站台','two dock faces')
deck.angle=90;deck.level=3;moveDeck(layers,deck)
assert(track.level===3&&track.x===deck.x+46,'rotation and floor inherited')
track.dock='';track.level=-2
assert(yardLevels([...layers,{level:0}]).map(floor112).join(',')==='3F,G,B2','ordered floors')
removeLayer(a,deck)
assert(a.layers.length===2&&!b.dock,'deck deletion preserves tracks')
removeLayer(a,track);removeLayer(a,b)
assert(migrateArea(clone(a)).length===0,'deleted default layers stay empty')
}
{
 const area={serial:0,layers:[]},deck=layer112(area,'deck',1,400,300)
 Object.assign(deck,{a:'1',b:'2',name:'岛式站台'})
 const r=layer112(area,'rail',1,200,100),r2=layer112(area,'rail',0,300,300)
 for(let a=0;a<360;a+=45){
  deck.angle=a
  const t=a*Math.PI/180
  railDrag113(area.layers,r,400+Math.sin(t)*51,300-Math.cos(t)*51,false)
  assert(r.dock===deck.id&&r.side===-1&&r.angle===a,'snap deck at '+a)
 }
 assert(!findDock113(area.layers,r2,r.x,r.y),'no snap across levels')
 r2.level=1
 assert(!findDock113(area.layers,r2,r.x,r.y),'occupied side protected')
 railDrag113(area.layers,r,r.x,r.y,true)
 assert(!r.dock,'bypass snapping')
 deck.angle=270
 railDrag113(area.layers,r,444,300,false)
 assert(r.dock===deck.id&&r.side===1&&dockTitle(area.layers,r)==='2站台','opposite face after rotation')
 const copy=copyDeck113(area,deck,true)
 assert(copy.a==='3'&&copy.b==='4'&&copy.angle===270&&area.layers.at(-1).dock===copy.id,'copy with attached line')
 const empty=copyDeck113(area,deck,false)
 assert(!area.layers.some(o=>o.dock===empty.id)&&empty.a==='5','copy only deck')
 const glyphs=[]
 const mock={save(){},restore(){},translate(){},rotate(){},fillText(ch,x,y){glyphs.push([ch,y])}}
 label113(mock,deck,'上行',0,0,200,15)
 assert(glyphs.length===2&&glyphs[0][1]<glyphs[1][1],'vertical text reads top to bottom')
}
{
adopt(clone(oldProject));load(18);d.keep=true;load(25);overview()
globalThis.TextEncoder=class{encode(s){return Uint8Array.from(unescape(encodeURIComponent(s)),x=>x.charCodeAt(0))}}
globalThis.Blob=class{constructor(parts){this.parts=parts}}
Element.prototype.toBlob=function(cb){cb({arrayBuffer:async()=>new Uint8Array([137,80,78,71])})}
let packed=false
download=(b,ext,name)=>{packed=ext==='zip'&&name.endsWith('.zip')&&b.parts.at(-1)[8]===3}
$('ovZip').onclick().then(()=>assert(packed,'3 entries in ZIP '+$('ovInfo').textContent))
}
