// Motor section uses the fitted part envelope, never an extra physics part.
const section={id:'',view:'core',scale:1};
function inspecting(){return tab===8&&!!section.id&&has(S,section.id)&&!story}
function sectionPanel(){
 const id=section.id,v=row(S,id),dims=S.size[id],name=v[0];
 const desc={
 core:'Copper turns wrap the stator teeth. The controller switches current between phases to create a rotating magnetic field.',
 apart:'The upper bell carries magnets and rotates with the shaft. The wound stator stays fixed to the arm. The gap is exaggerated here.',
 shell:'The ventilated bell surrounds the stationary windings. Torque turns the shaft and the attached propeller.'
 };
 return '<h3>'+id+' · '+name+'</h3>'+rowB(...slots(1).filter(i=>has(S,i)).map(i=>btn(i,'inspect:'+i,i===id)))+
 rowB(btn('Stator','section:core',section.view==='core'),btn('Exploded','section:apart',section.view==='apart'),btn('Assembled','section:shell',section.view==='shell'))+
 rowB(btn('−','sectionZoom:out'),btn('Fit','sectionZoom:fit'),btn('+','sectionZoom:in'),btn('Full drone','closeSection'))+
 '<p>'+desc[section.view]+'</p><div class="note">'+[v[2]*dims[0],v[2]*dims[1],v[3]*dims[2]].map(x=>x.toFixed(1)).join(' × ')+' mm · '+mass(S,id).toFixed(1)+' g'+(S.failed===id?' · DRIVE FAULT':'')+'</div><small>Sample motor envelope. Internal layout is illustrative. Drag to orbit.</small>'
}
function sectionReset(){section.scale=1;homeB();zoom=1;target=[0,0,0];pitch=section.view==='apart'?.42:.65;dirty=true}
hook({
 inspect:id=>{if(!slots(1).includes(id)||!has(S,id))return;section.id=id;sectionReset();$b('inner').scrollTop=0;refresh()},
 section:v=>{section.view=v;sectionReset();refresh()},
 sectionZoom:v=>{if(v==='fit')sectionReset();else section.scale=clamp(section.scale*(v==='in'?1.23:1/1.23),.6,2.5);dirty=true},
 closeSection:()=>{section.id='';homeB();refresh()}
});
mission.depart.push(t=>{if(t===8)section.id=''});
mission.mountPanel.push(()=>{if(inspecting())hint(section.id+' · Drag to orbit · illustrative section')});
function rim(rad,inner,z,h,col,n=40,arc=tau,start=0){
 const pt=(r,a,b)=>local(r*Math.cos(a),r*Math.sin(a),b);
 for(let i=0;i<n;i++){
  const a=start+i*arc/n,b=start+(i+1)*arc/n;
  const q=[pt(rad,a,z),pt(rad,b,z),pt(inner,b,z),pt(inner,a,z)];
  const t=q.map(v=>[v[0],v[1],v[2]+scaleB[2]*h]);
  face(q,col);face(t,col);
  for(let j=0;j<4;j++){
   if(j===1&&i!==n-1||j===3&&i!==0)continue;
   let k=(j+1)%4;face([q[j],q[k],t[k],t[j]],col)
  }
 }
}
function windings(r,h,a,detail){
 const c=Math.cos(a),s=Math.sin(a),n=detail?7:3,steps=detail?16:8;
 // Rounded rectangular loops along the radial tooth, with a continuous helical pitch.
 const power=x=>Math.sign(x)*Math.sqrt(Math.abs(x));
 let prev;
 for(let i=0;i<=steps*n;i++){
  const t=i*tau/steps,u=power(Math.cos(t)),v=power(Math.sin(t)),off=r*(.38+.34*i/(n*steps));
  const q=[];
  for(let j=0;j<(detail?6:3);j++){
   const p=j*tau/(detail?6:3),w=r*.17/n,x=off+w*Math.sin(p),y=(off*.215+w*Math.cos(p))*u,z=h*.495+(h*.227+w*Math.cos(p))*v;
   q.push(local(x*c-y*s,x*s+y*c,z))
  }
  if(prev)for(let j=0;j<q.length;j++){const k=(j+1)%q.length;face([prev[j],prev[k],q[k],q[j]],j===1?0xffab60:0xe47732)}
  prev=q
 }
}
function motorDetail(r,h,accent,detail){
 const z=detail&&section.view==='apart'?h*1.04:0,N=detail?48:16;
 const steel=0xa4b9c8,gun=0x344455;
 cyl(0,0,0,r*.96,h*.1,gun,N);cyl(0,0,h*.1,r*.89,h*.045,steel,N);
 cyl(0,0,h*.145,r*.79,h*.055,0x17212c,N);
 cyl(0,0,h*.2,r*.36,h*.55,gun,N);
 for(let i=0;i<12;i++){
  const a=i*tau/12,post=(x,y,w,d,b,col)=>box(x*r*Math.cos(a),x*r*Math.sin(a),y*h,w*r,d*r,b*h,col,a);
  post(.54,.32,.5,.12,.35,0x42515c);
  if(detail)windings(r,h,a,true);
  else post(.55,.22,.4,.21,.53,0xf28439);
  post(.78,.3,.085,.32,.39,gun);
  if(detail)for(let k=0;k<5;k++)post(.78,.32+.078*k,.09,.32,.02,0x788998);
 }
 cyl(0,0,h*.735,r*.34,h*.05,steel,N);cyl(0,0,h*.785,r*.255,h*.017,dark,N);
 cyl(0,0,h*.8,r*.16,h*.025,steel,N);
 if(detail&&section.view==='core')return;
 if(detail){
  rim(r,r*.93,z+h*.2,h*.55,gun,N);
  for(let i=0;i<14;i++)rim(r*.93,r*.86,z+h*.27,h*.42,i%2?steel:0x758593,3,tau/15,i*tau/14);
 }
 rim(r,r*.84,z+h*.75,h*.19,gun,N);
 rim(r*1.002,r*.95,z+h*.795,h*.053,accent,N);
 rim(r*.985,r*.855,z+h*.94,h*.038,steel,N);
 for(let i=0;i<6;i++){
  const a=i*tau/6,c=Math.cos(a),s=Math.sin(a);
  box(c*r*.61,s*r*.61,z+h*.85,r*.61,r*.14,h*.13,gun,a+.17);
  if(detail){cyl(c*r*.918,s*r*.918,z+h*.977,r*.05,h*.012,dark,10);cyl(c*r*.918,s*r*.918,z+h*.989,r*.027,h*.005,metal,6)}
 }
 cyl(0,0,z+h*.84,r*.42,h*.16,gun,N);cyl(0,0,z+h,r*.31,.6,accent,N);
 cyl(0,0,z+h+.6,r*.24,.55,steel,N);cyl(0,0,z+h+1.15,r*.16,1.85,0x677783,12);
 if(detail&&z)cyl(0,0,z+h*.03,r*.112,h*.82,steel,18)
}
function renderSection(){
 const id=section.id,v=row(S,id),s=S.size[id],height=v[3]*(section.view==='apart'?2.04:1)+3;
 const diameter=v[2]*Math.max(s[0],s[1]),spanZ=height*s[2];
 mag=Math.min(W*.82/diameter,H*.8/Math.hypot(diameter,spanZ))*section.scale*zoom;
 origin=[0,0,-spanZ*.5];scaleB=s;owner=id;
 motorDetail(v[2]/2,v[3],pilot.color??[0x82b4ef,mint,0xffa451][S.parts[id]],true);
 flush()
}
function weaveArm(a,L,width,z,accent){
 const c=Math.cos(a),s=Math.sin(a);
 for(let i=0;i<24;i++)for(let j=0;j<5;j++){
  const x=L*(.22+1.64*(i+.5)/24),y=width*(j-2)/5;
  box(c*x-s*y,s*x+c*y,z+.02,L*.067,width*.198,.04,j===2?accent:(i+j)%4<2?0x273749:0x415061,a)
 }
}
function boardDetail(d){
 for(let i=-3;i<=3;i++)for(let side of [-1,1]){
  const x=i*d*.065,y=side*d*.32;
  box(x,y,2.04,.41,d*.18,.07,0xc18c45);
  box(x,side*d*.235,2.12,1.12,2.5,.45,metal);
  box(x,side*d*.235,2.57,.88,1.32,.3,0x382e26)
 }
 box(0,d*.45,2,d*.44,d*.13,3.1,0xd5d4c8);
 box(0,d*.47,5.1,d*.38,d*.082,.1,dark);
 for(let i=-2;i<=2;i++)box(i*d*.073,d*.47,5.2,.75,d*.068,.25,0xffc675)
}
function leadRadius(i,detail){return !detail?1.1:i===0||i===14?.69:i===1||i===13?1.36:1.1}
