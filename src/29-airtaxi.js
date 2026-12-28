// R26 air taxi. A separate machine session shares Pilot rendering and input.
// There are no writes to the student's quadcopter, score table or undo stack.
const taxiTab26=titles.length;
const taxi26={asset:null,busy:false,error:'',part:0,spin:false,rotor:0,showFlow:false,
 load:0,wind:0,f:null,acc:0,paused:false,help:false,view:0,wide:false,score:null,returnTab:0};
const taxiActive26=()=>!onLanding&&tab===taxiTab26;
const taxiLive26=()=>taxiActive26()&&!!taxi26.f&&!taxi26.paused&&!taxi26.f.finished;
const taxiParts26=[
 ['Exterior','Four lift units surround a passenger cabin. Drag to orbit the airframe or pinch to zoom.'],
 ['Lift fans','Each duct surrounds two rotor meshes. The rotor pairs spin in opposite directions in this visualisation.'],
 ['Cabin','The glazing and shell are hidden here. Compare the seating positions with the cockpit and controls.'],
 ['Doors','Door panels and handles are offset for inspection. A flight begins with the cabin closed.'],
 ['Gear','The front and rear gear support the parked aircraft. A gentle descent limits the impact at touchdown.'],
 ['Exploded','The lift units, doors, gear and shell move away from the cabin. Offsets are for teaching only.']
];
const stations26=[[0,0,'Valley'],[0,-36,'Summit']];
const hubs26=[[2.790,2.856],[-2.791,2.856],[2.443,-2.857],[-2.443,-2.857]];
function rig26(asset){
 for(const m of asset.meshes){
  const id=m.id;
  m.pivot=[0,0,0];
  if(id>=45&&(id-45)%5>=3){
   const k=Math.floor((id-45)/5),[x,z]=hubs26[k];
   m.spin=(id-45)%5===3?1:-1;
   m.pivot=[x,0,z];m.centre=[...m.pivot];
   for(let j=0;j<m.vertices.length;j+=12){m.vertices[j]-=x;m.vertices[j+2]-=z}
  }
 }
 return asset
}
async function loadTaxi26(){
 const t=taxi26;if(t.busy||t.asset||!document.createElement)return;
 t.error='';t.busy=true;
 try{
  const raw=atob(window.airTaxi26),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  const asset=systems27(rig26(parse23('evtol',bytes.buffer)));
  const maps=await Promise.all(asset.maps.map(texture23));asset.maps=null;
  if(gpu)try{asset.gpu=upload23(asset,maps)}catch{}
  if(!asset.gpu)prepCPU23(asset,maps);
  t.asset=asset
 }catch(e){t.error='Air taxi could not load. Retry or reopen the offline file.'}
 finally{t.busy=false;dirty=true;if(taxiActive26())refresh()}
}
function configureMeshes26(asset,part){
 for(const m of asset.meshes){
  if(m.group){m.hidden26=true;continue}
  const k=m.id,fan=k>=45,door=k>=35&&k<=42,gear=k===30||k===31;
  const inside=k>=5&&k<=13||k===33||k===34;
  m.hidden26=part===1?!fan:part===2?(!inside||k===5||k===10):part===4?!gear:false;
  const p=m.centre,v=m.pivot;
  for(let i=0;i<3;i++)p[i]=v[i];
  if((part===5||part===3)&&door)p[0]+=(k>=39?1:-1)*(part===5?1.5:1.08);
  if(part===5){
   if(fan){p[0]+=hubs26[Math.floor((k-45)/5)][0]*.39;p[1]+=m.spin*.27}
   else if(gear)p[1]-=1.05;
   else if(!inside&&!door)p[1]+=1.85
  }
 }
}
// Projection basis shared by the WebGL renderer and the depth-buffered fallback.
function poseTaxi26(ratio){
 const t=taxi26,f=t.f,part=f?0:t.part;
 const az=f?Math.PI+f.lag:yaw,el=f?.chaseAngle||pitch;
 const c=Math.cos(az),s=Math.sin(az),v=Math.sin(el),u=Math.cos(el);
 const r=f?.bank||0,b=f?.nod||0,basis=[];
 for(const [x,y,z] of [[1,0,0],[0,1,0],[0,0,1]]){
  const X=x*Math.cos(r)-y*Math.sin(r),Y=y*Math.cos(r)+x*Math.sin(r);
  const V=Y*Math.cos(b)-z*Math.sin(b),Z=Y*Math.sin(b)+z*Math.cos(b);
  const d=Z*c-X*s;basis.push(X*c+Z*s,V*u-d*v,d*u+V*v)
 }
 const size=f?Math.min(W*.58,H*.64):Math.min(.91*W,1.16*H)*zoom;
 const scale=size/[10.5,10.5,5.6,10.6,5.4,13][part];
 return {basis,scale,size,cx:W*.5,cy:f?H*(.60+.052*Math.exp(-f.z/3)):H*.50+(part===4?-.99*scale:part===5?.35*scale:0),spin:t.rotor,
  air:!!f,ratio,inspect26:part,tint:part===2?[1.18,1.18,1.18]:[.71,.77,.82],night:false}
}
function paintTaxi26(time,ratio){
 const t=taxi26,a=t.asset,f=t.f;
 if(ink.dataset)ink.dataset.airframe=a?'evtol':t.error?'error':'loading';
 if(!a){flush();ctx.fillStyle='#aff8e5';ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText(t.error||'Loading air taxi…',W/2,H/2,W-24);return}
 const pose=poseTaxi26(ratio);
 if(f)airfield26(f,pose);
 else{
  ctx.save();ctx.translate(W*.5,H*.81);ctx.scale(Math.max(1,pose.size*.415),Math.max(1,H*.084));
  const start=ctx.createRadialGradient(0,0,0,0,0,1);start.addColorStop(0,'#010608ab');start.addColorStop(1,'#00000000');
  ctx.fillStyle=start;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 configureMeshes26(a,f?0:t.part);layout27(a,pose);
 if(f&&t.view===1){flush();ctx.strokeStyle='#e7fffd';ctx.beginPath();ctx.moveTo(W*.5-20,H*.45);ctx.lineTo(W*.5+20,H*.45);ctx.stroke()}
 else if(a.gpu){a.gpu.draw(pose);ink.dataset.renderer='WebGL2'}
 else{flush();drawCPU23(a,pose);ink.dataset.renderer='software'}
 labels27(pose);
 if(f)hudTaxi26(f);
 else if(t.showFlow&&[0,1,5].includes(t.part))liftOverlay26(a,pose)
}
function liftOverlay26(a,pose){
 const b=pose.basis;
 ctx.save();ctx.strokeStyle='#77f9d1';ctx.lineWidth=2;
 for(let k=0;k<4;k++){
  const [hx,hz]=hubs26[k],y=k>1?.92:-.28,x=hx+a.meshes[45+5*k].centre[0];
  const point=h=>[pose.cx+pose.scale*(b[0]*x+b[3]*(y+h)+b[6]*hz),pose.cy-pose.scale*(b[1]*x+b[4]*(y+h)+b[7]*hz)];
  const arrow=(a,b,col)=>{
   const [x,y]=point(a),[u,v]=point(b),angle=Math.atan2(v-y,u-x);
   ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
   for(const d of [-.46,.46]){ctx.moveTo(u,v);ctx.lineTo(u-8*Math.cos(angle+d),v-8*Math.sin(angle+d))}
   ctx.stroke()
  };
  arrow(.1,1.75,'#76f2c8');arrow(-.1,-1.28,'#8ccaff')
 }
 ctx.restore()
}
function fitTaxi26(){
 yaw=-.68;pitch=.41;goal=zoom=1;target=[0,0,0];focusAt=[0,0,0];dirty=true
}
function syncSpin26(){
 const el=$b('spinTaxi26');if(el)el.textContent=taxi26.spin?'Stop orbit':'Spin 360°'
}
function openTaxi26(){
 if(story||mission.inRoom||circuit.code||circuit.sock||circuit.active||circuit.due||duel25){hint('Finish your current session first.');return}
 if(onLanding)openStudio(false);
 ground();go(taxiTab26)
}
function groundTaxi26(){
 lab27.view=lab27.page=lab27.answer='';stop24();closeNet27();
 const t=taxi26;neutral();t.f=null;if(ink.dataset)delete ink.dataset.taxi;t.help=t.paused=t.wide=t.spin=false;t.acc=0;t.view=0;t.part=0;
 fitTaxi26();refresh();$b('inner').scrollTop=0
}
function leaveTaxi26(){
 if(!taxiActive26())return;
 groundTaxi26();go(0)
}
function pauseHidden26(){
 if(taxiLive26()){neutral();taxi26.paused=true;refresh()}
}
function tutorPanel26(){
 if(!taxiActive26())return;
 const t=taxi26;
 if(t.f?.finished)return;
 if(net27.sock||lab27.page==='race'||stickTest27())return;
 if(t.help){stop24();lab27.answer=''}
 if(!t.help)lab27.wasPaused=t.paused;
 t.help=!t.help;
 if(t.f&&!t.f.finished){t.paused=t.help||!!lab27.wasPaused;neutral()}
 refresh();$b('inner').scrollTop=0
}
function taxiPanel26(){
 const t=taxi26;
 if(t.f)return pilotPanel26(t.f);
 if(lab27.page&&t.asset)return work27();
 const [name,desc]=taxiParts26[t.part];
 return '<div class="taxiPanel26"><div class="micro22">AIR TAXI &nbsp; / &nbsp; eVTOL</div><h3>Flying car</h3>'+
 (t.help?coach27():'')+
 (t.error?'<div class="note">'+escText(t.error)+'</div>'+btn('Retry','retry26'):!t.asset?'<p>Loading the embedded 3D model…</p>':
 top27()+'<div class="take26">'+btn('Take off ↗','start26:fly',true)+btn('Auto route','start26:auto')+btn('Taxi','start26:taxi')+'</div>'+
 routes27()+'<div class="parts26">'+taxiParts26.map(([label],i)=>btn(label,'part26:'+i,i===t.part)).join('')+'</div>'+
 '<p class="lesson26"><b>'+name+'</b> · '+desc+'</p>'+
 rowB('<button id="spinTaxi26" data-act="spinTaxi26">'+(t.spin?'Stop orbit':'Spin 360°')+'</button>',btn('Fit','fit26'),btn('−','zoom26:out'),btn('+','zoom26:in'))+
 ([0,1,5].includes(t.part)?rowB(btn(t.showFlow?'Hide airflow':'Show airflow','flow26',t.showFlow),btn('Ask JARVIS','guide26')):'')+
 (t.showFlow&&[0,1,5].includes(t.part)?'<small>Mint arrows show lift. Blue arrows show downwash. Direction only.</small>':'')+
 rowB(btn('Test controls','padTest27'),btn('Failure lab','lab27:check'))+
 '<h3>Flight setup</h3><small>Relative payload · changes response</small>'+
 rowB(...['Light','Standard','Heavy'].map((s,i)=>btn(s,'load26:'+i,i===t.load)))+
 '<small>Crosswind</small>'+rowB(...['Calm','From west','From east'].map((s,i)=>btn(s,'wind26:'+i,i===t.wind)))+
 '<p>Take off for manual control. Auto route flies to the selected pad and lands. Taxi moves on the ground. Training simulation with illustrative control settings.</p>')+
 btn('← Back to drone','back26')+'<p><small>VTOL Air Taxi by Annelida · CC BY 4.0. Reduced geometry, combined textures and animated rotors. <a href="https://sketchfab.com/3d-models/vtol-air-taxi-ecb6d12a90514aab9105061a34c7d604" target="_blank" rel="noopener noreferrer">Source</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">License</a></small></p></div>'
}
titles.push('eVTOL');panels.push(taxiPanel26);
hook({
 back26:leaveTaxi26,guide26:tutorPanel26,retry26:()=>{loadTaxi26();refresh()},
 part26:v=>{if(!taxiParts26[+v]||taxi26.f)return;taxi26.part=+v;taxi26.help=false;lab27.answer='';stop24();fitTaxi26();if(+v===2){yaw=-1.01;pitch=.61};if(+v===4)pitch=-.35;refresh()},
 spinTaxi26:()=>{taxi26.spin=!taxi26.spin;syncSpin26()},
 fit26:fitTaxi26,zoom26:i=>{goal=clamp(goal*(i==='in'?1.22:1/1.22),.55,3)},
 load26:i=>{lab27.probe=null;taxi26.load=+i;refresh()},wind26:i=>{lab27.probe=null;taxi26.wind=+i;refresh()},
 flow26:()=>{taxi26.showFlow=!taxi26.showFlow;refresh()}
});
const tabCheck26=()=>!!(story||mission.inRoom||circuit.code||circuit.sock||circuit.active||circuit.due||duel25);
mission.hooks.unshift((op,arg)=>{
 if(op==='tab'&&+arg===taxiTab26&&taxiActive26())return true;
 if(op==='tab'&&+arg===taxiTab26&&tabCheck26()){hint('Finish this session before switching machine.');return true}
 return false
});
mission.depart.push(from=>{
 if(from!==taxiTab26)return;
 neutral();taxi26.f=null;if(ink.dataset)delete ink.dataset.taxi;taxi26.wide=taxi26.paused=taxi26.spin=taxi26.help=false;
 studio.spin=false;zoom=goal=1;dirty=true
});
let inTaxi26=false;
mission.mountPanel.push(()=>{
 const active=taxiActive26();
 if(active&&!inTaxi26){
  ground();neutral();fitTaxi26();taxi26.part=0;taxi26.showFlow=false;loadTaxi26()
 }
 inTaxi26=active;
 const bench=$b('bench');
 bench.classList.toggle('taxi26',active);
 bench.classList.toggle('flying26',active&&!!taxi26.f);
 bench.classList.toggle('wide26',active&&taxi26.wide&&!taxi26.f?.finished);
 const assistant=$b('assistant24');
 if(assistant?.style)assistant.style.visibility=active&&(stickTest27()||lab27.page==='race'||net27.sock||taxi26.f?.finished)?'hidden':'';
 if(!active)return;
 $b('terrain').hidden=!taxi26.f;
 $b('model').style.visibility=taxi26.f&&taxi26.view===1?'hidden':'visible';
 mountSticks24();dirty=true
});
if($b('evtol26'))$b('evtol26').onclick=openTaxi26;
