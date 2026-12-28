// The flight deck runs the original 120 Hz integrator. Only the camera, course and scoring change.
const turns22=[60,-30,90,180,90,0];
const trail22=[[0,-6,2],[4,-12,2],[16,-13,2],[18,-5,2],[11,1,2],[0,0,2]];
const summit23=[[0,-8,2.2],[-6,-16,4.5],[-18,-14,6.5],[-19,-2,4.5],[-11,8,3],[0,0,2]];
const route23=r=>r.racing?circuit.track:r.mode===3?summit23:trail22;
const modeNames22=['Free flight','Turn sprint','Ridge circuit','Summit run'];
const pilotKey22='axiom.pilot.r22.scores';
const leaderboard22=readStore(pilotKey22,rows=>Array.isArray(rows)&&rows.length<=40&&rows.every(r=>r&&typeof r.name==='string'&&r.name.length<=18&&[r.xp,r.turn,r.ring,r.wins,r.summit??0].every(n=>Number.isSafeInteger(n)&&n>=0)))||[];
let deck22=false,run22=null,nick22=leaderboard22[0]?.name||'Pilot 1';
const inArena22=()=>deck22&&tab===5&&isWorld()&&!!run22&&run22.flight===mission.flight;
function board22(){
 const rows=leaderboard22.slice().sort((a,b)=>b.xp-a.xp||b.turn+b.ring-a.turn-a.ring);
 return '<h3>Local leaderboard</h3><small>Best points per course · earned XP ranks pilots on this browser.</small>'+
 (rows.length?'<table class="board22"><tr><th>Pilot</th><th>Turns</th><th>Gates</th><th>Summit</th><th>XP</th></tr>'+rows.map((r,i)=>'<tr><td>'+(i+1)+' &nbsp;'+escText(r.name)+'</td><td>'+r.turn+'</td><td>'+r.ring+'</td><td>'+(r.summit||0)+'</td><td>'+r.xp+'</td></tr>').join('')+'</table>':'<p>Finish a challenge to record your first score.</p>')+
 (localStores.get(pilotKey22).ok?'':'<p role="alert">Scores in this tab only. The saved leaderboard was kept.</p>')
}
function podium22(r){
 if(r.paid||!r.mode||r.index!==6||r.flight.status!=='Finished'||story||r.flight.loss)return;
 r.paid=true;
 let p=leaderboard22.find(o=>o.name===r.name);
 if(!p){
  p={name:r.name,xp:0,turn:0,ring:0,wins:0};leaderboard22.push(p)
 }
 const key=r.mode===1?'turn':r.mode===3?'summit':'ring';
 p[key]=Math.max(p[key]||0,r.points);p.wins++;
 r.bonus=Math.ceil(r.points/10);p.xp+=r.bonus;
 leaderboard22.sort((a,b)=>b.xp-a.xp);leaderboard22.length=Math.min(40,leaderboard22.length);
 updateStore(pilotKey22,leaderboard22);
 award(modeNames22[r.mode]+' complete',40);
 if(r.points>=900)award(modeNames22[r.mode]+' gold',60)
}
function deckHome22(){
 const msg=flightBlock(S);
 return '<div class="micro22">SILVER RIDGE &nbsp; / &nbsp; OFFLINE</div><h3>Flight deck</h3>'+
 setupRC24()+(msg?'<div class="note">'+escText(msg)+'</div>'+rowB(btn('Build','tab:0'),btn('Wire','tab:1'),btn('Diagnose','diagnose')):
 '<small>Preflight clear · '+total(S).toFixed(1)+' g · '+aircraft(S).max.toFixed(1)+' N simulated peak</small>'+
 '<label class="name22">Pilot name<input id="name22" maxlength="18" value="'+escText(nick22)+'"></label>'+
 modeNames22.map((label,i)=>'<button class="mode22" data-act="play22:'+i+'"><span>0'+(i+1)+'</span><b>'+label+'</b><small>'+['Explore the valley at your own pace.','Face six headings. Hold each for 0.4 s.','Fly through six markers in order.','Climb to 6.5 m and cross six gate planes.'][i]+'</small><i>↗</i></button>').join('')+
 '<p>Turn with A / D or the left stick. Move with the arrow keys or the right stick. W / S adjusts height. Auto-hover starts at 2 m. Press C to change camera and Esc to leave Full view.</p>')+
 rowB(btn('Hangar','tab:8'),btn('World','world'),btn('Race lobby','tab:9'))+board22()+
 '<details><summary>Scoring</summary><p>Each checkpoint earns 100 points plus up to 60 for speed and 40 for precision. Turn accuracy uses heading error during the hold. Ridge uses closest approach. Summit measures the crossing point in each hoop. Finish all six to earn one local XP per ten points, rounded up. The Hangar awards separate one-time badges. A precision streak needs at least 75% accuracy on consecutive checkpoints. A cyan diamond replays your fastest matching Ridge or Summit finish in the last 16 logs. Medals start at Bronze, Silver at 780 and Gold at 900. No online verification.</p></details>'
}
function readout22(r){
 const f=r.flight;
 if(r.paused)return 'Paused';
 if(f.status!=='Flying')return f.status+' · '+f.time.toFixed(1)+' s';
 if(r.racing)return raceRead25(r);
 if(!r.mode)return 'Explore · '+f.z.toFixed(1)+' m high · '+Math.hypot(f.u,f.v).toFixed(1)+' m/s · '+Math.hypot(f.x,f.y).toFixed(1)+' m out';
 if(r.mode===1){
  const delta=wrap(turns22[r.index]-f.heading/d2r);
  return (f.z<1.4?'Climbing to 2 m':f.z>2.6?'Lower to 2 m':Math.abs(delta)<=8?'Hold steady':(delta>0?'Turn right  →  ':'←  Turn left  ')+Math.round(Math.abs(delta))+'°')+' · '+(r.index+1)+' / 6'
 }
 const g=route23(r)[r.index],x=g[0]-f.x,y=g[1]-f.y;
 const a=wrap((Math.atan2(x,-y)-f.heading)/d2r);
 return 'Gate '+(r.index+1)+' / 6 · '+Math.hypot(x,y).toFixed(1)+' m · '+(Math.abs(a)<9?'Ahead':(a>0?'Right ':'Left ')+Math.round(Math.abs(a))+'°')+(r.mode===3?' · '+(g[2]-f.z>.45?'↑ ':g[2]-f.z<-.45?'↓ ':'')+g[2]+' m high':f.z>3?' · Descend':f.z<1?' · Climb':'')
}
function deckFly22(){
 if(circuit.due||inMatch25())return raceFlight25();
 if(!inArena22())return deckHome22();
 const r=run22,f=r.flight;
 if(f.status!=='Flying'){
  const success=f.status==='Finished';
  return '<div class="micro22">'+escText(r.name)+' &nbsp; / &nbsp; '+modeNames22[r.mode]+'</div><h3>'+(success?'Course complete':escText(f.status))+'</h3>'+
  '<div class="instrument"><b>'+r.points+' pts</b><b>'+f.time.toFixed(1)+' s</b><b>+'+(r.bonus||0)+' XP</b></div>'+
  '<p>'+escText(f.cause||(success?'Best scores and pilot XP are on your local leaderboard.':'Return to the flight deck for another run.'))+'</p>'+
  rowB(...(S.failed?[btn('Repair M1','service',true),btn('Why?','diagnose')]:[btn('Fly again','play22:'+r.mode,true)]),btn('Flight deck','deck22'),btn('Flight log','tab:10'))+
  (r.splits.length?scorecard24(r,success)+'<details><summary>Checkpoint results</summary>'+r.splits.map((p,i)=>'<p>'+(i+1)+' · '+p.time.toFixed(2)+' s · '+p.points+' pts · '+p.error.toFixed(2)+(r.mode===1?'° error':' m from centre')+'</p>').join('')+'</details>':'')+board22()
 }
 return '<div class="micro22">SILVER RIDGE &nbsp; / &nbsp; '+modeNames22[r.mode]+'</div><h3 id="course22">'+readout22(r)+'</h3>'+
 (r.paused?pausedHelp24(r):'')+
 '<div class="sticks"><div id="leftStick" class="stick"><i></i></div><div id="rightStick" class="stick"><i></i></div></div>'+
 '<div class="key22"><span>Turn · lift</span><small id="input24"></small><span>Move · strafe</span></div>'+
 rowB(btn(r.paused?'Resume':'Pause','pause22',!!r.paused),btn('End flight','deck22'),btn(pilot.sound?'Mute':'Sound','audio'),btn(pilot.night?'Day':'Dusk','sun'))+
 (!r.mode&&!r.focus?'<button id="cruise25" data-act="cruise25" class="'+(r.cruise?'on':'')+'">'+(r.cruise?'Brake':'Forward')+'</button>':'')+
 (loan25?btn('Practice drone · return to Build','trainEnd25'):'')+
 '<div class="view23">'+btn(pilot.cam===1?'Chase':'FPV','camera23',pilot.cam===1)+btn(r.guide?'Guide on':'JARVIS','copilot24',r.guide)+(!r.mode?btn(speedStyle24(r),'sport24',r.sport):'')+btn(r.focus?'Exit view':'Full view','focus23')+(r.focus?btn(r.paused?'Resume':'Pause','hold23'):'')+'</div>'+
 '<p>'+['Assist brakes automatically. Tap Assist for Sport and stronger acceleration. Orange towers have collision detection. Stay within 38 m of the pad.','Use A / D or tilt the left stick sideways. Stay within 8° of the target at 2 ± 0.6 m for 0.4 s.','Follow the gold rings in order. Match 2 m altitude and pass within 1.45 m of each centre. Turn with A / D.','Fly through each gold hoop. Adjust height with W / S or the left stick. If you miss, cross back through the opening.'][r.mode]+'</p><small>Simulated flight · distant scenery is decorative.</small>'
}
function clearDeck22(){
 if(!deck22)return;
 stop24();deck22=false;run22=null;pilot.cam=0;ground();neutral()
}
function openDeck22(){
 if(circuit.active||circuit.due||circuit.code||mission.inRoom||story){hint('Leave the room, race or demo before starting a solo challenge.');return}
 ground();run22=null;deck22=true;pilot.world=true;pilot.cam=0;wind=mode=0;
 if(pilot.map!=='grid')setMap('grid');
 go(5);$b('inner').scrollTop=0
}
function play22(n){
 if(!deck22||story||mission.inRoom||circuit.active||circuit.due||circuit.code||![0,1,2,3].includes(n))return;
 if(flightBlock(S)){openDeck22();return}
 const nick=$b('name22')?.value;
 if(typeof nick==='string')nick22=nick.trim().replace(/\s+/g,' ').slice(0,18)||'Pilot 1';
 pilot.sim='Beginner';pilot.cam=0;pilot.world=true;pilot.damage='';wind=mode=0;neutral();
 if(!dispatch('fly'))return;
 const f=mission.flight;
 run22={flight:f,name:nick22,mode:n,index:0,hold:0,points:0,err:0,splits:[],last:0,closest:Infinity,prev:[f.x,f.y,f.z]};
 f.rec.track='Silver Ridge / '+modeNames22[n];f.rec.mode=modeNames22[n];task=null;startTrial24(run22);
 refresh();$b('inner').scrollTop=0;soundReady()
}
function tick22(f){
 if(!inArena22()||run22.racing||f.status!=='Flying')return;
 const r=run22;
 if(Math.hypot(f.x,f.y)>38){f.status='Outside course';f.cause='The valley ends 38 m from the launch pad.';return}
 if(!r.mode)return;
 if(f.time>(r.mode===1?55:110)){f.status='Timed out';f.cause=r.mode===3?'Match the indicated height before each hoop.':'Try shorter turns and keep the altitude near 2 m.';return}
 let error,precision;
 if(r.mode===1){
  const e=Math.abs(wrap(turns22[r.index]-f.heading/d2r));
  if(e>8||Math.abs(f.z-2)>.6){r.hold=r.err=0;return}
  r.hold+=STEP;r.err+=STEP*e;
  if(r.hold+1e-8<.4)return;
  error=r.err/r.hold;precision=1-error/8
 }else if(r.mode===3){
  const current=[f.x,f.y,f.z];
  error=gatePass23(r.index,r.prev,current);r.prev=current;
  if(error===null)return;
  precision=1-error/1.45
 }else{
  const g=route23(r)[r.index],distance=Math.hypot(f.x-g[0],f.y-g[1],f.z-g[2]);
  if(distance<=1.45)r.closest=Math.min(r.closest,distance);
  if(!Number.isFinite(r.closest)||distance<=r.closest+.015&&distance>.16&&distance>0&&Math.hypot(f.u,f.v,f.w)>.12)return;
  error=r.closest;precision=1-error/1.45
 }
 const elapsed=f.time-r.last;
 const points=100+Math.round(60*clamp(1-elapsed/(r.mode===1?6:12),0,1)+40*clamp(precision,0,1));
 r.chain=precision>=.75?r.chain+1:0;r.longest=Math.max(r.longest,r.chain);
 r.points+=points;r.splits.push({points,time:elapsed,error});r.last=f.time;r.index++;r.hold=r.err=0;r.closest=Infinity;
 f.splits=r.splits.map((_,i)=>r.splits.slice(0,i+1).reduce((s,a)=>s+a.time,0));
 if(r.index===6){f.status='Finished';f.score=Math.round(r.points/12);f.rec.coursePoints=r.points;podium22(r);complete(f)}
}
hooks.step.splice(hooks.step.indexOf(raceTick)+1,0,tick22);
hooks.frame.push(()=>{
 if(!inArena22())return;
 yaw=0;pitch=.39;if(!run22.racing&&run22.paused&&rotor)rotor.pause();
 const c=$b('course22');if(c)c.textContent=readout22(run22)
});
const stockFlight22=panels[5];
panels[5]=()=>(deck22||circuit.due)?deckFly22():(!isWorld()&&!story&&!live()&&!flightBlock(S)?'<button class="launch22" data-act="deck22">Silver Ridge · Flight deck ↗</button>':'')+stockFlight22();
hook({deck22:openDeck22,play22:i=>play22(+i)});
mission.hooks.unshift((op,arg)=>{
 if(deck22&&['world','labFly','worldLaunch','launch','ground'].includes(op))clearDeck22();
 return false
});
mission.depart.push(t=>{if(t===5)clearDeck22()});
mission.mountPanel.push(()=>{
 $b('bench').classList.toggle('focus23',!!(inArena22()&&live()&&run22.focus));
 $b('bench').classList.toggle('arcade22',!!(tab===5&&deck22));
 if(tab===5&&deck22)hint(inArena22()?'Silver Ridge · simulation':'Choose a flight mode · scores stay on this device')
});
const oldHangar22=panels[8];
panels[8]=()=>oldHangar22()+(inspecting()?'':board22());
// Pause only the private courses. Room clocks and the original flight step are unchanged.
function pauseCourse22(){
 if(!inArena22()||run22.racing||!live())return;
 drive25(false);stop24();run22.paused=!run22.paused;neutral();refresh();if(!run22.paused)soundReady()
}
hook({pause22:pauseCourse22});
window.addEventListener('blur',()=>{if(inArena22()&&live()&&!run22.paused)pauseCourse22()});
const stepBase22=mission.commands.step;
mission.commands.step=dt=>inArena22()&&run22.paused?false:stepBase22(dt);
const dataPanel22=panels[10];
panels[10]=()=>{
 const r=journal.rows[journal.index];
 return (typeof r?.track==='string'&&r.track.startsWith('Silver Ridge / ')?'<div class="micro22">'+escText(r.track)+(Number.isFinite(r.coursePoints)?' · '+r.coursePoints+' pts':'')+'</div>':'')+dataPanel22()
};

hook({
 focus23:()=>{if(inArena22()&&live()){run22.focus=!run22.focus;neutral();refresh()}},
 camera23:()=>{if(inArena22()){pilot.cam=pilot.cam===1?0:1;flightButton24('camera23',pilot.cam?'Chase':'FPV',!!pilot.cam)}},
 hold23:pauseCourse22
});
function viewShortcut23(e){
 if(e.repeat||!inArena22()||!live())return;
 if(e.code==='Escape'&&run22.focus)handleB('focus23');
 if(e.code==='KeyC')handleB('camera23')
}

// The gate plane is perpendicular to the incoming leg. Interpolate the two
// simulation samples at the intersection. Grazing the approach earns no points.
function axis23(i){
 const [x,y]=summit23[i],[u,v]=summit23[(i+5)%6],d=Math.hypot(x-u,y-v);
 return [(x-u)/d,(y-v)/d]
}
function gatePass23(index,prev,current){
 const [x,y,z]=summit23[index],[dx,dy]=axis23(index);
 const side=p=>(p[0]-x)*dx+(p[1]-y)*dy;
 const a=side(prev),b=side(current);
 if(a===0||a*b>0)return null;
 const t=a/(a-b),at=i=>prev[i]+(current[i]-prev[i])*t;
 const miss=Math.hypot(at(0)-x,at(1)-y,at(2)-z);
 return miss<=1.45?miss:null
}
