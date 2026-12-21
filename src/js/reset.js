$('resetAll').onclick=()=>$('resetBox').showModal()
$('noReset').onclick=()=>$('resetBox').close()
$('backup').onclick=()=>{$('resetBox').close();$('save').onclick()}
$('yesReset').onclick=()=>{
 $('resetBox').close()
 for(const k of [key,themeKey,'tangren.fonts','tr--lw','tr--rw','gk.backupPending'])try{localStorage.removeItem(k)}catch{}
 preferences={};themeMode='system';applyTheme();historyList=[];future=[];zoom=1;city='重庆轨道交通';$('cityPick').value=city
 $('work').style.setProperty('--lw','232px');$('work').style.setProperty('--rw','258px');$('work').classList.remove('closed')
 $('art').style.width='100%';$('grid').checked=true
 adopt({version:4,h:70,r:128,w:0,a:[],colors:{},network:[],active:''})
 $('journey').replaceChildren();$('ovStation').replaceChildren();$('ovAdd').replaceChildren()
 unbacked=false;lastSnapshot='';$('safe110').checked=false;$('sheet').classList.remove('guides')
 $('previewBg').value='';$('sheet').style.background='';$('ovZoom').value='100';$('journey').style.zoom=1
 $('thumb').width=1;ui();home();persist()
}

