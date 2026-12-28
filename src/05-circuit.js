const circuit={track:[[0,-6,2],[6,-10,2],[11,-3,2],[6,2,2],[0,0,2]],type:'Practice',level:1,player:null,net:null,sock:null,code:'',ticket:'',round:0,active:false,due:0,note:'',splits:[],best:null,ai:null,lastSend:0,rows:[]};
function validTrack(t){
 let p=[0,0,0];return Array.isArray(t)&&t.length>=2&&t.length<=12&&t.every(q=>{
 if(!Array.isArray(q)||q.length!==3||q.some(v=>!Number.isFinite(v)||Math.abs(v)>32)||q[2]<1||q[2]>10||Math.hypot(...q.map((v,i)=>v-p[i]))<3)return false;
 p=q;return !markers.some(([x,y,r,h])=>q[2]<h&&Math.hypot(q[0]-x,q[1]-y)<r+.5)
 })
}
function raceCode(){return new URLSearchParams(window.location?.search||'').get('race')||''}
function wsBase(){const l=window.location;return (l.protocol==='https:'?'wss://':'ws://')+(l.port==='8787'?l.hostname+':8788':l.host)}
function standings(){
 const r=circuit,n=r.track.length;
 const rows=r.net?r.net.players.map(p=>({label:'P'+p.id+(p.online?p.ready?' ready':'':' offline'),s:p.splits})): [{label:'You',s:r.splits},...(r.ai?[{label:'AI '+['Easy','Medium','Hard'][r.level],s:r.ai.splits}]:[])];
 return rows.sort((a,b)=>b.s.length-a.s.length||(a.s[a.s.length-1]||0)-(b.s[b.s.length-1]||0)).map(o=>o.label+' · '+o.s.length+'/'+n+(o.s.length?' · '+o.s[o.s.length-1].toFixed(2)+' s':'')).join('\n')
}
function raceView(){return lobby25()}
titles.push('Race');panels.push(raceView);
function raceMessage(t){circuit.note=t;if($b('raceInfo')){$b('raceInfo').hidden=false;$b('raceInfo').textContent=t+'\n'+standings()}else hint(t)}
function sendRace(m){if(rtc25.channel?.readyState==='open'){directSend25(m);return}const s=circuit.sock;if(s?.readyState===1)s.send(JSON.stringify(m))}
function leaveRace(){
 const r=circuit;sendRace({op:'leave'});closePair25();const sock=r.sock;r.sock=null;sock?.close();Object.assign(r,{active:false,net:null,code:'',ticket:'',round:0,player:null,due:0,note:'',splits:[],ai:null});ground();returnKit25();go(9)
}
function dial(code='',resume=false){
 const r=circuit;
 if(!window.location?.protocol?.startsWith('http'))return raceMessage('Run python start.py to host or join a room.');
 if(!resume&&r.sock)return;
 let socket;try{socket=r.sock=new WebSocket(wsBase()+'/race')}catch{return raceMessage('This browser blocked the race connection. Open the Wi-Fi host page.')}
 socket.onopen=()=>sendRace(code?{op:'join',code,ticket:r.ticket}:{op:'create',track:r.track,site:pilot.location});
 socket.onmessage=e=>{
 if(socket!==r.sock)return;
 const m=JSON.parse(e.data);
 if(m.type==='denied'){leaveRace();raceMessage('Room unavailable, full or race in progress.');return}
 if(m.type==='seat'){r.code=m.code;r.player=m.id;r.ticket=m.ticket;return}
 if(m.type!=='race')return;
 const first=!r.net;r.net=m;r.track=m.track;pilot.location=m.site;
 const mine=m.players.find(p=>p.id===r.player);if(!mine)return;
 r.splits=mine.splits;
 if(first)refresh();syncRace25();
 if(m.round>r.round&&m.elapsed!=null){r.round=m.round;beginRound(-m.elapsed*1000,false)}
 if(r.active&&r.splits.length===r.track.length)finishRace();
 raceMessage(mine.ready?'Ready · waiting for other pilots':m.players.length<2?'Waiting for a friend · share the room code':'Both ready to start? Tap Ready to fly.')
 };
 socket.onclose=()=>{if(r.sock!==socket)return;r.sock=null;if(!r.code)return raceMessage('Connection unavailable. Run python start.py --party and use the host Wi-Fi link on both devices.');raceMessage('Reconnecting…');setTimeout(()=>{if(r.code&&!r.sock)dial(r.code,true)},900)}
}
function beginRound(delay,ai){
 const r=circuit;
 if(flightBlock(S))return raceMessage(flightBlock(S));
 ground();pilot.world=true;pilot.cam=0;pilot.sim='Beginner';if(pilot.map!=='grid')setMap('grid');task=null;wind=mode=0;
 Object.assign(r,{active:false,due:performance.now()+Math.max(0,delay),splits:[],rows:[],note:'Countdown',ai:ai?{f:fresh(aircraft(S)),splits:[]}:null});
 go(5)
}
function finishRace(){
 const r=circuit;r.active=false;
 const f=mission.flight;if(f){f.status='Finished';f.splits=[...r.splits];recordEnd(f)}
 const t=r.splits[r.splits.length-1];if(!r.best||r.best.time>t||r.best.key!==courseKey())r.best={time:t,key:courseKey(),points:r.rows.slice()};
 refresh();hint('Finished · '+t.toFixed(2)+' s · Race for standings')
}
const courseKey=()=>JSON.stringify([pilot.location,circuit.track]);
function inGate(f,g){return !!g&&Math.hypot(f.x-g[0],f.y-g[1],f.z-g[2])<=1.45}
function autoPilot(f,g,limit){
 return {x:clamp((g[0]-f.x)*.55-.55*f.u,-limit,limit),y:clamp((g[1]-f.y)*.55-.55*f.v,-limit,limit),yaw:0,lift:clamp(2*(g[2]-f.target),-1,1)}
}
function raceTick(f){
 const r=circuit;if(!r.active||!isWorld())return;
 if(f.status!=='Flying'){r.active=false;r.note=f.status;return}
 const prev=r.rows[r.rows.length-1];
 if(!prev||f.time-prev[0]>=.1){
 r.rows.push([f.time,f.x,f.y,f.z]);if(r.code)sendRace({op:'move',round:r.round,time:f.time,pos:[f.x,f.y,f.z]})
 }
 const ai=r.ai,g=ai&&r.track[ai.splits.length];
 if(g){stepFlight(ai.f,autoPilot(ai.f,g,[.32,.59,.96][r.level]));if(inGate(ai.f,g))ai.splits.push(ai.f.time)}
 if(!r.code&&inGate(f,r.track[r.splits.length])){
 r.splits.push(f.time);if(r.splits.length===r.track.length)finishRace()
 }
 f.splits=[...r.splits]
}
hooks.step.push(raceTick);
hooks.frame.push(()=>{
 const r=circuit;if(!r.due)return;const left=r.due-performance.now();
 if(left>0){hint('Race starts in '+Math.ceil(left/1000));return}
 r.due=0;if(!worldLaunch()){leaveRace();raceMessage('Launch blocked. Check your build.');return}r.active=true;mountRace25()
});
hooks.flight.push(()=>circuit.active||circuit.due?'<div id="lap" class="note">Race countdown</div>':rowB(btn('Race lobby','raceMenu')));
hooks.hud.push(()=>{
 const r=circuit,f=mission.flight;if(!f||!r.active)return;
 const g=r.track[r.splits.length];if(!g)return;
 const delta=[g[0]-f.x,g[1]-f.y,g[2]-f.z],d=Math.hypot(...delta);
 const p=bearing(f,...g),size=clamp(100/Math.max(1,d),10,45);
 const x=pilot.cam===1&&p[2]>.1?clamp(p[0],20,W-20):W/2+clamp(delta[0]*18,-W*.4,W*.4);
 const y=pilot.cam===1&&p[2]>.1?clamp(p[1],20,H-20):H/2+clamp(delta[1]*18-delta[2]*8,-H*.4,H*.4);
 ctx.strokeStyle='#ffda6b';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,size,0,tau);ctx.stroke();
 dot(mini(f,...g),'#ffe154',5);
 if(r.ai)mark(...mini(f,r.ai.f.x,r.ai.f.y),'AI','#ec9dfc',10);
 if(r.net)for(const a of r.net.players)if(a.id!==r.player)mark(...mini(f,...a.pos),'P'+a.id,'#c88eff',10);
 const ghost=r.best?.key===courseKey()?r.best.points.find(a=>a[0]>=f.time):null;if(ghost)mark(...mini(f,ghost[1],ghost[2]),'PB','#c9ddff',9);
 if($b('lap'))$b('lap').textContent='Gate '+(r.splits.length+1)+' · '+d.toFixed(1)+' m away · target '+g[2]+' m high\n'+standings()
});
hook({raceMenu:()=>go(9),solo:()=>beginRound(3000,true),hostRace:()=>dial(),joinRace:()=>dial($b('raceCode').value.trim().toUpperCase()),exitRace:leaveRace,ready:()=>flightBlock(S)?raceMessage('Build and wire before ready.'):sendRace({op:'ready'}),ai:i=>{circuit.level=+i;refresh()},applyCourse:()=>{
 const t=$b('track').value.trim().split(/\n/).map(l=>l.split(',').map(Number));if(!validTrack(t))return raceMessage('Invalid gates. Check distances and tower clearances.');
 circuit.track=t;circuit.splits=[];circuit.ai=null;circuit.note='Course updated';refresh()
}});
