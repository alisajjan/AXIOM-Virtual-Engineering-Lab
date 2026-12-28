// All parameters are fictional, in mm, g, V, A and Wh.
const pilotCatalog=(()=>{
const names=['Frame','Motor','Prop','ESC','Battery','Controller'],codes=['F','M','P','E','B','C'];
const table=[
 [['Sprint',75,170,18,5],['Vector',101,208,22,6],['Hauler',148,248,28,8]],
 [['Micro',16,22,16,10,4.6],['Flux',27,28,20,16,7.4],['Torque',39,34,25,24,10]],
 [['Twin',3,98,2],['Tri',5,122,3],['Quad',8,152,4]],
 [['Mini',9,34,16,6],['Drive',16,42,20,10],['Max',24,50,25,15]],
 [['Slim',86,34,12,14],['Core',135,40,16,24],['Long',212,48,22,42]],
 [['Nano',5,24,14],['Pilot',10,31,18],['Atlas',14,38,25]]
];
const ids=['F','M1','M2','M3','M4','P1','P2','P3','P4','E','B','C'];
const kind=id=>codes.indexOf(id[0]), slots=k=>ids.filter(i=>kind(i)===k);
const base=(loaded=false)=>({version:2,parts:Object.fromEntries(ids.map(id=>[id,loaded?1:-1])),size:Object.fromEntries(ids.map(id=>[id,[1,1,1]])),links:[],throttle:55});
const row=(s,id)=>table[kind(id)][s.parts[id]],has=(s,id)=>!!row(s,id);
const mass=(s,id)=>has(s,id)?row(s,id)[1]*s.size[id].reduce((a,b)=>a*b,1):0;
const total=s=>ids.reduce((n,id)=>n+mass(s,id),0);
const span=(s,i)=>(row(s,'F')?.[2]||208)*s.size.F[i]/Math.sqrt(2);
// Extend the immutable Pilot catalog without changing the original v2 rows.
return {names,codes,table,ids,kind,slots,base,row,has,mass,span}
})();
const {names,codes,table,ids,kind,slots,base,row,has,span}=pilotCatalog;
const armProfiles=[['Taper',.76],['Straight',1],['Brace',1.24]];
const finishes=['Carbon fibre','Titanium','Aluminium','Nylon'];
const cellTypes=['Unknown','LiPo','Li-ion','LiFePO4'];
const makeTrim=()=>({arm:1,finish:0,grams:0,hand:[0,0,0,0],shape:0,pitch:0,kv:0,chem:0,cells:0,cRate:0});
const trimOf=s=>s.trim22||makeTrim();
function legalTrim(t){
 if(t===undefined)return true;
 if(!t||Object.keys(t).sort().join()!==Object.keys(makeTrim()).sort().join())return false;
 const uint=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
 return uint(t.arm,2)&&uint(t.finish,3)&&uint(t.grams,3000)&&uint(t.shape,2)&&
  uint(t.kv,100000)&&uint(t.chem,3)&&uint(t.cells,64)&&uint(t.cRate,999)&&uint(t.pitch,500)&&
  Array.isArray(t.hand)&&t.hand.length===4&&t.hand.every(v=>uint(v,1))
}
function mass(s,id){
 const m=pilotCatalog.mass(s,id);
 if(id!=='F'||!m||!s.trim22)return m;
 const t=s.trim22,v=row(s,id);
 if(t.grams)return t.grams*s.size.F.reduce((x,y)=>x*y,1);
 // Uniform volume proxy. Approximate arms as rectangles outside the centre plate.
 const plate=(53+s.parts.F*6)*68*8,arms=4*Math.max(0,v[2]/2-30)*v[3]*v[4];
 return m*(plate+arms*armProfiles[t.arm][1])/(plate+arms)
}
const total=s=>ids.reduce((n,id)=>n+mass(s,id),0);
function handName(s,i){
 return ((i===0||i===3)?1:-1)*(trimOf(s).hand[i]?-1:1)>0?'CW':'CCW'
}
function geometryStats(s){
 let g=total(s),cg=[0,0,0],gap=Infinity;
 for(const i of ids)if(has(s,i)){
  const v=row(s,i),p=pos(s,i);
  p[2]+=({F:2,M:v[3]/2,P:2,E:3,B:-v[2]*.315,C:3})[i[0]]*s.size[i][2];
  cg=cg.map((x,k)=>x+p[k]*mass(s,i)/g)
 }
 for(let i=1;i<=4;i++)for(let j=i+1;j<=4;j++)if(has(s,'P'+i)&&has(s,'P'+j)){
  const a=pos(s,'P'+i),b=pos(s,'P'+j);
  gap=Math.min(gap,Math.hypot(a[0]-b[0],a[1]-b[1])-clearance(s,i)-clearance(s,j))
 }
 return {g,cg,gap}
}
function flightBlock(s){
 const a=aircraft(s);
 return a.issues[0]?.msg||(a.max<=9.81*a.kg?'Not enough lift to hover. Reduce mass or choose a compatible power system.':'')
}

function pos(s,id){
 const n=+id[1]-1;
 if(Number.isInteger(n)){
 const x=(n%2?1:-1)*span(s,0)/2,y=(n<2?-1:1)*span(s,1)/2;
 return [x,y,id[0]==='M'?6:9+(row(s,'M'+id[1])?.[3]||0)*s.size['M'+id[1]][2]];
 }
 return ({F:[0,0,0],B:[0,0,-5],E:[0,0,7],C:[0,0,12+9*s.size.E[2]]})[id];
}
function swap(s,list,index){if(list.includes(s.failed))delete s.failed;
 for(const id of list){
  s.parts[id]=index;s.size[id]=[1,1,1];
  if(index<0)s.links=s.links.filter(l=>![l.a,l.b].some(t=>t.split('.')[0]===id));
 }
}
function clearance(s,i){
 const id='P'+i;
 return has(s,id)?row(s,id)[2]*Math.max(...s.size[id].slice(0,2))/2:0;
}
function fit(s){
 const f=[],bad=(id,msg)=>f.push({id,msg});
 for(const id of ids)if(!has(s,id))bad(id,'Mount the missing '+names[kind(id)].toLowerCase()+' at '+id+'.');
 for(let i=0;i<4;i++)if(s.trim22?.hand[i]&&has(s,'P'+(i+1)))bad('P'+(i+1),'Wrong hand on P'+(i+1)+'. Fit '+(i===0||i===3?'CW':'CCW')+' to match the simulated motor direction.');
 const volts=row(s,'B')?.[3];
 for(const id of ['E','C','M1','M2','M3','M4']){
  const v=row(s,id);if(!v)continue;
  const rating=v[id[0]==='M'?4:3];if(volts>rating)bad(id,'Overvoltage at '+id+': '+volts+' V exceeds '+rating+' V. Fit a lower voltage battery or higher rated part.');
  if(id[0]==='M'&&v[5]>row(s,'E')?.[4])bad(id,'Motor demand exceeds the ESC channel rating. Increase ESC size.');
 }
 for(let i=1;i<=4;i++)for(let j=i+1;j<=4;j++){
 const a=pos(s,'P'+i),b=pos(s,'P'+j),gap=Math.hypot(a[0]-b[0],a[1]-b[1])-clearance(s,i)-clearance(s,j);
 if(gap<3&&has(s,'P'+i)&&has(s,'P'+j))bad('P'+i,'P'+i+' / P'+j+' swept clearance '+gap.toFixed(1)+' mm. Shorten blades or widen frame.');
 }
 if(has(s,'F')&&row(s,'F')[4]*s.size.F[2]>7&&has(s,'E'))bad('F','Frame intersects the ESC at 7 mm. Reduce frame Z.');
 if(has(s,'E')&&has(s,'C')&&6*s.size.E[2]>pos(s,'C')[2]-7)bad('E','ESC intersects controller. Reduce ESC Z.');
 for(let i=1;i<=4;i++){const p=pos(s,'M'+i),v=row(s,'M'+i);if(v&&has(s,'E')&&Math.abs(p[0])<v[2]*s.size['M'+i][0]/2+row(s,'E')[2]*s.size.E[0]/2&&Math.abs(p[1])<v[2]*s.size['M'+i][1]/2+row(s,'E')[2]*s.size.E[1]/2)bad('M'+i,'Motor envelope overlaps ESC. Increase frame span.');}
 return f;
}

const $b=id=>document.getElementById(id);
const surface=$b('model'),ink=$b('ink'),ctx=ink.getContext('2d'),glb=surface.getContext('webgl2',{antialias:true,alpha:true});
let yaw=-.34,pitch=.86,zoom=1,target=[0,0,0],mag=1,focusAt=[0,0,0],goal=1,W,H,geo=[],faces=[],owner='',hits=[],turn=[0,0,0,0],snap=0,animated=[],dirty=true;
const tau=Math.PI*2;
function project([x,y,z]){if(tab===5)[x,y,z]=attitude(x,y,z);
 x-=target[0];y-=target[1];z-=target[2];
 const u=x*Math.cos(yaw)-y*Math.sin(yaw),v=y*Math.cos(yaw)+x*Math.sin(yaw);
 return [W/2+mag*u,H*(inArena22()?.685:.53)+mag*(v*Math.sin(pitch)-z*Math.cos(pitch)),v*Math.cos(pitch)+z*Math.sin(pitch)];
}
let gpu=false,buf,programB;
if(glb)try{
 const g=glb;programB=g.createProgram();
 function shader(type,code){const sh=g.createShader(type);g.shaderSource(sh,code);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(programB,sh)}
 shader(g.VERTEX_SHADER,'#version 300 es\nlayout(location=0) in vec3 p; layout(location=1) in vec3 c; out vec3 col; void main(){gl_Position=vec4(p,1.); col=c;}');
 shader(g.FRAGMENT_SHADER,'#version 300 es\nprecision mediump float; in vec3 col; out vec4 outputColor; void main(){float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-0.5; outputColor=vec4(col+grain*0.021,1.);}');
 g.linkProgram(programB);if(!g.getProgramParameter(programB,g.LINK_STATUS))throw Error('link');
 g.useProgram(programB);buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);
 for(let i=0;i<2;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12)}
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);gpu=true;
}catch(e){console.warn(e)}
function face(points,color){
 const p=points.map(project),[a,b,c]=p;
 const U=[(b[0]-a[0])/mag,(b[1]-a[1])/mag,b[2]-a[2]],V=[(c[0]-a[0])/mag,(c[1]-a[1])/mag,c[2]-a[2]];
 let x=U[1]*V[2]-U[2]*V[1],y=U[2]*V[0]-U[0]*V[2],z=U[0]*V[1]-U[1]*V[0],l=Math.hypot(x,y,z)||1;
 if(z<0)l=-l;
 const d=(-.45*x-.68*y+.58*z)/l;
 const satin=color===metal||color===0xa4b9c8||color===0x344455||color===0xe47732||color===0xffab60;
 const rimLight=Math.max(0,(.83*x-.38*y+.4*z)/l);
 const shine=(satin?146:60)*Math.pow(Math.max(0,(-.27*x-.38*y+.88*z)/l),satin?24:16)+(satin?66:24)*rimLight**6,light=.56+.55*d+.18*rimLight;
 const rgb=[color>>16,(color>>8)&255,color&255].map(v=>Math.min(255,Math.max(0,v*light+shine)));
 if(gpu){
 for(let i=2;i<p.length;i++)for(const q of [a,p[i-1],p[i]])geo.push(2*q[0]/W-1,1-2*q[1]/H,-q[2]/800,rgb[0]/255,rgb[1]/255,rgb[2]/255);
 }else faces.push({p,d:p.reduce((v,q)=>v+q[2],0)/p.length,rgb});
}
function flush(){
 if(gpu){const g=glb;g.viewport(0,0,surface.width,surface.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.bufferData(g.ARRAY_BUFFER,new Float32Array(geo),g.DYNAMIC_DRAW);g.drawArrays(g.TRIANGLES,0,geo.length/6)}
 else for(const f of faces.sort((a,b)=>a.d-b.d)){
 ctx.fillStyle='rgb('+f.rgb.map(Math.round).join(',')+')';ctx.beginPath();for(const q of f.p)ctx.lineTo(q[0],q[1]);ctx.closePath();ctx.fill();
 }
}
let origin,scaleB;
function local(x,y,z){return [x*scaleB[0]+origin[0],y*scaleB[1]+origin[1],z*scaleB[2]+origin[2]]}
function solid(path,z,h,col){
 const a=path.map(([x,y])=>local(x,y,z)),b=path.map(([x,y])=>local(x,y,z+h));
 face(a,col);face(b,col);
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],col)}
}
function box(x,y,z,w,d,h,col,angle=0){
 const c=Math.cos(angle),s=Math.sin(angle);
 solid([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(u*w*c-v*d*s)/2,y+(u*w*s+v*d*c)/2]),z,h,col)
}
function cyl(x,y,z,r,h,col,n=20){solid(Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n)]),z,h,col)}
const metal=0x8ea1ae,carbon=0x394957,dark=0x172330,copper=0xef8846,mint=0x49e4c4;
function part(id,time,preview=false){
 owner=id;origin=pos(S,id);scaleB=S.size[id];let v=row(S,id),k=kind(id),n=+id[1]-1;
 const lift=({F:0,M:15,P:36,E:12,B:-24,C:38})[id[0]];
 if(preview||tab===0&&studio.apart&&!story)origin[2]+=lift;
 else if(animated.includes(id))origin[2]+=(lift||18)*Math.max(0,1-(time-snap)/340)**3;
 const [x,y]=project(origin);
 hits.push({id,x,y});
 if(!v)return;
 const d=v[2],variant=S.parts[id],accent=pilot.color??[0x82b4ef,mint,0xffa451][variant];
 if(k!==1&&(tab!==5||k===0||k===2)){
  drawTemplate(id,k,v,variant,accent,false,tab!==5&&pilot.quality!=='Low');return
 }
 if(k===0){
 for(let i=0;i<4;i++){
 const a=Math.PI/4+i*Math.PI/2,L=d/4;
 box(Math.cos(a)*L,Math.sin(a)*L,0,2*L,v[3],v[4],carbon,a);
 if((onLanding||tab===8||zoom>1.4&&tab!==5)&&pilot.quality!=='Low')weaveArm(a,L,v[3],v[4],accent);else box(Math.cos(a)*L,Math.sin(a)*L,v[4],2*L-10,3,.55,accent,a);
 cyl(2*L*Math.cos(a),2*L*Math.sin(a),0,v[3]*.85,6,carbon);
 }
 box(0,0,-2,53+variant*6,68,8,carbon);
 for(let side of [-1,1])for(let j=-2;j<=2;j++)box(side*24,j*7,6.1,4,3,.35,dark,.3);for(let i of [-1,1])for(let j of [-1,1])cyl(i*22,j*28,6,2,2,metal,8);
 }else if(k===1){
 const r=d/2,h=v[3];if(tab!==5&&pilot.quality!=='Low'){motorDetail(r,h,accent,false);return}
 cyl(0,0,0,r,3,dark);cyl(0,0,3,r*.86,h-5,copper);
 for(let i=0;i<10;i++){const a=i*tau/10;box(Math.cos(a)*r*.9,Math.sin(a)*r*.9,3,3,4,h-4,carbon,a)}
 cyl(0,0,h-5,r,4,metal);cyl(0,0,h-1,r*.96,1.8,accent);cyl(0,0,h,r*.52,3,dark);
 for(let j=0;j<6;j++){const a=j*tau/6;cyl(Math.cos(a)*r*.72,Math.sin(a)*r*.72,h+.8,1.3,.6,dark,6)}
 }else if(k===2){
 const r=d/2;
 for(let i=0;i<v[3];i++){
 const a=turn[n]+i*tau/v[3],c=Math.cos(a),s=Math.sin(a);
 const stations=[[0,-3,3],[.28,-6,5],[.55,-7,6],[.85,-5,6],[.965,-2,4],[1,0,2]];
 const blade=(i,t,z)=>{const [u,w,q]=stations[i],l=w+(q-w)*t;return local(u*r*c-l*s,u*r*s+l*c,z+(1-t)*(1-u)*4)};
 for(let j=1;j<stations.length;j++){
 for(const [a,b,h1,h2,col] of [[0,.36,1,2,0x798e9f],[.36,1,2,.4,0x4c6073],[1,0,0,0,0x34465a],[0,0,0,1,metal],[1,1,.4,0,dark]]){
 face([blade(j-1,a,h1),blade(j,a,h1),blade(j,b,h2),blade(j-1,b,h2)],j===4?accent:col)
 }
 }
 
 }
 cyl(0,0,0,7,4,dark);cyl(0,0,4,4,3,metal,6);
 }else if(k===4){
 box(0,0,-d*.63,d,76+variant*7,d*.63,0x445261);
 for(let i of [-1,1])box(0,i*24,-d*.63-1,d+2,10,d*.63+2,dark);
 box(0,0,-d*.63-1,d-6,22,1,accent);
 }else{
 box(0,0,0,d,d,2,k===3?0x136e68:0x214b62);
 for(let i of [-1,1])for(let j of [-1,1]){cyl(i*(d/2-3),j*(d/2-3),2,1.8,2,0xeec077,8);box(i*d*.25,j*d*.22,2,d*.21,d*.26,3,dark)}
 for(let j=-2;j<=2;j++)for(let sign of [-1,1]){
 box(sign*d*.43,j*2.8,2,2,1.4,1,0xffcb72);box(j*2.6,sign*d*.35,2,1.3,2.5,.4,metal)
 }
 if(tab!==5&&pilot.quality!=='Low')boardDetail(d);box(0,0,2,d*.28,d*.28,4,metal,.78);box(0,-d*.42,2,10,2,1,accent);
 }
}

const storageKey='axiom.portfolio.design.v1';
let S=base(),stack=[],selectedB='F',group=true,tab=0,selectedTerminal='',chosenLink=-1,reply='',lockedB=false;
function valid(t){
 if(!t||!legalTrim(t.trim22))return false; if(t?.failed&&(t.failed!=='M1'||!has(t,t.failed)))return false;if(t?.version!==2||!Array.isArray(t.links)||!Number.isFinite(t.throttle)||t.throttle<0||t.throttle>100)return false;
 return ids.every(i=>[-1,0,1,2].includes(t.parts[i])&&Array.isArray(t.size[i])&&t.size[i].length===3&&t.size[i].every(x=>x>=.5&&x<=1.6&&Number.isFinite(x)))&&validLinks(t);
}

const clone=o=>JSON.parse(JSON.stringify(o));
function remember(){stack.push(clone(S));if(stack.length>60)stack.shift()}
function storeB(){
 if(story||mission.inRoom||loan25)return;
 if(!lockedB)try{
  const next=JSON.stringify(S);
  if(localStorage.getItem(storageKey)!==savedRaw){
   saveWarning='Another tab changed this design. Export your copy before reloading.';lockedB=true
  }else if(next!==savedRaw){
   if(savedRaw&&total(JSON.parse(savedRaw))&&!localStorage.getItem('axiom.pilot.r2.original'))localStorage.setItem('axiom.pilot.r2.original',savedRaw);
   localStorage.setItem(storageKey,next);savedRaw=next
  }
 }catch{lockedB=true;saveWarning='Storage unavailable. Use Files to save your design.'}
 if(lockedB&&!saveWarning)saveWarning='Stored design unreadable. Original preserved. Export changes from Files.';
 $b('saveB').textContent=lockedB?'Files !':'Files';
 $b('saveB').title=saveWarning||'Design files'
}
function commit(fn,parts=[]){stopHeat();guided='';const prior=clone(S);try{fn();if(!valid(S))throw Error('Invalid edit')}catch(e){S=prior;throw e}
 stack.push(prior);if(stack.length>60)stack.shift();changed();snap=performance.now();animated=parts;selectedTerminal='';chosenLink=-1;reply='';storeB();refresh()}
function selectedList(){return group?slots(kind(selectedB)):[selectedB]}
const btn=(t,act,on=false)=>'<button data-act="'+act+'" class="'+(on?'on':'')+'">'+t+'</button>';
const rowB=(...a)=>'<div class="row">'+a.join('')+'</div>';
function buildPanel(){
 const k=kind(selectedB),v=row(S,selectedB),list=selectedList(),errors=fit(S);
 const details=table[k].map(r=>[r[3]+' mm arms',r[4]+' V · '+r[5]+' A',r[3]+' blades',r[3]+' V · '+r[4]+' A',r[3]+' V · '+r[4]+' Wh',r[3]+' V max'][k]);
 return '<h3>Parts tray <small>· sample values</small></h3>'+rowB(...names.map((n,i)=>btn(n,'kind:'+i,i===k)))+
 (slots(k).length>1?rowB(btn('All four','all',group),...slots(k).map(i=>btn(i,'slot:'+i,!group&&selectedB===i))):'')+
 table[k].map(([n,m,d],i)=>'<button class="card '+(list.every(id=>S.parts[id]===i)?'on':'')+'" data-act="swap:'+i+'"><b>'+n+'</b><small>'+details[i]+' · '+d+' mm · '+m+' g</small></button>').join('')+
 rowB(btn('Remove '+(list.length===4?'set':selectedB),'remove'),btn('Next part →','next'))+
 '<div class="note">'+(errors.length?'<span class="warn">'+errors[0].msg+'</span>':'Mounts and ratings fit. Check wiring next.')+'</div>'+
 '<details open><summary>Parts list · '+ids.filter(i=>has(S,i)).length+'/12</summary>'+ids.map(i=>'<p>'+i+' · '+(row(S,i)?.[0]||'Empty')+' · '+mass(S,i).toFixed(1)+' g</p>').join('')+'</details>';
}
function refresh(){for(const name in pad)pad[name]=0;
 dirty=true;const errors=fit(S);
 $b('hintB').textContent=!total(S)?'Kit preview · tap Snap kit to build':tab===1?'Tap pads to connect · select a lead to solder':tab===4?'Tap a part to inspect':'Drag to orbit · tap to select';
 $b('weight').textContent=total(S).toFixed(1)+' g · '+ids.filter(i=>has(S,i)).length+'/12';
 $b('check').textContent=errors.length?errors.length+' fit checks':issues(S).length?issues(S).length+' circuit checks':'Checks passed';
 $b('undoB').disabled=!stack.length;
 $b('tabs').innerHTML=titles.map((n,i)=>btn(n,'tab:'+i,i===tab)).join('');
 $b('inner').innerHTML=panels[tab]();afterPanel();
}
function handleB(action){
 const [op,arg]=action.split(':'),n=Number(arg);
 if(extensionAction(op,arg))return; if(op==='tab'){if(tab!==n)leaving(tab);guided='';reply='';speechB?.abort();stopHeat();tab=n;$b('inner').scrollTop=0;homeB();selectedTerminal='';chosenLink=-1}
 else if(op==='kind'||op==='next'){selectedB=slots(op==='next'?(kind(selectedB)+1)%6:n)[0];group=true}
 else if(op==='slot'){selectedB=arg;group=false}
 else if(op==='all')group=true;
 else if(op==='swap'||op==='remove'){let list=selectedList();dispatch('mount',{list,index:op==='remove'?-1:n});return}
 else if(extraAction(op,arg))return;
 refresh()
}
$b('bench').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a){if(a.dataset.act==='tab:5'&&taxiActive26()){taxiStart26('fly');return}if(a.dataset.act==='tab:5'&&a.closest('#tabs')&&!story&&tab!==5){flyNow25();return}handleB(a.dataset.act)}});
$b('bench').addEventListener('keydown',e=>e.stopPropagation());
$b('demo').onclick=()=>{homeB();tab=0;selectedB='F';group=true;$b('inner').scrollTop=0;dispatch('kit');};
$b('undoB').onclick=()=>{if(stack.length){stopHeat();guided='';S=stack.pop();changed();chosenLink=-1;selectedTerminal='';reply='';storeB();refresh()}};
$b('resetB').onclick=()=>{homeB();tab=0;selectedB='F';group=true;edit(()=>S=base())};
function homeB(){guided='';goal=1;focusAt=[0,0,0];yaw=-.34;pitch=.86;dirty=true}
$b('home').onclick=homeB;
function mark(x,y,t,color='#79f5d0',r=13){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle='#0b141ef2';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=color;ctx.stroke();ctx.fillStyle=color;ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);
}
function paint(time){
 const w=ink.clientWidth,h=ink.clientHeight;if(!w||!h)return;
 const ratio=Math.min(pilot.quality==="Low"?1:pilot.quality==="High"?2:ink.clientWidth<550?1.5:2,window.devicePixelRatio||1);
 if(W!==w||H!==h){W=w;H=h;for(const c of [surface,ink]){c.width=W*ratio;c.height=H*ratio}ctx.setTransform(ratio,0,0,ratio,0,0)}
 ctx.clearRect(0,0,W,H);hits=[];geo=[];faces=[];
 if(taxiActive26()){paintTaxi26(time,ratio);return}
 if(ink.dataset)ink.dataset.airframe='assembly';
 if(inspecting()){renderSection();return}
 if(drawCatalog24())return;
 if(tab===0&&studio.isolate&&has(S,selectedB)&&!story){drawIsolated();return}
 const bounds=Math.max(300,Math.hypot(span(S,0),span(S,1))+2*Math.max(...[1,2,3,4].map(i=>clearance(S,i))));
 mag=Math.min(W*.94,H*.87)*zoom/bounds;
 if(onLanding){pitch=.52;yaw=-.32;mag=Math.min(W*.94,H*1.17)/342}
 else if(tab!==5&&tab!==1&&tab!==4)mag=Math.min(W*.91,H*.92/Math.max(.68,Math.abs(Math.sin(pitch))+.19))*zoom/bounds;
 if(inArena22())mag=Math.min(W*.38,H*.52)/bounds;else if(isWorld())mag*=pilot.cam===2?.55:.77;const preview=!total(S);
 if(preview||onLanding){
  const old=S;S=base(true);harness();
  for(const id of ids)part(id,time,!onLanding);
  if(onLanding)wireGeometry();S=old;hits=[]
 }
 else for(const id of ids)part(id,time);
 if(!onLanding&&!(tab===0&&studio.apart))wireGeometry();if(isWorld()&&pilot.cam===1){geo=[];faces=[]}flush();if(onLanding)return;if(tab===5){drawFlight();pilotHUD(time)}else if(!(studio.apart&&tab===0))drawExtras(time);
 if(tab===0&&!preview&&studio.apart&&!story)labels24();
 if(!preview&&!studio.apart&&(tab===0||tab===3)){
 for(const hit of hits){
 const {id,x,y}=hit;if(id[0]==='P'&&!has(S,'M'+id[1]))continue;
 if(!has(S,id)&&id!=='F'&&!has(S,'F'))continue;
 if(!has(S,id)&&kind(id)!==kind(selectedB)&&id!=='F')continue;
 if(id===selectedB&&has(S,id)){
   const dx=x<W*.55?1:-1,tx=clamp(x+dx*52,18,W-18),ty=clamp(y-41,18,H-18);
   strokeB([[x,y],[tx,ty]],'#92e5d5aa',1);mark(tx,ty,id,undefined,13)
  }else if(!has(S,id)&&kind(id)===kind(selectedB))mark(x,y,'+',undefined,15);
 }
 }
}
let lastB=0;
function loopB(now){
 requestAnimationFrame(loopB);if($b('bench').hidden)return;
 const dt=Math.min(.2,Math.max(0,(now-lastB)/1000));lastB=now;
 const tween=Math.abs(goal-zoom)>.002||focusAt.some((v,i)=>Math.abs(v-target[i])>.05);
 if(tween){zoom+=(goal-zoom)*.15;target=target.map((v,i)=>v+(focusAt[i]-v)*.15)}
 if((moving(dt,now)||dirty||tween||now-snap<400)&&canPaint(now)){dirty=false;paint(now)}
}
let dragB=null;
ink.onpointerdown=e=>{if(onLanding)return;try{ink.setPointerCapture(e.pointerId)}catch{}dragB=[e.clientX,e.clientY,yaw,pitch]};
ink.onpointermove=e=>{if(!dragB)return;yaw=dragB[2]+(e.clientX-dragB[0])*.009;pitch=Math.min(Math.PI/2,Math.max(-Math.PI/2,dragB[3]+(e.clientY-dragB[1])*.009));dirty=true};
ink.onpointercancel=()=>dragB=null;
ink.onpointerup=e=>{
 if(taxiActive26()){dragB=null;return}if(!dragB)return;const tap=Math.hypot(e.clientX-dragB[0],e.clientY-dragB[1])<7;dragB=null;if(!tap)return;
 const b=ink.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
 if(tapExtras(x,y))return;
 if(studio.isolate||browsing24())return;const near=hits.map(h=>({...h,d:Math.hypot(h.x-x,h.y-y)})).sort((a,b)=>a.d-b.d)[0];
 if(near&&near.d<38&&tab!==1){selectedB=near.id;group=false;if(tab===4)askB('explain');else refresh()}
};
ink.onwheel=e=>{if(onLanding)return;e.preventDefault();goal=Math.min(4,Math.max(.55,goal*Math.exp(-e.deltaY*.001)));dirty=true};
window.addEventListener('resize',()=>dirty=true);if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>dirty=true).observe(ink);

const titles=['Build','Wire','Test','Size','Jarvis'],panels=[buildPanel,wirePanel,testPanel,sizePanel,jarvisPanel];
let channel=0,pads=[],heat=0,heating=false,cooling=false,lastHeat=0;
const routes=()=>[['B.+','E.+'],['B.-','E.-'],['C.S','E.S'],...[1,2,3,4].flatMap(i=>['A','B','C'].map(p=>['E.'+i+p,'M'+i+'.'+p]))];
function validLinks(t){
 const allowed=new Set(routes().flat());
 return t.links.length<=60&&t.links.every(l=>allowed.has(l.a)&&allowed.has(l.b)&&has(t,l.a.split('.')[0])&&has(t,l.b.split('.')[0])&&l.a!==l.b&&typeof l.joint==='boolean');
}
function wire(a,b,joint=false){return {a,b,joint}}
function same(l,a,b){return l.a===a&&l.b===b||l.a===b&&l.b===a}
const partOf=p=>p.split('.')[0];
function point(s,t){
 const id=partOf(t),p=t.split('.')[1],a=pos(s,id),v=row(s,id),sc=s.size[id],idx='ABC'.indexOf(p.slice(-1));
 if(!v)return a;
 const d=v[2];
 let x=0,y=0,z=0;
 if(id==='B'){x=p==='+'?-9:9;y=(76+s.parts.B*7)/2;z=-5}
 else if(id==='C'){y=-d/2;z=3}
 else if(id==='E'){
 if(p.length===1){x=p==='+'?-9:p==='-'?9:0;y=p==='S'?-d/2:d/2;z=3}
 else{x=(+p[0]%2?-1:1)*d/2;y=(+p[0]<3?-1:1)*d*.27+(idx-1)*5;z=3}
 }else{x=(+id[1]%2?1:-1)*d/2;y=(idx-1)*6;z=5}
 return [x,y,z].map((v,i)=>v*sc[i]+a[i]);
}
function issues(s){
 const list=fit(s).map(f=>({...f,t:f.msg.startsWith('Overvoltage')?'E.+':null}));
 if(s.failed)list.unshift({id:s.failed,t:s.failed+'.A',msg:s.failed+' drive failure. Lost thrust creates an unbalanced roll moment. Replace the motor before launch.'});const add=(t,msg,i=-1)=>list.push({id:partOf(t),t,msg,i});
 const live=s.links.filter(l=>l.joint),net=new Map();
 for(const l of live)for(const [a,b] of [[l.a,l.b],[l.b,l.a]]){if(!net.has(a))net.set(a,[]);net.get(a).push(b)}
 function joined(a,b){const seen=new Set([a]);for(const x of seen)for(const y of net.get(x)||[])seen.add(y);return seen.has(b)}
 const power=joined('B.+','B.-')||joined('E.+','E.-');
 if(power){
 const i=s.links.findIndex(l=>l.joint&&!routes().some(([a,b])=>same(l,a,b)));
 add(i<0?'B.+':s.links[i].a,'Short: positive and negative rails are bridged. Remove the bridge.',i)
 }
 for(const [t,arr] of net)if(arr.length>1)add(t,'Short at '+t+': multiple leads share one pad. Remove the extra lead.',s.links.findLastIndex(l=>l.a===t||l.b===t));
 s.links.forEach((l,i)=>{
 if(!l.joint){add(l.a,'Open joint '+l.a+' → '+l.b+'. Heat, apply solder and cool.',i);return}
 if(routes().some(([a,b])=>same(l,a,b)))return;
 const ends=[l.a,l.b],bat=ends.find(t=>t.startsWith('B.')),esc=ends.find(t=>t.startsWith('E.'));
 if(bat&&esc&&['E.+','E.-'].includes(esc)){add(esc,'Wrong polarity: '+bat+' connects to '+esc+'. Match the signs.',i);return}
 const mot=ends.find(t=>t.startsWith('M'));
 if(mot&&esc&&mot[1]===esc[2]&&mot[3]!==esc[3]&&live.some(o=>same(o,esc.slice(0,-1)+mot[3],mot.slice(0,-1)+esc[3]))){
 add(mot,'Reversed motor direction on '+partOf(mot)+': '+esc+' crosses to '+mot+'. Restore matching phases.',i);return
 }
 add(l.b,'Wrong route '+l.a+' → '+l.b+'. Match each output to its assigned terminal.',i)
 });
 for(const [a,b] of routes())if(!s.links.some(l=>same(l,a,b)))add(b,'Open circuit: connect '+a+' to '+b+'.');
 return list;
}
function harness(){S.links=routes().filter(([a,b])=>has(S,partOf(a))&&has(S,partOf(b))).map(([a,b])=>wire(a,b,true))}
function channelPads(){
 return channel?routes().filter(([a])=>a.startsWith('E.'+channel)):routes().slice(0,3);
}
function connect(t){
 if(!has(S,partOf(t)))return;
 if(!selectedTerminal){selectedTerminal=t;refresh();return}
 const a=selectedTerminal;selectedTerminal='';
 if(a===t){refresh();return}
 let i=S.links.findIndex(l=>same(l,a,t));
 if(i<0&&S.links.length<60){edit(()=>S.links.push(wire(a,t)));i=S.links.length-1}
 chosenLink=i;stopHeat();refresh()
}
function stopHeat(){heat=0;heating=cooling=false;lastHeat=0}
function faultKit(type){
 if(ids.some(i=>!has(S,i)))return;
 edit(()=>{
 harness();
 if(type==='open')S.links.splice(4,1);
 if(type==='short')S.links.push(wire('E.+','E.-',true));
 if(type==='polarity')[S.links[0].b,S.links[1].b]=[S.links[1].b,S.links[0].b];
 if(type==='reverse')[S.links[3].b,S.links[4].b]=[S.links[4].b,S.links[3].b];
 if(type==='voltage'){S.parts.B=2}
 });
 channel=['open','reverse'].includes(type)?1:0;refresh();
}
function repair(){
 const f=issues(S)[0];if(!f)return;
 if(f.msg.startsWith('Wrong hand')){edit(()=>S.trim22.hand[+f.id[1]-1]=0);return}if(S.failed){dispatch('replaceMotor');return}if(!f.t){selectedB=f.id;group=false;tab=0;refresh();return}
 if(f.msg.startsWith('Overvoltage')){edit(()=>S.parts.B=0);return}
 if(f.i>=0&&!S.links[f.i].joint){chosenLink=f.i;tab=1;refresh();return}
 const pair=routes().find(p=>p.includes(f.t));
 edit(()=>{
 if(f.i>=0)S.links.splice(f.i,1);
 if(pair&&pair.every(t=>has(S,partOf(t)))&&!S.links.some(l=>pair.some(t=>l.a===t||l.b===t)))S.links.push(wire(...pair,true));
 });
}
function wirePanel(){
 const faults=issues(S),l=S.links[chosenLink],f=faults[0],ready=ids.every(i=>has(S,i));
 return (!flightBlock(S)?'<button class="launch22" data-act="deck22">Flight deck unlocked <span>→</span></button>':'')+rowB(btn('Auto-wire','auto'),btn('Clear wires','clear'),btn('Test →','tab:2'))+
 '<small>'+S.links.filter(l=>l.joint).length+' soldered leads · '+(ready?'Tap two pads or select a lead.':'Mount the kit first.')+'</small>'+
 rowB(...['Power','M1','M2','M3','M4'].map((c,i)=>btn(c,'channel:'+i,i===channel)))+
 channelPads().map(([a,b])=>rowB(...[a,b].map(t=>btn(t,'pad:'+t,t===selectedTerminal)),btn('↗','pair:'+a))).join('')+
 (l?'<div class="note">'+l.a+' → '+l.b+' · '+(l.joint?'Soldered':'Loose')+
 (!l.joint?'<p id="temp">Hold iron to 60–90%, then apply solder</p><div class="row"><button id="iron" style="touch-action:none;user-select:none">Hold iron</button>'+btn('Apply solder','solder')+'</div>':'')+btn('Remove lead','cut')+'</div>':'')+
 '<div class="note">'+(f?'<span class="warn">'+f.msg+'</span>'+rowB(btn('Repair first fault','fix')):'15 paths connected · no mapped faults')+'</div>'+
 '<b>Inject fault</b>'+rowB(...['open','short','polarity','voltage','reverse'].map(t=>btn(t,'break:'+t)))+
 '<small>Fault presets replace the harness. Soldering models both ends together. Controller signal is a bundled interface.</small>'+
 S.links.map((l,i)=>'<button class="card" data-act="link:'+i+'">'+l.a+' → '+l.b+'<small>'+(l.joint?'Joined':'Loose')+'</small></button>').join('');
}
function extraAction(op,arg){
 if(op==='askB'){askB($b('commandB').value);return true}
 if(op==='voiceB'){listenB();return true}
 if(op==='whyB'){askB('why');return true}
 if(op==='partB'){askB('explain');return true}
 if(op==='solder'){if(heat>=60&&heat<=90&&!cooling&&S.links[chosenLink]){cooling=true;heating=false}return true}
 stopHeat();
 if(op==='auto'){dispatch("wire");$b('inner').scrollTop=0}
 else if(op==='clear')edit(()=>S.links=[]);
 else if(op==='channel'){channel=+arg;selectedTerminal='';chosenLink=-1;refresh()}
 else if(op==='pad')connect(arg);
 else if(op==='pair'){selectedTerminal=arg;connect(routes().find(p=>p[0]===arg)[1])}
 else if(op==='link'){chosenLink=+arg;refresh()}
 else if(op==='cut')edit(()=>S.links.splice(chosenLink,1));
 else if(op==='break')dispatch('inject',arg);
 else if(op==='fix'){if(tab===4)askB('fix');else repair()}
 else if(op==='disconnect'){
 const i=S.links.findIndex(l=>same(l,'E.1B','M1.B'));
 if(i>=0)edit(()=>S.links.splice(i,1));else {tab=4;askB('why')}
 }
 else if(op==='diagnose'){leaving(tab);tab=4;$b('inner').scrollTop=0;$b('inner').scrollTop=0;askB('why')}
 else return false;
 return true
}
$b('inner').addEventListener('pointerdown',e=>{if(e.target.id==='iron'&&!cooling){e.target.setPointerCapture(e.pointerId);heating=true}});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$b('inner').addEventListener(name,()=>heating=false);
function tickHeat(dt){
 if(!heating&&!heat&&!cooling)return false;
 heat=Math.min(100,Math.max(0,heat+dt*(heating?48:cooling?-58:-15)));
 const line=$b('temp');
 if(line)line.textContent=Math.round(heat)+'% · '+(cooling?'Cooling':heat>90?'Too hot · release':heat>=60?'Apply solder now':'Hold iron');
 if(!heat&&cooling){const l=S.links[chosenLink];stopHeat();if(l)edit(()=>l.joint=true)}
 return true
}
function routeWorld(l){
 const a=point(S,l.a),b=point(S,l.b);
 return Array.from({length:15},(_,i)=>{const t=i/14;return a.map((x,k)=>x*(1-t)+b[k]*t+(k===2?10:k===1?5:0)*Math.sin(t*Math.PI))})
}
function routePath(l){return routeWorld(l).map(project)}
function wireGeometry(){
 const faults=issues(S);
 S.links.forEach((l,i)=>{
 const pts=routeWorld(l),color=i===chosenLink?0xfafafa:faults.some(f=>f.i===i)?0xff7148:l.a.includes('-')?0x233244:l.a.includes('+')?0xf45250:0x42bea4;
 const dx=pts[14][0]-pts[0][0],dy=pts[14][1]-pts[0][1],len=Math.hypot(dx,dy)||1;
 const detailedLead=tab!==5&&pilot.quality!=='Low';const ring=pts.map(([x,y,z],index)=>Array.from({length:6},(_,j)=>[x+leadRadius(index,detailedLead)*Math.sin(j*tau/6)*dy/len,y-leadRadius(index,detailedLead)*Math.sin(j*tau/6)*dx/len,z+leadRadius(index,detailedLead)*Math.cos(j*tau/6)]));
 for(let a=1;a<ring.length;a++)for(let j=0;j<6;j++){const b=(j+1)%6;face([ring[a-1][j],ring[a][j],ring[a][b],ring[a-1][b]],detailedLead&&(a===1||a===14)?copper:detailedLead&&(a===2||a===13)&&color!==0xff7148?dark:color)}
 for(const endpoint of [pts[0],pts[14]]){origin=endpoint;scaleB=[1,1,1];if(detailedLead){cyl(0,0,-.9,2.08,.55,0xc89740,10);if(l.joint)cyl(0,0,1.08,1.18,.45,metal,10)}cyl(0,0,-.5,1.75,1.6,l.joint?0xcad9e4:copper,8)}
 })
}
function strokeB(points,color,width){
 ctx.beginPath();for(const p of points)ctx.lineTo(p[0],p[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke();
}
function drawExtras(time){
 pads=[];const faults=issues(S),f=faults[0];
 S.links.forEach((l,i)=>{
 const path=routePath(l),warn=faults.some(f=>f.i===i);
 const flow=tab===2&&runData?.amps>0;
 if(tab===1||warn||i===chosenLink)strokeB(path,i===chosenLink?'#fff':warn?'#ff7148':l.a.includes('-')?'#8894a8':l.a.includes('+')?'#ef5454':'#4cc9b6',2.4);
 if(flow){const p=path[Math.floor(time/55+i)%path.length];ctx.fillStyle='#caffee';ctx.beginPath();ctx.arc(p[0],p[1],2.7,0,tau);ctx.fill()}
 });
 if(tab===1){
 channelPads().forEach(([a,b],i)=>[a,b].forEach((t,j)=>{
 const x=j?W-39:39,y=H*.33+i*Math.min(56,H*.22),anchor=project(point(S,t)),color=faults.some(f=>f.t===t)?'#ff9367':selectedTerminal===t?'#fff':'#75ead5';
 strokeB([anchor,[x,y]],color+'99',1);mark(...anchor.slice(0,2),'',color,4);mark(x,y,t,color,selectedTerminal===t?25:21);pads.push({x,y,t})
 }));
 }
 if(tab===4){highlightB(time);physicsOverlay()}if(f?.t&&tab!==0&&tab!==4){const [x,y]=project(point(S,f.t));mark(x,y,f.t,'#ff855c',19)}
}
function tapExtras(x,y){if(tab===5)return true;
 const hit=pads.find(p=>Math.hypot(x-p.x,y-p.y)<27);
 if(hit){connect(hit.t);return true}
 return false
}
function moving(dt,now){pilotFrame(dt,now);if(onLanding)return false;tickStory(dt);return advanceFlight(dt)||tickHeat(dt)||spinBench(dt)||(tab===4&&!!guided)}
let runData=null;
function estimate(s){
 const faults=issues(s),th=s.throttle/100,V=row(s,'B')?.[3]||0;
 let thrust=0,amps=0;
 if(!faults.length)for(let i=1;i<=4;i++){
 const current=row(s,'M'+i)[5]*th**3;
 const a=Math.PI*(row(s,'P'+i)[2]/2000)**2*s.size['P'+i][0]*s.size['P'+i][1];
 const eta=[.48,.53,.5][s.parts['P'+i]];
 thrust+=Math.cbrt(2*1.225*a*(eta*current*V)**2);amps+=current;
 }
 return {faults,amps,thrust,ratio:thrust/(total(s)*.00981||1),minutes:amps?48*row(s,'B')[4]/(V*amps):null};
}
function testNumbers(){
 runData=dispatch('test');
 const {faults,amps,thrust,ratio,minutes}=runData;
 return (faults.length?'<b class="warn">Drive inhibited</b><p>'+faults[0].msg+'</p>'+btn('Repair first fault','fix'):'<em>'+(!amps?'Idle':ratio>=1?'Estimated thrust exceeds weight':'Below weight')+'</em>')+
 '<div class="note"><b>'+thrust.toFixed(2)+' N</b> thrust · '+ratio.toFixed(2)+'× weight<br>'+amps.toFixed(2)+' A · '+(minutes?minutes.toFixed(1)+' min at this load':'No runtime estimate')+'</div>';
}
function testPanel(){
 return '<h3>Static bench · estimates</h3><label>Throttle <b id="percent">'+S.throttle+'%</b><input type="range" id="powerB" min="0" max="100" value="'+S.throttle+'"></label><div id="stats">'+testNumbers()+'</div>'+
 rowB(btn('Disconnect M1.B','disconnect'),btn('Ask why','diagnose'))+
 '<details open><summary>Model and assumptions</summary><p>Motor current I = rated A × throttle³. Rotor area A = π × radius² × X × Y. Per rotor T = [2ρA(ηVI)²]⅓. Air density ρ = 1.225 kg/m³. Sample efficiencies η = 0.48 / 0.53 / 0.50 by prop.</p><p>T/W = ΣT ÷ (kg × 9.81). Minutes = 60 × 0.8 × battery Wh ÷ (V × ΣI).</p><small>Ideal static estimate. No drag, voltage sag, avionics load or thermal limits. Animation speed is illustrative. Any detected fault inhibits all drives.</small></details>';
}
$b('inner').addEventListener('input',e=>{
 if(e.target.id==='powerB'){
 dispatch('throttle',+e.target.value);$b('percent').textContent=S.throttle+'%';$b('stats').innerHTML=testNumbers();dirty=true;storeB()
 }
});
function spinBench(dt){
 if(tab!==2||!runData?.amps)return false;
 turn=turn.map((v,i)=>v+dt*(i===0||i===3?1:-1)*S.throttle*.16);
 return true
}
function sizeStats(){
 const gaps=[];
 for(let i=1;i<=4;i++)for(let j=i+1;j<=4;j++)if(has(S,'P'+i)&&has(S,'P'+j)){
 const a=pos(S,'P'+i),b=pos(S,'P'+j);
 gaps.push(Math.hypot(a[0]-b[0],a[1]-b[1])-clearance(S,i)-clearance(S,j))
 }
 const errors=fit(S);
 return '<div class="note">'+selectedB+' · '+mass(S,selectedB).toFixed(1)+' g / total '+total(S).toFixed(1)+' g<br>Min prop gap · '+(gaps.length?Math.min(...gaps).toFixed(1)+' mm':'—')+'</div>'+
 errors.map(f=>'<p class="warn">'+f.msg+'</p>').join('')+
 '<small>Mass scales by X × Y × Z at constant density. Gap uses swept disks and 3 mm margin. Collision checks cover prop pairs, frame height and central electronics envelopes only. Electrical ratings stay fixed.</small>';
}
function sizePanel(){
 return '<h3>Dimensions</h3>'+rowB(...ids.map(i=>btn(i,'slot:'+i,selectedB===i)))+
 (has(S,selectedB)?S.size[selectedB].map((v,i)=>'<label>'+['X','Y','Z'][i]+' · <b id="sizeV'+i+'">'+Math.round(v*100)+'%</b><input type="range" data-axis="'+i+'" min="50" max="160" value="'+Math.round(v*100)+'"></label>').join('')+'<div id="sizeStats">'+sizeStats()+'</div>':'Mount '+selectedB+' in Build first.');
}
let activeSlider=null;
function changeAxis(i,v){
 dispatch('axis',{id:selectedB,i,v});
 $b('sizeV'+i).textContent=v+'%';$b('sizeStats').innerHTML=sizeStats();
 $b('weight').textContent=total(S).toFixed(1)+' g · '+ids.filter(i=>has(S,i)).length+'/12';
 $b('check').textContent=fit(S).length?fit(S).length+' fit checks':'Fit OK';dirty=true;storeB()
}
$b('inner').addEventListener('input',e=>{
 if(e.target.dataset.axis===undefined)return;
 if(activeSlider!==e.target){remember();activeSlider=e.target;$b('undoB').disabled=false}
 changeAxis(+e.target.dataset.axis,+e.target.value)
});
$b('inner').addEventListener('change',()=>activeSlider=null);
let guided='',guidePad='',speechB=null;
function guide(id,t=''){
 guided=id;guidePad=t;selectedB=id;group=false;focusAt=t?point(S,t):pos(S,id);goal=2.15;dirty=true
}
function highlightB(now){
 if(!guided)return;
 const [x,y]=project(guidePad?point(S,guidePad):pos(S,guided));
 const r=26+3*Math.sin(now*.008);
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=guidePad?'#ff9766':'#84fbd6';ctx.lineWidth=2;ctx.stroke();
 mark(x,y-r-12,guidePad||guided,guidePad?'#ff9766':'#84fbd6',17);
}
function describe(id){
 const v=row(S,id),k=kind(id);
 if(!v)return id+' is empty. Open Build and choose a '+names[k].toLowerCase()+'.';
 const text=[
 'The frame sets motor spacing. Current X and Y gaps are '+span(S,0).toFixed(1)+' and '+span(S,1).toFixed(1)+' mm.',
 'Converts electrical power to rotation. Limit '+v[4]+' V, sample draw '+v[5]+' A at full throttle.',
 'Moves air with '+v[3]+' blades. Swept envelope diameter '+(clearance(S,+id[1])*2).toFixed(1)+' mm.',
 'The four-channel controller switches the motor phases. Limit '+v[3]+' V and '+v[4]+' A per motor.',
 'Supplies '+v[3]+' V and '+v[4]+' Wh to the bus.',
 'Sends commands to the ESC over the signal bundle. Input limit '+v[3]+' V.'
 ][k];
 return id+' · '+v[0]+' · '+mass(S,id).toFixed(1)+' g. '+text;
}
function whyB(){
 const r=estimate(S),f=r.faults[0];if(S.failed&&mission.flight?.cause&&!story){guide('M1','M1.A');return mission.flight.cause+' M1 offline. Repair the motor and relaunch.'}
 if(f){guide(f.id,f.t||'');return f.msg+' Drive inhibited. '+(r.faults.length-1)+' other checks flagged.'}
 guide('B');return 'All 15 mapped connections pass. At '+S.throttle+'% throttle the estimate is '+r.thrust.toFixed(2)+' N for '+total(S).toFixed(1)+' g ('+r.ratio.toFixed(2)+'× weight). '+(r.ratio<1?'Thrust is below weight. Check throttle and mass.':'This static model does not establish flight safety.')
}
function askB(raw){return story?originalAsk24(raw):query24(raw)}
function originalAsk24(raw){if(assist(raw))return;if(agentInput(raw))return;
 const q=raw.trim().toLowerCase(),match=q.match(/\b([mp])\s*([1-4])\b/);
 let id=match?match[1].toUpperCase()+match[2]:null;
 if(!id)for(const [k,word] of ['frame','motor','prop','esc','battery','controller'].entries())if(q.includes(word)){id=slots(k)[Number(q.match(/[1-4]/)?.[0]||1)-1]||slots(k)[0];break}
 if(/why|fault|wrong|broken|problem|diagnos|क्यों/.test(q))reply=whyB();
 else if(/repair|fix/.test(q)){
 const f=issues(S)[0];if(f)repair();
 if(tab!==4)return;
 reply=whyB()
 }else if(/wire/.test(q)){handleB('tab:1');return}
 else if(/bench|test/.test(q)){handleB('tab:2');return}
 else if(/fit|zoom out/.test(q)){homeB();guided='';reply='Full assembly · '+total(S).toFixed(1)+' g.'}
 else if(id||/explain|part|what/.test(q)){guide(id||selectedB);reply=describe(selectedB)}
 else reply='Try “why”, “explain M2”, “battery”, “fix”, “wire”, “test” or “fit”.';
 refresh()
}
function legacyJarvis(){
 return '<h3>JARVIS · local diagnostics</h3><div class="row"><input id="commandB" aria-label="Ask Jarvis" placeholder="Why won’t it spin?" style="width:50%">'+btn('Ask','askB')+btn('Mic','voiceB')+'</div>'+
 rowB(btn('Why?','whyB'),btn('Explain '+selectedB,'partB'),btn('Repair first','fix'))+
 '<div class="note" aria-live="polite">'+(reply||'Select a part or ask why. I read your current mounts, leads and test estimates.')+'</div>'+
 '<small>Commands · why, explain M2, battery, fix, test, wire, fit. Voice requires an installed on-device English pack.</small>';
}
$b('inner').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='commandB')askB(e.target.value)});
async function listenB(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 const fallback=()=>{if(tab===4){reply='Local voice unavailable. Type your command instead.';refresh()}};
 try{
 if(!R||!R.available||!('processLocally' in R.prototype))return fallback();
 const lang='en-US';
 if(await R.available({langs:[lang],processLocally:true})!=='available'||tab!==4)return fallback();
 speechB?.abort();const rec=speechB=new R();rec.processLocally=true;if(!rec.processLocally)return fallback();
 rec.lang=lang;rec.onresult=e=>{if(tab===4&&speechB===rec)askB(e.results[0][0].transcript)};
 rec.onerror=fallback;rec.start();reply='Listening on device…';refresh()
 }catch{fallback()}
}

let savedRaw=null,saveWarning='';try{const raw=(savedRaw=localStorage.getItem(storageKey))??localStorage.getItem('axiom.mission.v1')??localStorage.getItem('axiom.flight.v2');if(raw){const t=JSON.parse(raw);if(!valid(t))throw Error();S=t}}catch{lockedB=true}
// Scene state is the existing Flight Lab object. Runtime state never enters a design save.
const mission={get design(){return S},revision:0,actions:[],flight:null,trace:[],hooks:[],depart:[],mountPanel:[],mutations:[],commands:{}};
function changed(){mission.revision++;for(const fn of mission.mutations)fn()}
function edit(fn,parts=[]){return dispatch('edit',{fn,parts})}
function dispatch(type,p={}){
 const num=Number.isFinite;
 if(type==='test')return estimate(S);
 if(type!=='step'){mission.actions.push(type);if(mission.actions.length>80)mission.actions.shift()}
 switch(type){
 case 'kit':return commit(()=>S=base(true),ids);
 case 'mount':
 if(!Array.isArray(p.list)||p.list.some(id=>!ids.includes(id))||![-1,0,1,2].includes(p.index))throw Error('Bad mount');
 return commit(()=>swap(S,p.list,p.index),p.list);
 case 'wire':return commit(harness);
 case 'inject':if(!['open','short','reverse','polarity','voltage'].includes(p))throw Error('Bad preset');return faultKit(p);
 case 'edit':return commit(p.fn,p.parts);
 case 'load':if(!valid(p))throw Error('Invalid design');return commit(()=>S=clone(p));
 case 'axis':if(!ids.includes(p.id)||![0,1,2].includes(p.i)||!num(p.v)||p.v<50||p.v>160)throw Error('Bad dimension');S.size[p.id][p.i]=p.v/100;changed();return;
 case 'throttle':if(!num(p)||p<0||p>100)throw Error('Bad throttle');S.throttle=p;changed();return;
 default:if(Object.prototype.hasOwnProperty.call(mission.commands,type))return mission.commands[type](p);throw Error('Unknown action')
 }
}
function extensionAction(op,arg){return mission.hooks.some(f=>f(op,arg))}
function leaving(t){mission.depart.forEach(f=>f(t))}
function afterPanel(){mission.mountPanel.forEach(f=>f())}

// SI point-mass dynamics with a rate-limited attitude controller.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),STEP=1/120;
const missions=['Hold 2 m for 5 s','Reach east 5 m, hold 2 s','Take off and land softly'];
const pad={lift:0,yaw:0,x:0,y:0},keys=new Set();
let mode=0,wind=0,accum=0,flightNote='',lastFlight=null;
function aircraft(s){
 const full=estimate({...s,throttle:100}),kg=total(s)/1000;
 return {kg,max:full.thrust,volts:row(s,'B')?.[3]||0,amperes:full.amps,energy:(row(s,'B')?.[4]||0)*.8,issues:full.faults,hover:full.ratio>0?1/Math.sqrt(full.ratio):Infinity}
}
function fresh(machine,task=0,breeze=0){
 return {machine,task,breeze,time:0,x:0,y:0,z:0,u:0,v:0,w:0,roll:0,tilt:0,heading:0,wh:machine.energy,power:0,target:2,loss:0,score:0,hold:0,done:false,air:false,status:'Flying',maxZ:0}
}
function stepFlight(f,input,dt=STEP){
 if(f.status!=='Flying')return;
 const a=f.machine;
 f.time+=dt;f.heading+=input.yaw*dt*1.7;f.target=clamp(f.target+input.lift*dt*2.5,0,12);
 const rollCmd=.38*input.x,tiltCmd=.38*input.y;
 f.roll+=dt*(5*(rollCmd-f.roll)+f.loss*6);
 f.tilt+=dt*(5*(tiltCmd-f.tilt)-f.loss*3);
 const c=Math.cos(f.heading),s=Math.sin(f.heading);
 const normal=Math.cos(f.roll)*Math.cos(f.tilt);
 const desired=Math.max(0,9.81+4*(f.target-f.z)-3*f.w-(f.target===0?.5:0));
 f.power=f.wh>0?clamp(Math.sqrt(desired*a.kg/(Math.max(.62,normal)*a.max)),0,1):0;
 const accel=a.max*f.power**2*(1-.25*f.loss)/a.kg;
 const dx=Math.sin(f.roll)*Math.cos(f.tilt),dy=Math.sin(f.tilt);
 f.u+=dt*(accel*(dx*c-dy*s)+.6*(f.breeze-f.u));
 f.v+=dt*(accel*(dx*s+dy*c)-.6*f.v);
 f.w+=dt*(normal*accel-9.81-.13*f.w);
 f.x+=dt*f.u;f.y+=dt*f.v;f.z+=dt*f.w;
 f.wh=Math.max(0,f.wh-dt*a.volts*a.amperes*f.power**3*(1-.25*f.loss)/3600);
 f.maxZ=Math.max(f.maxZ,f.z);if(f.z>.1)f.air=true;
 if(f.z<=0){
 f.z=0;
 if(f.air){
 f.status=f.w< -1.65||Math.hypot(f.u,f.v)>2||Math.abs(f.roll)>.5?'Crashed':'Landed';
 if(f.status==='Landed'&&f.task===2&&f.maxZ>=1.5){f.done=true;f.score=Math.max(1,Math.round(100-18*Math.abs(f.w)-5*Math.hypot(f.x,f.y)))}
 }
 f.w=0;
 }
 if(!f.air&&f.time>3)f.status='Insufficient lift';
 if(Math.hypot(f.x,f.y)>40)f.status='Outside range';
 if(!f.done&&f.task<2){
 const distance=Math.hypot(f.x-(f.task?5:0),f.y);
 f.hold=distance<.85&&Math.abs(f.z-2)<.25&&Math.abs(f.w)<.4?f.hold+dt:0;
 const required=f.task?2:5;f.score=Math.min(100,Math.floor(100*f.hold/required));f.done=f.score===100
 }
}
function controls(){
 const k=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
 return {lift:pad.lift||k('KeyW','KeyS'),yaw:pad.yaw||k('KeyD','KeyA'),x:pad.x||k('ArrowRight','ArrowLeft'),y:pad.y||k('ArrowDown','ArrowUp')}
}
function neutral(){release24();keys.clear();for(const k in pad)pad[k]=0}
function ground(){if(mission.flight)recordEnd(mission.flight);if(mission.flight)lastFlight=mission.flight;mission.flight=null;neutral();accum=0;flightNote=''}
mission.mutations.push(ground);
mission.commands.fly=()=>{
 const a=aircraft(S);ground();
 if(flightBlock(S)){flightNote=flightBlock(S);refresh();return false}
 mission.flight=fresh(a,mode,wind);refresh();return true
};
mission.commands.step=dt=>{
 const f=mission.flight;if(!f||f.status!=='Flying')return false;
 accum+=dt;
 const input=pilotInput(controls());showInput24();
 while(accum>=STEP-1e-10){stepFlight(f,input);afterStep(f);accum-=STEP;if(f.status!=='Flying'){accum=0;break}}
 turn=turn.map((v,i)=>v+dt*f.power*(i===0||i===3?1:-1)*17*(i===0?1-f.loss:1));return true
};
mission.commands.motor=()=>{
 const f=mission.flight;
 if(!has(S,'M1')||S.failed)return;
 dispatch('edit',{fn:()=>S.failed='M1'});
 if(f){mission.flight=f;f.loss=1;refresh()}
};
mission.commands.replaceMotor=()=>{if(S.failed)dispatch('edit',{fn:()=>delete S.failed,parts:[S.failed]})};
function telemetry(){
 const f=mission.flight;
 if(!f)return flightNote||issues(S)[0]?.msg||'Ready · launch holds 2 m automatically.';
 return (S.failed?'M1 offline · ':'')+f.status+' · '+f.score+'/100 · '+f.time.toFixed(1)+' s\nAltitude '+f.z.toFixed(2)+' m · east '+f.x.toFixed(1)+' · south '+f.y.toFixed(1)+' m\n'+f.wh.toFixed(2)+' Wh left · '+(100*f.power).toFixed(0)+'% drive'
}
function advanceFlight(dt){
 if(tab!==5)return false;
 const active=dispatch('step',dt);
 if(active&&$b('tele'))$b('tele').textContent=telemetry();
 return active
}
function attitude(x,y,z){
 const f=mission.flight;if(!f)return [x,y,z];
 const a=f.roll,b=f.tilt,h=inArena22()?0:f.heading,X=x*Math.cos(a)+z*Math.sin(a),Z=z*Math.cos(a)-x*Math.sin(a),Y=y*Math.cos(b)+Z*Math.sin(b);
 return [X*Math.cos(h)-Y*Math.sin(h),X*Math.sin(h)+Y*Math.cos(h),Z*Math.cos(b)-y*Math.sin(b)]
}
function drawFlight(){if(isWorld()){worldGround();return}
 const canvas=$b('terrain'),g=canvas.getContext('2d'),f=mission.flight;
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}else g.clearRect(0,0,W,H);
 const scale=Math.min(W,H)/(6+(f?.z||0)*1.6);
 const gx=f?.x||0,gy=f?.y||0;
 g.strokeStyle='#7fd4df42';g.lineWidth=1;
 for(let j=-15;j<=15;j++){
 const x=W/2+scale*(j-gx%1),y=H*.55+scale*(j-gy%1)*.63;
 g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.moveTo(0,y);g.lineTo(W,y);g.stroke()
 }
 const tx=W/2+((mode===1?5:0)-gx)*scale,ty=H*.55-gy*scale*.63;
 g.beginPath();g.ellipse(tx,ty,.85*scale,.54*scale,0,0,tau);g.strokeStyle='#74efba';g.lineWidth=3;g.stroke();
 if(mode===1)mark(clamp(tx,22,W-22),clamp(ty,45,H-34),'5m',undefined,17);
 if(S.failed){const [x,y]=project(pos(S,'M1'));mark(x,y,'M1','#ff845f',18)}
}
function originalFlightPanel(){
 return '<h3>Flight deck</h3>'+rowB(...['Hover','Transit','Land'].map((n,i)=>btn(n,'task:'+i,i===mode)))+
 '<b>'+missions[mode]+'</b><div class="note" id="tele">'+telemetry()+'</div>'+
 rowB(btn('Launch','launch',true),btn('Reset flight','ground'),btn('Fail M1','motor'),btn('Why?','diagnose'))+
 '<div class="sticks"><div id="leftStick" class="stick"><i></i></div><div id="rightStick" class="stick"><i></i></div></div>'+
 '<small>Left · climb / yaw (W S / A D) &nbsp; Right · move (arrows). Hold down to land.</small>'+
 rowB(btn('Calm','wind:0',!wind),btn('East wind 2 m/s','wind:2',!!wind))+
 '<p>Camera follows the drone. Grid spacing 1 m. Stay inside the green ring and within 0.25 m of target height. Landing requires 1.5 m takeoff, then a gentle touchdown near home.</p>'
}
titles.push('Fly');panels.push(flightPanel);
mission.hooks.push((op,arg)=>{
 if(op==='launch'&&!story&&flightBlock(S))flyNow25();else if(op==='launch')dispatch('fly');
 else if(op==='ground'){ground();refresh()}
 else if(op==='motor')dispatch('motor');
 else if(op==='task'){mode=+arg;ground();refresh()}
 else if(op==='wind'){wind=+arg;if(mission.flight)mission.flight.breeze=wind;neutral();refresh()}
 else return false;
 return true
});
mission.depart.push(t=>{if(t===5)neutral()});
mission.mountPanel.push(()=>{
 $b('terrain').hidden=tab!==5;
 if(tab!==5)return;
 $b('hintB').textContent='Flight · assisted altitude hold · 1 m grid';
 mountSticks24();
});
for(const name of ['keydown','keyup'])window.addEventListener(name,e=>{
 if(name==='keyup')keys.delete(e.code);
 if(e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
 if(name==='keydown'&&!$b('bench').hidden)viewShortcut23(e);
 if((tab!==5&&!taxiLive26())||$b('bench').hidden||!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW','KeyS'].includes(e.code))return;
 e.preventDefault();if(name==='keydown')keys.add(e.code);else keys.delete(e.code)
},true);
window.addEventListener('blur',neutral);
window.addEventListener('blur',pauseHidden26);

const notes=[
 ['L1 · Hover','At a steady altitude, total vertical thrust balances mass × 9.81. This model varies thrust with drive squared and input power with drive cubed.'],
 ['L2 · Motor loss','Opposite motors balance moments about the centre. Losing M1 reduces lift and leaves an unbalanced moment. The controller has limited attitude authority.'],
 ['L3 · Electrical path','Each simulated motor needs three distinct joined phase leads. An open interrupts the path. A short bridges outputs and blocks the drive.'],
 ['L4 · Energy','Usable energy is 80% of rated Wh. Divide it by hover power in watts and multiply by 60 to estimate minutes. Takeoff costs extra energy.']
];
const escText=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let agentName='Diagnostician',lesson=null,externalNote='';
function recordAgent(name,plan,action,check){
 agentName=name;mission.trace.unshift({name,plan,action,check});mission.trace.length=Math.min(mission.trace.length,8);
 reply=check;refresh()
}
function planHover(minutes){
 const candidates=[];
 for(let n=0;n<729;n++){
 let x=n;const d=base(true);
 for(let k=0;k<6;k++){swap(d,slots(k),x%3);x=Math.floor(x/3)}
 d.links=routes().map(([a,b])=>wire(a,b,true));
 const a=aircraft(d);if(a.issues.length||a.hover>.85)continue;
 const watts=a.volts*a.amperes*a.hover**3;
 candidates.push({d,a,mins:a.energy*60/watts});
 }
 candidates.sort((a,b)=>b.mins-a.mins);
 const best=candidates[0];
 if(!best||best.mins<minutes)return {best,count:candidates.length};
 const trial=fresh(best.a),zero={x:0,y:0,lift:0,yaw:0};
 let held=0;
 for(let i=0;i<Math.ceil((minutes*60+10)/STEP);i++){
 stepFlight(trial,zero);
 if(trial.status!=='Flying'||trial.wh<=0)break;
 held=Math.abs(trial.z-2)<.05&&Math.abs(trial.w)<.05?held+1:0;
 if(held>=Math.ceil(minutes*60/STEP))return {best,count:candidates.length,trial,held};
 }
 return {best,count:candidates.length}
}
function designFor(minutes){
 const plan='Evaluate 729 symmetric sample kits for '+minutes+' min in calm air. Reserve 15% drive authority.';
 if(!Number.isFinite(minutes)||minutes<=0||minutes>120){recordAgent('Designer',plan,'No changes.','Choose a positive duration up to 120 minutes, the simulation limit.');return}
 const result=planHover(minutes),b=result.best;
 if(!result.trial){recordAgent('Designer',plan,'Kept the current build.',b?'Best eligible steady estimate '+b.mins.toFixed(2)+' min. The requested hold could not be verified including takeoff.':'No eligible symmetric kit.');return}
 dispatch('load',b.d);guide('B');lesson=3;
 const measured=aircraft(S),ok=!measured.issues.length&&measured.hover===b.a.hover&&result.trial.wh>0;
 recordAgent('Designer',plan,result.count+' eligible. Mounted and wired '+[0,1,2,3,4,5].map(k=>row(S,slots(k)[0])[0]).join(', ')+'.',ok?'Verified in simulation: '+(result.held*STEP/60).toFixed(2)+' min within 5 cm of 2 m after takeoff, '+result.trial.wh.toFixed(2)+' Wh left. '+(measured.hover*100).toFixed(1)+'% hover drive.':'Verification failed.')
}
function agentInput(raw){
 const q=String(raw).toLowerCase().trim();
 const goalMatch=q.match(/(?:hover|endurance).*?(-?\d+(?:\.\d+)?)/);
 if(goalMatch){designFor(Number(goalMatch[1]));return true}
 if(/tutor|teach|lesson|physics|explain hover/.test(q)){
 lesson=/energy|battery/.test(q)?3:/motor|torque/.test(q)||S.failed?1:/wire|circuit/.test(q)?2:0;
 const id=['P1','M1','E','B'][lesson];guide(id);
 const a=aircraft(S);
 recordAgent('Tutor','Use local lesson '+notes[lesson][0],'Point to '+id+' and calculate weight.',notes[lesson][1]+' [L'+(lesson+1)+'] Weight '+(a.kg*9.81).toFixed(2)+' N. '+(a.issues.length?'Bench inhibited.':'Maximum sample thrust '+a.max.toFixed(2)+' N.'));
 return true
 }
 if(/why|diagnos|fault|wrong|broken|problem|क्यों/.test(q)){
 const f=issues(S)[0],msg=whyB();lesson=S.failed?1:f?.t?2:0;
 recordAgent('Diagnostician','Inspect drive health, geometry and electrical paths.',f?'Focus '+(f.t||f.id)+'.':'Compare thrust to weight.',msg);return true
 }
 if(/fix|repair/.test(q)){
 const f=issues(S)[0];if(f)repair();
 const next=issues(S),state=whyB();lesson=S.failed?1:0;
 recordAgent('Diagnostician','Repair the first flagged condition.',!f?'No fault to change.':next.some(x=>x.msg===f.msg)?'Manual action required. Review the selected part or joint.':'Cleared: '+f.msg,state);
 return true
 }
 if(/^(fly|flight)$/.test(q)){handleB('tab:5');return true}
 if(q==='undo'){$b('undoB').onclick();return true}
 lesson=null;return false
}
function physicsOverlay(){
 if(lesson===null)return;
 const weight=total(S)*.00981,thrust=estimate(S).thrust;
 if(!weight)return;
 const vectors=[[0,Math.min(65,weight*7),'#ff996f',weight.toFixed(1)+' N ↓'],[0,-Math.min(65,thrust*7),'#83f0cb',thrust.toFixed(1)+' N ↑']];
 for(const [,len,c,label] of vectors){
 const x=W*.18,y=H*.52,tip=y+len;
 strokeB([[x,y],[x,tip]],c,3);
 if(len)strokeB([[x-6,tip-Math.sign(len)*7],[x,tip],[x+6,tip-Math.sign(len)*7]],c,2);
 ctx.textAlign='center';ctx.fillStyle=c;ctx.font='bold 12px system-ui';ctx.fillText(label,x,tip+(c==='#ff996f'?16:-12))
 }
}
function jarvisPanel(){
 const trace=mission.trace.map(t=>'<article><b>'+t.name+'</b><p>Plan · '+escText(t.plan)+'</p><p>Act · '+escText(t.action)+'</p><p>Verify · '+escText(t.check)+'</p></article>').join('');
 return rowB(btn('Hover 8 min','design'),btn('Diagnose','whyB'),btn('Tutor','teach'))+
 legacyJarvis()+rowB(btn('Fly →','tab:5'),btn('Undo edit','agentUndo'))+
 '<small>Arrows show bench thrust and weight. Designer replaces the build in one undoable edit.</small><details open><summary>Action trace</summary>'+trace+'</details>'+
 '<details><summary>Local lesson notes</summary>'+notes.map(([title,body])=>'<p><b>'+title+'</b><br>'+body+'</p>').join('')+'</details>'+optionalPanel()
}
mission.hooks.push((op)=>{
 if(op==='design')askB('hover 8 minutes');
 else if(op==='teach')askB('teach physics');
 else if(op==='agentUndo')$b('undoB').onclick();
 else return false;
 return true
});
function optionalPanel(){
 if(!window.location||!['localhost','127.0.0.1'].includes(window.location.hostname)||window.location.protocol!=='http:')return '';
 return '<details><summary>Optional Claude explanation</summary><p>When enabled on your local server, this sends the current diagnosis to Anthropic. Provider charges may apply.</p>'+btn('Send diagnosis','claude')+'<p>'+escText(externalNote)+'</p></details>'
}
mission.hooks.push(op=>{
 if(op!=='claude')return false;
 if(!optionalPanel())return true;
 const message=whyB();externalNote='Requesting explanation…';
 fetch('/explain',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})}).then(r=>r.json()).then(r=>{externalNote=r.text||'Claude disabled on this server.'}).catch(()=>externalNote='Local server unavailable.').finally(()=>{if(tab===4)refresh()});
 return true
});

// Deterministic synthetic telemetry. Targets never enter the input vectors.
const classes=['Nominal','M1 loss','Voltage sag'];
let mlResult=null;
function seedRandom(seed){
 let n=seed>>>0;
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
function dataset(seed){
 const rand=seedRandom(seed),rows=[];
 for(let flight=0;flight<90;flight++){
 const label=flight%3,test=Math.floor(flight/3)%5===0;
 const d=base(true);d.links=routes().map(([a,b])=>wire(a,b,true));
 swap(d,slots(2),Math.floor(rand()*2));swap(d,['B'],Math.floor(rand()*2));
 d.size.F[2]=.7+rand()*.45;
 const a=aircraft(d),sag=label===2?.09+rand()*.19:0;
 a.volts*=1-sag;a.max*=(1-sag)**(2/3);a.energy*=.65+.35*rand();
 const f=fresh(a,0,rand()*2-1),cmd={lift:0,x:0,y:0,yaw:0};
 for(let i=0;i<480;i++)stepFlight(f,cmd);
 if(label===1)f.loss=.45+rand()*.55;
 for(let j=0;j<6;j++){
 for(let i=0;i<12;i++)stepFlight(f,cmd);
 const noise=()=>rand()-.5;
 const x=[Math.abs(f.roll)+noise()*.13,f.w+noise()*.45,sag+noise()*.16,f.power+noise()*.06];
 const load=a.volts*a.amperes*f.power**3*(1-f.loss*.25);
 // Equivalent remaining time at this sample's constant electrical load.
 const y=60*f.wh/load;
 const z=[f.wh+noise()*.5,1/(load*(1+noise()*.08))];
 rows.push({flight,j,test,label,x,y,z});
 }
 }
 return rows
}
function train(seed=247){
 const rows=dataset(seed),tr=rows.filter(r=>!r.test),te=rows.filter(r=>r.test);
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const mu=tr[0].x.map((_,j)=>mean(tr.map(r=>r.x[j])));
 const sd=mu.map((m,j)=>Math.sqrt(mean(tr.map(r=>(r.x[j]-m)**2)))||1);
 const centers=classes.map((_,k)=>mu.map((m,j)=>mean(tr.filter(r=>r.label===k).map(r=>r.x[j]))));
 const counts=classes.map((_,k)=>tr.filter(r=>r.label===k).length);
 const majority=counts.indexOf(Math.max(...counts));
 const matrix=classes.map(()=>[0,0,0]);
 // OLS on a physically motivated feature, noisy Wh / noisy W.
 const ratio=r=>r.z[0]*r.z[1],mx=mean(tr.map(ratio)),my=mean(tr.map(r=>r.y));
 const slope=mean(tr.map(r=>(ratio(r)-mx)*(r.y-my)))/mean(tr.map(r=>(ratio(r)-mx)**2));
 for(const r of te){
 const dist=centers.map(v=>v.reduce((a,c,j)=>a+((r.x[j]-c)/sd[j])**2,0));
 r.pred=dist.indexOf(Math.min(...dist));matrix[r.label][r.pred]++;
 r.minutes=my+slope*(ratio(r)-mx);r.error=r.minutes-r.y;
 }
 return {seed,rows,matrix,te,acc:mean(te.map(r=>+(r.pred===r.label))),baseAcc:mean(te.map(r=>+(r.label===majority))),mae:mean(te.map(r=>Math.abs(r.error))),rmse:Math.sqrt(mean(te.map(r=>r.error**2))),baseMae:mean(te.map(r=>Math.abs(r.y-my))),slope,intercept:my-slope*mx}
}
function exportRows(m){
 return ['seed,flight,split,sample,fault,abs_roll,vertical_speed,sag_fraction,drive,wh_sensor,inverse_watts,target_minutes,predicted_class,predicted_minutes,error_minutes',...m.rows.map(r=>[m.seed,r.flight,r.test?'test':'train',r.j,classes[r.label],...r.x,...r.z,r.y,classes[r.pred]||'',r.minutes??'',r.error??''].join(','))].join('\n')
}
function saveObject(file,text,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function mlPanel(){
 if(!mlResult)mlResult=train();
 const m=mlResult,pct=v=>(v*100).toFixed(1)+'%',top=Math.max(...m.te.map(r=>Math.max(r.y,r.minutes))),worst=m.te.reduce((a,b)=>Math.abs(a.error)>Math.abs(b.error)?a:b);
 return '<h3>ML lab · simulator only</h3><small>90 flights × 6 readings · 72 train / 18 test · seed '+m.seed+'</small>'+
 rowB(btn('Retrain','train'),btn('Next seed','newSeed'),btn('CSV','csv'))+
 '<b>Nearest centroid · '+pct(m.acc)+'</b><p>Most frequent class baseline '+pct(m.baseAcc)+'</p>'+
 '<div class="bars">'+[m.acc,m.baseAcc].map(v=>'<i style="width:'+v*100+'%"></i>').join('')+'</div>'+
 '<small>Rows actual · columns predicted</small><table><tr><th></th><th>OK</th><th>M1</th><th>Sag</th></tr>'+m.matrix.map((v,i)=>'<tr><th>'+classes[i]+'</th>'+v.map((n,j)=>'<td class="'+(i===j?'diag':'')+'">'+n+'</td>').join('')+'</tr>').join('')+'</table>'+
 '<h3>Time at constant load</h3>MAE '+m.mae.toFixed(2)+' min · RMSE '+m.rmse.toFixed(2)+' min<p>Train mean baseline MAE '+m.baseMae.toFixed(2)+' min</p>'+
 '<svg role="img" aria-label="Predicted versus simulated remaining minutes" viewBox="0 0 300 145"><path stroke="#5a8097" fill="none" d="M14 8V132H286M14 132L286 8"/>'+m.te.map(r=>'<circle cx="'+(14+272*r.y/top)+'" cy="'+(132-124*r.minutes/top)+'" r="2.3" fill="#79e8ce" opacity=".65"/>').join('')+'</svg>'+
 '<small>Horizontal actual · vertical predicted · both 0–'+top.toFixed(1)+' min. Worst error '+Math.abs(worst.error).toFixed(2)+' min on flight '+worst.flight+'.</small>'+
 '<details><summary>Method and limits</summary><p>Standardized roll, vertical speed, voltage drop and drive. Every fifth group of three flights is held out. Linear fit to noisy Wh / watts. Target assumes unchanged instantaneous load until depletion, even during faults. This estimates energy use, not safe remaining flight. No real aircraft data.</p></details>'
}
titles.push('ML');panels.push(mlPanel);
mission.hooks.push(op=>{
 if(op==='train'||op==='newSeed'){mlResult=train(mlResult.seed+(op==='newSeed'?1:0));refresh()}
 else if(op==='csv')saveObject('AXIOM-seed-'+mlResult.seed+'.csv',exportRows(mlResult),'text/csv');
 else return false;return true
});

let story=null,filesOpen=false;
const frames=[
 [0,'Mount the six component families',()=>{$b('demo').onclick()}],
 [4,'Connect power, control and phases',()=>{handleB('tab:1');dispatch('wire');handleB('disconnect');handleB('channel:1')}],
 [7,'Connect ESC 1B to M1.B',()=>{connect('E.1B');connect('M1.B');$b('inner').querySelector?.('#iron')?.scrollIntoView({block:'center'})}],
 [9,'Heat the joint',()=>heating=true],
 [10.55,'Apply solder and let it cool',()=>{heating=false;handleB('solder')}],
 [14,'Verify thrust against weight',()=>handleB('tab:2')],
 [18,'Launch · altitude hold',()=>{mode=wind=0;handleB('tab:5');dispatch('fly')}],
 [27,'Motor 1 loses drive',()=>dispatch('motor')],
 [32,'JARVIS identifies the cause',()=>handleB('diagnose')],
 [38,'Tutor explains the roll moment',()=>askB('teach motor physics')],
 [43,'Replace the failed motor and verify',()=>askB('fix')],
 [48,'Relaunch · score the hover',()=>{handleB('tab:5');dispatch('fly')}],
 [56,'Review the measured hover score',()=>{}]
];
function startStory(){if(deck22)clearDeck22();if(circuit.code||circuit.active||circuit.due){hint('Leave the race before a demo');return}
 if(story){endStory();return}
 if(mission.inRoom){$b('hintB').textContent='Leave the room before running a private demo.';return}
 story={design:clone(S),history:stack,task:mode,wind,time:0,next:0,trace:mission.trace};
 mission.trace=[];stack=[];neutral();ground();$b('bench').classList.add('playing');tickStory(0)
}
function tickStory(dt){
 if(!story)return;
 story.time+=dt;
 while(story.next<frames.length&&story.time>=frames[story.next][0]){
 const [,label,act]=frames[story.next++];act();story.label=label;
 }
 $b('hintB').textContent=story.label;
 $b('story').textContent='Stop · '+Math.ceil(60-story.time);
 if(story.time>=60)endStory()
}
function endStory(){
 if(!story)return;
 const prior=story;story=null;stopHeat();ground();S=prior.design;stack=prior.history;mode=prior.task;wind=prior.wind;mission.trace=prior.trace;reply='';guided='';chosenLink=-1;selectedTerminal='';
 $b('story').textContent='▶ 60 s';$b('bench').classList.remove('playing');handleB('tab:0');$b('hintB').textContent='Demo closed · original design restored'
}
$b('story').onclick=startStory;
$b('saveB').onclick=()=>{
 if(filesOpen){refresh();return}
 neutral();filesOpen=true;$b('inner').scrollTop=0;
 $b('inner').innerHTML='<h3>Design files</h3>'+recoveryPanel()+rowB(btn('Save JSON','exportB'),btn('Open JSON','importB'),btn('Back','backB'))+'<p>Flight Lab v2 and Mission Control JSON are supported.</p><p>'+(lockedB?'Session only. Save a copy to keep changes.':'Local autosave · browser storage is tied to this page.')+'</p><small>All component values and flight readings are simulated.</small>'
};
mission.mountPanel.push(()=>filesOpen=false);
mission.hooks.push(op=>{
 if(op==='exportB')saveObject('AXIOM-design.json',JSON.stringify(S,null,2),'application/json');
 else if(op==='importB')$b('missionFile').click();
 else if(op==='backB')refresh();
 else return false;return true
});
$b('missionFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{if(file.size>16000000)throw Error();const incoming=JSON.parse(await file.text());dispatch('load',incoming.design??incoming)}
 catch{$b('hintB').textContent='Invalid file · current build kept'}
 finally{e.target.value=''}
};

const room={code:'',rev:-1,users:0,socket:null,status:'Private session',syncing:false,pending:false,dirty:false,backup:null,timer:null};
function roomPanel(){if(!mission.inRoom&&!web25())return offlineRoom25();
 return (mission.inRoom?'':btn('Fly together →','tab:9',true))+'<h3>Shared workbench</h3><div id="roomState" class="note">'+escText(room.status)+'</div>'+
 (mission.inRoom?rowB(btn('Leave room','leave')):rowB(btn('Create room','createRoom'),'<input id="joinCode" maxlength="8" placeholder="Room code" aria-label="Room code" style="width:100px">',btn('Join','joinRoom'))) +
 '<p>Run python server.py from the ZIP. Open http://127.0.0.1:8787 in two tabs. For trusted Wi-Fi use python server.py --lan and open the host IP on port 8787.</p><small>Members edit the same design. Flight controls and scores stay local. On conflict or reconnect the server copy wins. Leave to recover your private design. Room codes grant edit access.</small>';
}
titles.push('Room');panels.push(roomPanel);
function roomNote(text){
 room.status=text;const label=$b('roomState');if(label)label.textContent=text
}
function leaveRoom(msg='Private design restored'){
 mission.inRoom=false;clearTimeout(room.timer);const sock=room.socket;room.socket=null;sock?.close();
 if(room.backup){S=room.backup.s;stack=room.backup.stack;room.backup=null;ground();stopHeat();chosenLink=-1;selectedTerminal=''}
 room.code='';room.rev=-1;room.dirty=room.pending=false;roomNote(msg);refresh()
}
function flushRoom(){
 if(!room.dirty||room.pending||room.socket?.readyState!==1||room.rev<0)return;
 room.pending=true;room.dirty=false;
 room.socket.send(JSON.stringify({type:'commit',revision:room.rev,design:S}))
}
mission.mutations.push(()=>{
 if(!mission.inRoom||room.syncing)return;
 room.dirty=true;flushRoom()
});
function openRoom(code='',retry=false){
 if(!window.location||!['https:','http:'].includes(window.location.protocol)){roomNote('Open the Python server page on port 8787 to collaborate.');return}
 if(!retry&&mission.inRoom)return;
 if(!retry)room.backup={s:clone(S),stack};
 room.pending=room.dirty=false;mission.inRoom=true;room.rev=-1;
 roomNote('Connecting…');refresh();
 const sock=room.socket=new WebSocket(wsBase()+'/room');
 sock.onopen=()=>sock.send(JSON.stringify(code?{type:'join',room:code}:{type:'create',design:S}));
 sock.onmessage=event=>{
 if(sock!==room.socket)return;
 const m=JSON.parse(event.data);
 if(m.type==='denied'){leaveRoom('Room unavailable. Check the code.');return}
 if(!valid(m.design)||m.revision<room.rev)return;
 const previous=room.rev;
 room.code=m.room;room.users=m.members;room.rev=m.revision;
 if(m.type==='ack'){room.pending=false;flushRoom()}
 else if(m.type==='welcome'||m.type==='conflict'||m.revision>previous){
 room.syncing=true;room.dirty=false;room.pending=false;stopHeat();chosenLink=-1;selectedTerminal='';guided='';reply='';stack=[];S=clone(m.design);changed();room.syncing=false;refresh()
 }
 roomNote('Room '+room.code+' · '+room.users+' online · revision '+room.rev+(m.type==='conflict'?' · conflict, restored server copy':''))
 };
 sock.onclose=()=>{
 if(room.socket!==sock)return;
 if(!room.code){leaveRoom('Cannot reach the local room server.');return}
 room.rev=-1;roomNote('Reconnecting… local changes will be replaced.');
 room.timer=setTimeout(()=>openRoom(room.code,true),1000)
 }
}
mission.hooks.push(op=>{
 if(op==='createRoom')openRoom();
 else if(op==='joinRoom'){const code=$b('joinCode').value.trim().toUpperCase();if(/^[A-F0-9]{8}$/.test(code))openRoom(code);else roomNote('Use the eight-character code.')}
 else if(op==='leave')leaveRoom();
 else return false;
 return true
});

let onLanding=true;
function openStudio(play){
 onLanding=false;
 $b('bench').classList.remove('landing');
 dirty=true;
 if(play)startStory();else handleB('tab:0');
}
$b('watch').onclick=()=>openStudio(true);
$b('begin').onclick=()=>openStudio(false);
function releaseGuidance(){
 const panel=$b('inner'),demo=$b('demo'),hint=$b('hintB');
 if(!panel.querySelector)return;
 demo.classList.remove('lead');
 const empty=ids.filter(id=>!has(S,id)),fault=issues(S)[0],loose=S.links[chosenLink]&&!S.links[chosenLink].joint;
 const message=[
 empty.length?'Choose a variant to mount it, or snap the complete sample kit.':fit(S).length?'Review the fit warning below the variants.':'Assembly ready. Open Wire to connect the terminals.',
 empty.length?'Complete the missing mounts in Build first.':loose?'Hold the iron to 60–90%, release, then apply solder.':!S.links.length?'Auto-wire the kit, or select two terminals to make a lead.':fault?'Check the highlighted pad. Repair the first fault below.':'Wiring complete. Run the static test.',
 fault?'Clear the first fault before applying power.':'Move the throttle, then open Fly to launch.',
 'Choose a part and change its dimensions. Watch the clearance and mass.',
 'Ask why to locate a fault, or try a hover-duration request.',
 mission.flight?'Use the sticks to move. Fail M1 to try a diagnosis.':fault?'Resolve the fault before launch.':'Launch to hold 2 m automatically.',
 'Retrain on the same seed to check repeatability.',
 'Create a room on the local server or join with its code.'
 ][tab];
 const lead=[
 empty.length?'':fit(S).length?'next':'tab:1',
 loose?'solder':!S.links.length?'auto':fault?'fix':'tab:2',
 fault?'fix':'tab:5','',fault?'whyB':'design',
 S.failed?'diagnose':mission.flight?.status==='Flying'?'motor':'launch',
 'train',mission.inRoom?'leave':'createRoom'
 ][tab];
 if(!story){
 hint.textContent=message||'';
 if(tab===0&&empty.length)demo.classList.add('lead');
 else if(lead){
 const action=panel.querySelector('[data-act="'+lead+'"]')||$b('tabs').querySelector('[data-act="'+lead+'"]');
 if(action)action.classList.add('lead')
 }
 }
 if(tab===1&&loose&&!story)panel.querySelector('#iron')?.scrollIntoView({block:'nearest'});
}
mission.mountPanel.push(releaseGuidance);
