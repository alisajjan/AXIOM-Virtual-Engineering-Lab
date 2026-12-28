// Perspective terrain shares east/south/up coordinates with the flight log.
function valley22(r){
 const canvas=$b('terrain'),g=canvas.getContext('2d'),f=r.flight;
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const fpv=pilot.cam===1,c=Math.cos(f.heading),s=Math.sin(f.heading);
 const speed=Math.hypot(f.u,f.v),focal=Math.min(W*.86,H*1.16)*(fpv?.8:1)/(1+Math.min(.13,speed*.014));
 const horizon=(fpv?.49:.385)*H,dist=fpv?0:focal*1.72/H;
 const height=Math.max(.1,f.z+dist*H*.32/focal),eyeX=f.x-s*dist,eyeY=f.y+c*dist;
 const objects=[];
 function project22(x,y,z){
  x-=eyeX;y-=eyeY;
  const depth=s*x-c*y;
  if(depth<.35)return null;
  const k=focal/depth;
  return [W/2+k*(c*x+s*y),horizon+(height-z)*k,k,depth]
 }
 if(!document.createElement)return;
 if(!atlas23)atlas23=landscape23();
 atlas23(g,focal,horizon,eyeX,eyeY,height,f,project22,objects);
 function shadow(x,y,radius,density){
  const p=project22(x,y,0);if(!p||p[1]>H*1.8)return;
  const [u,v,k]=p;
  g.save();g.translate(u,v);g.scale(k*radius,k*radius*clamp((v-horizon)/focal,.045,.75));
  const shade=g.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'rgba(7,15,21,'+density+')');shade.addColorStop(1,'rgba(7,15,21,0)');
  g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
 }
 for(const [x,y,r,h] of markers)shadow(x-h*.19,y+h*.32,r*2.5,.7);
 if(!fpv)shadow(f.x,f.y,.54+f.z*.2,.68/(1+f.z*.33));
 function line(a,b,color,w){
  let u=project22(...a),v=project22(...b);
  if(!u&&!v)return;
  if(!u||!v){
   const first=u?a:b,end=u?b:a,start=u||v;
   const d=(end[0]-eyeX)*s-(end[1]-eyeY)*c;
   const p=project22(...first.map((x,i)=>x+(end[i]-x)*(start[3]-.36)/(start[3]-d)));
   if(!p)return;
   if(!u)u=p;else v=p
  }
  g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1]);g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 // Painted course dashes point to the next gate.
 const track=route23(r);
 if(r.mode>=2)for(let i=0;i<track.length;i++){
  const [x,y]=track[i],[u,v]=i?track[i-1]:[0,0,0];
  for(let j=0;j<16;j+=2){
   const at=t=>[x+(u-x)*t/16,y+(v-y)*t/16,.015];
   line(at(j),at(j+1),i===r.index?'#ffe1a2d6':'#e8ebce66',i===r.index?3:1.5)
  }
 }
 function ring(x,y,z,radius,color,w){
  const pts=[];
  for(let i=0;i<=48;i++){const a=tau*i/48;pts.push(project22(x+radius*Math.cos(a),y+radius*Math.sin(a),z))}
  g.beginPath();let last=false;
  for(const p of pts){if(p){if(last)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}last=!!p}
  g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 ring(0,0,0,1.9,'#95f4da',3);ring(0,0,0,1.68,'#9ee6d88a',1);
 for(const i of [-1,1])line([i*.55,-.8,.01],[i*.55,.8,.01],'#eafffa',4);
 line([-.55,0,.01],[.55,0,.01],'#eafffa',4);
 for(const [x,y,radius,h] of markers){
  const p=project22(x,y,0);if(!p)continue;
  const [u,v,k]=p,w=radius*k,y1=v-h*k;
  objects.push([p[3],()=>{
   const t=g.createLinearGradient(u-w,0,u+w,0);
   for(const [n,color] of [[0,'#562f2a'],[.32,'#eb8851'],[.48,'#ce6437'],[1,'#522b2a']])t.addColorStop(n,color);
   g.fillStyle=t;g.fillRect(u-w,y1,w*2,h*k);
   for(let j=1;j<=3;j++){g.fillStyle=j===2?'#ffe9b9':'#743c2d';g.fillRect(u-w,y1+k*.25*j,2*w,k*.13)}
   g.fillStyle='#48404a';g.beginPath();g.ellipse(u,y1,w,w*.1,0,0,tau);g.fill();
   g.fillStyle='#ffcf6b';g.fillRect(u-w*.15,y1-k*.15,w*.3,k*.15)
  }])
 }
 const gates=r.mode>=2?track:r.mode===1&&r.index<6?[[9*Math.sin(turns22[r.index]*d2r),-9*Math.cos(turns22[r.index]*d2r),2]]:[];
 gates.forEach(([x,y,z],i)=>{
  const p=project22(x,y,z);if(!p||p[3]<.8||r.mode>=2&&i!==r.index&&p[3]<dist+1)return;
  const [u,v,k]=p,active=r.mode===1||r.index===i,radius=k*1.45;
  objects.push([p[3],()=>{
   if(radius<2||u+radius<-45||u-radius>W+45||v-radius>H+45)return;
   if(r.mode===3){
    const [dx,dy]=axis23(i);
    const points=Array.from({length:81},(_,j)=>{
     const a=j*tau/80,b=1.45*Math.cos(a);
     return project22(x-dy*b,y+dx*b,z+1.45*Math.sin(a))
    });
    function rim(col,w,lit){
     g.lineWidth=w;g.strokeStyle=col;g.beginPath();
     for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j];
      if(!a||!b||lit&&j%5===0)continue;
      g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])
     }
     g.stroke()
    }
    rim('#182d38',clamp(k*.18,4,38),false);
    rim(active?'#ffce4f':i<r.index?'#7df5b9':'#d4dfdf',clamp(k*.10,2,24),true);
    if(active){
     g.fillStyle='#ffe6a3';g.fillRect(u-2,v-2,4,4);
     g.fillStyle='#162531';g.fillRect(u-34,v-radius-23,68,20);g.fillStyle='#ffdc79';
     g.font='bold 12px monospace';g.textAlign='center';g.fillText('0'+(i+1)+' / '+z+'m',u,v-radius-9)
    }
    return
   }
   const width=clamp(k*.145,4,39);
   const pipe=g.createLinearGradient(u,v-radius,u+radius*.24,v+radius);
   for(const [p,c] of [[0,'#d6cec1'],[.12,'#4b5b5f'],[.37,'#172630'],[.75,'#627078'],[1,'#142431']])pipe.addColorStop(p,c);
   function hoop(r,w,style){g.beginPath();g.arc(u,v,r,0,tau);g.lineWidth=w;g.strokeStyle=style;g.stroke()}
   hoop(radius,width+2,'#16212b');
   hoop(radius,width,pipe);
   g.save();g.setLineDash([tau*radius/16*.83,tau*radius/16*.17]);
   if(active){g.shadowColor='#ffaf26';g.shadowBlur=clamp(width*.65,3,16)}
   hoop(radius,width*.49,active?'#ffca55':i<r.index?'#61efbc':'#dde5d8b8');g.restore();
   if(active){
    hoop(radius-width*.43,Math.max(1,width*.075),'#fff2bd');
    g.fillStyle='#ffdc79';g.fillRect(u-2,v-2,4,4);
    g.fillStyle='#142330';g.fillRect(u-20,v-radius-23,40,20);g.fillStyle='#ffdc79';g.font='bold 12px monospace';g.textAlign='center';g.fillText(r.mode===1?turns22[r.index]+'°':'0'+(i+1),u,v-radius-9)
   }
  }])
 });
 if(r.racing)showRivals25(project22,g,objects);else trail24(r,project22,g,objects);
 objects.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]());
}
function valleyHud22(r){
 const f=r.flight,active=f.status==='Flying',compact=W<530||H<300;
 ctx.save();
 if(pilot.cam===1){
  ctx.strokeStyle='#fcfff3d0';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(W/2-24,H*.49);ctx.lineTo(W/2-8,H*.49);ctx.lineTo(W/2,H*.49+5);ctx.lineTo(W/2+8,H*.49);ctx.lineTo(W/2+24,H*.49);ctx.stroke()
 }
 if(r.splits.length&&f.time-r.last<1.65){
  const gain=r.splits[r.splits.length-1];
  ctx.fillStyle='#071922e8';ctx.fillRect(W*.5-73,H*.24-15,146,30);
  ctx.fillStyle='#82fdd1';ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText((gain.points>=175?'EXCELLENT':'CLEARED')+' +'+gain.points,W*.5,H*.24)
 }
 ctx.fillStyle='#081926d9';ctx.fillRect(8,8,compact?148:198,48);
 ctx.fillStyle='#f3ffef';ctx.font='bold 13px monospace';ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.fillText(f.time.toFixed(1)+' s  ·  '+r.points+' pts',16,22);
 ctx.fillStyle='#9fead5';ctx.font='12px monospace';
 ctx.fillText(f.z.toFixed(1)+' m  '+Math.round(100*f.wh/f.machine.energy)+'%  '+Math.round(wrap(f.heading/d2r))+'°',16,42);
 if(active&&r.mode){
  const msg=readout22(r),w=Math.min(W-12,Math.max(170,msg.length*7.6+24));
  ctx.fillStyle='#081926ed';ctx.fillRect(W/2-w/2,H-37,w,31);
  ctx.fillStyle='#ffe39a';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText(msg,W/2,H-21,w-8);
  ctx.fillStyle='#64efc9';ctx.fillRect(W/2-w/2,H-8,w*(r.index+(r.mode===1?r.hold/.4:0))/(r.racing?circuit.track.length:6),2)
 }
 if(!compact){
  ctx.fillStyle='#081926d9';ctx.fillRect(8,56,198,23);
  ctx.fillStyle='#ffffff';ctx.font='bold 12px monospace';ctx.textAlign='left';
  ctx.fillText((Math.hypot(f.u,f.v)*3.6).toFixed(1)+' km/h   '+(pilot.cam===1?'FPV':'CHASE'),16,65)
 }
 const R=compact?35:60,X=W-12-R,Y=12+R;
 ctx.beginPath();ctx.arc(X,Y,R,0,tau);ctx.fillStyle='#081926db';ctx.fill();
 const map=(x,y)=>!r.mode?[X+x*R/40,Y+y*R/40]:[X+(x-(r.mode===3?-6:3))*R/(r.mode===3?24:20),Y+(y+3)*R/(r.mode===3?24:20)];
 if(!r.mode)dot(map(0,0),'#fff6b6',4);
 for(const [x,y,m] of markers)dot(map(x,y),'#ee8354',R*m/(r.mode?20:40));
 if(r.mode>=2)route23(r).forEach(([x,y],i)=>dot(map(x,y),i===r.index?'#ffda6a':'#87b3c1',i===r.index?5:2));
 if(r.racing)for(const p of rivals25())dot(map(...p.pos),'#e9a7ff',4);
 const pace=ghost24(r);
 if(pace)dot(map(...pace),'#55ecff',4);
 overlay24(r,compact);
 const [x,y]=map(f.x,f.y),b=Math.atan2(y-Y,x-X),d=Math.min(R-5,Math.hypot(x-X,y-Y));
 ctx.translate(X+Math.cos(b)*d,Y+Math.sin(b)*d);ctx.rotate(f.heading);
 ctx.fillStyle='#80ffdd';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.fill();ctx.restore()
}
