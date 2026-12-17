const latinStack=()=>[...new Set([d.en||'Frutiger','Helvetica Neue','Arial'])]
const hanStack=()=>[...new Set([d.zh||'Source Han Sans SC',...(d.zh==='PingFang SC'?[]:['思源黑体']),'PingFang SC','Microsoft YaHei'])]
const fontStack=()=>[...latinStack(),...hanStack()].map(x=>JSON.stringify(x)).join(',')+',sans-serif'
const font=(s,b=400)=>b+' '+s+'px '+fontStack()
function numberWidth(s){return Math.max(54,measure(String(s),82)+4)}
function measure(s,z){ctx.font=font(z);return ctx.measureText(s).width}
function boldWidth(t,z=29){ctx.font=font(z,700);return ctx.measureText(t||'').width}
function gateWidth(o){return 100+2*(26+Math.max(76,measure(o.cn||'',29),measure(o.station||'',29),measure(o.en,19),measure(o.stationEn||'',19)))}
const BAND=30
const fills={white:'#ffffff',yellow:'#ffda00',gray:'#30363b',green:'#16834c'}
function exitWidth(o){
 return Math.min(136,Math.max(72,measure(o.exitMode==='text'?o.exitText||'出口':o.exitCode||'A',o.exitMode==='text'?17:20)+(o.exitMode==='text'?16:49)))
}
function width(o){
if(o.t===17)return ({circle:o.compact?72:78,name:Math.max(90,Math.min(166,measure(o.cn||'本站',28)+24)),exit:exitWidth(o)})[o.part]||300
if(o.t===16)return Math.min(270,Math.max(155,54+Math.max(measure(o.track,42),measure(o.lineCN||'线路',19),measure(o.lineEN||'Line',13))))
if(o.t===14)return 100
if(o.t===13)return Math.max(measure(o.cn,29),measure(o.en,19))+32
if(o.t===9)return +o.lanes===1?Math.max(gateWidth(o),o.numbered?100+2*(numberWidth(o.code||'1')+98):0):+o.lanes*Math.max(178,measure(o.numbered?o.code+' 入口':o.cn,22)+measure(o.en,14)+44)
if(o.t===10)return o.hall?400:335
if(o.t===11)return o.square?100:300
if(o.t===12)return Math.max(300,54+stops(o).length*20)
if(o.t===3&&o.numbered)return 45+numberWidth(o.code||'1')+Math.max(85,measure(o.cn,29),measure(o.en,19))
if(o.t===0)return 100
if(o.t===1&&o.named)return 60+Math.max(measure(o.lineCN,29),measure(o.lineEN,19))
if(o.t===1)return 110+numberWidth(o.num)
if(o.t===6)return 12
if(o.t===7)return Number(o.span)||40
return Math.ceil(Math.max(measure(o.cn,29),measure(o.en,19))+24)}
