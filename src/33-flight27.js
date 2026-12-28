// These synthetic performance multipliers are for comparing builds in the game.
function configureFlight27(f,d=lab27.d,load=taxi26.load){
 Object.assign(f,profile27(d,load),{design:copy27(d),energy:100,fault:'',earned:0,manual:0,turnTime:0,turned:0,climb4:null});
 return f
}
function drain27(f,dt){
 const effort=f.phase==='Taxi'?.16:1+Math.abs(f.w)*.12+Math.hypot(f.u,f.v)*.025+Math.abs(f.rate)*.15;
 f.energy=Math.max(0,f.energy-dt*.82*f.draw*effort*f.mass/f.capacity);
 if(!f.fault&&f.energy<=0)f.fault='battery';
 if(f.climb4===null&&f.z>=4)f.climb4=f.time;
 if(!f.auto&&f.z>1){
  f.manual+=dt;
  if(Math.abs(f.rate)>.45&&Math.hypot(f.u,f.v)>1.5&&Math.abs(f.w)<.7){
   f.turnTime+=dt;f.turned+=Math.abs(f.rate)*dt
  }
 }
 if(f.fault){
  f.auto=f.launch=false;f.brake=true;f.phase='Landing';f.target=0;
  if(f.fault==='motor'){
   f.heading+=dt*1.55;f.bank+=dt*6*(.53-f.bank);f.u+=dt*1.2
  }
  f.w=Math.max(-4.8,f.w-dt*(f.fault==='motor'?3:4));f.z+=dt*f.w;f.x+=dt*f.u;f.y+=dt*f.v;
  if(f.z<=0){handleLanding26(f);f.success=false}
  return true
 }
 return false
}
function failure27(f){
 return f.fault==='motor'?'Fan 1 stopped. Uneven lift caused roll and yaw. Inspect the fan and its controller line.':'The simulated pack ran out of charge. Select a larger pack or a lower draw drive.'
}
function fault27(k){
 if(!taxiLive26()||!['motor','battery'].includes(k)||net27.sock)return;
 const f=taxi26.f;if(f.z<1||f.fault)return;
 if(k==='battery')f.energy=0;f.fault=k;neutral();refresh()
}
function score27(f){
 if(!f.design||!f.finished||f.logged)return;
 f.logged=true;
 const aim=f.success?Math.round(50*clamp(1-f.error/4,0,1)):0;
 const turn=f.turnTime>=.35?Math.round(25*clamp(f.turned/f.turnTime/1.17,0,1)):0;
 f.earned=f.success?25+aim+turn+(f.manual>=3?25:0):0;
 f.points={aim,turn};
 if(!f.success)return;
 const s=history27();
 s.xp+=f.earned;s.legs+=1;
 s.best.push({points:f.earned,time:Math.round(f.time*10)/10,manual:f.manual>=3,motor:f.design.motor,pack:f.design.pack});
 s.best.sort((a,b)=>b.points-a.points||a.time-b.time);s.best=s.best.slice(0,5);session27=s;
 try{localStorage.setItem(scoreKey27,JSON.stringify(s))}catch{}
}
let session27=null;
function history27(){
 if(!session27)session27=read27(scoreKey27,v=>Number.isSafeInteger(v?.xp)&&Number.isSafeInteger(v.legs)&&Array.isArray(v.best)&&v.best.length<=5&&v.best.every(x=>[x.points,x.time,x.pack,x.motor].every(Number.isFinite)),{xp:0,legs:0,best:[]});
 return session27
}
function report27(f){
 const s=history27();
 return '<div class="bar27"><b>+'+f.earned+' XP</b><span>'+s.xp+' XP · '+s.legs+' landings</span></div>'+
 '<p>'+choices27.pack[f.design.pack]+' / '+choices27.motor[f.design.motor]+' · '+Math.round(f.energy)+'% charge left'+(f.climb4===null?'':' · 4 m in '+f.climb4.toFixed(2)+' s')+'</p>'+
 (f.success?'<small>Accuracy +'+f.points.aim+' · Turning +'+f.points.turn+' · Manual +'+(f.manual>=3?25:0)+'</small>':'<small>XP requires a successful landing.</small>')+
 (f.fault?btn('Inspect systems','inspectFault27',true):'')+raceEnd27()
}
hook({fault27,inspectFault27:()=>{const k=taxi26.f?.fault;groundTaxi26();page27('tune');setView27(k==='motor'?'motor':'battery')}});
