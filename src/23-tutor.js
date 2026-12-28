// Queries are read-only. The legacy editor runs only for explicit commands.
// The optional language model can add text, never issue a tool command.
const tutor24={topic:null,turns:[],target:'',question:'',seq:0,auto:false,language:'en',voice:'',models:[],model:'',note:'',pending:false,more:'',source:''};
function summary24(s=S){
 const a=aircraft(s),g=geometryStats(s),e=estimate(s);
 const watts=a.volts*a.amperes*a.hover**3,block=flightBlock(s);
 const hover=!block&&watts>0&&Number.isFinite(watts)?60*a.energy/watts:null;
 return {a,g,e,watts,hover,block}
}
function component24(q){
 const numbered=q.match(/\b(motor|propeller|prop|m|p)\s*([1-4])\b/);
 if(numbered)return numbered[1][0].toUpperCase()+numbered[2];
 if(/\besc\b|speed controller|ईएससी/.test(q))return 'E';
 if(/flight controller|\bfc\b|controller board|फ्लाइट कंट्रोलर/.test(q))return 'C';
 if(/\barm(s)?\b|आर्म/.test(q))return 'arms';
 if(/batter(?:y|ies)|batery|pack|बैटरी/.test(q))return 'B';
 if(/motor|coil|copper|winding|मोटर/.test(q))return 'M1';
 if(/prop|blade|पंख/.test(q))return 'P1';
 if(/frame|chassis|फ्रेम/.test(q))return 'F';
 return ({b:'B',c:'C',e:'E',f:'F'})[q.replace(/^explain /,'')]||null
}
function answer24(raw){
 const q=raw.toLowerCase().trim().replace(/[?!.]+$/g,'');
 const hindi=/[\u0900-\u097f]|\b(mera|mere|bhai|batao?|kitn\w+|hai|kyu\w*|nahi|kaise|kya|kaha|udega|samjha\w*|aur|karu|kitna)\b/.test(q);
 const {a,e,g,hover,watts,block}=summary24(),fault=issues(S)[0];
 const first=ids.find(id=>!has(S,id)),count=ids.filter(id=>has(S,id)).length;
 const kit=g.g.toFixed(1)+' g',topic=component24(q);
 let name='Preflight',id='',detail='',action='';
 const choose=(en,hi)=>hindi?hi:en;
 const end=(text,label=name,cta=action,part=id)=>({text,label,cta,part,detail});
 const show=(slot)=>{
  if(!slot)return;
  id=slot;const mount=slot==='arms'?'F':slot;
  if(has(S,mount))guide(mount);tutor24.topic=slot
 };
 function diagnosis(){
  const why=whyB();
  if(fault){
   id=fault.id;
   const action=first?'part':S.failed?'fix':fault.t&&!/Overvoltage/.test(fault.msg)?'wire':'part';
   const line=S.failed&&journal.rows[0]?.reason&&!why.includes(journal.rows[0].reason)?journal.rows[0].reason+' ':'';
   return end(choose('Launch blocked. ','Abhi launch nahi hoga. ')+line+why,'Diagnostics',action)
  }
  if(block)return end(block,'Lift check','test');
  return end(choose('Ready for simulator flight. ','Simulator mein udne ke liye ready hai. ')+why,'Preflight','fly')
 }
 if(/joystick|gamepad|stick|\bcontrols?\b|steer|kaise ud|कैसे उड़/.test(q)){
  const d=rc24.device?' '+rc24.device+' detected.':'';
  return end(choose('Drag the right stick up to fly forward. Left and right on the left stick turn the nose. Up and down change target height. Release to brake in assisted flight.','Right stick upar drag karo, drone aage jayega. Left stick se left ya right turn karo aur upar ya neeche karke height badlo. Assisted mode mein chhodne par brake lagega.')+d+' W / S · A / D · arrow keys.','Pilot controls',block?'build':'fly')
 }
 if(/crash|impact|gir gaya|gira|last (run|flight)|lap|coach|battery drain|टकरा/.test(q)){
  const r=journal.rows[0];
  return end(r?coach(r):'No flight log yet. Start a flight and end it to record the first trace.','Flight log',r?'log':block?'build':'fly')
 }
 if(/reward|leaderboard|ranking|\bxp\b|score/.test(q)){
  const p=leaderboard22.find(x=>x.name===nick22);
  return end((p?nick22+' has '+p.xp+' XP from '+p.wins+' finishes. ':'No completed challenge for this pilot yet. ')+'Finish all six checkpoints to bank XP. Speed and accuracy affect your points. Free flight is unranked.','Scoring',block?'build':'fly')
 }
 if(/^(hi|hey|hello|hello jarvis|salaam|namaste|bro|bhai|jarvis|help)$/.test(q)||/next step|what next|ab kya|where (are|is).*part|parts? (not|nahi)|parts? dikha/.test(q)){
  if(first)show(first);
  return end((first?choose('Fit ','Pehle fit karo ')+names[kind(first)]+' · '+first+'. ':block?block+' ':choose('Your build is cleared for simulator flight. ','Simulator ke liye drone ready hai. '))+count+'/12 parts · '+kit+'. '+choose('Select any category in Build for a 360° view.','Build mein koi bhi part select karke usko 360° dekh sakte ho.'),'Build status',first?'part':block?'wire':'fly')
 }
 if(/compare|versus|\bvs\b|better|best (motor|battery|prop)|what if|kaunsa|konsa|compare karo/.test(q)){
  const slot=topic||tutor24.topic||'B',k=kind(slot==='arms'?'F':slot);
  show(slot);
  const variants=slot==='arms'?armProfiles:table[k];
  const results=variants.map(([title],i)=>{
   const s=clone(S);
   if(slot==='arms'){s.trim22={...makeTrim(),...s.trim22,arm:i};if(!has(s,'F'))s.parts.F=1}
   else swap(s,slots(k),i);
   if(S.failed)s.failed=S.failed;
   const m=summary24(s);
   return {title,...m}
  });
  const best=results.filter(o=>o.hover!=null).sort((x,y)=>y.hover-x.hover)[0];
  return end((best?best.title+' gives the longest estimated hover among these options. ':'No candidate clears preflight. ')+
   results.map(r=>r.title+' · '+r.g.g.toFixed(1)+' g · '+(r.block||r.hover.toFixed(2)+' min')).join('\n').replace(/^/,'\n')+'\nTrial swaps use stock dimensions for the group. Your design is unchanged.','Variant comparison','part')
 }
 if(/why|kyu|kyon|क्यों|fault|not working|won.t|can.t|nahi (ud|chal|ho)|problem|galat|broken|wrong|diagnos|ready|check my|fix|repair|short circuit|polarity|not fly/.test(q)&&(!topic||block||!/what|why (is|does|do) (a |the )?/.test(q)))return diagnosis();
 if(/how long|minutes?|endurance|run ?time|flight time|\bhover\b|kitn\w* (der|time|minute)|कितनी देर|कितने मिनट|कितना समय|fly time|battery (life|backup)|how far/.test(q)){
  if(!hover)return diagnosis();
  show('B');
  const note=choose('Estimated steady hover is ','Is build ka estimated hover time ')+hover.toFixed(2)+' min'+choose(' in calm air.',' hai, bina hawa ke.');
  return end(note+' '+a.energy.toFixed(2)+' Wh usable ÷ '+watts.toFixed(1)+' W × 60. '+choose('Climbing, turns and takeoff change the result.','Takeoff, climb aur turns se time badal sakta hai.')+' Simulation only.','Energy model','test')
 }
 if(/thrust|lift|current|amps?|power|watts?|थ्रस्ट|ताकत|कितना उठ/.test(q)){
  if(fault)return diagnosis();
  const found=q.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
  const th=found?+found[1]:S.throttle;
  if(th>100)return end('Choose 0–100% drive.','Static solver','test');
  const at=found?estimate({...S,throttle:th}):e;
  return end(th+'% drive → '+at.thrust.toFixed(2)+' N thrust · '+at.amps.toFixed(2)+' A · '+(a.volts*at.amps).toFixed(1)+' W. '+choose('Weight ','Weight ')+(g.g*.00981).toFixed(2)+' N. '+(at.ratio>=1?choose('Estimated thrust covers the weight.','Is drive par thrust weight se kam nahi hai.'):choose('Thrust is below weight. Increase drive in Test.','Thrust kam hai. Test mein drive badhao.'))+' Static simulation.','Static solver','test')
 }
 if(/weight|mass|weigh|\bcg\b|balance|clearance|gap|wazan|vajan|वजन/.test(q)){
  if(!count)return end('No parts mounted yet. Choose your first frame in Build.','Mass model','build');
  const subject=topic||(/its |iska |uska /.test(q)?tutor24.topic:null);
  if(subject&&subject!=='arms'&&has(S,subject)){show(subject);return end(describe(subject)+' Total mounted mass '+kit+'.','Parts list','part')}
  return end('Mounted mass '+kit+'. Centre of gravity (x, y, z) '+g.cg.map(x=>x.toFixed(1)).join(', ')+' mm from the frame origin. '+(Number.isFinite(g.gap)?'Smallest prop gap '+g.gap.toFixed(2)+' mm.':'Fit two propellers to measure the gap.'),'Geometry','build')
 }
 if(/wire|connection|solder|wiring|तार/.test(q)&&q!=='wire'){
  const n=routes().filter(([x,y])=>S.links.some(l=>same(l,x,y)&&l.joint)).length;
  return end(n+'/15 expected paths joined. '+(fault?fault.msg:'All mapped circuit checks pass.')+' In Wire, select two pads for each lead and join it, or use Auto-wire.','Circuit checker','wire')
 }
 const ref=topic||(/\b(it|its|this part|iska|uska|inside|andar|more|detail|explain)\b/.test(q)?tutor24.topic||selectedB:null);
 if(ref){
  show(ref);
  const k=kind(ref==='arms'?'F':ref),txt=ref==='arms'?armProfiles[trimOf(S).arm][0]+' arms carry the motors. Their profile changes frame mass in this model.':describe(ref)+' '+learn22[k];
  return end(txt+' '+choose('Open the 3D part to inspect its layers.','Andar dekhne ke liye 3D part kholo.'),'Component guide','part')
 }
 if(/fly|launch|start|udaa|udana|उड़/.test(q))return diagnosis();
 return end('I can check this drone, compare parts or analyse a recorded flight. Try “Compare batteries”, “Thrust at 70%” or “Mera drone kitni der udega?”.','Local tools',block?'build':'test')
}
function remember24(question,answer){
 const t=tutor24;t.turns.unshift({question,answer});t.turns.length=Math.min(6,t.turns.length)
}
function query24(raw){
 const q=String(raw||'').trim().slice(0,600),t=tutor24;
 if(!q){t.voice='Type a question or choose a quick check.';refresh();return}
 t.question=q;t.more='';t.pending=false;t.voice='';t.source='';t.target='';t.cta='';t.seq++;
 if(/^(?:hover|endurance)\s+-?\d+(?:\.\d+)?\s*(?:min(?:ute)?s?)?$|^(?:undo|repair|fix|wire|test|fit|fly|flight|bench|zoom out|teach (?:energy|physics|motor|wire)|tutor)$/i.test(q)){
  originalAsk24(q);
  if(tab===4&&reply){remember24(q,reply);if(t.auto)say24(reply)}
  return
 }
 const res=answer24(q);
 t.source=res.label;t.target=res.part;t.cta=res.cta;
 remember24(q,res.text);
 recordAgent(res.label,'Read the current simulator state.',q,res.text);
 if(tab===4){$b('inner').scrollTop=0;if(t.auto)say24(res.text);if(t.model)expand24(q,res.text)}
}
const actionText24={build:'Show build',part:'Open 3D part',wire:'Check wiring',fix:'Repair motor',test:'Open test',fly:'Flight deck',log:'Flight log'};
function tutorAction24(){
 const t=tutor24,id=t.target;
 if(t.cta==='part'&&id&&(id==='arms'||ids.includes(id))){
  go(0);select22(id==='arms'?6:kind(id));
  if(id!=='arms'&&selectedB!==id)handleB('slot:'+id)
 }else if(t.cta==='fly')openDeck22();
 else if(t.cta==='fix')query24('fix');
 else if(t.cta in {build:1,wire:1,test:1,log:1})go(({build:0,wire:1,test:2,log:10})[t.cta])
}
function voiceNote24(msg){tutor24.voice=msg;const node=$b('voiceNote24');if(node)node.textContent=msg}
function localVoices24(){
 try{return (window.speechSynthesis?.getVoices()||[]).filter(v=>v.localService===true)}catch{return []}
}
function stop24(){
 cancelBrief27();
 const t=tutor24;
 t.speechSeq=(t.speechSeq||0)+1;
 if(speechB){const last=speechB;speechB=null;try{last.abort()}catch{}}
 if(t.speaking){try{window.speechSynthesis?.cancel()}catch{}t.speaking=false}
 voiceNote24('')
}
function say24(message,auto=false){
 if(!message)return;
 stop24();const t=tutor24,seq=t.speechSeq;
 const voices=localVoices24(),lang=/[\u0900-\u097f]/.test(message)?'hi':t.language;
 const voice=voices.find(v=>v.lang.toLowerCase().startsWith(lang+'-in'))||voices.find(v=>v.lang.toLowerCase().startsWith(lang))||voices.find(v=>v.lang.toLowerCase().startsWith('en'));
 if(!voice||!window.SpeechSynthesisUtterance){if(!auto)voiceNote24('No installed local voice was found. Text is available.');return}
 try{
  const u=new window.SpeechSynthesisUtterance(message.slice(0,900));
  u.voice=voice;u.lang=voice.lang;u.rate=1;t.speaking=true;
  u.onend=()=>{if(t.speechSeq===seq){t.speaking=false;voiceNote24('')}};
  u.onerror=()=>{if(t.speechSeq===seq){t.speaking=false;voiceNote24('Playback unavailable. Try Read aloud again.')}};
  voiceNote24('Speaking on device');window.speechSynthesis.speak(u)
 }catch{t.speaking=false;voiceNote24('Playback unavailable on this device.')}
}
async function hear24(air=false){
 air=air===true;
 stop24();const t=tutor24,seq=t.speechSeq;
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 const current=()=>(air?taxiActive26()&&taxi26.help:tab===4)&&seq===t.speechSeq;
 const fail=()=>{if(current())voiceNote24('On-device recognition unavailable. Install a speech pack or type below.')};
 if(!R||!R.available||!('processLocally' in R.prototype)){fail();return}
 try{
  voiceNote24('Checking local speech packs…');
  for(const lang of t.language==='hi'?['hi-IN','en-IN']:['en-IN','en-US']){
   let ready;try{ready=await R.available({langs:[lang],processLocally:true})}catch{continue}
   if(!current())return;
   if(ready!=='available')continue;
   const rec=speechB=new R();rec.lang=lang;rec.processLocally=true;if(!rec.processLocally)return fail();
   rec.maxAlternatives=1;rec.interimResults=false;
   rec.onresult=e=>{
    if(!current()||speechB!==rec)return;
    const q=e.results[0][0].transcript;
    speechB=null;voiceNote24('');if(air){askTyped27(q);return}$b('commandB').value=q;
    if(/^(?:hover|endurance|fix|repair|undo)\b/i.test(q)){voiceNote24('Review the edit command and tap Ask to confirm.');return}
    query24(q)
   };
   rec.onerror=()=>{if(current()&&speechB===rec){speechB=null;fail()}};
   rec.onend=()=>{if(current()&&speechB===rec){speechB=null;voiceNote24('No speech detected. Tap Mic to retry.')}};
   rec.start();voiceNote24('Listening on device · '+lang);return
  }
  fail()
 }catch{fail()}
}
mission.depart.push(from=>{if(from===4&&!story){stop24();tutor24.seq++;tutor24.pending=false}});
const localModel24=()=>window.location?.protocol==='http:'&&['localhost','127.0.0.1'].includes(window.location?.hostname);
async function host24(data){
 const response=await fetch('/jarvis',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!response.ok)throw Error('Local service unavailable');
 return response.json()
}
async function connect24(){
 const t=tutor24;
 if(!localModel24())return;
 const seq=++t.seq;t.pending=false;t.note='Checking local models…';refresh();
 try{
  const r=await host24({action:'models'});if(t.seq!==seq)return;
  t.models=Array.isArray(r.models)?r.models:[];t.note=t.models.length?'Choose an installed model to add explanations.':'No installed local model found. Build tools stay available.'
 }catch{if(t.seq===seq)t.note='Ollama unavailable on this computer. Build tools stay available.'}
 if(tab===4&&t.seq===seq)refresh()
}
async function expand24(q,answer){
 const t=tutor24,seq=t.seq,rev=mission.revision;
 t.pending=true;refresh();
 const data={action:'chat',model:t.model,question:q,report:answer.slice(0,1300),build:ids.map(id=>id+' '+(row(S,id)?.[0]||'empty')).join(', '),previous:t.turns[1]?.question?.slice(0,280)||''};
 try{
  const r=await host24(data);
  if(seq!==t.seq||tab!==4)return;
  t.more=rev===mission.revision&&r.answer?r.answer:'Build changed or the model did not respond. Ask again.'
 }catch{if(seq===t.seq)t.more='Local model unavailable. The tool result above is still available.'}
 finally{if(seq===t.seq){t.pending=false;if(tab===4)refresh()}}
}
function localOptions24(){
 const t=tutor24;
 if(!localModel24())return '<small>Offline tools · For optional Ollama chat, run the ZIP on your own computer and open localhost.</small>';
 return '<details '+(t.note?'open':'')+'><summary>Optional local AI · Ollama</summary><p>Only on this computer. Select an installed local model to send your questions and simulator report to Ollama.</p>'+
 btn('Find local models','connect24')+'<p>'+escText(t.note)+'</p>'+
 (t.models.length?'<div class="row">'+btn('Tools only','model24:off',!t.model)+t.models.map((m,i)=>btn(escText(m),'model24:'+i,m===t.model)).join('')+'</div>':'')+'</details>'
}
const quick24=['Preflight check','Flight time','Compare batteries','Joystick help','Last flight','Thrust at 70%'];
const originalPanel24=panels[4];
panels[4]=()=>{
 if(story)return originalPanel24();
 const t=tutor24,n=ids.filter(i=>has(S,i)).length;
 const text=reply||(!n?'Select a frame or use Snap kit. I can explain each part, check wiring and calculate simulator performance.':flightBlock(S)||'Ready to fly in the simulator. Ask about lift, flight time or your last run.');
 const trace=mission.trace.map(v=>'<article><b>'+escText(v.name)+'</b><p>'+escText(v.plan)+'</p><p>'+escText(v.action)+'</p><p>'+escText(v.check)+'</p></article>').join('');
 return '<div class="ai24"><div class="aiHead24"><i></i><b>JARVIS</b><small>'+escText(t.model||'Local tools')+'</small></div>'+
 '<div class="question24"><input type="text" id="commandB" maxlength="600" aria-label="Ask JARVIS" enterkeyhint="send" placeholder="Ask in English or Hinglish">'+btn('Mic','voiceB')+btn('Ask','askB',true)+'</div>'+
 '<small id="voiceNote24" role="status">'+escText(t.voice)+'</small>'+
 '<article class="note" id="answer24" aria-live="polite"><small>'+escText(reply?t.source||agentName:'Build status')+' · '+n+'/12 · '+total(S).toFixed(1)+' g</small>'+
 (reply&&t.question?'<b>'+escText(t.question)+'</b>':'')+'<div>'+escText(text)+'</div>'+
 (reply&&t.cta?btn(actionText24[t.cta],'act24'):'')+'</article>'+
 (t.pending||t.more?'<article class="advice24"><small>Local model · verify advice against the simulator</small><p>'+escText(t.pending?'Thinking…':t.more)+'</p></article>':'')+
 rowB(btn('Read aloud','say24'),btn('Stop','stop24'),btn(t.auto?'Auto voice on':'Auto voice off','autoVoice24',t.auto),btn(t.language==='hi'?'Hindi':'English','language24'))+
 '<div class="chips24">'+quick24.map((q,i)=>btn(q,'question24:'+i)).join('')+'</div>'+
 rowB(btn('Review build','reviewBuild22'),btn('Repair first','fix'),btn('ML lab','tab:6'))+
 '<details><summary>Designer, tutor and tools</summary><p>Hover 8 min replaces the design with a simulated candidate. Undo restores the previous design.</p>'+rowB(btn('Hover 8 min','design'),btn('Undo edit','agentUndo'),btn('Tutor','teach'),btn('Fly','tab:5'))+'</details>'+
 '<details><summary>Conversation · this session</summary>'+t.turns.map(u=>'<p><b>'+escText(u.question)+'</b><br>'+escText(u.answer)+'</p>').join('')+'</details>'+
 '<details><summary>Action trace</summary>'+trace+'</details>'+localOptions24()+optionalPanel()+'</div>'
};
hook({
 openJarvis24:()=>{if(taxiActive26()){tutorPanel26();return}if(inMatch25()||circuit.due)return;if(inArena22()&&live()){if(!run22.paused)pauseCourse22();$b('flightQ24')?.focus?.()}else go(4)},
 voiceB:hear24,stop24:()=>stop24(),say24:()=>say24($b('answer24')?.querySelector('div')?.textContent||reply),
 language24:()=>{stop24();tutor24.language=tutor24.language==='hi'?'en':'hi';refresh()},
 autoVoice24:()=>{tutor24.auto=!tutor24.auto;stop24();refresh();if(tutor24.auto)handleB('say24')},
 question24:i=>query24(+i===0?'why':quick24[+i]),act24:tutorAction24,connect24,
 model24:i=>{const t=tutor24;t.seq++;t.model=t.models[+i]||'';t.pending=false;t.note=t.model?'Local explanation enabled.':'Local model off.';t.more='';refresh()}
});
