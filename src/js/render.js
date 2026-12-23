function renderSign(d,cv,ctx){
if(tall(d))return drawTall(d,cv,ctx)
let layout,lines
let H=Math.round(d.r*d.h/100),unit=d.r*100/H,ws=d.a.map(o=>componentUnits(o,unit)),total=ws.reduce((a,b)=>a+b,0),min=Math.max(1,Math.ceil(total/unit-1e-8))
if(d.a.length===1&&!d.a[0].sizeMode&&[11,12].includes(d.a[0].t))min=Math.max(min,d.a[0].t===11?(d.a[0].square?1:3):3)
if(d.w&&!d.a[0]?.sizeMode&&d.a.length===1&&d.a[0].t===9)min=Math.ceil((100+2*48)*Number(d.a[0].lanes)/unit)
lines=Math.max(min,d.w)
let W=lines*d.r,Y=Math.floor((d.r-H)/2),U=lines*unit

if(d.sample){U=d.sampleUnits;W=Math.ceil(U*H/100)}
cv.width=W;cv.height=d.r
let mode='shrink',ink='#060606',c=ctx;c.translate(0,Y);c.scale(H/100,H/100)
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function txt(s,x,y,z,w,align='left',b=400){c.fillStyle=ink;c.font=font(z,b);c.textAlign=align;c.textBaseline='alphabetic';fitLabel(c,s,x,y,w,mode)}
rect(0,0,U,100,(d.kind===16||d.a.some(o=>o.stretch))&&d.a.every(o=>o.t===3||o.t===4||o.yellow||o.bg==='yellow')?'#ffda00':'white')
const hasDock=d.a.some(o=>o.dock==='left'||o.dock==='right')
let packing=d.packing||'center'
if(d.a.length===1&&!d.a[0].hidden&&!d.a[0].sizeMode&&!d.a[0].part&&[2,3,5,9,10,11,12,17].includes(d.a[0].t)&&(d.a[0].t===9||!d.a[0].numbered)&&(!hasDock&&packing==='center'||[9,10,11,12,17].includes(d.a[0].t))){ws[0]=U;total=U}
let flexible=d.a.map((o,i)=>fillItem(o)?i:-1).filter(i=>i>=0)
if(flexible.length){for(let i of flexible)ws[i]+=(U-total)/flexible.length;total=U}
const free=Math.max(0,U-total),rightAt=d.a.findIndex(o=>o.dock==='right')
const gap=!hasDock&&packing==='edges'&&ws.length>1?free/(ws.length-1):0
let x=hasDock?0:packing==='right'?free:packing==='left'||gap?0:free/2
if(d.sample){x=0;ws[0]=U}
function arrow(cx,cy,dir=0,size=DESIGN.arrow,col='#080808'){c.save();c.translate(cx,cy);c.rotate(dir*Math.PI/4);c.scale(size/40,size/40);c.translate(-20,-20);c.fillStyle=col;c.fill(new Path2D('M0 19.8869L0 27.995L16.8386 10.8496V40H22.8122V10.8496L39.6509 27.995V19.8869L19.8254 0L0 19.8869Z'));c.restore()}
function big(v,x,w,align='center'){txt(v,x,80,DESIGN.number,w,align,400)}
function pair(a,b,p,w,align='left',bold=false){txt(a,p,DESIGN.baseCN,DESIGN.cn,w,align,bold?700:400);txt(b,p,DESIGN.baseEN,DESIGN.en,w,align,bold?600:400)}
layout=[]
d.a.forEach((o,i)=>{
if(i===rightAt)x+=free;else if(i)x+=gap
let w=ws[i],right=o.side==='right'||(o.side==='auto'&&i>d.a.length/2-0.5)
layout.push({start:x/U,end:(x+w)/U})
if(o.hidden)return
mode=o.fit||'shrink'
const allocated=w,origin=x
c.save();c.beginPath();c.rect(x,0,w,100);c.clip()
const natural=width(o)
if(o.sizeMode==='fixed'&&w<natural&&![6,7].includes(o.t)){
 c.translate(x,50);c.scale(w/natural,w/natural);c.translate(-x,-50);w=natural
}
if(o.t===3||o.t===4||o.yellow)rect(x,0,w,100,'#ffda00')
ink='#060606'
let color=o.frozen||d.colors[o.num]||'#0075bf',mid=x+w/2
if([1,2,5,6,7,13,14,16,17].includes(o.t)||o.paint){
 const bg=o.paint|| (o.bg==='line'?d.colors[o.fillLine]||o.fillColor||color:fills[o.bg]||fills.white)
 rect(x,0,w+.01,100,bg);ink=contrast(bg)
}
if([1,2,3,4,5,13,16].includes(o.t))ink=textInk(o,ink,o.paint||([3,4].includes(o.t)?fills.yellow:fills[o.bg]||fills.white))
if(o.t===9){
let bg=o.paint||(o.inside?fills.yellow:fills.green);ink=textInk(o,contrast(bg),bg);rect(x,0,w,100,bg)
let lane=w/Number(o.lanes)
if(+o.lanes>1){
rect(x,34,w,66,fills.gray)
for(let j=0;j<+o.lanes;j++){
let start=x+j*lane
txt(o.numbered?(o.code||'1')+' '+(o.inside?'出口':'入口'):o.cn,start+12,25,22,lane*.44,'left',400)
txt(o.numbered?(o.inside?'Exit ':'Entrance ')+(o.code||'1'):o.en,start+lane-12,23,14,lane*.45,'right',400)
arrow(start+lane/2,67,o.dir||0,48,'white')
if(j)rect(start-1.5,0,3,100,fills.gray)
}
}else{
for(let j=0;j<+o.lanes;j++){
let center=x+lane*(j+.5),pad=Math.min(16,(lane-100)/10),limit=(lane-100)/2-pad*1.5
rect(center-50,0,100,100,'white');arrow(center,50,o.dir||0)
pair(o.station||'',o.stationEn||'',center-50-pad,limit,'right',false)
if(o.numbered){
let start=center+50+pad,nw=Math.min(numberWidth(o.code||'1'),limit*.55)
big(o.code||'1',start,nw,'left');pair(o.inside?'出口':'入口',o.inside?'Exit':'Entrance',start+nw+4,Math.max(1,limit-nw-4),'left',false)
}else pair(o.cn,o.en,center+50+pad,limit,'left',false)
}
}
}else if(o.t===13){
 const align=o.align||'left'
 pair(o.cn,o.en,align==='center'?mid:align==='right'?x+w-DESIGN.pad:x+DESIGN.pad,w-24,align)
}else if(o.t===14){
 const icon=iconImgs[o.icon]
 if(icon?.naturalWidth){
  if(ink==='white'){
   if(!whiteIcons.has(icon)){
    const mask=document.createElement('canvas');mask.width=mask.height=512
    const mc=mask.getContext('2d');mc.drawImage(icon,0,0,512,512)
    mc.globalCompositeOperation='source-in';mc.fillStyle='white';mc.fillRect(0,0,512,512)
    whiteIcons.set(icon,mask)
   }
   c.drawImage(whiteIcons.get(icon),mid-40,10,80,80)
  }else c.drawImage(icon,mid-40,10,80,80)
 }
}else if(o.t===16){
 rect(x+5,20,BAND,80,o.num?color:'#9aa6b1')
 const pos=x+BAND+14,limit=w-BAND-22
 txt(o.track||'—',pos,46,42,limit)
 txt(o.lineCN||'选择线路',pos,71,19,limit)
 txt(o.lineEN||'Select line',pos,89,13,limit)
}else if(o.t===17){
 const primary=o.detached?null:d.network.find(l=>l.num===o.num)
 const matches=primary?[primary,...(o.part?[]:d.network.filter(l=>l!==primary&&l.list.some(row=>o.sid?row[4]===o.sid:row[0]===o.cn)))]:[]
 const badges=matches.map(l=>({line:l,cn:titleCN(l),en:titleEN(l),prefix:short(l),id:l===primary?o.at:l.list.findIndex(row=>o.sid?row[4]===o.sid:row[0]===o.cn),col:d.colors[l.num]||color}))
 if(!badges.length&&o.num)badges.push({cn:o.lineCN,en:o.lineEN,prefix:o.abbr||o.num,id:o.at,col:color})
 if(o.part&&o.part!=='circle')badges.length=0
 if(!badges.length&&(!o.part||o.part==='circle'))badges.push({cn:'线路',en:'Line',prefix:'—',id:-1,col:color})
 const number=o.exitMode!=='text',exit=o.part&&o.part!=='exit'?'':number?o.exitCode:o.exitText
 const stationCN=o.cn||'本站',stationEN=o.en||'Station'
 const exitW=exit?exitWidth(o):0
 const nameW=o.part&&o.part!=='name'?0:Math.max(62,Math.min(155,Math.max(boldWidth(stationCN,28),measure(stationEN,16))))
 const step=o.compact?72:58
 const natural=badges.length*step+nameW+(exitW&&!o.part?10:0)+exitW
 const scale=o.part?1:Math.min(1,(w-12)/Math.max(1,natural)),baseInk=ink
 c.save();c.translate(mid,50);c.scale(scale,scale);c.translate(-natural/2,-50)
 let pos=0
 for(const badge of badges){
  const cx=pos+step/2,cy=o.compact?50:60,radius=o.compact?30:22
  if(!o.compact){
   txt(badge.cn,cx,22,11,step-4,'center',500);txt(badge.en,cx,33,8,step-4,'center')
  }
  for(const [r,paint] of [[radius,badge.col],[radius*DESIGN.ring,o.paint||(o.bg==='gray'?fills.gray:'white')]]){
   c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.fillStyle=paint;c.fill()
  }
  txt(badge.prefix,cx,cy-2,radius*.65,radius*1.15,'center',700)
  txt(badge.id>=0?stationNo(badge.line?.list[badge.id],badge.id):'—',cx,cy+radius*.59,radius*.65,radius*1.15,'center',700)
  pos+=step
 }
 if(nameW){
  const room=o.part?w-10:nameW
  txt(stationCN,pos+nameW/2,52,28,room,'center',650)
  txt(stationEN,pos+nameW/2,73,16,room,'center',500)
 }
 if(exit){
  pos+=nameW+(o.part?0:10)
  rect(pos,29,exitW,42,fills.yellow);ink='#111'
  const label=number?'出口':exit,en=number?'Exit':o.exitEn||'Exit'
  if(number)txt(exit,pos+6,57,20,exitW-44,'left',400)
  const at=number?pos+exitW-35:pos+exitW/2,align=number?'left':'center',room=number?31:exitW-8
  txt(label,at,49,15,room,align);txt(en,at,61,10,room,align)
 }
 c.restore();ink=baseInk
}else if(o.t===10){
 const left=o.side!=='right',sign=left?1:-1,edge=left?x:x+w
 const plate=o.paint||(o.dark||o.hall?fills.gray:color);rect(x,0,w,100,plate);ink=textInk(o,o.paint?contrast(plate):'#ffffff',plate)
 const tw=Math.min(numberWidth(o.track),w*.22),gap=12
 big(o.track,edge+sign*(13+tw/2),tw)
 const cn=o.lineCN||'线路',en=o.lineEN||'Line',hasDest=!!(o.cn||o.en)
 const space=w-tw-40-(o.dark?BAND+gap:0)
 const lw=Math.min(space*(hasDest ? .49 : 1),Math.max(65,measure(cn,DESIGN.cn),measure(en,DESIGN.en)))
 const dw=Math.max(1,space-lw-gap)
 const align=left?'left':'right'
 let linePos=edge+sign*(tw+23)
 if(o.hall){
  const seam=x+w*.49
  rect(seam-BAND/2,20,BAND,80,color)
  const a=seam-BAND/2-12,b=seam+BAND/2+12
  const titlePos=left?a:b,desPos=left?b:a,limit=w*.49-tw-BAND/2-43
  pair(cn,en,titlePos,limit,left?'right':'left')
  pair(o.cn,o.en,desPos,w*.46-20,align)
 }else{
  // Both lines share the edge facing the stripe, even when the English name is shorter.
  if(o.dark)pair(cn,en,linePos+sign*lw,lw,left?'right':'left')
  else pair(cn,en,linePos,lw,align)
  let dp=linePos+sign*(lw+gap)
  if(o.dark){rect(left?dp:dp-BAND,20,BAND,80,color);dp+=sign*(BAND+gap)}
  pair(o.cn,o.en,dp,dw,align)
 }
}else if(o.t===11){
let rev=!!o.reverse,pointsLeft=o.leftward??rev,code=o.code||"01",letter=o.prefix||o.abbr||o.num||''
function disc(cx,cy,r,id){
for(let [rr,col] of [[r,'#ffffff'],[r-.75,'#cbd3d1'],[r-1.6,'white']]){c.fillStyle=col;c.beginPath();c.arc(cx,cy,rr,0,Math.PI*2);c.fill()}
ink='#121619';txt(letter,cx,cy-r*.14,r*.67,r*1.4,'center',700);txt(String(id),cx,cy+r*.61,r*.88,r*1.55,'center',700)
}
if(o.square){
rect(mid-47,3,94,31,color)
c.fillStyle=color;c.beginPath();c.arc(mid,23.5,20.2,0,Math.PI*2);c.fill()
c.fillStyle='white';c.beginPath();c.arc(mid,23.5,15.3,0,Math.PI*2);c.fill()
ink='#0b0b0e';txt(letter,mid,21,13,23,'center',700);txt(String(code),mid,34,14,24,'center',700)
txt(o.cn,mid,o.reading?66:70,21,88,'center',700)
if(o.reading)txt(o.reading,mid,79,10,87,'center',600)
txt(o.en,mid,o.reading?91:86,10,86,'center',700)
}else{
rect(x,68,w,32,color)
let title=Array.from(o.cn).length<=4?Array.from(o.cn).join(' '):o.cn
txt(title,mid,o.reading?29:35,26,w*.48,'center',700)
if(o.reading)txt(o.reading,mid,46,12,w*.48,'center',600)
txt(o.en,mid,64,15,w*.49,'center',700)
for(let j of [-1,1]){
let delta=(pointsLeft===rev?j:-j),n=delta===1?o.after:o.before;if(!n)continue
let forward=pointsLeft?j===-1:j===1,px=j===1?x+w-10:x+10,align=j===1?'right':'left'
ink=forward?'#101010':'#888b89'
if(forward)arrow(px-j*12,18,j===1?2:6,20)
txt(n,px,forward?43:44,15,w*.225,align,forward?700:500)
let reading=delta===1?o.nextRead:o.prevRead
if(reading)txt(reading,px,54,8,w*.22,align)
txt((delta===1?o.ae:o.be)||'',px,64,9,w*.225,align,forward?600:400)
if(forward)disc(px-j*11,84,11,(delta===1?o.afterCode:o.beforeCode)||String((Number(code)||1)+delta).padStart(2,'0'))
}
disc(mid,84,15,code)}
 }else if(o.t===12&&o.scheme){
metroStrip(c,o,x,w,color,rect,arrow)
}else if(o.t===12){
let a=stops(o),count=a.length,idx=Math.min(count,Math.max(1,parseInt(o.current)||1))-1
if(count){
let rev=!!o.reverse,left=o.leftward??false,flip=rev!==left
let step=(w-52)/Math.max(1,count),pos=j=>x+26+step*((flip?count-1-j:j)+.5)
let center=pos(idx),start=x+10,end=x+w-10,grey='#c2c6ca',accent='#cd2822'
let h=step<24?11:step<40?13:15
rect(start,42,end-start,15,color)
if(rev?idx<count-1:idx>0)rect(left?center:start,42,left?end-center:center-start,15,grey)
let arriving=rev?idx>0:idx<count-1
if(arriving)arrow(left?x+10:x+w-10,49.5,left?6:2,18,color)
a.forEach((v,j)=>{
let u=pos(j),closed=unfinished(find(o.num)?.list[j]),here=j===idx&&!closed,past=closed||(rev?j>idx:j<idx);if(closed)rect(u-step/2,42,step,15,grey)
ink=here?accent:past?'#92989e':'#20242a'
let angle=step<27?.95:.72
c.save();c.translate(u-2,36);c.rotate(-angle)
txt(v+(closed?'（未完工）':''),0,0,h,Math.min(32/Math.sin(angle),(step+15)/Math.cos(angle)),'left',here?700:500);c.restore()
rect(u-1,42,2,15,'#fff')
rect(u-.75,57,1.5,here?13:7,here?accent:past?'#b4b8bd':'#373a40')
if(here){
c.beginPath();c.moveTo(u-6,40);c.lineTo(u+6,40);c.lineTo(u,49);c.closePath();c.fillStyle=accent;c.fill()
}
let labelInk=ink
ink=past?'#53595e':contrast(color)
if(step>=30)txt(stationNo(o.detached?null:find(o.num)?.list[j],j),u+(left?-1:1)*Math.min(12,step*.31),53,9,14,'center',600)
ink=labelInk
let en=o.english?.[j]||''
if(step<62){
c.save();c.translate(u+2,here?74:67);c.rotate(-.69);txt(en,0,0,10,here?32:41,'right',here?700:400);c.restore()
}else txt(en,u,here?83:79,12,step-4,'center',here?700:400)
if(here&&step>=50)txt('本站',u,96,10,step-4,'center',700)
})
}else txt('请在首页添加车站',mid,58,20,w-32,'center')
}else if(o.t===3&&o.numbered){let nw=numberWidth(o.code||'1');big(o.code||'1',x+14,nw,'left');pair(o.cn,o.en,x+nw+30,w-nw-40)
}else if(o.t===0){
if(o.turn){
c.save();c.translate(mid,50);c.rotate(o.dir*Math.PI/4);if(o.turn==='right')c.scale(-1,1)
c.fillStyle=ink;c.fill(new Path2D('M 27 32 H 17 V -6 A 16 16 0 0 0 -15 -6 V 9 H -2 L -20 30 L -38 9 H -25 V -6 A 26 26 0 0 1 27 -6 Z'));c.restore()
}else arrow(mid,50,o.dir,DESIGN.arrow,ink)
}else if(o.t===1){
rect(right?x+w-BAND-6:x+6,20,BAND,80,color)
if(o.named){pair(o.lineCN,o.lineEN,right?x+w-48:x+48,w-58,right?'right':'left')}else{big(o.num,right?x+w-41:x+41,w-110,right?'right':'left')
pair('号线','Line',right?x+64:x+w-64,59,right?'right':'left')}
}else if(o.t<6){
let align=o.align||'left',p=align==='center'?mid:align==='right'?x+w-DESIGN.pad:x+DESIGN.pad
pair(o.cn,o.en,p,w-2*DESIGN.pad,align)
}else if(o.t===6)rect(mid-1,13,2,74,o.paint?contrast(o.paint):o.bg==='gray'?'white':'#717171')
c.restore();x=origin+allocated})
return {layout,lines,W,H,Y,min}
}
