const awards={xp:0,badges:[],trail:false,daily:'',challenge:'',start:0,toast:'',smoke:0};
const school=['Hover 2 m','Turn 90°','Gate practice','Wind hold','Low battery return','Delivery','Search'];
let task=null,challengeLap=null;
const progressKey='axiom.pilot.progress';
const progress=readStore(progressKey,d=>Number.isSafeInteger(d?.xp)&&Array.isArray(d.badges));
if(progress){awards.xp=progress.xp;awards.badges=progress.badges.map(String);awards.daily=String(progress.daily||'');awards.trail=!!progress.trail}
function unlock(){if(awards.xp>=50&&paints.length===4)paints.push(['Aurora',0xbd8bff])}
unlock();
function award(badge,value){
 if(awards.badges.includes(badge))return;
 awards.badges.push(badge);awards.xp+=value;unlock();awards.start=performance.now();awards.toast=badge+' · +'+value+' XP';
 updateStore(progressKey,awards)
}
function progressView(){
 return '<h3>Pilot '+(1+Math.floor(awards.xp/100))+' · '+awards.xp+' XP</h3><small>'+escText(awards.badges.join(' / ')||'Reach 1 m to earn the first flight badge.')+'</small>'+
 rowB(btn('Flight school','tab:11'),btn('Daily repair','broken'))+(awards.xp>=100?btn(awards.trail?'Hide trail':'Show trail','trail'):'<small>Aurora finish 50 XP · trail 100 XP</small>')
}
hangarExtras.push(progressView);
function lessonStart(i){
 if(issues(S).length){hint('Complete preflight in Hangar first');return}
 wind=i===3?2:0;task=null;
 if(!worldLaunch())return;
 const f=mission.flight;
 task={i,f,step:0,hold:0,result:'',goal:[[0,0],[0,0],[0,-6],[0,0],[0,0],[8,0],[-7,5]][i]};
 if(i===4){f.x=9;f.wh*=.08;if(f.rec)f.rec.energy=f.wh}
 refresh()
}
function lessonTick(f,entry){
 if(!entry||entry.result)return;
 const i=entry.i,d=Math.hypot(f.x-entry.goal[0],f.y-entry.goal[1]);
 let ok=false;
 if(f.status==='Flying'){
 if(i===0||i===3){entry.hold=d<1&&Math.abs(f.z-2)<.3?entry.hold+STEP:0;ok=entry.hold>=4}
 if(i===1)ok=Math.abs(f.heading)>=Math.PI/2&&f.z>1;
 if(i===2)ok=d<1.45&&Math.abs(f.z-2)<.8;
 if(i===4)ok=d<1.5&&f.z>1&&f.wh>0;
 if(i===5){entry.hold=d<1.5&&Math.abs(f.z-2)<.5?entry.hold+STEP:0;ok=entry.hold>=2}
 if(i===6&&d<1.8&&f.z>1){if(!entry.step){entry.step=1;entry.goal=[4,-5]}else ok=true}
 }
 if(ok||f.status!=='Flying'||f.time>=60)entry.result=ok?'PASS':'FAIL'
}
hooks.step.push(f=>{
 if(f.z>=1)award('First flight',25);
 if(f.done&&f.status!=='Crashed')award('Lab '+missions[f.task],25);
 if(f.status==='Finished')award('Finisher',50);
 if(task?.f===f){lessonTick(f,task);if(task.result==='PASS')award(school[task.i],25)}
 if(awards.challenge&&f.time>=3&&!issues(S).length){awards.daily=awards.challenge;awards.challenge='';award('Repair '+awards.daily,40)}
});
mission.mutations.push(()=>{
 if(cooling)awards.smoke=performance.now();
 if(pilot.sound&&typeof Audio!=='undefined'&&mission.actions[mission.actions.length-1]==='mount'){const a=new Audio('assets/snap.wav');a.volume=.42;a.play().catch(()=>{})}
});
hooks.flight.push(()=>task?.f===mission.flight&&task?'<div id="schoolGoal" class="note"></div>':'');
hooks.hud.push(time=>{
 const f=mission.flight;
 if(!f)return;
 if(task?.f===f){
 const [x,y]=task.goal;
 dot(mini(f,x,y),'#ffcf4d',5);
 const label=$b('schoolGoal');if(label)label.textContent=school[task.i]+' · '+(task.result||'target east '+x+', south '+y+' m · '+Math.max(0,Math.ceil(60-f.time))+' s')
 }
 if(awards.trail&&f.rec)for(const q of f.rec.points.slice(-18))dot(mini(f,q[1],q[2]),'#ba8eff',1.6)
 if(awards.toast&&time-awards.start<2600){ctx.fillStyle='#9effe5';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText(awards.toast,W/2,H*.72);for(let i=0;i<24;i++)dot([W/2+Math.cos(i*2.4)*(time-awards.start)*.05,H*.6+Math.sin(i*2.4)*(time-awards.start)*.05],'#ffcf67',2)}
});
function daily(){
 const date=new Date().toISOString().slice(0,10);
 if(awards.daily===date)return hint('Today’s repair is complete.');
 if(ids.some(id=>!has(S,id)))return hint('Mount a complete build first.');
 awards.challenge=date;go(1);dispatch('inject',['open','reverse','polarity','short'][Math.floor(Date.now()/86400000)%4]);hint('Repair the harness and fly for 3 seconds. Undo restores it.')
}
titles.push('School');panels.push(()=>'<h3>Flight school · 60 s trials</h3><p>Meet the objective before time runs out. A crash fails the attempt. Yellow dots mark destinations.</p>'+school.map((n,i)=>'<button class="card" data-act="school:'+i+'">'+n+'<small>'+['Hold 4 s','Yaw above 1 m','North 6 m at 2 m','Hold 4 s in wind','Fly west to base','Hover 2 s east 8 m','Find two markers'][i]+'</small></button>').join('')+progressView());
hook({school:i=>lessonStart(+i),broken:daily,trail:()=>{awards.trail=!awards.trail;refresh()}});
function drawSmoke(time){
 const age=time-awards.smoke;if(!awards.smoke||age>1200||age<0)return;
 for(let i=0;i<8;i++)dot([W/2+Math.sin(age*.004+i*.25)*13,H*.5-age*.06-i*4],'rgba(210,235,240,'+(.13*(1-age/1200))+')',4+i);
 dirty=true
}
function challengeURL(){
 const b=circuit.best;
 return window.location.origin+'/?lap='+encodeURIComponent(JSON.stringify([pilot.location,circuit.track,b.time]))
}
function readChallenge(){
 if(!window.location)return;
 const p=new URLSearchParams(window.location.search||'');
 try{
 if(p.has('lap')){
 const [site,t,v]=JSON.parse(p.get('lap'));
 if(validTrack(t)&&Number.isFinite(v)&&v>0&&v<=3600&&Array.isArray(site)&&site.length===2&&site.every(Number.isFinite)&&Math.abs(site[0])<=90&&Math.abs(site[1])<=180){
 pilot.location=site;circuit.track=t;challengeLap=v;circuit.note='Friend target (self-reported) '+v.toFixed(2)+' s'
 }}
 }catch{}
}
if(typeof URLSearchParams!=='undefined')readChallenge();
const oldRaceView=panels[9];
panels[9]=()=>oldRaceView()+(challengeLap?'<p>Friend target '+challengeLap.toFixed(2)+' s · self-reported</p>':'')+(window.location?.protocol?.startsWith('http')&&circuit.best?.key===courseKey()?'<label>Share personal best<input readonly style="width:100%" value="'+escText(challengeURL())+'"></label>':'');
