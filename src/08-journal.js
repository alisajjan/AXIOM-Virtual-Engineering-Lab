const journal={rows:[],index:0,replay:0,storage:'axiom.pilot.runs.v1'};
let pendingFault=false;
const localStores=new Map();
function readStore(key,allowed){
 let raw=null;
 try{
  raw=localStorage.getItem(key);
  const value=raw==null?null:JSON.parse(raw);
  if(raw!=null&&!allowed(value))throw Error();
  localStores.set(key,{raw,ok:true});return value
 }catch{localStores.set(key,{raw,ok:false});return null}
}
function updateStore(key,value){
 const info=localStores.get(key);
 if(!info.ok)return;
 try{
  if(localStorage.getItem(key)!==info.raw)throw Error();
  const next=JSON.stringify(value);localStorage.setItem(key,next);info.raw=next
 }catch{info.ok=false;hint('Saved copy kept · this tab has unsaved changes. See Files.')}
}
function validRun(r){
 return Number.isFinite(r?.duration)&&r.duration>0&&[r.energy,r.mass,r.wind].every(Number.isFinite)&&
 Array.isArray(r.splits)&&r.splits.every(Number.isFinite)&&Array.isArray(r.points)&&r.points.length>0&&
 r.points.every(v=>Array.isArray(v)&&v.length>=9&&v.every(Number.isFinite))
}
journal.rows=readStore(journal.storage,rows=>Array.isArray(rows)&&rows.every(validRun))||[];
function sample(f){
 const p=f.rec;if(!p)return;
 const row=[f.time,f.x,f.y,f.z,Math.hypot(f.u,f.v),f.wh,f.power,f.w,f.loss];
 if(!p.points.length||f.time-p.points[p.points.length-1][0]>=.0999)p.points.push(row);
 else if(f.status!=='Flying')p.points[p.points.length-1]=row;
}
hooks.start.push(f=>{
 f.rec={points:[],splits:[],mass:total(S),build:clone(S),site:pilot.location.slice(),track:courseKey(),wind:f.breeze,mode:pilot.sim,energy:f.machine.energy};sample(f)
});
function complete(f){
 const r=f.rec;if(!r||r.sealed||pendingFault||!f.time)return;
 r.sealed=true;sample(f);r.duration=f.time;r.status=f.status==='Flying'?'Stopped':f.status;r.reason=f.cause||(f.loss?'M1 lost drive':'');r.splits=[...(f.splits||[])];r.race=!!f.race;
 journal.rows.unshift(r);journal.rows.length=Math.min(16,journal.rows.length);journal.index=0;
 updateStore(journal.storage,journal.rows)
}
hooks.end.push(complete);
hooks.step.push(f=>{sample(f);if(f.status!=='Flying')complete(f)});
const priorMotor=mission.commands.motor;
mission.commands.motor=()=>{pendingFault=true;try{priorMotor()}finally{pendingFault=false}};
function sectors(r){return r.splits.map((v,i)=>v-(r.splits[i-1]||0))}
function coach(r){
 if(!r)return 'Launch and complete a flight to record telemetry.';
 const p=r.points,end=p[p.length-1],elapsed=r.duration,dWh=r.energy-end[5];
 const best=journal.rows.filter(o=>o!==r&&o.track===r.track&&o.pilot24===r.pilot24&&o.status==='Finished').sort((a,b)=>a.splits[a.splits.length-1]-b.splits[b.splits.length-1])[0];
 const tips=[];
 if(r.status==='Crashed')tips.push((r.reason||'Impact')+' At '+elapsed.toFixed(2)+' s, vertical speed was '+end[7].toFixed(2)+' m/s. '+(end[8]?'Repair M1 before taking off.':'Reduce descent and avoid marked obstacles.'));
 else if(p.every(q=>q[4]<.05))tips.push('No horizontal travel recorded. Push the right stick up or hold the up arrow to move forward.');
 else tips.push('Peak horizontal speed '+p.reduce((v,q)=>Math.max(v,q[4]),0).toFixed(2)+' m/s. Slow down before turns to reduce overshoot.');
 tips.push('Used '+dWh.toFixed(3)+' Wh in '+elapsed.toFixed(2)+' s ('+(3600*dWh/elapsed).toFixed(1)+' W mean). Avoid sustained climbing to reduce demand.');
 if(best&&r.splits.length){
 const prev=sectors(best),delta=sectors(r).map((v,i)=>v-prev[i]),peak=Math.max(...delta);
 tips.push(peak>0?'Gate '+(delta.indexOf(peak)+1)+' sector was '+peak.toFixed(2)+' s slower than your best completed run. Line up earlier.':'No recorded sector slower than the prior best. Keep this line.')
 }else tips.push('Wind was '+r.wind+' m/s. Repeat the same track '+(r.wind?'in calm air':'with the same wind')+' to establish a comparison. No comparable completed lap yet.');
 return tips.map((t,i)=>(i+1)+'. '+t).join('\n')
}
function suggestion(){
 const current=aircraft(S);
 if(current.issues.length)return null;
 let best=null;
 for(const k of [1,2,4])for(let index=0;index<3;index++){
 const copy=clone(S);swap(copy,slots(k),index);const a=aircraft(copy);
 if(!a.issues.length&&a.hover<current.hover-.001&&(!best||a.hover<best.hover))best={hover:a.hover,k,index,label:table[k][index][0]}
 }
 return best
}
function coachUI(){
 const r=journal.rows[journal.index],c=suggestion();
 return '<div class="note">'+escText(coach(r))+'</div>'+(c?'<p>Current build · try '+c.label+' '+names[c.k]+'. Estimated hover drive '+(aircraft(S).hover*100).toFixed(1)+'% → '+(c.hover*100).toFixed(1)+'%.</p>'+rowB(btn('Apply and retest','tune')):'<small>Resolve faults first or keep the current parts if no lower-drive single swap fits.</small>')
}
hooks.ask.push(q=>{
 if(!/coach|crash|slow lap|battery drain/i.test(q))return false;
 reply=coach(journal.rows[journal.index]);refresh();return true
});
function csvFlight(r){
 return ['seconds,east_m,south_m,altitude_m,speed_m_s,energy_Wh,drive,vertical_m_s,motor_loss,gate,cumulative_s,sector_s',...r.points.map((q,i)=>{
 const g=r.splits.findIndex(t=>t<=q[0]+.00001&&(!i||t>r.points[i-1][0]));
 return [...q,...(g<0?['','','']:[g+1,r.splits[g],sectors(r)[g]])].join(',')
 })].join('\n')
}
function graph(r,k,label){
 const max=r.points.reduce((m,p)=>Math.max(m,p[k]),.01);
 return '<p>'+label+' · peak '+max.toFixed(2)+'</p><svg viewBox="0 0 300 54" role="img" aria-label="'+label+'"><polyline fill="none" stroke="#79efcd" stroke-width="2" points="'+r.points.filter((_,i)=>!(i%Math.ceil(r.points.length/420))).map(p=>[300*p[0]/r.duration,52-50*p[k]/max].join(',')).join(' ')+'"/></svg>'
}
function logsUI(){
 const r=journal.rows[journal.index];
 if(!r)return '<h3>Flight log</h3><p>Finish a flight or reset it to see its simulated data.</p>'+btn('Open world','world');
 return '<h3>Flight log · simulated</h3>'+rowB(btn('Newest','latest'),btn('Older','older'),btn('CSV','exportFlight'))+
 '<b>'+escText(r.status)+' · '+r.duration.toFixed(2)+' s · '+r.mass.toFixed(1)+' g</b><canvas id="pathReplay" width="540" height="270" style="width:100%"></canvas>'+
 rowB(btn('Replay path','playback'),btn('Stop','stopReplay'))+
 (r.splits.length?'<p>'+sectors(r).map((s,i)=>'G'+(i+1)+' · '+s.toFixed(2)+' s').join(' / ')+'</p>':'')+
 graph(r,4,'Speed m/s')+graph(r,3,'Altitude m')+graph(r,5,'Energy Wh')+coachUI()
}
titles.push('Data');panels.push(logsUI);
function drawReplay(t){
 const r=journal.rows[journal.index],el=$b('pathReplay');if(!r||!el)return;
 const g=el.getContext('2d'),m=r.points.reduce((a,v)=>Math.max(a,Math.abs(v[1]),Math.abs(v[2])),1);
 g.fillStyle='#091524';g.fillRect(0,0,540,270);g.strokeStyle='#5dbca9';g.lineWidth=3;g.beginPath();
 let xy;
 for(const v of r.points){if(v[0]>t)break;xy=[270+115*v[1]/m,135+115*v[2]/m];g.lineTo(...xy)}
 g.stroke();g.fillStyle='#ffc36d';g.beginPath();g.arc(...(xy||[270,135]),7,0,tau);g.fill();g.font='18px system-ui';g.fillText(Math.min(t,r.duration).toFixed(2)+' s',12,24)
}
mission.mountPanel.push(()=>{if(tab===10)drawReplay(Infinity)});
hooks.frame.push(()=>{if(tab===10&&journal.replay){const t=(performance.now()-journal.replay)/1000;drawReplay(t);if(t>=journal.rows[journal.index].duration)journal.replay=0}});
hook({latest:()=>{journal.index=0;refresh()},older:()=>{journal.index=(journal.index+1)%journal.rows.length;refresh()},playback:()=>journal.replay=performance.now(),stopReplay:()=>journal.replay=0,exportFlight:()=>saveObject('AXIOM-flight.csv',csvFlight(journal.rows[journal.index]),'text/csv'),tune:()=>{const c=suggestion();if(c){dispatch('mount',{list:slots(c.k),index:c.index});worldLaunch()}}});
