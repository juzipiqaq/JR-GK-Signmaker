function wall(mode){
 const lines=[active(),...d.network.filter(l=>l!==active())].filter(Boolean)
 const group=(dir,cn,en,index)=>({dir,cn,en,code:'',routes:mode==='line'?lines.slice(index,index?index+1:3).map(l=>l.num):[],details:''})
 const groups=mode==='line'?[group(6,'','',0),group(2,'站台','Platforms',3)]:[group(6,'东口','East Exit',0),group(1,'西口','West Exit',0)]
 if(mode==='wide'){groups.pop();groups[0].details='站前广场 | Station Square\n公交车站 | Bus Terminal\n出租车 | Taxi'}
 return {t:21,mode,groups,rows:3}
}
function tall(model){return model.a.length===1&&(model.a[0].t===21||model.a[0].vertical)}
function drawTall(model,canvas,c){
 const o=model.a[0],map=o.t===12,wide=o.mode==='wide',rail=o.mode==='line',cols=wide?2:1
 const list=map?stops(o):[],notes=g=>g.details.split('\n').map(v=>v.trim()).filter(Boolean)
 const factor=map?1:wide?.8:.5,stride=g=>(wide?62:106)+notes(g).length*(wide?36:30)+(rail?g.routes.length*67:0)
 const needed=map?65+list.length*23:factor*((wide?12:34)+o.groups.reduce((a,g)=>a+stride(g),0))
 const rows=Math.max(Number(o.rows)||3,Math.ceil(needed/100)),h=rows*100,w=cols*100
 canvas.width=cols*model.r;canvas.height=rows*model.r;c.scale(model.r/100,model.r/100)
 const ink='#14181c',gray='#bdc2c7',red='#bd2037'
 function rect(x,y,width,height,col){c.fillStyle=col;c.fillRect(x,y,width,height)}
 function text(v,x,y,size,room,col=ink,b=400,align='left'){c.fillStyle=col;c.textAlign=align;c.font=font(size,b);fitLabel(c,String(v??''),x,y,room,o.fit)}
 function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
 function arrow(x,y,dir,size,col=ink){
  c.save();c.translate(x,y);c.rotate(dir*Math.PI/4);c.scale(size/40,size/40);c.fillStyle=col;c.fill(new Path2D('M-20 0L0 -20L20 0L15 5L3.5 -7V20H-3.5V-7L-15 5Z'));c.restore()
 }
 if(!map){if(!wide)c.translate(25,0);c.scale(factor,factor)}
 rect(0,0,wide?w/factor:w,h/factor,map||rail?'white':fills.yellow)
 if(map){
  const line=model.network.find(l=>l.num===o.num),color=o.frozen||model.colors[o.num]||'#0075bf'
  const code=o.abbr||o.num||'',rev=!!o.reverse,up=!!o.leftward,flip=rev!==up
  const current=Math.max(0,Math.min(list.length-1,(+o.current||1)-1)),step=(h-58)/Math.max(1,list.length)
  const y=i=>38+step*((flip?list.length-i-1:i)+.5)
  disc(15,16,10,color);disc(15,16,7,'white');text(code,15,19,9,12,ink,700,'center')
  text((o.lineCN||'线路')+(line?.loop?(rev?' · 内环':' · 外环'):''),30,15,11,66,ink,700);text(o.lineEN||'Line',30,24,7,66)
  if(!list.length)text('请在首页添加车站',50,60,9,90,ink,400,'center')
  else{
   const beyond=rev?current>0:current<list.length-1,endColor=line?.loop||beyond?color:gray
   rect(8,36,14,h-51,endColor)
   if(line?.loop){}else if(up)rect(8,y(current),14,h-15-y(current),gray)
   else rect(8,36,14,y(current)-36,gray)
   c.fillStyle=color;c.beginPath()
   c.moveTo(8,up?36:h-15);c.lineTo(22,up?36:h-15);c.lineTo(15,up?25:h-4);c.closePath();c.fill()
   list.forEach((v,i)=>{
    const closed=unfinished(line?.list[i]),cy=y(i),here=i===current&&!closed,past=closed||!line?.loop&&(rev?i>current:i<current),col=here?red:past?'#858c93':ink
    if(closed)rect(8,cy-step/2,14,step,gray);disc(15,cy,6.6,'white');if(here)disc(15,cy,6,red)
    text(code,15,cy-.4,5.3,9,here?'white':col,600,'center');text(String(i+1).padStart(2,'0'),15,cy+4.8,6.1,10,here?'white':col,700,'center')
    text(v+(closed?'（未完工）':''),27,cy-1,9.3,48,col,here?700:500);text(o.english?.[i],27,cy+6.6,6,48,col)
    const time=line?.list[i]?.[2],base=line?.list[current]?.[2]
    if(!here&&time!=null&&time!==''&&base!=null&&base!==''&&Number.isFinite(time-base))text(Math.abs(time-base),98,cy+2,6,10,col,500,'right')
    const links=model.network.filter(l=>l!==line&&l.list.some(a=>line?.list[i]?sameStop(a,line.list[i]):a[0]===v))
    links.forEach((l,k)=>{
     const r=Math.min(5,9/links.length),py=cy+(k-(links.length-1)/2)*2*r
     disc(82,py,r,model.colors[l.num]||ink);disc(82,py,r*.73,'white');text(short(l),82,py+r*.3,r*.9,r*1.23,ink,700,'center')
    })
   })
  }
 }else{
  const wallWidth=w/(wide?factor:1);let y=wide?10:28
  for(const g of o.groups){
   const start=y,right=[1,2,3].includes(+g.dir),align=right?'right':'left',x=right?wallWidth-9:9
   arrow(wide?(right?wallWidth-28:28):(right?64:36),y+24,+g.dir,wide?42:54)
   const title=[g.code,g.cn].filter(Boolean).join(' ')
   if(wide){text(title,right?wallWidth-56:56,y+23,DESIGN.wallCN/factor,136,ink,600,align);text(g.en,right?wallWidth-56:56,y+35,DESIGN.wallEN/factor,136,ink,400,align);y+=58}
   else{
    y+=64
    if(rail)for(const num of g.routes){
     const l=model.network.find(l=>l.num===num);if(!l)continue
     rect(9,y,82,11,model.colors[num]||ink);text(titleCN(l),x,y+30,DESIGN.wallCN/factor,82,ink,600,align);text(titleEN(l),x,y+44,DESIGN.wallEN/factor,82,ink,400,align)
     const end=g.ends?.[num]||'last',dest=endStop(l,end)
     if(l.loop&&['first','last'].includes(end)){text(end==='first'?'内环':'外环',x,y+55,10,82,ink,500,align);text(end==='first'?'Inner Loop':'Outer Loop',x,y+64,8,82,ink,400,align)}
     else
     if(dest){text(dest[0]+' 方向',x,y+55,10,82,ink,500,align);text('For '+dest[1],x,y+64,8,82,ink,400,align)}
     y+=67
    }
    text(title,x,y+16,DESIGN.wallCN/factor,82,ink,600,align);text(g.en,x,y+30,DESIGN.wallEN/factor,82,ink,400,align);y+=35
   }
   for(const row of notes(g)){const [cn,en]=row.split(/[|｜]/);text(cn.trim(),x,y+13,DESIGN.wallCN/factor,wallWidth-18,ink,600,align);text(en?.trim(),x,y+25,DESIGN.wallEN/factor,wallWidth-18,ink,400,align);y+=wide?36:30}
   y=start+stride(g)
  }
 }
 return {lines:cols,rows,W:canvas.width,H:canvas.height,Y:0,min:cols,layout:[{start:0,end:1}]}
}
function wallControls(f,o){
 function edit(label,g,key,choices){
  const l=document.createElement('label'),el=document.createElement(choices?'select':key==='details'?'textarea':'input')
  l.textContent=label;el.setAttribute('aria-label',label);f.append(l,el)
  if(choices)options(el,choices)
  if(!choices)el.maxLength=key==='details'?1200:60
  el.value=g[key];el.onfocus=record
  el.oninput=()=>{g[key]=key==='dir'&&g.routes?+el.value:el.value;d.keep=true;draw()}
 }
 o.groups.forEach((g,i)=>{
  const heading=document.createElement('h3');heading.textContent='方向组 '+(i+1);f.append(heading)
  edit('箭头',g,'dir',Array.from('↑↗→↘↓↙←↖').map((v,j)=>[j,v]))
  if(o.mode==='line'){
   if(!d.network.length){const p=document.createElement('p');p.textContent='在首页保存线路后可勾选多条线路。';f.append(p)}
   for(const l of d.network){
    const label=document.createElement('label'),b=document.createElement('input')
    b.type='checkbox';b.style.width='auto';b.checked=g.routes.includes(l.num)
    b.onchange=()=>change(()=>{g.routes=b.checked?[...g.routes,l.num]:g.routes.filter(n=>n!==l.num)})
    label.append(b,' '+titleCN(l));f.append(label)
    if(b.checked){
     g.ends??={};g.ends[l.num]??='last'
     if(!directions(l).some(([key])=>key===g.ends[l.num]))g.ends[l.num]='last'
     edit(titleCN(l)+' · 运行方向',g.ends,l.num,directions(l))
    }
   }
  }else edit('出口编号（选填）',g,'code')
  edit('中文',g,'cn');edit('English',g,'en');edit('地点列表 · 每行 中文 | English',g,'details')
  if(o.groups.length>1)button(f,'移除此组',()=>change(()=>o.groups.splice(i,1)))
 })
 button(f,'＋ 添加方向组',()=>change(()=>o.groups.push({dir:2,cn:'',en:'',code:'',routes:[],details:''})))
}

