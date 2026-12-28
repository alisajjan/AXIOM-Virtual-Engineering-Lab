// Two aircraft on one phone. Each participant steers a separate simulation.
// The assisted controller holds 2 m. No network, synthetic opponent or XP.
let duel25=null;
const duelKeys25={KeyA:[0,-1],KeyD:[0,1],ArrowLeft:[1,-1],ArrowRight:[1,1]};
function startDuel25(){
 if(circuit.code||mission.inRoom||story||!readyKit25())return;
 neutral();
 duel25={time:-2,players:[0,1].map(()=>({f:fresh(aircraft(S)),gate:0,hold:0})),held:new Map(),winner:''};
 refresh();$b('inner').scrollTop=0
}
function duelPanel25(){
 return '<div class="duel25"><div class="duelTop25"><strong>TURN DUEL</strong><span id="duelTime25">Get ready</span>'+btn('Exit','quitDuel25')+'</div>'+
 '<p>Turn to the gold mark. Hold within 8° for 0.4 s. First to six wins.</p><div class="duo25">'+
 ['MINT','SKY'].map((name,i)=>'<section><strong>P'+(i+1)+' · '+name+'</strong><canvas id="dial25'+i+'" width="420" height="420"></canvas><b id="score25'+i+'">0 / 6</b><div class="steer25">'+
 [-1,1].map((v,j)=>'<button type="button" aria-label="Pilot '+(i+1)+(j?' right':' left')+'" data-pilot="'+i+'" data-yaw="'+v+'">'+(j?'↻':'↺')+'</button>').join('')+'</div></section>').join('')+
 '</div><div class="versus25" id="duelResult25">Hold the arrows · A / D &amp; ← / →</div>'+btn('Restart duel','duel25')+'</div>'
}
function dialDraw25(p,i){
 const el=$b('dial25'+i);if(!el)return;
 const g=el.getContext('2d'),a=p.f.heading,goal=turns22[p.gate%6]*d2r,c=i?'#7bbcff':'#6af7d4';
 const e=wrap((goal-a)/d2r);
 g.clearRect(0,0,420,420);g.save();g.translate(210,210);
 const arc=(r,w,col,start=0,len=tau)=>{g.beginPath();g.arc(0,0,r,start,start+len);g.strokeStyle=col;g.lineWidth=w;g.stroke()};
 arc(171,32,'#162e40');arc(144,2,c);arc(195,5,'#254355');
 for(let k=0;k<36;k++){arc(170,k%3?10:23,k%3?'#516a78':'#aac5cb',k*tau/36,.013)}
 arc(175,36,'#ffca69',goal-Math.PI/2-8*d2r,16*d2r);
 if(p.hold>0)arc(195,10,c,-Math.PI/2,tau*p.hold/.4);
 g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,-180);g.lineTo(-13,-124);g.lineTo(13,-124);g.closePath();g.fill();
 for(let k=0;k<4;k++){
  g.rotate(Math.PI*.5);g.strokeStyle='#749baf';g.beginPath();g.moveTo(0,0);g.lineTo(55,55);g.lineWidth=15;g.stroke();
  g.save();g.translate(55,55);arc(36,4,c);g.rotate(p.f.time*26*(k%2?1:-1));g.fillStyle='#a1cfda';g.fillRect(-30,-4,60,8);g.restore()
 }
 g.fillStyle='#244657';g.fillRect(-28,-43,56,86);g.fillStyle=c;g.fillRect(-19,-35,38,16);g.restore();
 el.dataset.heading=(a/d2r).toFixed(1);
 $b('score25'+i).textContent=p.gate+'/6 · '+(p.gate===6?'Done':Math.abs(e)<=8?'Hold':(e<0?'← ':'→ ')+Math.round(Math.abs(e))+'°')
}
function stepDuel25(dt){
 const d=duel25;if(!d||d.winner)return;
 d.time+=dt;if(d.time<=0)return;
 for(let i=0;i<2;i++){
  const p=d.players[i];let yaw=0;
  for(const [seat,dir] of d.held.values())if(seat===i)yaw+=dir;
  stepFlight(p.f,{x:0,y:0,yaw:clamp(yaw,-1,1),lift:0},dt);
  const e=Math.abs(wrap(turns22[p.gate]-p.f.heading/d2r));
  p.hold=e<=8?p.hold+dt:0;
  if(p.hold>=.4-1e-9){p.gate++;p.hold=0}
 }
 const [a,b]=d.players.map(p=>p.gate);
 if(Math.max(a,b)===6||d.time>=60)d.winner=a===b?'Draw':a>b?'Pilot 1 wins':'Pilot 2 wins'
}
const priorLobby25=panels[9];
panels[9]=()=>duel25?duelPanel25():priorLobby25();
hook({duel25:startDuel25,quitDuel25:()=>{duel25=null;returnKit25();refresh()}});
mission.depart.push(from=>{if(from===9)duel25=null});
mission.mountPanel.push(()=>{
 $b('bench').classList.toggle('versusMode25',!!duel25);
 if(duel25)duel25.players.forEach(dialDraw25)
});
hooks.frame.push(dt=>{
 const d=duel25;if(!d||d.done||tab!==9||document.hidden)return;
 d.acc=(d.acc||0)+dt;
 while(d.acc>=STEP){stepDuel25(STEP);d.acc-=STEP}
 d.players.forEach(dialDraw25);
 $b('duelTime25').textContent=d.time<0?'Ready '+Math.ceil(-d.time):Math.max(0,60-d.time).toFixed(1)+' s';
 if(d.winner){d.done=true;$b('duelResult25').textContent=d.winner+' · '+d.time.toFixed(2)+' s'}
});
if(document.addEventListener){
 const acquire=(key,target)=>{
  if(!duel25)return;
  const n=target.closest?.('[data-pilot]');if(!n)return;
  duel25.held.set(key,[+n.dataset.pilot,+n.dataset.yaw]);n.classList.add('pushed25');
  return n
 };
 const release=key=>{
  if(!duel25)return;
  duel25.held.delete(key);
  for(const b of document.querySelectorAll('[data-pilot]'))b.classList.toggle('pushed25',Array.from(duel25.held.values()).some(([i,v])=>i===+b.dataset.pilot&&v===+b.dataset.yaw))
 };
 window.addEventListener('pointerdown',e=>{
  const n=acquire(e.pointerId,e.target);if(n){e.preventDefault();try{n.setPointerCapture(e.pointerId)}catch{}}
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>release(e.pointerId),true);
 if(!window.PointerEvent){
  for(const type of ['touchstart','touchend','touchcancel'])window.addEventListener(type,e=>{
   for(const t of e.changedTouches)if(type!=='touchstart')release(t.identifier);else if(acquire(t.identifier,t.target))e.preventDefault()
  },{capture:true,passive:false})
 }
 window.addEventListener('keydown',e=>{if(duel25&&duelKeys25[e.code]){e.preventDefault();duel25.held.set(e.code,duelKeys25[e.code])}},true);
 window.addEventListener('keyup',e=>release(e.code),true);
 function clearDuel25(){if(duel25){duel25.held.clear();release(0)}}
 window.addEventListener('blur',clearDuel25);
 window.addEventListener('resize',clearDuel25);
 document.addEventListener('visibilitychange',clearDuel25)
}
