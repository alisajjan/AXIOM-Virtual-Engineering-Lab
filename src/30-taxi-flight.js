// Illustrative point-mass controller for the virtual corridor, not OEM data.
// Distances are simulated metres. The three mass ratios and controller gains
// are gameplay parameters. Only the existing drone uses the quadcopter solver.
function spawn26(kind,load=0,wind=0){
 const drive=kind==='taxi';
 return {x:0,y:0,z:0,u:0,v:0,w:0,bank:0,nod:0,heading:0,lag:0,rate:0,
  headingGoal:0,time:0,mass:1+load*.25,wind:[0,.7,-.7][wind],target:drive?0:6,
  phase:drive?'Taxi':'Climb',auto:kind==='auto',to:1,takeoff:0,touched:false,launch:kind==='fly',
  finished:false,success:false,chaseAngle:.28,brake:false,distance:0}
}
function distance26(f){
 const [x,y]=stations26[f.to];return Math.hypot(x-f.x,y-f.y)
}
function direction26(f){
 const [x,y]=stations26[f.to],deg=wrap((Math.atan2(x-f.x,f.y-y)-f.heading)/d2r);
 return Math.abs(deg)<8?'Ahead':(deg>0?'Right ':'Left ')+Math.round(Math.abs(deg))+'°'
}
function handleLanding26(f){
 f.finished=true;f.phase='Parked';f.z=f.target=0;
 f.error=distance26(f);f.touchSpeed=Math.hypot(f.u,f.v);f.sink=-f.w;
 f.success=f.error<=4&&f.touchSpeed<1&&f.sink<1.5;
 f.u=f.v=f.w=f.bank=f.nod=f.lag=0
}
function finishLine26(f){
 if(f.fault)return failure27(f);
 if(f.success)return 'Touchdown at '+stations26[f.to][2]+' · '+f.error.toFixed(1)+' m from centre.';
 if(f.sink>=1.5||f.touchSpeed>=1)return 'Hard landing in the simulation. Brake and reduce descent speed on final approach.';
 return 'Landed '+f.error.toFixed(1)+' m from the destination. Try Auto route to see the approach.'
}
function assistTaxi26(f){
 if(f.finished)return;
 if(f.auto){f.auto=false;f.phase='Manual';f.target=Math.max(f.z,2)}
 else{f.auto=true;f.phase=f.z<4?'Climb':'Cruise';f.target=6;f.takeoff=f.time}
 f.launch=f.brake=false
}
function stepTaxi26(f,c,dt=STEP){
 if(f.finished)return;
 f.time+=dt;
 if(f.design&&drain27(f,dt))return;
 const steer=Math.hypot(c.x,c.y,c.yaw,c.lift)>.08;
 const taxi=f.phase==='Taxi';
 if(steer){
  if(f.auto)assistTaxi26(f);
  f.launch=f.brake=false;
  if(f.phase==='Landing'&&c.lift>.1){f.target=Math.max(1,f.z);f.phase='Manual'}
 }
 const dist=distance26(f),[gx,gy]=stations26[f.to];
 const dx=gx-f.x,dy=gy-f.y;
 if(f.phase==='Climb'&&!f.auto&&c.lift<-.08)f.phase='Manual';
 if(f.phase==='Climb'&&f.z>5.7)f.phase=f.auto?'Cruise':'Manual';
 if(f.auto&&f.phase==='Cruise'&&dist<.7&&Math.hypot(f.u,f.v)<.7)f.phase='Landing';
 const landing=f.phase==='Landing';
 if(landing)f.target=Math.max(-.28,f.target-dt*(f.z>1.4?1.6:.62));
 else if(!taxi&&!f.auto)f.target=clamp(f.target+c.lift*dt*3.5,0,15);
 if(!taxi&&!f.auto&&f.target===0&&f.z>.15)f.phase='Landing';
 let turn=taxi?c.yaw+c.x:c.yaw;
 if(f.auto&&dist>2)turn=clamp(wrap((Math.atan2(dx,-dy)-f.heading)/d2r)/40,-1,1);
 f.rate+=(clamp(turn,-1,1)*1.17-f.rate)*dt*5;
 f.heading+=f.rate*dt;f.lag+=(f.rate*.11-f.lag)*dt*5;
 const sn=Math.sin(f.heading),cs=Math.cos(f.heading);
 let vx=0,vy=0;
 if(f.auto){
  if(f.phase!=='Climb'||dist<3){
   const g=Math.min(.83,6.5/Math.max(.1,dist));vx=dx*g;vy=dy*g
  }
 }else if(!landing&&!f.brake){
  const speed=taxi?3.3:7.8;
  const forward=f.launch&&f.time-f.takeoff>1.2&&f.time-f.takeoff<3?.45:-c.y;
  const strafe=taxi?0:c.x;
  vx=(cs*strafe+sn*forward)*speed;vy=(sn*strafe-cs*forward)*speed
 }
 const wind=taxi||f.z<.3?0:f.wind;
 // The route controller compensates for crosswind. Manual mode allows drift.
 const force=taxi?2.5:4.7*(f.power||1);
 const ax=clamp((vx-f.u)*2.5-(f.auto||f.brake||landing?wind:0),-force,force)/f.mass+wind/f.mass;
 const ay=clamp((vy-f.v)*2.5,-force,force)/f.mass;
 f.u+=ax*dt;f.v+=ay*dt;
 f.x+=f.u*dt;f.y+=f.v*dt;
 f.distance+=dt*Math.hypot(f.u,f.v);
 f.bank+=((taxi?0:clamp((ax*cs+ay*sn)*.058,-.25,.25))-f.bank)*dt*4;
 f.nod+=((taxi?0:clamp((ax*sn-ay*cs)*.053,-.24,.24))-f.nod)*dt*4;
 if(!taxi){
  f.w+=clamp(4.1*(f.target-f.z)-3.6*f.w,-5.8,4.8*(f.power||1))*dt/f.mass;
  f.z+=f.w*dt;
  if(f.z>.15)f.touched=true;
  if(f.z<=0&&(f.touched||landing)){handleLanding26(f);return}
  if(f.z<0){f.z=f.w=0}
 }
 if(Math.hypot(f.x,f.y+18)>72){
  const a=Math.atan2(f.y+18,f.x);f.x=71.9*Math.cos(a);f.y=71.9*Math.sin(a)-18;
  f.u=f.v=0;f.brake=true;f.launch=false;f.out=true
 }else if(Math.hypot(f.x,f.y+18)<70)f.out=false
}
function taxiStart26(kind){
 const t=taxi26;
 if(!taxiActive26()||!['fly','auto','taxi'].includes(kind)||!t.asset)return;
 const error=issues27()[0];
 if(error){page27(error.page);lab27.reason='Takeoff blocked. '+error.text;refresh();return}
 if(net27.sock&&!net27.running)return;
 lab27.view=lab27.page=lab27.answer='';stop24();neutral();
 t.f=target27(configureFlight27(spawn26(kind,t.load,t.wind)),net27.running?1:lab27.route);clock27=performance.now();frames27=0;t.view=t.part=0;t.spin=t.wide=t.help=t.paused=false;t.acc=0;
 refresh();$b('inner').scrollTop=0
}
function taxiReading26(f){
 if(f.finished)return finishLine26(f);
 if(taxi26.paused)return 'Paused';
 if(f.fault)return f.fault==='motor'?'Fan 1 lost · descending':'Pack empty · descending';
 if(f.out)return 'Training boundary · turn back';
 if(f.phase==='Taxi')return 'Ground · right stick up to roll';
 return (f.auto?'Auto · ':'')+f.phase+' · '+(distance26(f)<4?'Over pad':direction26(f)+' · '+distance26(f).toFixed(1)+' m')
}
function writeControls26(){
 const t=taxi26,f=t.f;
 if(!f)return;
 const put=(id,label)=>{const n=$b(id);if(n&&n.textContent!==label)n.textContent=label};
 put('route26',taxiReading26(f));put('assist26',f.auto?'Manual':'Auto route');
 put('brake26',f.brake?'Release':'Brake');
 put('taxiRead26',f.z.toFixed(1)+' m high   /   '+(3.6*Math.hypot(f.u,f.v)).toFixed(1)+' km/h   /   '+f.time.toFixed(1)+' s   /   '+Math.ceil(f.energy)+'%');
 if(ink?.dataset){ink.dataset.taxi=[f.phase,f.x.toFixed(2),f.y.toFixed(2),f.z.toFixed(2),f.time.toFixed(2),f.auto?'auto':'manual'].join('|')}
}
function pilotPanel26(f){
 const t=taxi26,taxi=f.phase==='Taxi';
 if(f.finished)return '<div class="micro22">FLIGHT LOG &nbsp; / &nbsp; eVTOL</div><h3>'+(f.success?'Route complete':'Touchdown')+'</h3><div class="note">'+escText(finishLine26(f))+'</div>'+
 '<p>'+f.distance.toFixed(1)+' m travelled · '+f.time.toFixed(1)+' s · '+Math.max(0,f.sink).toFixed(2)+' m/s descent</p>'+
 report27(f)+rowB(...(net27.sock?[]:f.success?[btn('Return leg','return26',true)]:[btn('Try again','start26:auto',true)]),btn('Hangar','hangar26'),btn('Drone','back26'))+'<p>Training result only. No real performance measurements.</p>';
 return '<div class="micro22">AIR TAXI &nbsp; / &nbsp; '+stations26[f.to][2].toUpperCase()+'</div>'+
 '<h3 id="route26">'+taxiReading26(f)+'</h3><small id="taxiRead26"></small>'+
 (t.help?coach27():'')+raceHud27()+
 '<div class="sticks"><div id="leftStick" class="stick"><i></i></div><div id="rightStick" class="stick"><i></i></div></div>'+
 '<div class="key22"><span>'+(taxi?'Turn':'Turn · lift')+'</span><small id="input24"></small><span>'+(taxi?'Drive':'Move · strafe')+'</span></div>'+
 '<div class="pilot26">'+
 (t.paused?btn('Resume','hold26',true):net27.sock?btn('Leave','hangar26'):taxi?btn('Take off','lift26',true):'<button class="on" id="assist26" data-act="assist26">'+(f.auto?'Manual':'Auto route')+'</button>')+
 (taxi?'':btn('Land','land26'))+'<button id="brake26" data-act="brake26">'+(f.brake?'Release':'Brake')+'</button>'+
 btn(t.view?'Chase':'FPV','camera26')+btn(t.wide?'Exit view':'Full view','wide26')+'</div>'+
 '<div class="ground26">'+rowB(t.paused?'':btn('Pause','hold26'),net27.sock?'':btn('JARVIS','guide26'),btn('Hangar','hangar26'))+'</div>'+
 (net27.sock?'':toolsFlight27())+'<p>'+(taxi?'Push the right stick up to drive. Turn with the left stick. Take off when ready.':'Right stick to move, left stick to climb or turn. Any input takes over the auto route. Land within 4 m of the destination. Use arrows, W/S and A/D on a keyboard.')+'</p>'
}
hook({
 start26:taxiStart26,hangar26:groundTaxi26,
 lift26:()=>{const f=taxi26.f;if(f?.phase==='Taxi'){f.phase='Climb';f.target=6;f.takeoff=f.time;f.brake=false;refresh()}},
 return26:()=>{
  const f=taxi26.f;if(!f?.success)return;
  const next=configureFlight27(spawn26('auto',taxi26.load,taxi26.wind));
  next.x=f.x;next.y=f.y;target27(next,f.to?0:lab27.route);
  taxi26.f=next;taxi26.paused=taxi26.help=taxi26.wide=false;neutral();refresh()
 },
 assist26:()=>{if(taxiLive26()){assistTaxi26(taxi26.f);writeControls26()}},
 brake26:()=>{if(taxiLive26()){const f=taxi26.f;if(f.auto)assistTaxi26(f);f.brake=!f.brake;f.launch=false;writeControls26()}},
 land26:()=>{if(taxiLive26()){const f=taxi26.f;f.auto=f.launch=false;f.phase='Landing';f.target=Math.min(f.target,f.z);if(f.z<.15)f.touched=true;neutral()}},
 camera26:()=>{taxi26.view=1-taxi26.view;neutral();refresh()},
 wide26:()=>{taxi26.wide=!taxi26.wide;neutral();refresh()},
 hold26:()=>{stop24();lab27.answer='';taxi26.paused=!taxi26.paused;taxi26.help=false;neutral();refresh()}
});
hooks.frame.push(dt=>{
 if(!taxiActive26())return;
 const t=taxi26,f=t.f;
 if(!f){
  if(t.spin&&!dragB){yaw+=dt*.5;dirty=true}
  if(t.part===1||t.showFlow&&[0,5].includes(t.part)){t.rotor+=dt*(t.part===1?3.8:7);dirty=true}
  return
 }
 if(!taxiLive26())return;
 const c=mixPad24(controls());showInput24();
 t.acc+=Math.min(.15,dt);
 while(t.acc>=STEP&&!f.finished){stepTaxi26(f,c);t.acc-=STEP}
 t.rotor+=dt*(f.phase==='Taxi'?2:29);
 writeControls26();dirty=true;
 if(f.finished){score27(f);neutral();t.wide=false;t.help=false;refresh();$b('inner').scrollTop=0}
});
