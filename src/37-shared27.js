// Optional same-host flight sprint. All clients use the R25 gate host.
const gates27=[[0,-9,6],[0,-20,6],[0,-30,6]];
const net27={sock:null,seat:0,code:'',note:'',state:null,due:0,running:false,sent:0,round:0};
function closeNet27(note=''){
 const n=net27,s=n.sock;
 Object.assign(n,{sock:null,seat:0,code:'',note,state:null,due:0,running:false,sent:0,round:0});
 if(s){try{if(s.readyState===1)s.send(JSON.stringify({op:'leave'}));s.close()}catch{}}
}
function standings27(){
 const n=net27;
 if(!n.state)return n.note;
 return n.state.players.slice().sort((a,b)=>b.splits.length-a.splits.length||(a.splits.at?.(-1)||a.splits[2]||0)-(b.splits.at?.(-1)||b.splits[2]||0))
 .map(p=>'P'+p.id+(p.id===n.seat?' (you)':'')+' '+(!p.online?'offline':n.due||n.running?p.splits.length===3?p.splits[2].toFixed(2)+' s':p.splits.length+'/3':p.ready?'ready':'waiting')).join('  ·  ')
}
function roomPanel27(){
 const n=net27;
 return '<div class="bar27">'+btn('← Hangar','lab27:')+'<b>eVTOL · Sprint</b></div>'+
 '<h3>'+(n.code?'Room '+escText(n.code)+' · P'+n.seat:'Three-gate sprint')+'</h3>'+
 '<div id="seats27" class="note">'+escText(standings27()||'Two to six pilots on the same Wi-Fi host')+'</div>'+
 (n.sock?rowB(n.seat?btn('Ready','ready27',true):'',btn('Leave','leave27')):
 web25()?'<div class="ask27"><input id="code27" aria-label="Air taxi room" maxlength="8" placeholder="Room code">'+btn('Join','join27')+btn('Host','host27',true)+'</div>':
 '<p>Shared flight needs the Run ZIP on a laptop. Start python start.py --party and open the printed Wi-Fi link on both phones. Choose eVTOL → Race. One pilot hosts, the others enter the room code.</p>')+
 '<p>Each pilot brings a checked build. Take off together in calm air with a light payload. Hold the right stick forward through all three gates at 6 m. The first time through gate 3 is your finish time. Land at Summit afterwards.</p>'+
 '<small>Casual race · local server timing · independent simulation on each device. No aircraft collisions.</small>'
}
function raceHud27(){return net27.sock?'<div id="seats27" class="note">'+escText(standings27())+'</div>':''}
function raceEnd27(){return net27.state?'<div class="note">'+escText(standings27())+'</div>':''}
function dial27(code){
 const n=net27;
 if(!web25()||n.sock)return;
 const fail=msg=>{n.note=msg;refresh()};
 if(issues27().length)return fail('Complete the build and wiring before joining.');
 if(code!==undefined&&!/^[0-9A-F]{8}$/.test(code))return fail('Enter the eight characters shown by the host.');
 let s;
 try{s=new WebSocket(wsBase()+'/race')}catch{return fail('Wi-Fi host unavailable.')}
 n.sock=s;n.note='Connecting…';refresh();
 s.onopen=()=>{if(s===n.sock)s.send(JSON.stringify(code?{op:'join',mode:'taxi27',code}:{op:'create',mode:'taxi27',site:[0,0],track:gates27}))};
 s.onclose=()=>{if(s!==n.sock)return;const was=n.running;closeNet27('Connection lost. Host again or join another room.');
  if(was){groundTaxi26();page27('race');n.note='Connection lost. Please join again.'}refresh()};
 s.onmessage=e=>{
  if(s!==n.sock)return;
  const m=JSON.parse(e.data);
  if(m.type==='denied'){closeNet27('Check the room code and machine. This room may be full or in flight.');refresh();return}
  if(m.type==='seat'){n.seat=m.id;n.code=m.code;refresh();return}
  if(m.type!=='race')return;
  n.state=m;
  if(m.round>n.round&&!n.running&&m.elapsed!==null){
   n.round=m.round;n.due=performance.now()+Math.max(0,-m.elapsed*1000)
  }
  const ui=$b('seats27');if(ui)ui.textContent=standings27()
 }
}
hook({host27:()=>dial27(),join27:()=>dial27($b('code27').value.trim().toUpperCase()),leave27:()=>{closeNet27();refresh()},
 ready27:()=>{if(net27.sock?.readyState===1&&!net27.due&&!net27.running)net27.sock.send('{"op":"ready"}')}});
hooks.frame.push(()=>{
 const n=net27;if(!n.sock||!taxiActive26())return;
 const now=performance.now();
 if(n.due){
  if(now<n.due){const el=$b('seats27');if(el)el.textContent='Takeoff in '+Math.ceil((n.due-now)/1000)+' s';return}
  n.due=0;n.running=true;
  const t=taxi26,[load,wind]=[t.load,t.wind];t.load=t.wind=0;taxiStart26('fly');t.load=load;t.wind=wind;
  if(t.f){t.f.race=true;t.f.launch=false}
 }
 const f=taxi26.f;
 if(!n.running||!f||f.finished||now-n.sent<85||n.sock.readyState!==1)return;
 n.sent=now;n.sock.send(JSON.stringify({op:'move',pos:[f.x,f.y,f.z],round:n.round}))
});
function drawRace27(g,project,f){
 const n=net27;if(!f.race||!n.state)return;
 const me=n.state.players.find(p=>p.id===n.seat);
 g.save();
 for(let j=2;j>=(me?.splits.length||0);j--){
  const pt=project(...gates27[j]);if(!pt)continue;
  const [x,y,r]=pt;g.lineWidth=Math.max(2,.065*r);g.strokeStyle=j===me?.splits.length?'#ffca5a':'#cbfbff9a';
  g.beginPath();g.arc(x,y,1.45*r,0,tau);g.stroke()
 }
 const others=n.state.players.filter(p=>p.online&&p.id!==n.seat);
 ink.dataset.peers27=others.map(p=>p.id+'@'+p.pos[1].toFixed(2)).join('|');
 for(const p of others){
  const proj=project(...p.pos);if(!proj)continue;
  const [x,y,r]=proj;g.fillStyle='#1e263ddd';g.fillRect(x-26,y-r*1.68-25,52,22);
  g.font='bold 12px system-ui';g.fillStyle='#f5e0fe';g.textAlign='center';g.fillText('P'+p.id,x,y-r*1.68-10);
  g.strokeStyle='#eea2ff';g.lineWidth=2;g.beginPath();g.ellipse(x,y,Math.min(200,r*2.9),Math.min(94,r*1.3),0,0,tau);g.stroke()
 }
 g.restore()
}
