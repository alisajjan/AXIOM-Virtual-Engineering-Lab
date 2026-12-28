// Preserve DOM identity and held contacts when a pilot changes view mid-drag.
function flightButton24(action,label,active=false){
 const el=$b('inner')?.querySelector?.('[data-act="'+action+'"]');
 if(!el||!inArena22()||!live()){refresh();return}
 el.textContent=label;el.classList.toggle('on',active)
}
function speedStyle24(r){return r.sport?'Sport':'Assist'}
hook({
 sport24:()=>{
  if(!inArena22()||!live()||run22.mode)return;
  run22.sport=!run22.sport;
  flightButton24('sport24',speedStyle24(run22),run22.sport)
 },
 copilot24:()=>{
  if(!inArena22()||!live())return;
  run22.guide=!run22.guide;run22.spoken='';run22.speakAt=0;
  if(!run22.guide)stop24();
  flightButton24('copilot24',run22.guide?'Guide on':'JARVIS',run22.guide)
 }
});
function bestRun24(track,name){
 return journal.rows.filter(r=>r.track===track&&r.pilot24===name&&r.status==='Finished'&&r.splits.length===6&&validRun(r)).sort((a,b)=>a.duration-b.duration)[0]||null
}
function startTrial24(r){
 const rec=r.flight.rec;
 rec.pilot24=r.name;
 r.best=r.mode?bestRun24(rec.track,r.name):null;
 r.guide=true;r.sport=false;r.speakAt=0;r.spoken='';r.chain=0;r.longest=0
}
function ghost24(r,at=r.flight.time){
 if(!r.best||r.mode<2)return null;
 const rows=r.best.points;
 let lo=0,hi=rows.length-1;
 while(hi-lo>1){
  const mid=(hi+lo)>>1;
  if(rows[mid][0]<at)lo=mid;else hi=mid
 }
 const a=rows[lo],b=rows[hi],t=clamp((at-a[0])/(b[0]-a[0]||1),0,1);
 return [1,2,3].map(i=>a[i]+t*(b[i]-a[i]))
}
function split24(r){
 if(!r.best||!r.index)return '';
 const gap=r.last-r.best.splits[r.index-1];
 return (gap>0?'+':'')+gap.toFixed(2)+' s vs best'
}
function scorecard24(r,success){
 if(!r.mode||!r.index)return '';
 const top=r.points>=900?'Gold':r.points>=780?'Silver':'Bronze';
 return '<div class="medal24"><strong>'+(success?top+' · ':'')+'Precision streak '+r.longest+'/6</strong><br>'+
 (r.best?split24(r)+(success&&r.flight.time<r.best.duration?' · New best time':''):success?'Your first pace trace for this course':'Finish to record a pace trace')+'</div>'
}
// Time-matched replay from this pilot's own last 16 logged runs. No simulated opponents.
function trail24(r,project,g,objects){
 const p=ghost24(r);
 if(!p)return;
 const at=project(...p);
 if(!at||at[3]<.6||at[0]<0||at[0]>W||at[1]<0||at[1]>H)return;
 objects.push([at[3],()=>{
  g.save();g.lineWidth=2;g.strokeStyle='#57e8ffbf';g.beginPath();
  for(let i=10;i>=0;i--){
   const v=project(...ghost24(r,r.flight.time-i*.11));
   if(v)g.lineTo(v[0],v[1])
  }
  g.stroke();
  const [x,y]=at;g.translate(x,y);
  g.fillStyle='#032332d8';g.fillRect(-25,-27,50,17);g.font='bold 11px monospace';g.textAlign='center';g.fillStyle='#74f6ff';g.fillText('BEST',0,-14);
  g.beginPath();g.moveTo(0,-8);g.lineTo(9,0);g.lineTo(0,8);g.lineTo(-9,0);g.closePath();g.stroke();g.restore()
 }])
}
function guidance24(r){
 const f=r.flight,range=Math.hypot(f.x,f.y);
 if(r.paused)return ['paused','Paused · resume to fly'];
 if(f.wh<f.machine.energy*.15)return ['power','Battery low · head back to the pad',true];
 const direct=(x,y)=>{
  const a=wrap((Math.atan2(x-f.x,f.y-y)-f.heading)/d2r);
  return Math.abs(a)<10?'Straight ahead':(a>0?'Right ':'Left ')+Math.round(Math.abs(a))+'°'
 };
 if(range>31)return ['range','Return to pad · '+direct(0,0),true];
 for(const [x,y,radius,h] of markers){
  const dx=x-f.x,dy=y-f.y,t=clamp((dx*f.u+dy*f.v)/(f.u*f.u+f.v*f.v||1),0,1.6);
  if(f.z+t*f.w<h+.2&&Math.hypot(dx-f.u*t,dy-f.v*t)<radius+.8)
   return ['tower'+x,'Tower close · brake or climb past '+h+' m',true]
 }
 if(!r.mode){
  if(range<2.5)return ['start','Right stick up to fly · left to turn'];
  return ['pad','Home '+range.toFixed(1)+' m · '+direct(0,0)]
 }
 if(r.mode===1){
  if(Math.abs(f.z-2)>.6)return ['height','Return to 2 m · left stick vertically'];
  const a=wrap(turns22[r.index]-f.heading/d2r);
  return ['turn'+r.index,Math.abs(a)<=8?'Release yaw · hold this heading':Math.abs(a)<24?'Ease off · line up the reticle':'Turn '+(a>0?'right':'left')+' · target '+turns22[r.index]+'°']
 }
 const [x,y,z]=route23(r)[r.index],dz=z-f.z;
 if(Math.abs(dz)>.6)return ['climb'+r.index,(dz>0?'Climb':'Descend')+' to '+z+' m · '+direct(x,y)];
 return ['gate'+r.index,'Gate '+(r.index+1)+' · '+direct(x,y)+' · hold '+z+' m']
}
function overlay24(r,compact){
 if(!live()||r.racing&&r.index>=circuit.track.length)return;
 const f=r.flight,cue=guidance24(r);
 const hud=$b('ink');
 if(hud?.dataset)hud.dataset.coach=r.guide?cue[1]:'';
 const delta=split24(r);
 const score=r.index&&f.time-r.last<2.8&&(delta||(r.chain>1?'Precision ×'+r.chain:''));
 const label=r.paused||r.index&&f.time-r.last<1.65?'':score||(r.guide?'J  /  '+cue[1]:'');
 if(label){
  const width=Math.min(W-18,Math.max(155,label.length*7.1+20));
  const top=r.focus?(W<=720?138:56):compact||W<785?85:12;
  const y=H<245?H-69:Math.min(top,H*.38);
  ctx.save();ctx.fillStyle='#061927e6';ctx.fillRect((W-width)/2,y,width,25);
  ctx.fillStyle=cue[2]?'#ffb078':'#9bffe7';ctx.font='bold 12px monospace';
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(label,W/2,y+13,width-10);ctx.restore()
 }
 if(r.guide&&tutor24.auto&&!r.paused&&r.spoken!==cue[0]&&f.time>=r.speakAt){
  r.spoken=cue[0];r.speakAt=f.time+(cue[2]?2:3.5);say24(cue[1],true)
 }
}
// The pilot can ask about the current flight without leaving it. A pause
// keeps the craft stationary and prevents a typed command editing the kit.
function flightAdvice24(q,r){
 const f=r.flight;
 if(/battery|charge|power|energy|kitni bachi/i.test(q))return Math.round(f.wh/f.machine.energy*100)+'% battery · '+f.wh.toFixed(2)+' Wh remaining in the simulator. Climbing uses more power.';
 if(/speed|fast|tez|altitude|height|high|unchai|ऊंचाई/i.test(q))return 'Height '+f.z.toFixed(1)+' m · speed '+(Math.hypot(f.u,f.v)*3.6).toFixed(1)+' km/h · vertical speed '+f.w.toFixed(1)+' m/s. Left stick up to climb, right stick up to fly forward.';
 if(/gate|direction|turn|next|mission|where|kaha|kidhar|target|how to win|कहां/i.test(q)){
  const active={...r,paused:false};
  return guidance24(active)[1]+'. '+(r.mode?readout22(active):'The yellow dot on your map marks home. Stay inside 38 m.')
 }
 if(/points|score|xp|reward/i.test(q))return r.mode?r.points+' points · '+r.index+'/6 checkpoints. Finish all six to earn XP. Centre each pass and keep your split times low.':'Free flight is unranked. Earn XP in Turn sprint, Ridge circuit or Summit run.';
 return answer24(q).text
}
function pausedHelp24(r){
 return '<section class="pit24"><b>JARVIS · Flight paused</b><p id="flightReply24" aria-live="polite">'+escText(flightAdvice24('next',r))+'</p>'+
 '<div class="question24"><input id="flightQ24" maxlength="300" aria-label="Ask about this flight" placeholder="Ask about this flight">'+btn('Ask','flightAsk24',true)+btn('Resume','hold23')+'</div>'+
 '<div class="quick24">'+['Next target','Speed','Battery','Controls'].map((a,i)=>btn(a,'flightAsk24:'+i)).join('')+'</div></section>'
}
hook({
 flightAsk24:index=>{
  if(!inArena22()||!run22.paused)return;
  const q=['next','speed','battery','controls'][index]||$b('flightQ24').value.trim();
  const message=flightAdvice24(q||'next',run22);
  $b('flightReply24').textContent=message;
  if(tutor24.auto)say24(message,true)
 }
});
mission.mountPanel.push(()=>{
 if(inArena22()&&run22.paused){
  const field=$b('flightQ24');
  if(field)field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)handleB('flightAsk24')}
 }
});
