// AXIOM R22 · retain the original commands, undo history, telemetry and save keys.
const shortNames=['Frame','Motors','Props','ESC','Battery','FC'];
const learn22=[
 'The frame sets motor spacing. Fit a larger prop and check whether the swept circles still clear each other.',
 'The motor bell turns around stationary copper windings. Compare the three shaft envelopes and check the ESC current limit.',
 'The hub clamps the blades. P1 and P4 turn clockwise in this model. P2 and P3 need the opposite hand. Try reversing one.',
 'The four-channel speed controller switches the phases of each motor. Compare the per-channel limit with the motor draw.',
 'The pack supplies energy to the bus. Compare the sample voltages before swapping. The separated layers illustrate pack construction.',
 'The flight controller sends drive commands to the ESC. Look for the central processor, small components and signal connector.'
];
function metric22(s){
 const q=geometryStats(s),e=estimate(s),a=aircraft(s);
 const data=[['Mass',q.g.toFixed(1)+' g'],['Min gap',Number.isFinite(q.gap)?q.gap.toFixed(1)+' mm':'—'],['Thrust',e.faults.length?'—':e.thrust.toFixed(2)+' N'],['Current',e.faults.length?'—':e.amps.toFixed(1)+' A'],['Run time',e.minutes?e.minutes.toFixed(1)+' min':'—'],['Hover',a.hover<=1?(a.hover*100).toFixed(1)+'%':'—']];
 return '<div class="metrics22">'+data.map(d=>'<div>'+d[0]+'<b>'+d[1]+'</b></div>').join('')+'</div><small>CG (x, y, z) · '+(q.g?q.cg.map(v=>v.toFixed(1)).join(', ')+' mm':'—')+'<br>Static estimates at '+s.throttle+'% drive. Missing readings need a complete circuit or load.</small>'
}
function writeTrim(fn){
 edit(()=>{S.trim22={...makeTrim(),...S.trim22};fn(S.trim22)})
}
const option22=(label,key,values,value)=>'<label>'+label+'<select data-trim="'+key+'">'+values.map((s,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+s+'</option>').join('')+'</select></label>';
const field22=(label,key,max,value)=>'<label>'+label+'<input data-trim="'+key+'" placeholder="Unset" type="number" step="1" min="0" max="'+max+'" value="'+(value||'')+'"></label>';
function setup22(k){
 const t=trimOf(S),id=selectedB,i=+id[1]-1;
 if(!has(S,id))return '';
 let body='';
 if(!k){
  body=option22('Finish', 'finish',finishes,t.finish)+field22('Frame g at 100%', 'grams',3000,t.grams);
  if(!studio.arms)body+='<div class="row">'+[22,23,24,25].map(n=>btn(n+' cm','span22:'+n,Math.abs(row(S,'F')[2]*S.size.F[0]-n*10)<.01)).join('')+'</div><small>Motor diagonal preset, X and Y together. Size adjusts all three axes.</small>';
  body+='<small>Finish changes appearance. Profile mass uses a volume estimate. Enter measured frame grams to override it.</small>'
 }
 if(k===1)body=field22('Motor set · KV (rpm/V)','kv',100000,t.kv)+'<small>Reference note for the set. Sample current still drives the solver.</small>';
 if(k===2)body=option22('Planform','shape',['Standard','Swept','Broad'],t.shape)+field22('Pitch (mm)','pitch',500,t.pitch)+
  '<small>Shape and pitch change the mesh. Efficiency uses the original sample model.</small><div class="row">'+slots(2).map((x,j)=>btn(x+' '+handName(S,j),'flip22:'+j,!!t.hand[j])).join('')+'</div>'+btn('Match motor directions','match22');
 if(k===4)body=option22('Chemistry','chem',cellTypes,t.chem)+field22('Series (S)','cells',64,t.cells)+field22('C rating','cRate',999,t.cRate)+
  '<small>Reference notes only. Sample capacity ≈ '+Math.round(row(S,'B')[4]*1000/row(S,'B')[3])+' mAh from Wh ÷ V. No cell or discharge validation.</small>';
 return body?'<div class="configure22">'+body+'</div>':''
}
function parts22(){
 const k=kind(selectedB),n=ids.filter(i=>has(S,i)).length,t=trimOf(S),v=row(S,selectedB),all=selectedList();
 if(k!==0)studio.arms=false;
 if(!v)studio.isolate=false;
 const arm=studio.arms&&k===0;
 const block=flightBlock(S),faults=fit(S);
 const menu=[['Frame',0],['Arms',6],['Motors',1],['Props',2],['ESC',3],['Battery',4],['FC',5]];
 const head='<div class="kithead"><b>Parts</b><span>'+n+' / 12 fitted</span></div><div class="kitbar"><i style="width:'+n/12*100+'%"></i></div>'+
 '<div class="categories">'+menu.map(([name,i])=>btn(name,'part22:'+i,i===(arm?6:k))).join('')+'</div>';
 const choice=arm?armProfiles.map(([name,m],j)=>'<button class="variant22 '+(t.arm===j&&v?'on':'')+'" data-act="arm22:'+j+'"><b>'+name+'</b><small>'+((v?.[3]||22)*m).toFixed(1)+' mm root · set of 4</small></button>').join(''):
 table[k].map((r,j)=>{
 const [name,m,d]=r;
 const spec=[d+' mm diagonal',d+' mm · '+r[4]+' V · '+r[5]+' A',d+' mm · '+r[3]+' blades',r[3]+' V · '+r[4]+' A/ch',r[3]+' V · '+r[4]+' Wh',d+' mm · '+r[3]+' V'][k];
 return '<button class="variant22 '+(all.every(id=>S.parts[id]===j)?'on':'')+'" data-act="swap:'+j+'"><b>'+name+'</b><small>'+spec+' · '+m+' g</small></button>'
 }).join('');
 const nextId=ids.find(i=>!has(S,i));
 const action=nextId?btn('Next · '+shortNames[kind(nextId)],'missing22',true):faults.length?btn('Review fit','review22'):block&&!issues(S).length?btn('Reduce mass','part22:0'):block?btn('Check wiring →','tab:1',true):btn('Flight deck →','deck22',true);
 return head+
 (block?'':'<button class="launch22" data-act="deck22">Flight deck unlocked <span>→</span></button>')+
 (slots(k).length>1?rowB(btn('All four','all',group),...slots(k).map(i=>btn(i,'slot:'+i,!group&&selectedB===i))):'')+
 catalogTools24()+ '<div class="choices22">'+choice+'</div>'+
 (arm&&!v?'<small>Choosing an arm mounts the Vector frame.</small>':'')+
 rowB(...(v?[btn(studio.isolate?'Full drone':'Inspect 360°','isolate22',studio.isolate)]:[]),action)+
 (v?rowB(...(k===1?[btn('Stator','core22',studio.cut)]:[]),btn(studio.apart?'Assembled':'Explode','apart22',studio.apart),btn('Size','tab:3'),btn(arm?'Reset arms':'Remove',''+(arm?'arm22:1':'remove'))):'')+
 (block?'<div class="note">'+escText(block)+'</div>':'')+
 '<p class="lesson22">'+(arm?'The four arms carry the motors. Taper and brace change the cross-section. Inspect a single arm from above and below.':learn22[k])+'</p>'+
 setup22(k)+metric22(S)+
 '<details><summary>Build sheet · sample parts</summary>'+ids.map(i=>'<p>'+i+' · '+(row(S,i)?.[0]||'Empty')+' · '+mass(S,i).toFixed(1)+' g</p>').join('')+btn('Export parts CSV','bom22')+'</details>'+
 '<small>Educational geometry and sample ratings. No physical flight certification.</small>';
}
panels[0]=parts22;
const oldSize22=panels[3], oldStatic22=panels[2];
panels[3]=()=>oldSize22()+'<div id="summary22">'+metric22(S)+'</div>';
panels[2]=()=>oldStatic22()+(flightBlock(S)?'':'<button class="launch22" data-act="deck22">Open flight deck →</button>');
function select22(k){
 $b('inner').scrollTop=0;
 studio.arms=k===6;studio.apart=studio.cut=studio.isolate=studio.spin=false;
 selectedB=slots(studio.arms?0:k)[0];group=true;openCatalog24();resetPose22();refresh()
}
function resetPose22(){homeB();zoom=1;target=[0,0,0];pitch=studio.apart?.38:.66}
function exportParts22(){
 const t=trimOf(S);
 return ['Slot,Group,Sample,Mass_g,Scale_X,Scale_Y,Scale_Z,Arm_profile,Finish,Prop_hand,Planform,Pitch_mm,Set_KV,Chemistry,Series,C_rate',...ids.filter(i=>has(S,i)).map(i=>{
  const k=kind(i);
  return [i,names[k],row(S,i)[0],mass(S,i).toFixed(3),...S.size[i],k===0?armProfiles[t.arm][0]:'',k===0?finishes[t.finish]:'',k===2?handName(S,+i[1]-1):'',k===2?['Standard','Swept','Broad'][t.shape]:'',k===2?t.pitch||'':'',k===1?t.kv||'':'',k===4?cellTypes[t.chem]:'',k===4?t.cells||'':'',k===4?t.cRate||'':''].join(',')
 })].join('\r\n')
}
hook({
 part22:i=>select22(+i),
 arm22:i=>writeTrim(t=>{if(!has(S,'F'))swap(S,['F'],1);t.arm=+i}),
 flip22:j=>writeTrim(t=>t.hand[+j]^=1),match22:()=>writeTrim(t=>t.hand.fill(0)),
 span22:n=>{if(has(S,'F'))edit(()=>{S.size.F[0]=S.size.F[1]=Number(n)*10/row(S,'F')[2]})},
 isolate22:()=>{catalog24.open=false;studio.isolate=!studio.isolate;studio.cut=studio.apart=false;resetPose22();refresh()},
 core22:()=>{catalog24.open=false;studio.isolate=true;studio.cut=!studio.cut;studio.apart=false;resetPose22();refresh()},
 apart22:()=>{studio.apart=!studio.apart;studio.cut=false;resetPose22();refresh()},
 missing22:()=>{const id=ids.find(i=>!has(S,i));if(id){select22(kind(id));if(slots(kind(id)).some(i=>has(S,i)))handleB('slot:'+id)}},
 review22:()=>{const f=fit(S)[0];if(f){select22(kind(f.id));if(f.msg.startsWith('Wrong hand'))hint('Choose Match motor directions to correct the propeller set.');else hint(f.msg)}},
 bom22:()=>saveObject('AXIOM-parts.csv',exportParts22(),'text/csv'),
 spin22:()=>{studio.spin=!studio.spin;toolbar22();dirty=true},
 angle22:v=>{studio.spin=false;yaw=0;pitch=({top:Math.PI/2,side:0,base:-Math.PI/2})[v];toolbar22();dirty=true},
 zoom22:v=>{goal=clamp(goal*(v==='in'?1.25:.8),.45,5);dirty=true}
});
function toolbar22(){
 const bar=$b('orbit22');
 if(!bar)return;
 bar.hidden=onLanding||story||![0,3,8].includes(tab);
 bar.innerHTML=bar.hidden?'':btn(studio.spin?'Pause':'Spin 360°','spin22',studio.spin)+btn('Top','angle22:top')+btn('Side','angle22:side')+btn('Below','angle22:base')+btn('−','zoom22:out')+btn('+','zoom22:in')
}
mission.mountPanel.push(()=>{
 toolbar22();
 if(!story&&tab===0)hint(studio.isolate?'Inspecting '+(studio.arms?'arm':selectedB)+' · drag to rotate · pinch to zoom':!total(S)?'Preview · choose a part or snap the kit':studio.apart?'Exploded assembly · wiring hidden':'Drag to orbit · pinch or scroll to zoom');
 if(lockedB)hint(saveWarning)
});
mission.depart.push(t=>{
 if([0,3,8].includes(t)){catalog24.open=false;studio.isolate=studio.spin=studio.apart=studio.arms=studio.cut=false;zoom=1;target=[0,0,0]}
});
hooks.frame.push(dt=>{
 if(!onLanding&&studio.spin&&[0,3,8].includes(tab)&&!dragB){yaw+=dt*.76;dirty=true}
});
$b('inner').addEventListener('change',e=>{
 const key=e.target.dataset.trim;if(!key||!(key in makeTrim()))return;
 const value=Number(e.target.value),obj={...trimOf(S),[key]:value};
 if(!legalTrim(obj)){e.target.value=trimOf(S)[key]||'';hint('Use a whole number from 0 to '+e.target.max+'.');return}
 writeTrim(t=>t[key]=value)
});
$b('inner').addEventListener('input',e=>{
 if(e.target.dataset.axis!==undefined&&$b('summary22'))$b('summary22').innerHTML=metric22(S)
});
const touches22=new Map(),down22=ink.onpointerdown,move22=ink.onpointermove,up22=ink.onpointerup;
let pinch22;
const distance22=()=>{const [a,b]=[...touches22.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
ink.onpointerdown=e=>{
 if(taxiActive26()){if(taxi26.f)return;taxi26.spin=false;syncSpin26()}
 if(onLanding||tab===5)return down22(e);
 if(studio.spin){studio.spin=false;toolbar22()}
 touches22.set(e.pointerId,[e.clientX,e.clientY]);down22(e);
 if(touches22.size===2){pinch22=[distance22()||1,goal];dragB=null}
};
ink.onpointermove=e=>{
 if(touches22.has(e.pointerId))touches22.set(e.pointerId,[e.clientX,e.clientY]);
 if(touches22.size===2){goal=clamp(distance22()/pinch22[0]*pinch22[1],.45,5);dirty=true;return}
 move22(e)
};
ink.onpointerup=e=>{touches22.delete(e.pointerId);up22(e)};
ink.onpointercancel=e=>{touches22.delete(e.pointerId);dragB=null};
ink.onlostpointercapture=e=>touches22.delete(e.pointerId);
$b('home').onclick=()=>{studio.spin=false;resetPose22();toolbar22();if(inspecting())sectionReset()};
for(const k of ['demo','resetB']){
 const previous=$b(k).onclick;
 $b(k).onclick=()=>{if(tab!==0)leaving(tab);catalog24.open=false;Object.assign(studio,{arms:false,isolate:false,apart:false,cut:false,spin:false});previous()}
}
// Report actual tool outputs to the historical JARVIS action trace.
function review22(){
 Object.assign(tutor24,{question:'Review build',source:'Three checks',cta:'',target:'',more:'',seq:tutor24.seq+1,pending:false});
 const m=geometryStats(S),a=aircraft(S),q=estimate(S),block=flightBlock(S);
 const checks=[
  ['Fit checker','Check installed parts and swept disks.','fit + geometryStats',ids.filter(id=>has(S,id)).length+'/12 mounts. '+(Number.isFinite(m.gap)?'Minimum gap '+m.gap.toFixed(2)+' mm. ':'')+(fit(S)[0]?.msg||'Assembly checks clear.')],
  ['Circuit checker','Check all 15 paths.','issues + routes',S.links.filter(l=>l.joint).length+' closed leads. '+(q.faults[0]?.msg||'All mapped connections pass.')],
  ['Flight reviewer','Compare maximum static thrust with weight.','estimate + aircraft',block||'Sample model clears preflight. '+a.max.toFixed(2)+' N peak vs '+(m.g*.00981).toFixed(2)+' N weight. CG estimate '+m.cg.map(x=>x.toFixed(1)).join(', ')+' mm.']
 ];
 go(4);for(const report of checks)recordAgent(...report);
 hint('Local rule checks · open Action trace for details')
}
hook({reviewBuild22:review22});
const jarvis22=panels[4];
panels[4]=()=>rowB(btn('Review build','reviewBuild22'),btn('ML lab →','tab:6'))+'<small>Local tools · rule-based advice and synthetic data</small>'+jarvis22();
const priorTab22=panels[0];
panels[0]=()=>priorTab22()+rowB(btn('Review with JARVIS','reviewBuild22'),btn('ML lab','tab:6'));
