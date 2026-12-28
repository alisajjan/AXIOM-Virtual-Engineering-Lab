const model27=systems27(rig26(parse23('evtol',bytes)));
assert(model27.meshes.length>100);
let extras27=0;
for(const m of model27.meshes.slice(65)){
 assert(m.vertices.every(Number.isFinite));assert(m.indices.every(i=>i<m.vertices.length/12));extras27+=m.indices.length/3
}
console.log('PASS procedural model',model27.meshes.length-65,'draw groups',extras27,'extra triangles with finite coordinates');
openStudio(false);dispatch('kit');dispatch('wire');const original27=JSON.stringify(S);
openTaxi26();taxi26.asset=model27;
const cmd27=handleB;
cmd27('lab27:fit');cmd27('empty27');assert.equal(count27(),0);
cmd27('fit27:6');assert.equal(count27(),0);
for(let j=0;j<10;j++)cmd27('fit27:'+j);
assert.equal(count27(),10);
cmd27('start26:fly');assert(!taxi26.f);assert.equal(lab27.page,'wire');
for(let i=0;i<6;i++){cmd27('from27:'+i);cmd27('to27:'+i)}
assert.equal(issues27().length,0);
const show27=v=>{
 setView27(v);configureMeshes26(model27,0);layout27(model27,{size:100,cy:100,inspect26:0});
 return model27.meshes.filter(m=>!m.hidden26)
};
assert(show27('motor').every(m=>m.group==='motor'));assert(show27('motor').length>4);
assert.equal(new Set(show27('wires').map(m=>m.group).filter(g=>g?.startsWith('lead'))).size,6);
const a27=show27('battery').length;cmd27('pick27:pack-2');assert(show27('battery').length>a27);
for(const [fault,word] of [['reverse','Reverse polarity'],['short','Short circuit'],['swap','Wrong pad'],['open','Open line']]){
 cmd27('challenge27:'+fault);assert(ask27('why').startsWith(word));cmd27('start26:auto');assert(!taxi26.f);
 for(let j=0;j<6&&issues27().length;j++)cmd27('repair27');
 assert(!issues27().length)
}
cmd27('fit27:6');assert.equal(lab27.d.patch[2],-1);cmd27('undo27');assert(!issues27().length);
assert.equal(JSON.stringify(lab27.d),localStorage.getItem(designKey27));assert.equal(original27,JSON.stringify(S));
console.log('PASS mount dependencies, cable paths, short, reverse, open, crossed fans, launch blocking, repair, undo, saved design and isolation');
let total27=0;
for(let load=0;load<3;load++)for(let wind=0;wind<3;wind++)for(let pack=0;pack<3;pack++)for(let motor=0;motor<3;motor++){
 const f=trial27({...fresh27(),pack,motor},load,wind);
 assert(f.success,JSON.stringify(f));assert(f.energy<100&&f.energy>0);total27++
}
const light27=trial27({...fresh27(),pack:0},0,0),heavy27=trial27({...fresh27(),pack:2},0,0);
assert(heavy27.climb4>light27.climb4);assert(heavy27.energy>light27.energy);
const fast27=trial27({...fresh27(),motor:2},0,0),slow27=trial27({...fresh27(),motor:0},0,0);
assert(fast27.climb4<slow27.climb4);assert(fast27.energy<slow27.energy);
console.log('PASS',total27,'pack / motor / load / wind routes. Climb to 4m (s) Sprint vs Range',light27.climb4,heavy27.climb4,'Eco vs Boost',slow27.climb4,fast27.climb4);
const reviewResult27=review27(true);assert.equal(reviewResult27.rows.length,9);
const metrics27=lab27.metrics;
assert.equal(metrics27.n,54);assert.equal(metrics27.m,27);assert(Number.isFinite(metrics27.r2));assert(metrics27.mae>0);
console.log('PASS',reviewResult27.trace.at(-1).join(' · '));
for(const k of ['motor','battery']){
 cmd27('start26:auto');for(let j=0;j<190;j++)moving(1/60);
 assert(taxi26.f.z>1);cmd27('fault27:'+k);
 for(let j=0;j<450;j++)moving(1/60);
 const f=taxi26.f;assert(f.finished&&!f.success&&f.earned===0);assert(f.fault===k);assert(failure27(f).length>20);
 cmd27('hangar26')
}
const earned27=history27().xp;
score27(fast27);assert(history27().xp>earned27);
const xp27=history27().xp;score27(fast27);assert.equal(xp27,history27().xp);
assert.equal(JSON.stringify(S),original27);
console.log('PASS forced descent, independent fault reasons, touchdown XP once and zero for failed legs');
let routeCount27=0;
for(const index27 of [1,2,3])for(let load=0;load<3;load++)for(let wind=0;wind<3;wind++){
 const f=target27(configureFlight27(spawn26('auto',load,wind),fresh27(),load),index27);
 for(let j=0;j<4200&&!f.finished;j++)stepTaxi26(f,zero27);
 assert(f.success,JSON.stringify(f));
 const back=configureFlight27(spawn26('auto',load,wind),fresh27(),load);back.x=f.x;back.y=f.y;target27(back,0);
 for(let j=0;j<4200&&!back.finished;j++)stepTaxi26(back,zero27);
 assert(back.success,JSON.stringify(back));routeCount27+=2
}
console.log('PASS',routeCount27,'outbound and return legs across Summit, City and Airport');
cmd27('challenge27:reverse');assert.equal(voiceKey27(),'reverse');cmd27('repair27');
cmd27('challenge27:short');assert.equal(voiceKey27(),'short');cmd27('repair27');
console.log('PASS offline summary selection tracks current circuit faults');
