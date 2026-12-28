openStudio(false);openDeck22();play22(3);assert(!mission.flight);
go(0);dispatch('kit');dispatch('wire');const before=JSON.stringify(S);
assert.equal(gatePass23(0,[0,-7,2.2],[0,-7.99,2.2]),null);
assert.equal(gatePass23(0,[0,-7,4],[0,-9,4]),null);
assert.equal(gatePass23(0,[0,-9,2.2],[0,-7,2.2]),0);
assert.equal(gatePass23(0,[0,-7,2.2],[0,-9,2.2]),0);
openDeck22();play22(3);handleB('camera23');assert.equal(pilot.cam,1);
handleB('focus23');assert(run22.focus);handleB('hold23');assert(run22.paused);handleB('hold23');
for(let i=0;i<6000&&live();i++){
 const f=mission.flight,[x,y,z]=summit23[run22.index],[dx,dy]=axis23(run22.index);
 Object.assign(pad,autoPilot(f,[x+dx*.5,y+dy*.5,z],.92));moving(1/60)
}
const f23=mission.flight;
console.log('Summit',f23.status,run22.index,f23.time,run22.points,run22.bonus);
assert.equal(f23.status,'Finished');assert.equal(run22.index,6);assert.equal(f23.splits.length,6);
assert(run22.points>600&&run22.points<=1200);
assert.equal(leaderboard22[0].summit,run22.points);
assert.equal(leaderboard22[0].xp,run22.bonus);
podium22(run22);assert.equal(leaderboard22[0].wins,1);
go(0);assert.equal(JSON.stringify(S),before);assert.equal(pilot.cam,0);
console.log('PASS Summit crossing, approach, miss, FPV, focus, pause, six gates, one XP payout, design intact')
