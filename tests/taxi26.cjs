const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const js=html.split('<script type="text/javascript">\n(()=>{\n').pop().split('\n})();</script>')[0];
const nodes={},events={},storage=new Map(),noop=()=>{};
for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes[id]={hidden:false,querySelector:()=>null,dataset:{},classList:{add:noop,remove:noop,toggle:noop},style:{},clientWidth:390,clientHeight:335,addEventListener(e,f){events[e]=f},getContext(t){return t==='2d'?new Proxy({},{get:(o,k)=>o[k]||(String(k).includes('Gradient')?()=>({addColorStop:noop}):noop)}):null}};
const context={setTimeout,clearTimeout,console,performance,assert,document:{getElementById:i=>nodes[i]},window:{addEventListener:noop},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:noop,Blob,URL,TextEncoder,structuredClone};
const asset26=Buffer.from(html.split('window.airTaxi26="')[1].split('"')[0],'base64');assert(asset26.equals(fs.readFileSync('assets/airtaxi26.glb')));
vm.runInNewContext(js+'\n'+fs.readFileSync('tests/taxi26.js','utf8'),{...context,TextDecoder,bytes:asset26.buffer.slice(asset26.byteOffset,asset26.byteOffset+asset26.byteLength)});
