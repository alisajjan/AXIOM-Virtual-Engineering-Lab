const air26=rig26(parse23('evtol',bytes));
assert.equal(air26.meshes.length,65);
assert.equal(air26.maps.filter(Boolean).length,4);
assert.equal(air26.meshes.reduce((a,m)=>a+m.indices.length/3,0),54516);
const blades26=air26.meshes.filter(m=>m.spin);
assert.equal(blades26.length,8);
assert.equal(blades26.reduce((sum,m)=>sum+m.spin,0),0);
for(const [mode,n] of [65,20,9,65,2,65].entries()){
 configureMeshes26(air26,mode);
 assert.equal(air26.meshes.filter(m=>!m.hidden26).length,n);
 for(const m of air26.meshes)assert(m.centre.every(Number.isFinite));
}
console.log('PASS embedded air taxi, 54516 triangles, 65 meshes, 4 maps, 8 rotor pivots, 6 inspection views');
const c26={x:0,y:0,yaw:0,lift:0};
function run26(f,t=40,c=c26){
 for(let j=0;j<t/STEP&&!f.finished;j++){
  stepTaxi26(f,c);
  assert([f.x,f.y,f.z,f.w,f.bank,f.heading].every(Number.isFinite))
 }
}
for(let load=0;load<3;load++)for(let wind=0;wind<3;wind++){
 let f=spawn26('auto',load,wind);run26(f);assert(f.success,JSON.stringify(f));
 const b=spawn26('auto',load,wind);b.to=0;b.y=f.y;b.x=f.x;b.heading=Math.PI;run26(b);assert(b.success,JSON.stringify(b))
}
console.log('PASS 18 auto flights including return legs, 3 simulated loads x 3 crosswinds');
let ft26=spawn26('taxi');run26(ft26,2,{...c26,y:-1});assert(ft26.y< -1);assert.equal(ft26.z,0);
ft26=spawn26('auto');run26(ft26,5);run26(ft26,2,{...c26,x:.8,lift:.5,yaw:.5});
assert(!ft26.auto);assert(ft26.z>6);assert(ft26.x>1);assert(ft26.heading>.5);
ft26.phase='Landing';run26(ft26);assert(ft26.finished&&!ft26.success);
ft26=spawn26('fly');run26(ft26,30,{...c26,y:-1});assert(ft26.out);
console.log('PASS ground movement, manual takeover, yaw, lift, missed pad, training boundary');
openStudio(false);dispatch('kit');dispatch('wire');
const design26=JSON.stringify(S);
openTaxi26();assert(taxiActive26());taxi26.asset=air26;handleB('start26:fly');
for(let j=0;j<250;j++)moving(1/60);
assert(taxi26.f.z>4&&taxi26.f.y< -2);
handleB('guide26');assert(taxi26.paused);handleB('guide26');assert(!taxi26.paused);
handleB('back26');assert.equal(JSON.stringify(S),design26);assert(!taxi26.f);assert.equal(tab,0);
flyNow25();assert(live());
console.log('PASS flight hooks, guide pause, exit, exact drone design preservation, drone launch');
