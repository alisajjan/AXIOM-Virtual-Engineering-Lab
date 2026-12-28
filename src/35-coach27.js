// Compare directly against R27's fixed-step simulation, never real-world telemetry.
const zero27={x:0,y:0,lift:0,yaw:0};
function trial27(d,load,wind,limit=40){
 const f=configureFlight27(spawn26('auto',load,wind),d,load);
 for(let i=0;i<limit/STEP&&!f.finished;i++)stepTaxi26(f,zero27);
 return f
}
function train27(){
 // Distance-weighted kNN. Hold out all three UI payload settings.
 const train=[],test=[];
 for(let pack=0;pack<3;pack++)for(let motor=0;motor<3;motor++){
  const d={...fresh27(),pack,motor};
  for(const load of [0,.125,.38,.76,1,1.22,1.63,1.87,2]){
   const f=trial27(d,load,0);
   if(f.success&&f.climb4>0)(Number.isInteger(load)?test:train).push({mass:f.mass,power:f.power,capacity:f.capacity,y:f.climb4})
  }
 }
 function predict(a){
  const samples=train.map(p=>({delta:Math.hypot(a.mass-p.mass,2*(a.power-p.power),.7*(a.capacity-p.capacity)),y:p.y})).sort((a,b)=>a.delta-b.delta).slice(0,3);
  let value=0,weights=0;
  for(const s of samples){const w=1/Math.max(.0001,s.delta);value+=w*s.y;weights+=w}
  return value/weights
 }
 if(!test.length||train.length<3)throw Error('Insufficient completed routes');
 const mean=test.reduce((n,s)=>n+s.y,0)/test.length;
 let sum=0,res=0,total=0;
 for(const s of test){const e=predict(s)-s.y;sum+=Math.abs(e);res+=e*e;total+=(s.y-mean)**2}
 return {n:train.length,m:test.length,mae:sum/test.length,r2:total?1-res/total:null,predict}
}
function review27(runML=false){
 const t=lab27,d=t.d,w=taxi26.wind,l=taxi26.load,errors=issues27(),trace=[];
 trace.push(['Safety Reviewer','Inspect fit and map all six leads',errors.length?errors[0].label+' · '+errors[0].text:'All required paths match.']);
 if(errors.length){t.probe={trace,rows:[]};return t.probe}
 const rows=[];
 for(let pack=0;pack<3;pack++)for(let motor=0;motor<3;motor++){
  const f=trial27({...d,pack,motor},l,w);
  if(f.success)rows.push({pack,motor,time:f.time,energy:f.energy,climb:f.climb4})
 }
 const fastest=rows.slice().sort((a,b)=>a.time-b.time)[0],reserve=rows.slice().sort((a,b)=>b.energy-a.energy)[0];
 const active=rows.find(p=>p.pack===d.pack&&p.motor===d.motor),label=p=>choices27.pack[p.pack]+' + '+choices27.motor[p.motor];
 trace.push(['Physics Checker','Run 9 simulated Summit approaches',rows.length+' successful. '+(active?'Current build reaches 4 m in '+active.climb.toFixed(2)+' s.':'Current build missed the pad.')]);
 if(fastest)trace.push(['Designer','Minimise arrival time',label(fastest)+' led at '+fastest.time.toFixed(2)+' s.']);
 if(reserve)trace.push(['Data Analyst','Compare remaining charge',label(reserve)+' kept '+reserve.energy.toFixed(1)+'% charge.']);
 if(active&&reserve)trace.push(['Tutor','Explain the trade-off','Choosing the largest reserve changes landing charge by '+(reserve.energy-active.energy).toFixed(1)+' percentage points and route time by '+(reserve.time-active.time).toFixed(2)+' s.']);
 if(runML&&!t.metrics)t.metrics=train27();
 if(t.metrics&&active)trace.push(['ML comparison','Local 3-neighbour regression','Time to 4 m · predicted '+t.metrics.predict(profile27()).toFixed(3)+' s vs solver '+active.climb.toFixed(3)+' s. Held-out MAE '+t.metrics.mae.toFixed(3)+' s · R² '+(t.metrics.r2??0).toFixed(3)+' · '+t.metrics.n+' training and '+t.metrics.m+' test climbs. Calm simulation, held-out payloads.']);
 t.probe={rows,trace,fastest,reserve};return t.probe
}
function ask27(raw){
 const q=(raw||'').toLowerCase().trim(),d=lab27.d,f=taxi26.f,p=profile27(),e=issues27()[0];
 const home='Simulated mass ×'+p.mass.toFixed(2)+', drive ×'+p.power.toFixed(2)+', energy capacity ×'+p.capacity.toFixed(2)+'.';
 if(f?.fault)return failure27(f);
 if(e)return e.label+'. '+e.text+' The start control stays locked until all six paths pass.';
 if(/fast|best|jaldi|tez|तेज/.test(q)&&!f)return review27().trace.find(t=>t[0]==='Designer')?.[2]||'No tested kit completed the approach.';
 if(/batt|pack|range|charge|बैटरी/.test(q))return choices27.pack[d.pack]+' pack. '+(f?f.energy.toFixed(1)+'% remains. ':'')+home+' Range stores more simulated energy but adds mass. Boost draws more charge.';
 if(/motor|fan|coil|copper|मोटर/.test(q))return choices27.motor[d.motor]+' drive. '+home+' Windings create a magnetic field when current flows. A failed fan makes the simulated car roll and yaw. Open Power to inspect the copper.';
 if(/wir|short|reverse|polarity|तार/.test(q))return 'All six paths pass. Match the pack signs on the bus and each output to the same numbered fan. Use Test to try a disconnected line.';
 if(f)return (distance26(f)<4?'Over the destination. Brake and tap Land.':direction26(f)+' · '+distance26(f).toFixed(1)+' m from '+stations26[f.to][2]+'. Use the right stick to move, the left stick for altitude and yaw.')+' Current speed '+Math.hypot(f.u,f.v).toFixed(1)+' m/s.';
 if(/load|mass|heavy|weight|payload/.test(q))return home+' With the same force, adding payload reduces acceleration. Compare the time to 4 m in Data.';
 if(/fly|launch|uda|kaise|start|why|status|take|उड़|क्या/.test(q))return 'The kit passes the simulated checks. Choose Auto route for a demo or Take off for manual flight. '+home;
 if(!q&&lab27.view==='fit')return ask27('status');
 if(!q)return lab27.view==='motor'?ask27('motor'):lab27.view==='battery'?ask27('pack'):lab27.view==='wires'?ask27('wires'):taxiParts26[taxi26.part][1];
 return 'I can check this build, wiring, battery, motors, payload, fastest setup and landing. Try “Why can’t I fly?” or “Best motor setup?”'
}
function askTyped27(q){
 lab27.answer=ask27(q);refresh();$b('inner').scrollTop=0;
 if(tutor24.auto)speak27()
}
function coach27(){
 const answer=lab27.answer||ask27(''),e=issues27()[0];
 return '<section class="coach26"><b>JARVIS · local checks</b><p id="reply27" role="status">'+escText(answer)+'</p>'+
 '<div class="ask27"><input id="q27" maxlength="220" placeholder="Ask about this build" aria-label="Ask JARVIS">'+btn('Ask','ask27',true)+btn('Mic','mic27')+'</div>'+
 '<small id="voiceNote24">'+escText(tutor24.voice)+'</small>'+
 rowB(btn(localVoices24().length?'Read aloud':'Play summary','say27'),btn('Stop','stop24'),btn('Close','guide26'))+
 (e?rowB(btn('Show issue','lab27:'+e.page),btn('Repair first','repair27')):!taxi26.f?rowB(btn('Best setup','q27:best'),btn('Payload','q27:weight'),btn('Battery','q27:pack')):'')+'</section>'
}
hook({ask27:()=>askTyped27($b('q27')?.value),q27:askTyped27,mic27:()=>hear24(true),say27:speak27,
 review27:()=>{review27();refresh()},train27:()=>{review27(true);refresh()},
 use27:key=>{const p=lab27.probe?.[key];if(p&&['reserve','fastest'].includes(key)){change27(d=>{d.pack=p.pack;d.motor=p.motor});page27('tune')}},
 csv27:()=>{
  if(!lab27.probe?.rows.length)return;
  const lines=['Pack,Drive,PayloadIndex,WindIndex,Climb4m_s,Route_s,ChargePercent',...lab27.probe.rows.map(p=>[choices27.pack[p.pack],choices27.motor[p.motor],taxi26.load,taxi26.wind,p.climb,p.time,p.energy].join(','))];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.download='AXIOM_Summit_simulation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }});
$b('bench').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target?.id==='q27'){e.preventDefault();askTyped27(e.target.value)}});
