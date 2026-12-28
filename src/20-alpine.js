// Seamless cylindrical sky, ridges and perspective ground texture. Made locally
// at first use. The visual terrain never changes the 38 m course or collision map.
let atlas23=null;
function landscape23(){
 const seed=new Float32Array(256*256);
 let state=89165;
 function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 for(let i=0;i<seed.length;i++)seed[i]=rand();
 function noise(x,y,mask=255){
  let i=Math.floor(x),j=Math.floor(y);
  let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);
  const p=i&mask,q=i+1&mask,k=(j&255)<<8,l=(j+1&255)<<8;
  return (seed[k+p]*(1-a)+seed[k+q]*a)*(1-b)+(seed[l+p]*(1-a)+seed[l+q]*a)*b
 }
 function off(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h;return a
 }
 const width=4096,H=320;
 function panorama(night){
  const sheet=off(width,H),g=sheet.getContext('2d'),pix=g.createImageData(width,H),p=pix.data;
  const high=night?[33,47,84]:[58,121,168],low=night?[255,154,116]:[255,235,207];
  for(let y=0;y<H;y++){
   const a=Math.pow(y/H,1.4);
   for(let i=0;i<width;i++){
    const x=i/128,v=y/24,f=noise(x,v,31)*.58+noise(x*2,v*2,63)*.24+noise(x*4,v*4,127)*.12+noise(x*8,v*8)*.06;
    const amount=clamp((f-.515)*2,0,.54)*(1-y/H),q=4*(y*width+i);
    for(let k=0;k<3;k++)p[q+k]=(high[k]+a*(low[k]-high[k]))*(1-amount)+amount*(night?185-20*k:244);
    p[q+3]=255
   }
  }
  // Back-to-front heightfield slices give parallax within each mountain face.
  for(let band=0;band<4;band++){
   const dist=1-band*.24,depth=band===3?34:66;
   const rock=(night?[[162,116,127],[110,82,106],[72,64,87],[44,46,67]]:[[161,181,194],[113,143,160],[74,107,119],[48,77,80]])[band];
   const line=new Float32Array(width),profile=new Float32Array(width);
   for(let i=0;i<width;i++){
    const a=tau*i/width;
    profile[i]=(.53+.18*Math.sin(a*9+band*4)+.14*Math.cos(a*16+band)+.12*Math.cos(a*5+band*7)+.09*Math.cos(a*23+2))*dist
   }
   const last=new Float32Array(width);last.fill(H);
   for(let j=0;j<depth;j++){
    const level=1-j/depth,v=j*.055+band*19;
    for(let i=0;i<width;i++){
     const x=i/128;
     const r=1-Math.abs(noise(x,v,31)*2-1);
     const rocks=.44*r+.24*noise(x*2,v*2,63)+.17*noise(x*4,v*4,127)+.09*noise(x*8,v*8)+.045*noise(x*16,v*16)+.015*noise(x*32,v*32);
     line[i]=H-((profile[i]*136+dist*166*(rocks-.33)+8)*level+3)
    }
    for(let i=0;i<width;i++){
     const h=line[i],slope=(line[i+1&4095]-line[i-1&4095])*.5,rise=h-last[i];
     const light=clamp((slope*.78+rise*.095+.23)/Math.sqrt(1+slope*slope+.053*rise*rise),-.88,.98);
     const y0=Math.max(0,h|0),end=j?Math.min(H,(last[i]|0)+2):H;
     for(let y=y0;y<end;y++){
      const q=4*(y*width+i),f=rand()-.5,d=(y/H)**4;
      const snow=band<2&&H-y>119+band*6+Math.abs(slope)*16+f*14+11*Math.sin(i*.038);
      for(let k=0;k<3;k++){
       const base=snow?(night?197-k*16:226+k*6):rock[k];
       p[q+k]=base+(night?19:31)*light*(1.13-k*.16)+f*(band<3?10:23)+(night?16:32)*d
      }
     }
    }
    last.set(line)
   }
  }
  g.putImageData(pix,0,0);
  return sheet
 }
 function pine(k){
  const a=off(130,304),g=a.getContext('2d');
  g.fillStyle='#302d27';g.fillRect(63,30,4,268);
  for(let i=0;i<138;i++){
   const y=270-i*1.89,side=i%2?1:-1,len=(.43+.57*rand())*(4+y*.199);
   const light=(side===1?.45:.17)+rand()*.33+k*.028;
   for(let j=0;j<len;j++){
    const x=64+side*j,Y=y+j*(.3-j/len*.28)+rand()*6;
    const tone=light*(.62+j/len*.4)*(.8+rand()*.44);
    g.fillStyle='rgb('+Math.floor(16+tone*49)+','+Math.floor(38+tone*62)+','+Math.floor(36+tone*43)+')';
    g.fillRect(x,Y-8*rand(),1+rand()*3,3+12*rand());
    if(j%3===0)g.fillRect(x-2,Y-rand()*15,2,12)
   }
  }
  return a
 }
 const soil=new Uint8Array(1024*1024);
 for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
  soil[x+1024*y]=15+noise(x/128,y/128,7)*68+noise(x/32,y/32,31)*44+noise(x/8,y/8,127)*31+rand()*59
 }
 const trees=Array.from({length:7},(_,k)=>pine(k));
 const wood=Array.from({length:480},(_,i)=>{
  const a=i*tau/480,r=42+rand()*18;
  return [r*Math.cos(a),r*Math.sin(a),2.1+rand()*3.45+1.1*Math.cos(a*12),trees[i%7]]
 });
 const sky=[],field=off(1,1);
 return function render(g,F,h,eyeX,eyeY,alt,f,project,objects){
  const night=pilot.night?1:0;
  const sheet=sky[night]||(sky[night]=panorama(night));
  for(let x=0;x<W;x+=12){
   const u=f.heading+Math.atan((x-W/2)/F),v=f.heading+Math.atan((x+12-W/2)/F);
   const sx=(u/tau%1+1)%1*width,n=(v-u)/tau*width;
   if(sx+n<=width)g.drawImage(sheet,sx,0,n,H,x,0,12.3,h+1);
   else{
    const dl=12*(width-sx)/n;
    g.drawImage(sheet,sx,0,width-sx,H,x,0,dl+.3,h+1);
    g.drawImage(sheet,0,0,n+sx-width,H,x+dl,0,12.3-dl,h+1)
   }
  }
  const da=(wrap(f.heading/d2r-21.96))*d2r,rx=W/2-F*Math.tan(da),ry=h*.36;
  if(Math.abs(da)<1.5){
   const radius=Math.min(W*.029,h*.057);
   g.save();g.globalCompositeOperation='screen';
   const sun=g.createRadialGradient(rx,ry,0,rx,ry,radius*12);
   for(const [t,c] of [[0,'#fffce9'],[.076,'#fff9c6'],[.085,'#ffdd9ac0'],[.3,'#ffbd6e71'],[1,'#ffb76700']])sun.addColorStop(t,c);
   g.fillStyle=sun;g.fillRect(rx-radius*12,0,24*radius,h);g.restore()
  }
  const screenHeight=g.canvas.height;
  const w=Math.min(W,pilot.quality==='Low'?444:900),rows=Math.max(1,Math.ceil((screenHeight-h)*w/W));
  const gfx=field.getContext('2d');
  if(field.width!==w||field.height!==rows){field.width=w;field.height=rows;field.frame=gfx.createImageData(w,rows)}
  const data=field.frame.data,s=Math.sin(f.heading),c=Math.cos(f.heading);
  for(let j=0;j<rows;j++){
   const depth=F*alt/((j+.5)*(screenHeight-h)/rows),du=depth*W/(w*F),fog=Math.min(1,depth/95),sun=.5+.5*Math.cos(f.heading-.38);
   let X=(eyeX+depth*s-du*w*c/2)*72,Y=(eyeY-depth*c-du*w*s/2)*72;
   const dx=du*c*72,dy=du*s*72;
   for(let x=0,q=4*j*w;x<w;x++,q+=4,X+=dx,Y+=dy){
    const n=soil[(X&1023)+((Y&1023)<<10)],m=soil[((X*.21)&1023)+(((Y*.21)&1023)<<10)];
    const l=(.55*m+.45*n)*(.8+.16*sun)*(1-.73*fog);
    data[q]=night?13+l*.36+fog*47:17+l*.56+fog*49;
    data[q+1]=night?15+l*.36+fog*35:28+l*.58+fog*54;
    data[q+2]=night?22+l*.36+fog*48:23+l*.35+fog*68;
    data[q+3]=255
   }
  }
  
  gfx.putImageData(field.frame,0,0);
  g.drawImage(field,0,h|0,W,screenHeight-(h|0));
  for(const [x,y,height,tree] of wood){
   const p=project(x,y,0);if(!p)continue;
   const t=p[2]*height,u=p[0],v=p[1];
   if(u+t*.25<0||u-t*.25>W)continue;
   objects.push([p[3],()=>{
    g.globalAlpha=night?.84:clamp(1.15-p[3]/145,.55,.99);
    g.drawImage(tree,u-t*.215,v-t,t*.43,t*1.04);g.globalAlpha=1
   }])
  }
  if(night){g.fillStyle='#28194030';g.fillRect(0,h,W,screenHeight-h)}
 }
}
