const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const js=html.split('<script type="text/javascript">\n(()=>{\n').pop().split('\n})();</script>')[0];
const nodes={},events={},storage=new Map(),noop=()=>{};
for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes[id]={hidden:false,querySelector:()=>null,dataset:{},classList:{add:noop,remove:noop,toggle:noop},style:{},clientWidth:390,clientHeight:335,addEventListener(e,f){events[e]=f},getContext(t){return t==='2d'?new Proxy({},{get:(o,k)=>o[k]||noop}):null}};
const context={URLSearchParams,setTimeout,clearTimeout,console,performance,assert,document:{getElementById:i=>nodes[i]},window:{addEventListener:noop},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:noop,Blob,URL,TextEncoder,structuredClone};
function client(){
 const store=new Map(),localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 return vm.runInNewContext(js+'\nopenStudio(false);({go,handleB,circuit,worldLaunch,mission,leaveRace,dispatch,pilotFrame,moving,dial,controls,autoPilot,pad,read:()=>JSON.stringify(S)})',{...context,localStorage,WebSocket,window:{addEventListener:noop,location:{protocol:'http:',hostname:'127.0.0.1',port:'8787'}}})
}
async function until(fn){
 for(let i=0;i<250;i++){if(fn())return;await new Promise(r=>setTimeout(r,20))}
 throw Error('Timed out: '+fn.toString())
}
(async()=>{
 const players=Array.from({length:6},client);
 for(const p of players){p.dispatch('kit');p.dispatch('wire');p.go(9)}
 const a=players[0];a.dial();await until(()=>a.circuit.code);
 for(const b of players.slice(1))b.dial(a.circuit.code);
 await until(()=>players.every(p=>p.circuit.net?.players.length===6));
 for(const p of players)p.handleB('ready');
 await until(()=>players.every(p=>p.circuit.round===1));
 const stop=Date.now()+27000;
 let dropped=false,prev=performance.now();
 while(Date.now()<stop){
 const t=performance.now(),dt=Math.min(.1,(t-prev)/1000);prev=t;
 for(const p of players){
 if(p.circuit.active){
 const g=p.circuit.track[p.circuit.splits.length];
 if(g)Object.assign(p.pad,p.autoPilot(p.mission.flight,g,.81));
 }
 p.moving(dt,t)
 }
 if(!dropped&&a.circuit.splits.length===1){a.circuit.sock.close();dropped=true}
 if(players.every(p=>p.circuit.splits.length===5))break;
 await new Promise(r=>setTimeout(r,32))
 }
 console.log('Race client finishes',players.map(p=>p.circuit.splits.length));
 assert(dropped);assert(players.every(p=>p.circuit.splits.length===5));
 for(const p of players)p.handleB('ready');
 await until(()=>players.every(p=>p.circuit.round===2));
 for(const p of players)p.leaveRace();
 console.log('PASS six JS clients, gate validation, mid-race reconnect, finish and rematch')
})().catch(e=>{console.error(e);process.exit(1)})
