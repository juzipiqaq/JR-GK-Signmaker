from pathlib import Path
from html.parser import HTMLParser
import json,re
import subprocess, shutil, tempfile
root = Path(__file__).resolve().parents[1]
s=(root / "index.html").read_text(encoding="utf-8")
class Nodes(HTMLParser):
 def __init__(self):
  super().__init__();self.ids=[];self.stack=[];self.parents={}
 def handle_starttag(self,tag,attrs):
  i=dict(attrs).get('id')
  if i:
   assert i not in self.ids,i
   self.ids.append(i); self.parents[i]=self.stack[-1][1] if self.stack else None
  if tag not in ['hr','input','meta','img','br','link','option','source']: self.stack.append((tag,i))
 def handle_endtag(self,tag):
  for j in range(len(self.stack)-1,-1,-1):
   if self.stack[j][0]==tag:
    self.stack=self.stack[:j];break
n=Nodes();n.feed(s)
assert n.parents['projects']=='columns' and n.parents['changes']=='hub' and n.ids.index('changes')>n.ids.index('rows')
assert '<title>导视工坊 V' in s
print('HTML structure, unique IDs, title, history position passed')
js=s.split('<script>')[1].split('</script>')[0]
mock="""
class Element{
 constructor(){this.firstChild={style:{}};this.children=[];this.value='';this.scrollTop=0;this.style={setProperty(){}};this.classList={add(){},remove(){},contains(){return false},toggle(){}}}
 add(o){if(!this.children.length)this.value=o.value;this.children.push(o)}
 append(...items){this.children.push(...items)}
 prepend(o){this.children.unshift(o)}
 setAttribute(k,v){this[k]=v}
 getBoundingClientRect(){return {top:0,bottom:100,width:100}}
 replaceChildren(){this.children=[];this.value=''}
 get selectedOptions(){return this.children.filter(o=>o.value===this.value)}
 getContext(){return new Proxy({measureText(t){return {width:String(t).length*8}}},{get(t,k){return t[k]||(()=>{})}})}
 showModal(){this.open=true}
 close(){this.open=false}
 addEventListener(){}
 querySelectorAll(){return []}
 focus(){}
 select(){}
}
const nodes=Object.fromEntries(IDS.map(i=>[i,new Element()]))
const document={getElementById:id=>nodes[id],body:new Element(),documentElement:{dataset:{}},createElement:()=>new Element(),querySelectorAll:()=>[]}
const window={addEventListener(){}},localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}},innerWidth=1400,innerHeight=920
class Option{constructor(text,value){this.value=String(value);this.text=text}}
class Image extends Element{};class Path2D{}
function confirm(){return true}
function assert(v,msg){if(!v)throw Error(msg);print('OK: '+msg)}
""".replace('IDS',json.dumps(n.ids))
tests="""
assert(document.title===TITLE&&$('changes').children.length===2&&$('changes').children[1].children.length>=6&&$('changes').children[0].open,'latest release first')
const oldProject={version:4,network:[{num:'1',list:[['甲','A','0'],['乙','B','4']],at:0},{num:'2',list:[['甲','A'],['丙','C']],at:1}],colors:{'1':'#3377ff','2':'#22aa88'},active:'1',a:[{t:11,num:'1',cn:'甲',at:0}],w:3,h:100,r:128,uid:1,label:'A',saved:[{uid:2,label:'B',a:[{t:10,num:'1',station:'乙',at:1}],w:3,h:100,r:128}]}
adopt(clone(oldProject));pageList()

assert(d.folders.length===2&&placement(d).id==='f2','legacy stations')
let event={preventDefault(){},dataTransfer:{setData(){}}}
function createTest(type,key,name){
 $('newFolder').onclick();$('folderType').value=type;showFolderKeys();$('folderKey').value=key;$('folderName').value=name;$('folderForm').onsubmit(event)
}
createTest('custom','','待审核');assert(d.folders.length===3,'create custom')
let tree=$('folderTree')
tree.children[1].children[1].children[0].ondragstart(event)
tree.children[2].ondragover({...event,clientY:50});tree.children[2].ondrop(event)
assert(d.keep===true&&placement(d).manual&&placement(d).id==='f3','drag and keep preview')
sync(d.a[0],find('1'),1);assert(placement(d).id==='f3','manual wins after station change')
pageList();persist();adopt(JSON.parse(localStorage[key]));pageList()
assert(placement(d).id==='f3'&&d.folders.length===3,'JSON round trip')
choosePage(2);assert(placement(d).id==='f1','other canvas stays automatic')
choosePage(1);assert(placement(d).id==='f3','switch back with manual assignment')

moveCanvas(1,'');pageList();assert(!placement(d).id,'explicit unfiled')
adopt({...clone(oldProject),a:[],label:'01_1号线_乙_站名牌A',saved:[]});pageList()
assert(d.folders[0].name==='乙','legacy filename')
load(14);assert(d.w===6&&d.a[4].align==='right','transfer')
selectAt(0,{});selectAt(2,{shiftKey:true});selectAt(5,{ctrlKey:true});$('copy').onclick()
assert(clipboard.length===4,'selection')
let source=d.uid;load(3);$('paste').onclick()
assert(d.a.length===4&&d.a[3].t===1&&d.a[0]!==clipboard[0],'paste')
$('undo').onclick();assert(!d.a.length,'undo paste')
$('redo').onclick();choosePage(source);assert(d.a.length===7,'source preserved')
load(22);assert(d.w===3&&d.h===70&&d.a[0].compact,'B')
$('fields').children.find(x=>x.textContent==='拆分为独立组件').onclick()
assert(d.a.map(o=>o.part).join(',')==='circle,circle,name,exit','split')
for(let i=0;i<d.a.length;i++){sel=i;ui()}
adopt({version:2,a:[],colors:{},w:0,h:70,r:128});pageList();assert(d.version===4&&d.folders.length===0&&d.network.length===0,'legacy v2 project')
"""

tests=tests.replace("===TITLE", "===" + json.dumps(re.search(r'<title>(.*?)</title>',s)[1]))
tests += (root / 'tests/regression.js').read_text(encoding='utf-8')
engine = shutil.which("node") or "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
with tempfile.TemporaryDirectory() as folder:
    script = Path(folder) / 'test.js'
    script.write_text("if(typeof print==='undefined') globalThis.print=console.log;\n"+mock+'\n'+js+'\n'+tests,encoding='utf-8')
    run = subprocess.run([engine,str(script)],check=True,capture_output=True,text=True)
    print(run.stdout)
    if 'OK: 3 entries in ZIP' not in run.stdout:
        raise SystemExit('ZIP test did not complete')
