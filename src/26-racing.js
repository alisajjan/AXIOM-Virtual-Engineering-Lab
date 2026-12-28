// Shared race presentation. The existing host still validates gate crossings.
function offlineRoom25(){
 return '<h3>Fly together</h3><p>This file supports a two-player duel or direct Wi-Fi pairing.</p>'+btn('Multiplayer','tab:9',true)+
 '<h3>Shared workbench</h3><p>Editing a build together needs the local server. Open the same host page on both devices and choose Room.</p>'
}
function invite25(){
 const l=window.location;
 if(!l||!circuit.code||!web25())return '';
 let host=l.origin;
 if(['localhost','127.0.0.1'].includes(l.hostname)){
  if(!network25.url)return '<small>On a phone, use the Wi-Fi IP printed by python start.py --party and this room code. Loopback links stay on this device.</small>';
  host=network25.url
 }
 const link=host+'/?race='+circuit.code;
 return '<label>Invite on the same Wi-Fi<input id="invite" readonly value="'+escText(link)+'"></label>'+btn('Copy link','copy25:invite')
}
const network25={url:'',attempt:false};
function checkHost25(){
 if(network25.attempt||!web25()||!['localhost','127.0.0.1'].includes(window.location?.hostname)||!window.fetch)return;
 network25.attempt=true;
 window.fetch('/network.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
  if(!/^http:\/\/[\d.]+:\d+$/.test(data?.url||''))return;
  network25.url=data.url;if(tab===9&&circuit.code)refresh()
 }).catch(()=>{})
}
function lobby25(){
 const r=circuit;
 if(mission.inRoom)return '<h3>Editing a shared design</h3><p>Leave the shared workbench to race with your own design.</p>'+btn('Shared workbench','tab:7');
 const title='<div class="micro22">SILVER RIDGE &nbsp; / &nbsp; MULTIPLAYER</div>';
 if(r.code){
  const direct=!!rtc25.peer;
  return title+'<h3>'+(direct?'Direct race':'Room '+escText(r.code))+' · P'+r.player+'</h3>'+
  '<div id="raceInfo" class="note">'+escText(r.note+'\n'+standings())+'</div>'+
  rowB(btn('Ready to fly','ready',true),btn('Leave','exitRace'))+
  '<p>When everyone is ready, takeoff starts after three seconds. Each pilot controls their own drone.</p>'+
  (direct?'':invite25())+(flightBlock(S)?'<p>'+escText(flightBlock(S))+'</p>'+btn('Use practice drone','raceLoan25'):'')
 }
 if(rtc25.phase)return title+pairPanel25();
 const online=web25(),invite=online&&/^[A-F0-9]{8}$/i.test(raceCode())?raceCode().toUpperCase():'';
 const join=online?'<div class="peer25"><b>Wi-Fi lobby · 2–6 pilots</b><p>Use the code from the host on this server.</p>'+
 rowB('<input aria-label="Room code" placeholder="8-digit code" id="raceCode" maxlength="8" value="'+invite+'">',btn('Join','joinRace',!!invite),btn('Host','hostRace',!invite))+'</div>':'';
 const duel='<button class="mode22" data-act="duel25"><span>01</span><b>Two players · one screen</b><small>Live turn duel. One thumb per pilot.</small><i>↗</i></button>';
 const pair='<button class="mode22" data-act="pair25"><span>02</span><b>Two phones · Wi-Fi</b><small>Experimental · exchange two private messages.</small><i>↗</i></button>';
 return title+'<h3>Choose your race</h3>'+
 '<div id="raceInfo" class="note" '+(!r.note?'hidden':'')+'>'+escText(r.note)+'</div>'+join+duel+pair+
 '<button class="mode22" data-act="solo"><span>03</span><b>Race the computer</b><small>Five gates on the default route · offline</small><i>↗</i></button>'+
 (flightBlock(S)?'<small>Uses a ready kit when empty. An unfinished design is kept while you race a practice drone.</small>':'<small>Using your assembled drone.</small>')+
 (online?'':'<details><summary>Wi-Fi lobby with a laptop</summary><p>Run python start.py --party from the Run ZIP. Open its Wi-Fi link in Chrome on each phone to host or join a 2–6 player room. The downloaded file supports two direct players.</p></details>')+
 '<details><summary>Computer difficulty &amp; track</summary>'+rowB(...['Easy','Medium','Hard'].map((n,i)=>btn(n,'ai:'+i,i===r.level)))+
 '<small>East, south, altitude in metres. 2–12 gates at least 3 m apart. Applies to the computer and hosted lobbies.</small><textarea id="track" rows="6">'+r.track.map(a=>a.join(',')).join('\n')+'</textarea>'+btn('Apply course','applyCourse')+'</details>'
}
function readyKit25(){
 if(mission.inRoom||story)return false;
 if(!fitToFly25())borrow25();
 return !flightBlock(S)
}
function exitRound25(){
 const r=circuit;
 if(r.code||r.sock||rtc25.peer){leaveRace();return}
 r.due=0;r.active=false;ground();go(9);returnKit25();refresh()
}
hook({
 raceLoan25:()=>{borrow25();refresh()},
 raceExit25:exitRound25,
 ready:()=>{
  if(!circuit.code||circuit.due||circuit.active)return;
  if(rtc25.channel?.readyState!=='open'&&circuit.sock?.readyState!==1)return raceMessage('Reconnecting. Tap Ready when the connection returns.');
  if(readyKit25()){raceMessage('Ready · waiting for the other pilots');sendRace({op:'ready'})}
 },
 hostRace:()=>{if(web25()&&!circuit.sock){raceMessage('Creating room…');dial()}},
 joinRace:()=>{const code=$b('raceCode').value.trim().toUpperCase();if(!/^[A-F0-9]{8}$/.test(code))return raceMessage('Enter the eight letters and digits from the host.');raceMessage('Joining…');dial(code)},
 solo:()=>{if(!circuit.sock&&readyKit25())beginRound(3000,true)},
 copy25:async id=>{
  if(!['invite','out25'].includes(id))return;
  const el=$b(id);if(!el)return;
  el.focus();el.select();
  let ok=false;
  try{await window.navigator.clipboard.writeText(el.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
  const b=$b('inner')?.querySelector?.('[data-act="copy25:'+id+'"]');
  if(b)b.textContent=ok?'Copied':'Selected · long press to copy'
 }
});
function raceRead25(r){
 const f=r.flight,g=circuit.track[r.index];
 if(!g)return 'Finish line';
 const x=g[0]-f.x,y=g[1]-f.y,a=wrap((Math.atan2(x,-y)-f.heading)/d2r);
 return 'Gate '+(r.index+1)+'/'+circuit.track.length+' · '+Math.hypot(x,y).toFixed(1)+' m · '+(Math.abs(a)<9?'Ahead':(a>0?'Right ':'Left ')+Math.round(Math.abs(a))+'°')+' · '+g[2]+' m high'
}
function raceFlight25(){
 const r=circuit;
 if(r.due)return '<h3>Start together</h3><div id="startClock25">3</div><p>Right stick up to fly. Left stick turns and controls height.</p>'+btn('Leave race','raceExit25');
 const f=mission.flight;
 const board='<div class="note" id="standing25">'+escText(standings())+'</div>';
 if(!live())return '<div class="micro22">RACE RESULTS</div><h3>'+escText(f.status)+'</h3>'+board+'<p>'+escText(f.cause||'')+'</p>'+
 rowB(...(r.code?[btn('Ready for rematch','ready',true)]:[btn('Race again','solo',true)]),btn('Leave race','raceExit25'));
 return '<div class="micro22">RACE &nbsp; / &nbsp; '+(r.player?'P'+r.player:'VS COMPUTER')+'</div>'+
 '<h3 id="course22">'+raceRead25(run22)+'</h3>'+
 '<div class="sticks"><div id="leftStick" class="stick"><i></i></div><div id="rightStick" class="stick"><i></i></div></div>'+
 '<div class="key22"><span>Turn · lift</span><small id="input24"></small><span>Move · strafe</span></div>'+
 '<div class="view23">'+btn(pilot.cam?'Chase':'FPV','camera23')+btn(run22.focus?'Exit view':'Full view','focus23')+btn('Leave race','raceExit25')+'</div>'+board+
 '<small>Fly through the yellow rings in order. Purple markers show your opponents. The race clock keeps running.</small>'
}
function mountRace25(){
 const r=circuit;
 deck22=true;
 run22={flight:mission.flight,racing:true,mode:2,index:0,points:0,splits:[],guide:true,spoken:'',speakAt:0,last:0};
 mission.flight.race=true;
 syncRace25();refresh();$b('inner').scrollTop=0
}
function syncRace25(){
 if(!inMatch25())return;
 const n=circuit.splits.length;
 run22.index=n;run22.points=n*100;
 const board=$b('standing25');
 if(board){
  const status=standings();
  if(board.textContent!==status)board.textContent=status
 }
 if($b('ink')?.dataset)$b('ink').dataset.rivals=rivals25().map(x=>x.name+':'+x.pos.map(n=>n.toFixed(1)).join(',')).join('|')
}
function rivals25(){
 const r=circuit;
 if(r.net)return r.net.players.filter(p=>p.id!==r.player&&p.online).map(p=>({pos:p.pos,name:'P'+p.id}));
 const f=r.ai?.f;return f?[{pos:[f.x,f.y,f.z],name:'AI'}]:[]
}
function showRivals25(project,g,objects){
 for(const other of rivals25()){
  const p=project(...other.pos);if(!p||p[3]<.9||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;
  objects.push([p[3],()=>{
   const u=p[0],v=p[1]-22;
   g.save();g.translate(u,v);g.fillStyle='#281f42ea';g.fillRect(-17,-23,34,19);
   g.fillStyle='#f1ccff';g.font='bold 12px monospace';g.textAlign='center';g.fillText(other.name,0,-9);
   g.strokeStyle='#efbaff';g.lineWidth=2;g.beginPath();g.moveTo(-14,1);g.lineTo(0,6);g.lineTo(14,1);g.stroke();g.restore()
  }])
 }
}
hooks.frame.push(()=>{
 if(circuit.due&&$b('startClock25'))$b('startClock25').textContent=Math.max(1,Math.ceil((circuit.due-performance.now())/1000));
 if(inMatch25())syncRace25()
});
mission.mountPanel.push(()=>{
 if(tab===9)checkHost25();
 $b('bench').classList.toggle('paired25',!!(tab===9&&circuit.code&&!duel25));
 $b('bench').classList.toggle('race25',!!(inMatch25()||circuit.due))
});
