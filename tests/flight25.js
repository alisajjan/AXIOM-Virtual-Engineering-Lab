openStudio(false);
const snapshot25=()=>JSON.stringify(S);
dispatch('kit');assert(flightBlock(S));go(0);flyNow25();assert(live());
for(let j=0;j<250;j++)moving(1/60);
assert(mission.flight.z>1.8);assert(mission.flight.y< -1);assert.equal(S.links.length,15);
handleB('cruise25');assert(run22.cruise);
Object.assign(pad,{x:.9});moving(.02);assert(!run22.cruise);
go(0);handleB('flip22:0');const unflyable25=snapshot25();flyNow25();assert(!live());assert(blocked25().includes('Launch needs'));
handleB('loan25');assert(live());go(0);assert.equal(snapshot25(),unflyable25);assert(!loan25);
console.log('PASS Snap + Fly, 15 joined paths, visible departure, cruise takeover, practice copy returns to original');
go(9);startDuel25();
for(let j=0;j<120*60&&!duel25.winner;j++){
 const a=duel25.players[0],error=wrap(turns22[a.gate]-a.f.heading/d2r);
 duel25.held.set(0,[0,Math.abs(error)>2?Math.sign(error):0]);
 stepDuel25(STEP)
}
assert.equal(duel25.winner,'Pilot 1 wins');assert.equal(duel25.players[1].gate,0);
assert.equal(duel25.players[0].gate,6);handleB('quitDuel25');assert.equal(snapshot25(),unflyable25);
console.log('PASS live duel, six heading targets, separate aircraft, winner and intact design');
dispatch('kit');dispatch('wire');
const routeBefore25=JSON.stringify(circuit.track);
Object.assign(circuit,{player:1,code:'DIRECT',round:0,net:{players:[1,2].map(id=>({id,online:true,pos:[0,0,0],splits:[]}))}});
directUpdate25({op:'ready'},1);assert(!circuit.due);
directUpdate25({op:'ready'},2);assert(circuit.due);
circuit.due=1;pilotFrame(.01,performance.now());assert(inMatch25()&&live());
directUpdate25({op:'move',round:1,time:.01,pos:[0,-6,2]},2);assert(!circuit.net.players[1].splits.length);
for(const id of [2,1]){
 let time=0;
 for(const pos of circuit.track)directUpdate25({op:'move',round:1,time:++time,pos},id)
 assert.equal(circuit.net.players[id-1].splits.length,circuit.track.length)
}
assert.equal(mission.flight.status,'Finished');assert.equal(circuit.splits.length,5);
assert.equal(JSON.stringify(circuit.track),routeBefore25);leaveRace();
console.log('PASS direct racing protocol with injected messages, readiness, speed rejection, gate sequence and finish. No RTC connection involved.');
