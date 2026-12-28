openStudio(false);
openDeck22();play22(1);assert(!mission.flight);
go(0);dispatch('kit');assert(flightBlock(S));assert(!parts22().includes('deck22'));
dispatch('wire');assert(!flightBlock(S));assert.equal(total(S),390);
const base22=clone(S);
handleB('part22:6');handleB('arm22:0');assert(total(S)<390);handleB('arm22:2');assert(total(S)>390);
writeTrim(t=>{t.finish=2;t.grams=101});assert.equal(total(S),390);
const old22=JSON.stringify(S);
handleB('span22:24');assert.equal(240,Math.round(span(S,0)*Math.SQRT2));
$b('undoB').onclick();assert.equal(old22,JSON.stringify(S));
assert(valid(JSON.parse(old22)));assert(!valid({...clone(S),trim22:{arm:5}}));
for(const t of [{pitch:Infinity},{hand:[1,1,2,1]},{cells:-1},{kv:'22'},{arm:3},{extra:'<tag>'}]){
 assert(!legalTrim({...makeTrim(),...t}))
}
assert.equal(geometryStats(S).cg[0],0);assert(geometryStats(S).gap>3);
dispatch('mount',{list:['M1'],index:2});assert(Math.abs(geometryStats(S).cg[0])>0);
dispatch('load',base22);
for(let i=0;i<4;i++){
 handleB('flip22:'+i);assert.match(flightBlock(S),/Wrong hand/);assert(!dispatch('fly'));repair();assert(!flightBlock(S))
}
assert.equal(exportParts22().split('\r\n').length,13);
writeTrim(t=>{t.grams=3000});assert.match(flightBlock(S),/lift/);assert(!dispatch('fly'));dispatch('load',base22);
console.log('PASS fit and wire gates, lift, four wrong props, correction, arms, frame weight, CG, sizing, CSV, data validation and undo');
const pose22=JSON.stringify(S);
review22();assert.equal(mission.trace[0].name,'Flight reviewer');assert.equal(mission.trace.length,3);go(0);
assert.equal(JSON.stringify(S),pose22);console.log('PASS JARVIS three real tool reports, design unchanged');
handleB('isolate22');handleB('spin22');const yStart=yaw;
for(let j=0;j<500;j++)pilotFrame(.02,j*20);
assert(yaw-yStart>tau);handleB('angle22:base');assert.equal(pitch,-Math.PI/2);assert(!studio.spin);
assert.equal(pose22,JSON.stringify(S));
for(let k=0;k<7;k++){
 handleB('part22:'+k);
 for(let j=0;j<3;j++){
  if(k===6)handleB('arm22:'+j);else handleB('swap:'+j);
  if(k===2)writeTrim(t=>{t.shape=j;t.pitch=48});
  studio.isolate=true;studio.apart=j===2;paint(1e6);
  assert(faces.length>30);assert(faces.every(q=>q.p.flat().every(Number.isFinite)));
  studio.apart=false
 }
}
console.log('PASS finite isolated geometry for 21 selections, 360 spin, below view');
dispatch('load',base22);
openDeck22();nick22='Mira';
play22(0);assert(inArena22());for(let i=0;i<240;i++)moving(1/60);
paint(4000);const t22=mission.flight.time;pauseCourse22();moving(.15);assert.equal(t22,mission.flight.time);pauseCourse22();moving(.05);assert(t22<mission.flight.time);console.log('PASS arena pause and resume');assert(mission.flight.z>1.8);assert.equal(leaderboard22.length,0);
openDeck22();play22(1);
function playTurns22(extra=0){
 let lastIndex=-1,wait=0;
 for(let i=0;i<3900&&live();i++){
  if(lastIndex!==run22.index){lastIndex=run22.index;wait=extra}
  const f=mission.flight,d=wrap(turns22[run22.index]-f.heading/d2r);
  pad.yaw=--wait>0?0:clamp(d*.25,-1,1);
  moving(1/60)
 }
 assert.equal(mission.flight.status,'Finished');assert.equal(run22.splits.length,6);
 assert(run22.points>600&&run22.points<=1200);
 console.log('PASS turn completion',run22.name,run22.points,run22.bonus)
}
playTurns22();const first22=run22.points;assert.equal(leaderboard22[0].wins,1);
podium22(run22);assert.equal(leaderboard22[0].wins,1);
openDeck22();nick22='Rio';play22(1);playTurns22(95);assert(run22.points<first22);
openDeck22();nick22='Mira';play22(2);
for(let i=0;i<6000&&live();i++){
 const f=mission.flight,g=trail22[run22.index];
 Object.assign(pad,autoPilot(f,g,.92));moving(1/60)
}
assert.equal(mission.flight.status,'Finished');assert.equal(run22.index,6);
assert(leaderboard22[0].ring>600);assert.equal(leaderboard22[0].wins,2);assert.equal(journal.rows[0].splits.length,6);
console.log('PASS ridge course',run22.points,run22.bonus,'XP, saved splits, distinct pilots, rank and single payout');
openDeck22();play22(1);go(0);assert(!mission.flight&&!deck22);
openDeck22();play22(1);mission.flight.x=6;mission.flight.y=7;moving(.05);assert.equal(mission.flight.status,'Crashed');assert.equal(leaderboard22[0].wins,2);
service();openDeck22();play22(0);assert(live());go(0);
assert.equal(JSON.stringify(S),JSON.stringify(base22));
console.log('PASS interrupted run, crash, no reward, repair, restored assembly');
