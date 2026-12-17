const stops=o=>o.stops.split(/[,，、；;\n]/).map(v=>v.trim()).filter(Boolean).slice(0,100)
const ticketGate=()=>({t:13,cn:'改札',en:'Gates',bg:'yellow',align:'left'})
function preset(n){
if(n===26)return [{...route(),vertical:true,rows:3}]
if(n>=23&&n<=25)return [wall(['exit','wide','line'][n-23])]
let l=L(),p=platform(),q=platform('right','2','2','目的地 方向','For Destination'),e=T('东口','East Exit',3),y={...A(4),yellow:true}
return [[],[],[A(6),lineGroup(),{t:7,bg:'white',span:'10',stretch:true},{...lineGroup('3·4'),alternate:true},A()],[],[gate()],[gate(false,'3')],[gate(true,'3')],[gate(true)],[A(6),T('西口','West Exit',3),l,T(),e,A(2)],[p,A(),d.network.length>1?{...q,alternate:true}:q],[p,q],[{...p,dark:true,end:'last'}],[station()],[route()],[y,e,T('西口','West Exit',3),{t:7,bg:'white',span:'10',stretch:true},{...T(),align:'right'},l,A(4)],[{...A(6),yellow:true},{...T('歌舞伎町方向','For Kabukicho',3),align:'left',stretch:true,wayfinding:true,end:'custom',num:'2'},{...T('新宿三丁目方向','For Shinjuku-sanchome',3),align:'right',stretch:true,wayfinding:true,end:'custom',num:'2'},{...A(2),yellow:true}],[{...A(),yellow:true},ticketGate()],[{...station(),square:true}],[{...route(),scheme:'A'}],[{...route(),scheme:'B'}],[{...p,dark:true,hall:true,end:'last'}],[board()],[{...board(),compact:true}]][n]}
