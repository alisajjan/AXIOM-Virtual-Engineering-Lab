// Local-only, manual signalling. A private offer and reply carry WebRTC session
// descriptions, including network candidates. No account or rendezvous server.
const rtc25={phase:'',peer:null,channel:null,out:'',status:'',host:false};
const directRoute25=[[0,-6,2],[5,-10,2],[11,-3,2],[6,2,2],[0,0,2]];
function pairPanel25(){
 const r=rtc25;
 const intro='<h3>Pair two phones</h3><small>Both phones need this file open in a WebRTC browser on the same Wi-Fi. Share codes privately with a trusted friend. Codes contain network details.</small>';
 const input='<textarea id="in25" rows="3" aria-label="Paste pairing message" placeholder="Paste the full message"></textarea>';
 const output=r.out?'<textarea id="out25" readonly rows="2" aria-label="Pairing message">'+escText(r.out)+'</textarea>'+btn('Copy message','copy25:out25',true):'';
 return intro+'<div class="peer25"><p role="status">'+escText(r.status)+'</p>'+
 (r.phase==='choose'?rowB(btn('Host','offer25',true),btn('Join','accept25')):
 r.phase==='join'?input+btn('Make reply','answer25',true):
 r.phase==='offer'?output+'<p>Paste your friend’s reply here.</p>'+input+btn('Connect','connectPeer25',true):
 r.phase==='answer'?output:'')+'</div>'+btn('Back to multiplayer','cancelPair25')+
 '<p>Direct Wi-Fi is experimental. If discovery is blocked, use the same-screen duel or open the laptop host on both phones.</p>'
}
function closePair25(){
 const p=rtc25.peer;
 Object.assign(rtc25,{peer:null,channel:null,phase:'',status:'',out:'',host:false});
 if(p)p.close()
}
function pairState25(phase,status,out=''){
 Object.assign(rtc25,{phase,status,out});if(tab===9)refresh()
}
function pairFailure25(peer){
 if(peer&&rtc25.peer!==peer)return;
 if(circuit.code==='DIRECT'){leaveRace();raceMessage('Peer disconnected. Pair again to start a new race.');return}
 closePair25();pairState25('choose','Connection unavailable. Check both codes, browser support and Wi-Fi. Try again or choose one screen.')
}
function localMessage25(desc){return 'AX25-'+btoa(JSON.stringify({type:desc.type,sdp:desc.sdp}))}
function remoteMessage25(text,type){
 const code=String(text).replace(/\s/g,'');
 if(code.length>32000||!code.startsWith('AX25-'))throw Error('Invalid pairing message');
 const d=JSON.parse(atob(code.slice(5)));
 if(d.type!==type||typeof d.sdp!=='string'||!/^m=application /m.test(d.sdp)||/^m=(?!application )/m.test(d.sdp))throw Error('Expected a data channel');
 return {type:d.type,sdp:d.sdp}
}
function waitCandidates25(peer){
 return new Promise(resolve=>{
  let timer;
  const done=()=>{clearTimeout(timer);peer.onicegatheringstatechange=null;resolve()};
  timer=setTimeout(done,4500);
  peer.onicegatheringstatechange=()=>{if(peer.iceGatheringState==='complete')done()};
  peer.onicegatheringstatechange()
 })
}
async function pair25(host){
 const input=$b('in25')?.value;
 closePair25();let pc;
 try{
  rtc25.host=host;
  pc=rtc25.peer=new window.RTCPeerConnection({iceServers:[]});
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')pairFailure25(pc)};
  pairState25('wait','Checking this browser for a local Wi-Fi connection…');
  if(host)bindDirect25(pc,pc.createDataChannel('axiom25'));
  else{
   pc.ondatachannel=e=>bindDirect25(pc,e.channel);
   await pc.setRemoteDescription(remoteMessage25(input,'offer'))
  }
  const choice=host?await pc.createOffer():await pc.createAnswer();
  await pc.setLocalDescription(choice);await waitCandidates25(pc);
  if(pc!==rtc25.peer||rtc25.channel?.readyState==='open')return;
  if(!/^a=candidate:/m.test(pc.localDescription.sdp)){
   closePair25();return pairState25('choose','This browser provided no local network path. Use one screen or the Wi-Fi laptop host.')
  }
  pairState25(host?'offer':'answer',host?'Send this invitation to the other phone. Keep this page open.':'Send this reply to the host. Stay here until they tap Connect.',localMessage25(pc.localDescription))
 }catch{pairFailure25(pc)}
}
async function completePair25(){
 const pc=rtc25.peer;
 try{
  await pc.setRemoteDescription(remoteMessage25($b('in25').value,'answer'));
  if(rtc25.peer!==pc||rtc25.channel?.readyState==='open')return;
  pairState25('wait','Connecting to your friend…');
  setTimeout(()=>{if(rtc25.peer===pc&&rtc25.channel?.readyState!=='open')pairFailure25(pc)},15000)
 }catch{pairFailure25(pc)}
}
function bindDirect25(pc,ch){
 if(pc!==rtc25.peer||ch.label!=='axiom25'||rtc25.channel){ch.close();return}
 rtc25.channel=ch;
 ch.onopen=()=>{
  if(pc!==rtc25.peer)return;
  const r=circuit;
  Object.assign(r,{code:'DIRECT',player:rtc25.host?1:2,round:0,splits:[],ai:null,track:clone(directRoute25),note:'Connected · both pilots tap Ready to fly',net:{players:[1,2].map(id=>({id,online:true,ready:false,splits:[],pos:[0,0,0]}))}});
  rtc25.phase='';rtc25.out='';go(9)
 };
 ch.onclose=()=>pairFailure25(pc);
 ch.onmessage=e=>{
  if(pc!==rtc25.peer||typeof e.data!=='string'||e.data.length>512||circuit.code!=='DIRECT')return;
  try{const m=JSON.parse(e.data);if(m?.op==='leave')return pairFailure25(pc);directUpdate25(m,3-circuit.player)}catch{}
 }
}
function directSend25(m){
 const c=rtc25.channel;if(c?.readyState!=='open')return;
 try{c.send(JSON.stringify(m))}catch{pairFailure25(rtc25.peer);return}
 if(m.op!=='leave')directUpdate25(m,circuit.player)
}
function directUpdate25(m,id){
 const r=circuit,p=r.net.players[id-1];
 if(m.op==='ready'){
  if(r.due)return;
  p.ready=true;raceMessage('Waiting for both pilots');
  if(r.net.players.every(x=>x.ready)){
   for(const other of r.net.players)Object.assign(other,{ready:false,pos:[0,0,0],splits:[],time:0});
   r.round++;beginRound(3000,false)
  }
  return
 }
 if(m.op!=='move'||m.round!==r.round||!r.round||!Array.isArray(m.pos)||m.pos.length!==3||
  m.pos.some(n=>!Number.isFinite(n)||Math.abs(n)>120)||m.pos[2]<0||m.pos[2]>15||p.splits.length>=r.track.length)return;
 const t=m.time;
 if(!Number.isFinite(t)||t<=p.time||t>300||Math.hypot(...p.pos.map((v,i)=>v-m.pos[i]))>22*(t-p.time)+.08)return;
 p.pos=m.pos;p.time=t;
 if(Math.hypot(...p.pos.map((v,i)=>v-r.track[p.splits.length][i]))<=1.45)p.splits.push(t);
 r.splits=r.net.players[r.player-1].splits;
 if(r.active&&r.splits.length===r.track.length)finishRace();
 syncRace25()
}
hook({
 pair25:()=>pairState25('choose','One player hosts. The other player taps Join.'),
 offer25:()=>pair25(true),accept25:()=>pairState25('join','Paste the invitation from the host.'),
 answer25:()=>pair25(false),connectPeer25:completePair25,
 cancelPair25:()=>{closePair25();refresh()}
});
mission.depart.push(from=>{if(from===9&&rtc25.phase&&!circuit.code)closePair25()});
