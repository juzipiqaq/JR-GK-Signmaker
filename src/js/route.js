function metroStrip(c,o,x,w,color,rect,arrow){
let a=stops(o),idx=Math.min(a.length-1,Math.max(0,(parseInt(o.current)||1)-1)),line=o.detached?null:find(o.num),data=line?.list||[],left=!!o.leftward,rev=!!o.reverse,flip=left!==rev
let code=o.abbr||o.num,cn=o.lineCN||o.num+'号线',en=o.lineEN||'Line '+o.num
function textAt(t,u,v,size,max,fill='#15191e',weight=400,align='center'){
c.font=font(size,weight);c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=fill;fitLabel(c,String(t||''),u,v,max,o.fit)
}
function circle(u,v,r,fill){c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function ring(u,v,r,code,col){circle(u,v,r,col);circle(u,v,r*.66,'white');textAt(code,u,v+r*.33,r*.92,r*1.12,'#18191c',700)}
if(!a.length){textAt('请在首页添加车站',x+w/2,54,16,w-30);return}
let mid=x+w/2
let cnTitle=cn+(line?.loop?(rev?' · 内环':' · 外环'):''),enTitle=en
c.font=font(10,700);let titleWidth=Math.min(w*.34,Math.max(45,c.measureText(cnTitle).width))
c.font=font(6.8,500);titleWidth=Math.min(w*.34,Math.max(titleWidth,c.measureText(enTitle).width))
let tx=mid-(titleWidth+23)/2
ring(tx+9,11,8.6,code,color)
textAt(cnTitle,tx+22,10,10,titleWidth,'#111',700,'left')
textAt(enTitle,tx+22,18,6.8,titleWidth,'#18202b',500,'left')
let step=(w-54)/a.length,pos=i=>x+27+((flip?a.length-1-i:i)+.5)*step,y=70,r=Math.min(7.1,step*.4),red='#bd2037',gray='#bdc2c7'
let center=pos(idx),start=x+3,end=x+w-3,h=8,tip=12,lo=start+(left?tip:0),hi=end-(left?0:tip)
let hasPast=rev?idx<a.length-1:idx>0,hasNext=rev?idx>0:idx<a.length-1
let fill=line?.loop||hasNext?color:gray
rect(lo,y-h,hi-lo,2*h,fill)
if(hasPast&&!line?.loop)rect(left?center:lo,y-h,left?hi-center:center-lo,2*h,gray)
c.fillStyle=color;c.beginPath();c.moveTo(left?lo+.3:hi-.3,y-h);c.lineTo(left?start:end,y);c.lineTo(left?lo+.3:hi-.3,y+h);c.closePath();c.fill()
a.forEach((v,i)=>{
const closed=unfinished(data[i]);let u=pos(i),past=!line?.loop&&(rev?i>idx:i<idx),here=i===idx&&!closed,ink=closed?'#888f96':here?red:past?'#93999f':'#14191f'
let cnSize=Math.min(9.2,step*.34),enSize=Math.min(6,step*.22)
c.save();c.translate(u-4,53);c.rotate(-Math.PI/4)
textAt(v+(closed?'（未完工）':''),0,0,cnSize,Math.min(36,step*1.25),ink,here?700:600,'left')
textAt(o.english?.[i]||'',0,enSize+1.2,enSize,Math.min(47,step*1.35+10),ink,here?700:400,'left')
c.restore()
if(closed)rect(u-step/2,y-h,step,2*h,gray);circle(u,y,r,'white')
if(here)circle(u,y,r-.65,red)
textAt(code,u,y-.5,r*.77,r*1.4,here?'white':ink,600);textAt(String(i+1).padStart(2,'0'),u,y+r*.72,r*.94,r*1.67,here?'white':ink,700)
let time=data[i]?.[2],base=data[idx]?.[2],valid=t=>t!=null&&t!==''&&Number.isFinite(+t)
let showTime=valid(base)&&valid(time)&&!here
let links=d.network.filter(l=>l.num!==o.num).map(l=>({line:l,index:l.list.findIndex(st=>data[i]?sameStop(st,data[i]):st[0].trim()===v.trim())})).filter(t=>t.index>=0)
let rad=Math.min(6.8,(step-2)/Math.max(1,links.length*2.25))
let cy=89,sideTime=showTime&&links.length&&step>=links.length*rad*2.25+20
if(showTime){
if(links.length&&!sideTime){rad=Math.min(rad,5.65);cy=92}
textAt(String(Math.abs(time-base)),sideTime?u+links.length*rad*1.125+4:u,sideTime?91:84,5.8,sideTime?9:step-2,ink,500)
}
links.forEach(({line,index},k)=>{
let cx=u+(k-(links.length-1)/2)*rad*2.25-(sideTime?4:0)
circle(cx,cy,rad,d.colors[line.num])
circle(cx,cy,rad*.82,'white')
textAt(short(line),cx,cy-rad*.09,rad*.68,rad*1.18,'#15191e',700)
textAt(String(index+1).padStart(2,'0'),cx,cy+rad*.56,rad*.76,rad*1.2,'#15191e',700)
})
})
}
