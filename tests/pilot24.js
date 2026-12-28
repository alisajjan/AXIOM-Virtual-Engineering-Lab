openStudio(false);
const before24=JSON.stringify(S);
for(let i=0;i<7;i++){
 select22(i);assert(browsing24());const names=new Set();
 for(let j=0;j<3;j++){
  names.add(previewName24());drawCatalog24();handleB('sample24:next')
 }
 assert.equal(names.size,3);assert.equal(JSON.stringify(S),before24)
}
console.log('PASS all 7 groups and 21 unfitted previews are read-only');
whole24();dispatch('kit');dispatch('wire');const saved24=JSON.stringify(S);
go(4);
assert.match(answer24('what is a flight controller').text,/^C ·/);
assert.match(answer24('explain M2').text,/M2/);
assert.match(answer24('compare batteries').text,/Slim/);
assert.match(answer24('its weight').text,/Core/);
assert(answer24('mera drone kitni der udega').text.includes(summary24().hover.toFixed(2)));
assert(answer24('thrust at 71%').text.includes(estimate({...S,throttle:71}).thrust.toFixed(2)));
assert.match(answer24('how do i fix the joystick').text,/right stick/);
assert.match(answer24('compare arms').text,/Your design is unchanged/);
query24('why');assert.equal(JSON.stringify(S),saved24);
go(0);handleB('flip22:1');const bad24=JSON.stringify(S);go(4);
assert.match(answer24('why is my drone not flying').text,/Wrong hand/);assert.equal(JSON.stringify(S),bad24);
go(0);repair();assert(!flightBlock(S));console.log('PASS solver, comparisons, contextual follow-up, controls, fault diagnosis, no unsolicited edits');
const simulated24={connected:true,mapping:'standard',axes:[.08,-1,.99,.03],buttons:[]};
window.navigator={getGamepads:()=>[null,simulated24]};
assert(readPad24().lift>.95);assert(readPad24().x>.95);
rc24.swap=true;assert(readPad24().yaw>.95);rc24.swap=false;
simulated24.axes=[.01,-1];simulated24.buttons[14]={pressed:true};
assert(readPad24().y<-.95);assert.equal(readPad24().yaw,-1);
simulated24.connected=false;assert.equal(readPad24().y,0);
window.navigator.getGamepads=()=>{throw Error('Unavailable')};assert.equal(readPad24().y,0);
console.log('PASS simulated two and four axis gamepads, swap, unavailable and disconnect');
openDeck22();play22(0);
const trial24=run22;assert.match(guidance24(trial24)[1],/stick/);
assert.equal(guidance24({flight:{...mission.flight,x:35}})[0],'range');
assert.equal(guidance24({flight:{...mission.flight,x:6,y:6,z:2}})[0],'tower6');
const normal24=pilotInput({x:1,y:0,lift:0,yaw:0}).x;
handleB('sport24');assert(pilotInput({x:1,y:0,lift:0,yaw:0}).x>normal24);
handleB('openJarvis24');assert(trial24.paused);assert.match(flightAdvice24('battery',trial24),/remaining/);handleB('hold23');
handleB('copilot24');assert(!trial24.guide);handleB('copilot24');assert(trial24.guide);
openDeck22();play22(3);
assert(!run22.best);handleB('sport24');assert(!run22.sport);
for(let j=0;j<6000&&live();j++){
 const f=mission.flight,[x,y,z]=summit23[run22.index],[dx,dy]=axis23(run22.index);
 Object.assign(pad,autoPilot(f,[x+dx*.5,y+dy*.5,z],.92));moving(1/60)
}
assert.equal(mission.flight.status,'Finished');assert.equal(leaderboard22[0].wins,1);
const prior24=mission.flight.time;
openDeck22();play22(3);
assert.equal(run22.best.duration,prior24);
assert.deepEqual(ghost24(run22,run22.best.points[5][0]),run22.best.points[5].slice(1,4));
assert.equal(bestRun24(run22.best.track,'other pilot'),null);
assert.equal(bestRun24('Silver Ridge / Ridge circuit',nick22),null);
assert.equal(leaderboard22[0].wins,1);
console.log('PASS sport only in free flight, tower and range warnings, logged Summit replay, same pilot and course only, no duplicate XP');
go(4);let spoken24;
window.SpeechSynthesisUtterance=function(text){this.text=text};
window.speechSynthesis={getVoices:()=>[{lang:'en-IN',localService:false},{lang:'hi-IN',localService:true},{lang:'en-US',localService:true}],speak(u){spoken24=u},cancel(){spoken24=null}};
say24('sample');assert.equal(spoken24.voice.lang,'en-US');assert(spoken24.voice.localService);
stop24();assert.equal(spoken24,null);
window.speechSynthesis.getVoices=()=>[{lang:'en-IN',localService:false}];
say24('test');assert.equal(spoken24,null);assert.match(tutor24.voice,/No installed/);
console.log('PASS simulated voice selection prefers installed voices, stops and refuses network-only voices');
