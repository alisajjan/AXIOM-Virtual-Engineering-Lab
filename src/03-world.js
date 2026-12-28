const markers=[[6,7,1.6,5],[-10,-4,2,4],[13,-8,1.5,6]];
const live=()=>mission.flight?.status==='Flying';
let rotor=null;
function soundReady(){
 if(!pilot.sound||typeof Audio==='undefined')return;
 if(!rotor){rotor=new Audio('assets/rotor.wav');rotor.loop=true;rotor.volume=.14}
 if(live())rotor.play().catch(()=>hint('Tap Sound again to enable playback'))
}
function service(){
 if(S.failed)dispatch('replaceMotor');else if(issues(S).length)repair();else ground();
 pilot.damage='';neutral();refresh()
}
function worldLaunch(){
 if(flightBlock(S)){hint(flightBlock(S));return false}
 pilot.damage='';pilot.world=true;mode=0;go(5);const ok=dispatch('fly');soundReady();return ok
}
function crash(f,reason){
 f.status='Crashed';f.cause=reason;f.power=0;pilot.damage=reason;
 if(!S.failed){S.failed='M1';storeB();mission.revision++}
}
hooks.step.push(f=>{
 if(!isWorld())return;
 if(f.status==='Outside range')f.status='Flying';
 if(f.status==='Crashed'){crash(f,f.loss?'M1 lost drive. Unbalanced lift caused the impact.':'Ground impact beyond the landing envelope.');return}
 for(const [x,y,r,h] of markers)if(f.z<h&&Math.hypot(f.x-x,f.y-y)<r+span(S,0)/2000)crash(f,'Hit the marked '+h+' m tower near '+x+', '+y+' m.');
});
hooks.input.push(c=>{
 const f=mission.flight;
 if(f?.loss){c.x*=.1;c.y*=.1;return c}
 if(f&&pilot.sim==='Beginner'){
 const sport=inArena22()&&!run22.mode&&run22.sport;
 const gain=sport?1:.72,brake=sport?.13:.24;
 c.x=clamp(c.x*gain-(f.u*Math.cos(f.heading)+f.v*Math.sin(f.heading))*brake,-1,1);
 c.y=clamp(c.y*gain-(-f.u*Math.sin(f.heading)+f.v*Math.cos(f.heading))*brake,-1,1);
 }
 return c
});
hooks.frame.push(()=>{
 const f=mission.flight;
 if(rotor){if(!live()||inArena22()&&run22.paused||!pilot.sound||$b('bench').hidden||tab!==5)rotor.pause();else rotor.playbackRate=clamp(.72+f.power,.6,1.65)}
 if(!isWorld())return;
 $b('model').style.visibility=pilot.cam===1?'hidden':'visible';
 yaw=pilot.cam===2?(f?.time||0)*.4:-.1;pitch=pilot.cam===2?.52:.83;
 if(f&&f.status!=='Flying'&&f.visibleStatus!==f.status){f.visibleStatus=f.status;refresh()}
});
mission.mountPanel.push(()=>{$b('model').style.visibility=isWorld()&&pilot.cam===1?'hidden':'visible'});
function bearing(f,x,y,z){
 const h=f?.heading||0,dx=x-(f?.x||0),dy=y-(f?.y||0),d=dx*Math.sin(h)-dy*Math.cos(h);
 return [W/2+(dx*Math.cos(h)+dy*Math.sin(h))*W*.65/Math.max(d,.1),H/2+((f?.z||0)-z)*W*.65/Math.max(.1,d),d]
}
function mini(f,x,y){return [W-54+clamp((x-(f?.x||0))*2,-38,38),52+clamp((y-(f?.y||0))*2,-38,38)]}
function dot(p,c,r){ctx.fillStyle=c;ctx.beginPath();ctx.arc(p[0],p[1],r,0,tau);ctx.fill()}
hooks.hud.push(()=>{
 const f=mission.flight;
 ctx.fillStyle='#061620d9';ctx.fillRect(W-99,7,90,90);
 for(const [x,y,r,h] of markers){
 const p=bearing(f,x,y,h);
 if(pilot.cam===1&&p[2]>.2){const base=bearing(f,x,y,0),w=W*r/p[2];ctx.fillStyle='#d4654bb0';ctx.fillRect(p[0]-w/2,p[1],w,base[1]-p[1])}
 if(pilot.map==='grid'&&pilot.cam!==1){const m=40/(1+(f?.z||0)*.12);const q=[W/2+(x-(f?.x||0))*m,H/2+(y-(f?.y||0))*m];dot(q,'#e7574077',r*m);mark(...q,h+'m','#ffb096',14)}
 dot(mini(f,x,y),'#ff8e60',4)
 }
 dot(mini(f,0,0),'#d1dbea',3);dot([W-54,52],'#7dfadc',4);
 if(pilot.cam===1){strokeB([[W/2-12,H/2],[W/2+12,H/2]],'#fff',1);strokeB([[W/2,H/2-9],[W/2,H/2+9]],'#fff',1)}
 if(f){
 ctx.fillStyle='#071627ce';ctx.fillRect(7,7,144,42);ctx.fillStyle='#b3fbe6';ctx.textAlign='left';ctx.font='bold 12px monospace';
 ctx.fillText(Math.hypot(f.u,f.v).toFixed(1)+' m/s   '+f.z.toFixed(1)+' m',13,23);
 ctx.fillText((100*f.wh/f.machine.energy).toFixed(0)+'% · '+f.status,13,41)
 }
});
function worldControls(){
 const f=mission.flight;
 return '<div class="note" id="tele">'+escText(f?.cause||telemetry())+'</div>'+
 rowB(...(S.failed?[btn('Repair M1','service',true),btn('Why?','diagnose')]:[btn(live()?'Reset flight':'Launch',live()?'ground':'worldLaunch',true),btn('Fail M1','motor')]))+
 '<div class="sticks"><div id="leftStick" class="stick"><i></i></div><div id="rightStick" class="stick"><i></i></div></div><small>Climb / yaw · Move. Orange circles are simulated towers. No building collision data.</small>'+
 rowB(...['Chase','FPV','Cinematic'].map((t,i)=>btn(t,'cam:'+i,pilot.cam===i)))+
 rowB(btn('Beginner','assist',pilot.sim==='Beginner'),btn('Pro','pro',pilot.sim==='Pro'),btn(pilot.night?'Night':'Day','sun'))+
 rowB(btn('Calm','wind:0',!wind),btn('Wind 2 m/s','wind:2',!!wind),btn(pilot.sound?'Mute':'Sound','audio'))
}
hooks.flight.push(worldControls);
hook({cam:i=>{pilot.cam=+i;refresh()},service,worldLaunch,assist:()=>{pilot.sim='Beginner';refresh()},pro:()=>{pilot.sim='Pro';refresh()},sun:()=>{pilot.night=!pilot.night;$b('space').classList.toggle('night',pilot.night);flightButton24('sun',pilot.night?'Day':'Dusk')},audio:()=>{pilot.sound=!pilot.sound;soundReady();flightButton24('audio',pilot.sound?'Mute':'Sound')}});
