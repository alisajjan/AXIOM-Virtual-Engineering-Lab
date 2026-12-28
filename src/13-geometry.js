// Shared local mesh templates. Arguments are in the same mm coordinates as Pilot.
const studio={isolate:false,arms:false,apart:false,spin:false,cut:false,tools:false};
const alloy=[0x34414e,0xa79484,0x96a5b2,0xdddccf],gold=0xd19b4a,graphite=0x17212b;
function chamfer(x,y,w,l,r,z,h,color){
 const a=w/2,b=l/2;
 solid([[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]].map(([u,v])=>[x+u,y+v]),z,h,color)
}
function screw(x,y,z,r=1.8){
 cyl(x,y,z,r,.65,0xaabac5,12);cyl(x,y,z+.65,r*.59,.08,0x17212b,6)
}
function carbonArm(a,L,w,h,t,accent,detail){
 const c=Math.cos(a),s=Math.sin(a),tip=t.arm===0?.63:t.arm===2?1.12:.91,skin=alloy[t.finish];
 const xy=(x,y)=>[c*x-s*y,s*x+c*y];
 solid([xy(0,-w*.52),xy(L,-w*.5*tip),xy(L,w*.5*tip),xy(0,w*.52)],0,h,skin);
 box(c*L*.5,s*L*.5,-.35,L,w*.59,.36,graphite,a);
 if(!t.finish&&detail){
  const rows=studio.isolate?36:18;
  for(let i=0;i<rows;i++)for(let j=-2;j<=2;j++){
   const x=L*(i+.5)/rows,b=w*.185*(1+(tip-1)*x/L);
   const u=(i+j+8)%4;
   const p=[[x-L*.5/rows,j*b-b*.5],[x+L*.5/rows,j*b-b*.5],[x+L*.5/rows,j*b+b*.5],[x-L*.5/rows,j*b+b*.5]];
   face(p.map(([x,y])=>local(...xy(x,y),h+.012)),[0x1e2934,0x24333f,0x48535e,0x3d4955][u])
  }
 }
 for(const side of [-1,1]){
  const mid=xy(.68*L,side*w*.29*tip);
  box(...mid,h+.08,L*.32,.8,.2,accent,a);
  if(t.arm===2)box(...xy(.52*L,side*w*.34),h+.05,L*.6,w*.12,.9,skin,a)
 }
 const hub=xy(L,0);
 cyl(...hub,0,w*.71,5.8,skin,22);
 cyl(...hub,5.8,w*.53,.35,graphite,20);
 if(detail)for(let j=0;j<4;j++){
  const q=xy(L+w*.39*Math.cos(j*tau/4),w*.39*Math.sin(j*tau/4));
  screw(...q,6.15,1.45);cyl(...q,-.6,1.7,.6,metal,8)
 }
}
function frameMesh(v,index,accent,t,apart,detail,soloArm){
 const d=v[2],w=v[3]*armProfiles[t.arm][1],h=v[4],b=53+index*6;
 if(soloArm){
  carbonArm(0,d/2,w,h,t,accent,true);
  if(apart)for(const x of [d*.08,d*.45]){screw(x,0,h+7,2);cyl(x,0,-9,2,4,metal,16)}
  return
 }
 for(let i=0;i<4;i++)carbonArm(Math.PI/4+i*tau/4,d/2,w,h,t,accent,detail);
 const dz=apart?17:0;
 chamfer(0,0,b,68,8,-2-dz,2.1,alloy[t.finish]);
 chamfer(0,0,b,68,8,h+dz,1.4,alloy[t.finish]);
 for(let s of [-1,1])for(let j of [-1,1]){
  cyl(s*21,j*27,0,2.5,h+dz,0x637789,10);screw(s*21,j*27,h+dz+1.4,2.3);
  cyl(s*21,j*27,-3-dz,2.8,1.1,graphite,12)
 }
 for(let s of [-1,1]){
  for(let i=-3;i<=3;i++)box(s*(b/2-5),i*5,h+1.41+dz,5,2,.08,graphite,s*.38);
  box(s*14,-31,h+1.45+dz,10,1.6,.2,accent);
  box(s*14,31,h+1.45+dz,10,1.6,.2,0xe66339)
 }
}
function bladeMesh(v,n,t,accent,apart,detail){
 const r=v[2]/2,number=v[3],sense=handName(S,n)==='CW'?1:-1,steps=detail?22:8;
 const shape=t.shape,shift=apart?9:0;
 for(let i=0;i<number;i++){
  const a=turn[n]+i*tau/number,c=Math.cos(a),s=Math.sin(a);
  let prev;
  for(let j=0;j<=steps;j++){
   const u=j/steps,dist=4+(r-4)*u;
   const width=r*(.12+.108*Math.sin(u*2.7))*(shape===2?1.23:1)*Math.sqrt(Math.max(.002,1-u**(shape===1?3:8)));
   const sweep=shape===1?u*u*r*.23:shape===2?-.035*u*r:.09*u*u*r;
   const twist=t.pitch?Math.atan(t.pitch/(tau*dist)):.68-.49*u;
   const q=[[0,0],[.12,.065],[.36,.09],[.74,.047],[1,0],[.72,-.024],[.23,-.039]].map(([x,z])=>{
    const chord=(x-.48)*width,y=sense*(sweep+chord*Math.cos(twist));
    return local(c*dist-s*y,s*dist+c*y,2.8+z*width-chord*Math.sin(twist)+.036*dist)
   });
   if(prev)for(let k=0;k<7;k++){
    const l=(k+1)%7;
    face([prev[k],prev[l],q[l],q[k]],j>=steps-1||detail&&j===steps-4?accent:[0x8297a7,0x536575,0x425363,0x31404f,0x2d3845,0x374957,0x596b7b][k])
   }
   prev=q
  }
 }
 cyl(0,0,0,7,4.8,graphite,24);cyl(0,0,4.8+shift,5,.8,metal,18);
 cyl(0,0,5.6+shift,3.8,2.3,0x768292,6);cyl(0,0,7.9+shift,1.8,.35,dark,14)
}
function packMesh(v,index,accent,apart,detail){
 const d=v[2],l=76+index*7,h=d*.63;
 const count=4; // Illustrative layers, not a claim about cell count.
 for(let j=0;j<count;j++){
  const z=-h+j*h/count+(apart?(j-1.5)*6:0);
  chamfer(0,0,d-.7,l-2,3,z,h/count-.32,0xaeb5bf);
  box(0,l/2-1,z+.4,d-6,.8,h/count-1,graphite);
  if(apart)for(const s of [-1,1])box(s*7,-l/2,z,6,6,.6,s===-1?copper:metal)
 }
 if(!apart){
  chamfer(0,0,d,l-5,3,-h-.18,h+.36,0x303943);
  for(let i of [-1,1]){
   chamfer(0,i*l*.295,d+1.6,10,1.4,-h-.9,h+1.8,0x111a21);
   if(detail)for(let j=-3;j<=3;j++)box(d*.5+.86,i*l*.295+j,-h,.1,.4,h,0x455262)
  }
  for(let s of [-1,1]){
   box(s*(d*.5+.08),0,-h*.72,.22,l*.39,h*.38,graphite);
   for(let i=0;i<3;i++)box(s*(d*.5+.26),-10+i*4,-h*.65,.2,2.3,h*.24,accent)
  }
  box(0,0,-h-.48,d-5,23,.28,0xd9decf);
  for(let i=0;i<10;i++)box(i*1.9-9,0,-h-.62,i%3?.65:1.3,12,.15,graphite)
 }
 for(const s of [-1,1]){
  box(9*s,l*.5,-7,5,4,5,graphite);
  box(9*s,l*.5+1,-6,3.1,3,3.1,s<0?0xee4e37:0x424850);
  cyl(s*9,l*.5,-3.1,1.45,.3,gold,10)
 }
}
function pcbMesh(v,k,index,accent,apart,detail){
 const d=v[2],fc=k===5,offset=apart?9:0;
 chamfer(0,0,d,d,2,0,1.7,fc?0x105058:0x15413c);
 const chip=(x,y,w,l,z,angle=0)=>{
  box(x,y,z,w,l,1.25,0x18212a,angle);
  box(x,y,z+1.26,w*.77,l*.7,.06,0x26323c,angle)
 };
 for(const i of [-1,1])for(const j of [-1,1]){
  const a=i*(d*.5-3),b=j*(d*.5-3);
  cyl(a,b,1.7,2.45,.23,gold,16);cyl(a,b,1.94,1.6,.05,dark,16);
  cyl(a,b,-.42,2.3,.43,gold,14);cyl(a,b,-.5,1.3,.1,dark,14);
  if(apart)screw(a,b,15);
  if(!fc)for(let l=0;l<3;l++){
   const x=i*d*.267,y=j*d*.255+(l-1)*d*.132;
   chip(x,y,.21*d,d*.106,2+offset);
   if(detail)for(let q=-1;q<=1;q++)box(x+i*d*.11,y+q*.95,1.75,.09*d,.48,.33,metal)
  }
  if(fc)chip(i*d*.28,j*d*.26,d*.143,d*.12,1.8+offset*.56);
  if(detail)for(let n=0;n<6;n++){
   const x=i*(.055+n*.043)*d;
   box(x,j*d*.32,1.73,.26,d*.18,.08,0x4c8976);
   box(x,j*d*.4,1.86,1.05,1.8,.57,metal);
   box(x,j*d*.4,2.44,.86,1.2,.24,n%3?0x8f6849:dark);
   box(x,j*.21*d,-.14,.38,d*.33,.14,0x3e7867)
  }
 }
 for(const side of [-1,1])for(let i=-4;i<=4;i++){
  box(side*(d/2-1.2),i*d*.08,1.71,2.36,d*.055,.51,gold);
  box(side*(d/2-1.2),i*d*.08,-.15,2.36,d*.055,.15,gold)
 }
 const w=d*(fc?.31:.195);
 if(detail)for(let j=-4;j<=4;j++)for(let s of [-1,1]){
  box(w*.56*s,j*w*.094,1.97+offset,1.4,.33,.33,metal);
  box(j*w*.094,w*.56*s,1.97+offset,.33,1.4,.33,metal)
 }
 chip(0,0,w,w,2+offset);
 cyl(-w*.31,-w*.3,3.33+offset,.39,.09,metal,8);
 box(0,0,3.34+offset,w*.46,.36,.07,metal);
 if(fc){
  box(0,-d*.44,1.7,d*.35,d*.17,2.8,0xc2cbd1);box(0,-d*.49,2.2,d*.27,d*.08,1.7,dark);
  box(0,d*.43,1.7,d*.33,d*.15,3,0xe0ddca);
  for(let i=-2;i<=2;i++)box(i*1.48,d*.44,4.7,.62,2,.12,gold)
 }
 box(-d*.28,0,2,1.62,2.62,.83,accent);
 if(detail)for(let s of [-1,1])chip(s*d*.15,0,2,3,-1.27)
}
function drawTemplate(id,k,v,variant,accent,apart=false,detail=true,soloArm=false,sample=S){
 const t=trimOf(sample);
 if(k===0)frameMesh(v,variant,accent,t,apart,detail,soloArm);
 if(k===1)motorDetail(v[2]/2,v[3],accent,true);
 if(k===2)bladeMesh(v,+id[1]-1,t,accent,apart,detail);
 if(k===4)packMesh(v,variant,accent,apart,detail);
 if(k===3||k===5)pcbMesh(v,k,variant,accent,apart,detail)
}
function drawIsolated(sample=S){
 const id=selectedB,k=kind(id),v=row(sample,id),i=sample.parts[id],a=studio.apart;
 const d=v[2],s=sample.size[id],arm=studio.arms&&k===0;
 const bounds=[arm?d*.55:d+v[3]*2,d*1.12,d*1.12,d*1.46,Math.hypot(d,82+i*7),d*1.46];
 const depth=[a?48:10,v[3]*(a?2.04:1)+4,a?18:9,a?17:6,d*.63+(a?20:0),a?17:6];
 const diameter=bounds[k]*Math.max(s[0],s[1]),height=depth[k]*s[2];
 mag=Math.min(.84*W/diameter,.82*H/Math.hypot(diameter,height))*zoom;
 origin=[arm?-d*s[0]/4:0,0,(k===4?d*.315:-depth[k]/2)*s[2]];
 scaleB=s;owner=id;
 const prior=section.view;
 section.view=a?'apart':studio.cut?'core':'shell';
 drawTemplate(id,k,v,i,pilot.color??[0x80bbff,mint,0xff9c44][i],a,true,arm,sample);
 section.view=prior;flush()
}
