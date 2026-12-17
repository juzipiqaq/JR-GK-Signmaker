function defaults(o){
if(o.t===17&&!o.part){d.w=3;d.h=o.compact?70:100}
else if(o.t===11||o.t===12){d.w=o.t===11?(o.square?1:3):3;d.h=100}
else if(o.t===9&&+o.lanes===1){d.w=5;d.h=70}
}
function make(t){if(t>=100)return {t:14,icon:t-100};if(t===13)return ticketGate();let o=raw(t);if(!d.a.length)defaults(o);if(o.num)sync(o,active());return o}
const templates=['','','站厅_线路指引A','空白导视','入口_闸外','改札_闸外','改札_闸内','出口_闸内','站厅_出站与换乘','站厅_站台指引B','站台_站台指引双向','站台_站台指引单向','站名牌A','JR 站序图','站台_出站与换乘','出口_站外指引','改札','站名牌B','站序图','站序图 B','站厅_站台指引A','车站标牌A','车站标牌B','出口A','出口B','线路A型','纵向站序图']
function nextLabel(kind){
 const prefix=templates[kind]+' ',labels=new Set(d.saved.map(p=>p.label))
 let n=1;while(labels.has(prefix+n))n++
 return prefix+n
}
// Store placement separately from the live canvas so page switches never inherit another page's pin.
