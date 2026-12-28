// Perspective apron, two landing pads and a marked taxiway over Silver Ridge.
// Clip each surface against the near plane, including during turns in FPV.
function airfield26(f,pose){
 const canvas=$b('terrain'),g=canvas.getContext('2d');
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const front=taxi26.view===1,F=Math.min(W*.95,H*1.19),h=H*(front?.43:.33);
 const dist=front?0:F/pose.scale;
 const alt=f.z+(front?1.75:1.38+(pose.cy-h)/pose.scale);
 const s=Math.sin(f.heading),c=Math.cos(f.heading),X=f.x-s*dist,Y=f.y+c*dist;
 const camera=(x,y,z)=>[(x-X)*c+(y-Y)*s,alt-z,(x-X)*s-(y-Y)*c];
 function project(x,y,z){
  const [a,b,d]=camera(x,y,z);if(d<.38)return;
  return [W/2+F*a/d,h+F*b/d,F/d,d]
 }
 if(!atlas23)atlas23=landscape23();
 const trees=[];
 atlas23(g,F,h,X,Y,alt,f,(x,y,z)=>y<4&&y>-57&&Math.abs(x)<48?null:project(x,y,z),trees);
 function poly(color,pts,z=0){
  const view=pts.map(([x,y])=>camera(x,y,z)),out=[];
  let A=view[view.length-1];
  for(const B of view){
   if((A[2]<.38)!==(B[2]<.38)){
    const q=(.38-A[2])/(B[2]-A[2]);
    out.push([A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q,.38])
   }
   if(B[2]>=.38)out.push(B);
   A=B
  }
  if(out.length<3)return;
  g.beginPath();for(const [a,b,d] of out)g.lineTo(W/2+F*a/d,h+F*b/d);
  g.closePath();g.fillStyle=color;g.fill()
 }
 const rect=(col,x,y,w,l)=>poly(col,[[x,y],[x+w,y],[x+w,y+l],[x,y+l]]);
 const ring=(col,x,y,r,n=56)=>poly(col,Array.from({length:n},(_,j)=>[x+r*Math.cos(tau*j/n),y+r*Math.sin(tau*j/n)]));
 function lamp(x,y,color){
  const p=project(x,y,.07);if(!p||p[1]>H+10)return;
  const [a,b,k]=p,r=clamp(.075*k,.9,5);
  g.fillStyle=color+'42';g.beginPath();g.arc(a,b,r*2.7,0,tau);g.fill();
  g.fillStyle=color;g.beginPath();g.arc(a,b,r,0,tau);g.fill()
 }
 rect('#818c87',-5.4,-36,10.8,36);rect('#39474b',-5.05,-36,10.1,36);
 for(let i=0;i<12;i++)rect('#29363d',-5,-3*i,10,.04);
 for(const sign of [-1,1]){
  rect('#f7e8c3',sign*4.75,-36,.08,36);
  for(let y=-7;y>=-29;y-=2)lamp(sign*5.16,y,'#84e6ff')
 }
 for(let i=-8;i>=-28;i-=2.5)rect('#ffd687',-.075,i,.15,1.22);
 district27(g,project,trees,rect,poly,lamp,X,Y);
 for(const [i,[x,y]] of stations26.entries()){
  const col=f.to===i?'#86ffdf':'#ffce78';
  for(const [r,color] of [[7.12,'#263133'],[6.85,'#7b8988'],[6.57,'#34444a'],[6.12,col],[5.99,'#34444a'],[4.14,'#d5e1dc'],[4.02,'#415156']])ring(color,x,y,r);
  for(let j=0;j<24;j++)lamp(x+Math.cos(tau*j/24)*6.75,y+Math.sin(tau*j/24)*6.75,col);
  for(const side of [-1,1])rect('#d7e3de',x+side*1.22-.34,y-2.15,.68,4.3);
  rect('#d7e3de',x-1,y-.3,2,.6)
 }
 if(!front)for(let i=0;i<5;i++)ring('rgba(5,13,17,'+(.13/(1+.24*f.z))+')',f.x,f.y,4.5-i*.47);
 for(const [,render] of trees.sort((a,b)=>b[0]-a[0]))render();
 drawRace27(g,project,f);
 const [px,py,station]=stations26[f.to],pin=project(px,py,0);
 if(pin&&pin[0]>40&&pin[0]<W-40&&pin[1]>64&&pin[1]<H*.85&&distance26(f)>7){
  const [a,b]=pin;
  g.fillStyle='#102129ea';g.fillRect(a-39,b-39,78,21);
  g.fillStyle='#97ffde';g.textAlign='center';g.font='bold 11px system-ui';g.fillText(station.toUpperCase(),a,b-24);
  g.beginPath();g.moveTo(a,b-3);g.lineTo(a-6,b-15);g.lineTo(a+6,b-15);g.fill()
 }
}
function hudTaxi26(f){
 ctx.save();
 const d=distance26(f),width=Math.min(159,W*.48-6);
 function card(x,a,b){
  ctx.fillStyle='#091b27db';ctx.fillRect(x,8,width,45);
  ctx.fillStyle='#94ffe0';ctx.textAlign='left';ctx.font='bold 10px system-ui';ctx.fillText(a,x+9,24,width-17);
  ctx.fillStyle='#f2fbff';ctx.font='bold 13px system-ui';ctx.fillText(b,x+9,43,width-17)
 }
 card(8,(taxi26.paused?'PAUSED':f.finished?'PARKED':f.auto?'AUTO':f.phase.toUpperCase())+'  /  SIM',f.z.toFixed(1)+' m   '+(Math.hypot(f.u,f.v)*3.6).toFixed(1)+' km/h');
 card(W-8-width,stations26[f.to][2].toUpperCase()+'  /  '+(taxi26.view?'FPV':'CHASE'),(d<4?'Over pad':direction26(f))+' · '+d.toFixed(1)+' m');
 ctx.restore()
}
