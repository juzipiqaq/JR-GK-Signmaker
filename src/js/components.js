const names=['普通箭头','线路标识','目的地方向','出口','出口','双语文字','分隔线','留白','出口箭头','进出站口','站台方向','站名牌','站序图','改札','设施图标','掉头箭头','站厅线路组','车站标牌A','圆形线路图标','站名图标','出口图标','墙面指引']
const linkTypes=[1,2,9,10,11,12,16,17]
const localTypes=[9,10,11,12,17]
const board=()=>({t:17,num:'2',bg:'white',exitMode:'number',exitCode:'B5',exitText:'东口',exitEn:'East Exit'})
const lineGroup=(track='1·2')=>({t:16,num:'2',track})
const A=(dir=0)=>({t:0,dir}),L=(num='2',side='left')=>({t:1,num,side}),T=(cn='目的地 方向',en='For Destination',t=2)=>({t,cn,en,align:'left',...(t===2?{end:'last',num:'2'}:{})})
const fresh=()=>[A(),L(),T(),T('东口','East Exit',3),T('东改札','East Gates',4),T('站厅','Concourse',5),{t:6},{t:7}]
const gate=(inside=false,lanes='1')=>({t:9,num:'2',inside,lanes,cn:'东口',en:inside?'East Exit':'East Entrance'})
const platform=(side='left',num='2',track='1',cn='目的地 方向',en='For Destination')=>({t:10,num,side,track,cn,en,dark:false})
const station=()=>({t:11,num:'2',cn:'',en:'',before:'',after:'',code:''})
const route=()=>({t:12,scheme:'A',num:'2',stops:'',current:'1',reverse:false})
const partNames=['circle','name','exit']
function raw(t){if(t>=18&&t<=20)return {...board(),part:partNames[t-18],compact:true,...(t===20?{num:''}:{})};if(t===16)return lineGroup();if(t===17)return board();return [...fresh(),{...A(),yellow:true},gate(),platform(),station(),route()][t]}
