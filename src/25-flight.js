// All launch shortcuts share the same checks. A temporary training aircraft
// is separated from the student's saved design, history and fault state.
let loan25=null;
const web25=()=>!!window.axiomHost&&['http:','https:'].includes(window.location?.protocol);
const inMatch25=()=>inArena22()&&!!run22.racing;
function returnKit25(){
 if(!loan25)return;
 S=loan25.design;stack=loan25.stack;loan25=null;neutral();selectedTerminal='';chosenLink=-1;dirty=true
}
function borrow25(){
 if(loan25||mission.inRoom||story)return;
 loan25={design:S,stack};stack=[];S=base(true);harness();neutral();selectedTerminal='';chosenLink=-1
}
function fitToFly25(){
 if(story||mission.inRoom)return false;
 if(!total(S)){dispatch('kit');dispatch('wire')}
 else if(!S.links.length&&ids.every(k=>has(S,k))&&!fit(S).length&&!S.failed){
  // A full, never-wired assembly can be connected in a single undoable edit.
  dispatch('wire')
 }
 return !flightBlock(S)
}
function flyNow25(){
 if(story)return;
 if(inMatch25()||circuit.due){go(5);return}
 if(circuit.code){go(9);handleB('ready');return}
 if(circuit.sock||rtc25.peer){go(9);return}
 if(mission.inRoom){go(7);roomNote('Shared editing is active. Leave the room, then choose Multiplayer to race.');return}
 if(!fitToFly25()){ground();deck22=false;go(5);return}
 openDeck22();play22(0);
 if(inArena22()){run22.departure=true;refresh()}
}
function blocked25(){
 return '<div class="micro22">PREFLIGHT</div><h3>Launch needs a fix</h3><div class="note">'+escText(flightBlock(S))+'</div>'+
 rowB(btn('Build','tab:0'),btn('Wire','tab:1'),btn('Diagnose','diagnose'))+
 (S.failed?btn('Repair M1','service'):'')+'<button class="launch22" data-act="loan25">Fly a practice drone ↗</button><small>Your design stays saved. Return to Build to continue editing.</small>'
}
const oldFlight25=panels[5];
panels[5]=()=>!story&&!live()&&!mission.flight&&!mission.inRoom&&!deck22&&flightBlock(S)?blocked25():oldFlight25();
function drive25(on){
 if(!inArena22())return;
 run22.cruise=on;run22.departure=false;
 const el=$b('cruise25');
 if(el){el.textContent=on?'Brake':'Forward';el.classList.toggle('on',on)}
}
hook({
 loan25:()=>{borrow25();flyNow25()},
 cruise25:()=>{if(inArena22()&&live()&&!run22.paused&&!run22.mode)drive25(!run22.cruise)},
 trainEnd25:()=>{ground();returnKit25();clearDeck22();go(0)}
});
mission.depart.push(from=>{if(loan25&&(from===5||from===9)&&!circuit.due&&!circuit.code&&!circuit.active&&!rtc25.peer)returnKit25()});
hooks.input.splice(1,0,c=>{
 if(!inArena22()||run22.mode||run22.paused)return c;
 const f=mission.flight;
 if((run22.departure||run22.cruise)&&(Math.abs(c.x)+Math.abs(c.y)>.045||rc24.held.size&&!run22.cruise))drive25(false);
 if(run22.departure&&f.time>2.6)run22.departure=false;
 if(run22.cruise&&(Math.hypot(f.x,f.y)>30||guidance24(run22)[0].startsWith('tower')))drive25(false);
 if(run22.cruise||run22.departure&&f.time>.55)c.y=run22.cruise?-1:-.78;
 return c
});
hooks.frame.push(()=>{
 const f=mission.flight,node=$b('ink');
 if(!node?.dataset||!f||tab!==5)return;
 node.dataset.flight=[f.status,f.x.toFixed(2),f.y.toFixed(2),f.z.toFixed(2),f.time.toFixed(2)].join('|')
});
if($b('multi25'))$b('multi25').onclick=()=>{openStudio(false);go(9)};
