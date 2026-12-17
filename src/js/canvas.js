function load(n){$('searchPages').value='';
initPages()
if(d.keep===true||(d.keep!==false&&(d.a.length||d.kind!=null||d.label!=='导视 1'))){d.saved.push(capture());d.uid=++d.serial}
delete d.flowSlots?.[d.uid];delete d.folderPins[d.uid];d.keep=false
d.kind=n;d.packing='center';d.label=nextLabel(n)
d.a=preset(n);d.a.forEach(o=>{
 if(!o.num)return
 const line=o.alternate?d.network.find(l=>l!==active()):active()
 delete o.alternate;sync(o,line)
});sel=d.a.length?0:-1;d.w=0;d.h=70;if(d.a.length===1)defaults(d.a[0]);if(!pageContext(d).station&&active()?.list[active().at]?.[0]&&n!==3){
 d.flowSlots??={};d.flowSlots[d.uid]={station:active().list[active().at][0]}
}
if(n===14)d.w=6;if(n===16)d.w=5;if(n===2||n===9||n===10)d.w=7;if(n===11)d.w=3;if(n===20)d.w=5
historyList=[];future=[];editor();if(n===3){$('work').classList.remove('closed');$('left').scrollTop=0;if(clipboard.length)$('paste').focus()}}
function persist(){try{localStorage.setItem(key,JSON.stringify(d))}catch{$('tip').textContent='请保存 JSON 备份'}}
function record(){historyList.push(clone(d));if(historyList.length>70)historyList.shift();future=[]}
function change(fn){record();fn();d.keep=true;ui()}
function travel(from,to){if(!from.length)return;to.push(d);d=from.pop();Object.assign(d,preferences);sel=-1;ui();fonts()}
