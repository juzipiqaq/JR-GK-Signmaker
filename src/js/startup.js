window.onbeforeunload=e=>{if(exporting||dirty){e.preventDefault();e.returnValue=true}}
try{let v=JSON.parse(localStorage.getItem(key));if(v?.version===4&&Array.isArray(v.network))adopt(v)}catch{}
Object.assign(d,preferences);if(!d.network.length)d.active=''
lastSnapshot=JSON.stringify(d)
home()
updateSave()
