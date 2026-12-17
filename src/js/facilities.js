const whiteIcons=new WeakMap()
const iconImgs=artData.map(([label,url],index)=>{
let img=new Image();img.onload=()=>{if(d.a.some(o=>o.t===14&&+o.icon===index))draw()};img.src=url
let b=button($('facilities'),label,()=>change(()=>{sel=sel<0?d.a.length:sel+1;d.a.splice(sel,0,{t:14,icon:index})}))
b.prepend(img);b.draggable=true;img.draggable=false;b.ondragstart=e=>begin(e,{t:100+index});b.ondragend=finish
return img
})
