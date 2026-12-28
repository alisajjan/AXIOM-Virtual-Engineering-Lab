// Cutaway geometry in the same coordinate frame as the supplied GLB.
// Components are conceptual teaching models. Dimensions are visual proportions.
function systems27(asset){
 const buckets=new Map(),metal=[.41,.49,.54],brass=[.88,.55,.18],coil=[.8,.29,.075],dark=[.068,.094,.13],green=[.035,.33,.26],black=[.04,.05,.07];
 const colours=[[.82,.06,.055],[.09,.105,.13],[.14,.68,.62],[.19,.48,.84],[.87,.54,.11],[.68,.27,.7]];
 let group='';
 const normal=v=>{const r=Math.hypot(...v)||1;return v.map(y=>y/r)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const plus=(a,b,t=1)=>a.map((x,i)=>x+t*b[i]);
 function face(c,pts,norms){
  const key=group+';'+c;
  if(!buckets.has(key))buckets.set(key,{group,tone:c,p:[],indices:[]});
  const m=buckets.get(key),i=m.p.length/12;
  const N=norms?null:normal(cross(plus(pts[1],pts[0],-1),plus(pts[2],pts[0],-1)));
  pts.forEach((p,j)=>{const n=N||norms[j],tx=normal(cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0]));m.p.push(...p,...n,...tx,1,0,0)});
  m.indices.push(i,i+1,i+2);if(pts.length===4)m.indices.push(i,i+2,i+3)
 }
 function block(c,x,y,z,w,h,l,theta=0){
  const C=Math.cos(theta),S=Math.sin(theta),a=[];
  for(let j=0;j<8;j++){
   const u=(j&1?.5:-.5)*w,v=(j&4?.5:-.5)*l;
   a.push([x+C*u-S*v,y+(j&2?.5:-.5)*h,z+S*u+C*v])
  }
  for(const ids of [[2,6,7,3],[0,1,5,4],[1,3,7,5],[0,4,6,2],[4,5,7,6],[0,2,3,1]])face(c,ids.map(i=>a[i]))
 }
 function rod(c,a,b,r,n=8,cap=true){
  const D=normal(plus(b,a,-1)),U=normal(cross(D,Math.abs(D[1])>.9?[1,0,0]:[0,1,0])),V=cross(D,U);
  let prev=U;
  for(let j=1;j<=n;j++){
   const t=tau*j/n,u=plus(U.map(x=>x*Math.cos(t)),V,Math.sin(t));
   const p=plus(a,prev,r),q=plus(b,prev,r),s=plus(a,u,r),v=plus(b,u,r);
   face(c,[p,s,v,q],[prev,u,u,prev]);
   if(cap){face(c,[a,s,p],[D.map(x=>-x),D.map(x=>-x),D.map(x=>-x)]);face(c,[b,q,v],[D,D,D])}
   prev=u
  }
 }
 const line=(color,points,r)=>points.slice(1).forEach((b,i)=>rod(color,points[i],b,r,7,false));
 group='tray';
 block(dark,0,-.59,.06,1.78,.1,2.16);block(metal,0,-.53,.06,1.7,.06,2.1);
 for(const side of [-1,1])block(dark,.85*side,-.43,.06,.08,.22,2.15);
 for(let j=0;j<6;j++){
  group='cells'+j;
  for(let k=0;k<3;k++){
   const x=(j-2.5)*.264,z=(k-1)*.66+.05;
   block([.11,.24,.32],x,-.34,z,.236,.34,.61);
   block([.15,.42,.49],x,-.16,z,.224,.023,.59);
   for(const dz of [-.19,.19])rod(dz>0?brass:metal,[x,-.155,z+dz],[x,-.11,z+dz],.047,10)
  }
  block(coil,(j-2.5)*.264,-.103,.05,.066,.028,1.76)
 }
 group='pcb';
 block(green,0,.1,-1.43,1.81,.095,1.02);
 block(dark,0,.215,-1.41,.48,.15,.49);
 for(let a=0;a<10;a++)for(const s of [-1,1]){
  block(brass,.33*s,.167,-1.606+a*.043,.21,.032,.017);
  block(brass,(a-4.5)*.042,.165,-1.407+.32*s,.019,.028,.205)
 }
 for(const s of [-1,1])for(let j=0;j<4;j++){
  block(dark,.635*s,.18,-1.73+j*.175,.235,.08,.118);
  block(metal,.636*s,.223,-1.73+j*.175,.185,.018,.04)
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.3;
  block(brass,x,.192,-.98,.19,.111,.14);
  if(i<2)block(colours[i],(i-.5)*.65,-.06,-.86,.21,.12,.2)
 }
 for(let j=0;j<6;j++)for(let k=0;k<6;k++){
  group='lead'+j+'-'+k;
  const start=j<2?[(j-.5)*.65,0,-.86]:[(j-2.5)*.3,.25,-.98];
  const end=k<2?[(k-2.5)*.3,.25,-.98]:[hubs26[k-2][0],k<4?-.26:.88,hubs26[k-2][1]];
  const mid=[start[0],.43+j*.046,start[2]+.14];
  const via=[end[0]*.55,.47+j*.043,end[2]*.62];
  line(colours[j],[start,mid,via,end],j<2?.044:.033);
  rod(brass,end,plus(end,via.map((x,i)=>x-end[i]),.09),.049,8);
 }
 group='motor';
 function disk(c,y,r,h,n=40){rod(c,[0,y,0],[0,y+h,0],r,n)}
 disk(dark,-.42,1.06,.11);disk(metal,-.31,.97,.055);disk(dark,-.255,.54,.54);disk(metal,.285,.5,.055);
 disk(brass,.34,.35,.036);disk(dark,.376,.26,.015);disk(metal,.39,.138,.38);
 for(let j=0;j<12;j++){
  const a=j*tau/12,C=Math.cos(a),S=Math.sin(a);
  block(metal,.735*C,0,.735*S,.54,.36,.21,a);
  block(dark,.985*C,0,.985*S,.065,.53,.35,a);
  for(let l=0;l<8;l++){
   const r=.526+l*.055,points=[];
   for(let m=0;m<=16;m++){
    const b=tau*m/16,h=.246*Math.sign(Math.cos(b))*Math.abs(Math.cos(b))**.63,u=.151*Math.sign(Math.sin(b))*Math.abs(Math.sin(b))**.63;
    points.push([r*C-u*S,h,r*S+u*C])
   }
   line(l%2?coil:[.94,.42,.115],points,.026)
  }
  diskBolt(j);
  function diskBolt(j){if(j%2===0)rod(metal,[.421*C,.336,.421*S],[.421*C,.39,.421*S],.042,6)}
 }
 for(let i=0;i<3;i++)line([colours[0],colours[2],colours[4]][i],[[.24*i-.24,-.36,-.92],[.29*i-.29,-.4,-1.41],[.5*i-.36,-.14,-1.65]],.061);
 for(const {group,tone,p,indices} of buckets.values())asset.meshes.push({id:asset.meshes.length,group,tone,vertices:new Float32Array(p),indices:new Uint32Array(indices),centre:[0,0,0],pivot:[0,0,0],spin:0,hidden26:true});
 return asset
}
function layout27(asset,pose){
 const t=lab27,d=t.d,f=taxi26.f,v=f?'':t.view,mode=taxi26.part;
 pose.inspect26+='/'+v+'/'+t.revision+'/'+(f?.fault||'');
 if(v==='motor'||v==='battery'||v==='wires'){
  pose.scale=pose.size/(v==='motor'?3.12:v==='battery'?3.26:10.5);
  pose.cy+=v==='motor'?-pose.scale*.09:v==='battery'?-.27*pose.scale:0
 }
 if(!v&&[0,3,5].includes(mode)||v==='fit')pose.tint=[[.71,.77,.82],[.17,.48,.67],[.91,.39,.165]][d.skin];
 for(const m of asset.meshes){
  const k=m.id,g=m.group;
  if(g){
   m.hidden26=true;
   if(v==='motor')m.hidden26=g!=='motor';
   if((v==='battery'||v==='wires'||v==='fit'&&(!fitted27(1)||!fitted27(0)))&&fitted27(4)){
    if(g==='tray')m.hidden26=false;
    if(g.startsWith('cells'))m.hidden26=Number(g.slice(-1))>=4+d.pack
   }
   if(v==='wires'||v==='fit'&&!fitted27(1)){
    if(g==='pcb')m.hidden26=!fitted27(5);
    if(g.startsWith('lead'))m.hidden26=d.patch[+g[4]]!==+g[6]
   }
   continue
  }
  const bucket=k>=45?6+Math.floor((k-45)/5):k>=35&&k<=42?2:k===30||k===31?3:(k>=5&&k<=13)||k===33||k===34?1:0;
  if(!fitted27(bucket)||['battery','motor'].includes(v)||v==='wires'&&k<45)m.hidden26=true;
  if(v==='fit'&&!fitted27(1)&&[1,2,4].includes(k))m.hidden26=true;
  if(m.spin){
   if(f?.fault==='motor'&&bucket===6)m.spin=0;
  }else if(k>=45&&k<65&&(k-45)%5>=3&&!f?.fault)m.spin=(k-45)%5===3?1:-1
 }
}
