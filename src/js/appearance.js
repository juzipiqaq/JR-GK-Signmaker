const themeMedia=window.matchMedia?.('(prefers-color-scheme: dark)')
const themeKey='tangren.theme'
let themeMode='system'
try{let saved=localStorage.getItem(themeKey);if(['system','light','dark'].includes(saved))themeMode=saved}catch{}
function applyTheme(){
 document.documentElement.dataset.theme=themeMode==='system'?(themeMedia?.matches?'dark':'light'):themeMode
 $('appearance').value=themeMode
}
$('appearance').onchange=()=>{
 themeMode=$('appearance').value
 try{localStorage.setItem(themeKey,themeMode)}catch{}
 applyTheme()
}
if(themeMedia?.addEventListener)themeMedia.addEventListener('change',()=>{if(themeMode==='system')applyTheme()})
else if(themeMedia?.addListener)themeMedia.addListener(()=>{if(themeMode==='system')applyTheme()})
applyTheme()
