// A real triangle rasterizer for devices without WebGL 2. Reads the same maps
// as the GPU. Caches unchanged views and bounds the working set during flight.
function prepCPU23(asset,images){
 const dim=asset.key==='evtol'||ink.clientWidth<570?1024:2048;
 asset.dim=dim;
 const temp=document.createElement('canvas');temp.width=temp.height=dim;
 const g=temp.getContext('2d',{willReadFrequently:true});
 asset.tex=images.map((im,i)=>{
  if(!im)return null;
  g.clearRect(0,0,dim,dim);g.drawImage(im,0,0,dim,dim);
  const pixels=g.getImageData(0,0,dim,dim).data;
  return i===3?new Uint8Array(pixels.buffer):pixels
 });
 temp.width=temp.height=1;
 asset.layer=document.createElement('canvas');
 for(const m of asset.meshes)m.screen=new Float32Array(m.vertices.length)
}
function axes23(m,pose){
 const a=m.spin*pose.spin,s=Math.sin(a),c=Math.cos(a),b=pose.basis,t=m.centre;
 const r=[];
 for(let i=0;i<3;i++)r.push(b[i]*c-b[6+i]*s,b[i+3],b[i]*s+b[6+i]*c,b[i]*t[0]+b[i+3]*t[1]+b[i+6]*t[2]);
 return r
}
function drawCPU23(asset,pose){
 const {cx,cy,size,scale,air,tint}=pose;
 const layer=asset.layer,fast=air||studio.spin||dragB;
 const density=Math.min(fast?1:1.6*pose.ratio,(fast?740:1640)/Math.min(size,W));
 const w=Math.ceil(Math.min(W,size*1.37)*density),h=Math.ceil(Math.min(H,size*1.37)*density);
 if(!w||!h)return;
 const left=clamp(cx-w/density/2,0,Math.max(0,W-w/density)),top=clamp(cy-h/density/2,0,Math.max(0,H-h/density));
 const put=()=>ctx.drawImage(layer,left,top,w/density,h/density);
 const key=[w,h,pose.inspect26,...pose.basis,pose.spin,scale,cy-top,cx-left,density,...tint,pose.night].join();
 if(key===asset.last){put();return}
 if(layer.width!==w||layer.height!==h){
  layer.width=w;layer.height=h;
  asset.buffer=layer.getContext('2d').createImageData(w,h);
  asset.depth=new Float32Array(w*h)
 }
 const colour=asset.buffer.data,depth=asset.depth;colour.fill(0);depth.fill(-Infinity);
 const [base,orm,norm,emit]=asset.tex,D=asset.dim,mask=D-1;
 const sc=scale*density,ox=(cx-left)*density,oy=(cy-top)*density;
 for(const m of asset.meshes){
  if(m.hidden26)continue;
  const v=m.vertices,idx=m.indices,q=m.screen,R=axes23(m,pose);
  for(let i=0;i<v.length;i+=12){
   for(let j=0;j<9;j+=3){
    const x=v[i+j],y=v[i+j+1],z=v[i+j+2];
    const X=x*R[0]+y*R[1]+z*R[2],Y=x*R[4]+y*R[5]+z*R[6],Z=x*R[8]+y*R[9]+z*R[10];
    q[i+j]=j?X:ox+sc*(X+R[3]);q[i+j+1]=j?Y:oy-sc*(Y+R[7]);q[i+j+2]=j?Z:Z+R[11]
   }
   q[i+9]=v[i+9];q[i+10]=v[i+10]*D;q[i+11]=v[i+11]*D
  }
  for(let j=0;j<idx.length;j+=3){
   const a=idx[j]*12,b=idx[j+1]*12,c=idx[j+2]*12;
   const x=q[a],y=q[a+1],ux=q[b]-x,uy=q[b+1]-y,vx=q[c]-x,vy=q[c+1]-y;
   const det=ux*vy-uy*vx;if(Math.abs(det)<.0001)continue;
   const x0=Math.max(0,Math.ceil(x+Math.min(0,ux,vx))),x1=Math.min(w-1,Math.floor(x+Math.max(0,ux,vx)));
   const y0=Math.max(0,Math.ceil(y+Math.min(0,uy,vy))),y1=Math.min(h-1,Math.floor(y+Math.max(0,uy,vy)));
   if(x0>x1||y0>y1)continue;
   const db=vy/det,dc=-uy/det;
   for(let py=y0;py<=y1;py++){
    let B=((x0-x)*vy-(py-y)*vx)/det,C=((py-y)*ux-(x0-x)*uy)/det;
    for(let px=x0;px<=x1;px++,B+=db,C+=dc){
     const A=1-B-C;if(A<-.00001||B<-.00001||C<-.00001)continue;
     const p=py*w+px,z=A*q[a+2]+B*q[b+2]+C*q[c+2];if(z<=depth[p])continue;
     const t=4*(((A*q[a+11]+B*q[b+11]+C*q[c+11])&mask)*D+((A*q[a+10]+B*q[b+10]+C*q[c+10])&mask));
     if(!m.tone&&base[t+3]<80)continue;
     depth[p]=z;
     let nx=A*q[a+3]+B*q[b+3]+C*q[c+3],ny=A*q[a+4]+B*q[b+4]+C*q[c+4],nz=A*q[a+5]+B*q[b+5]+C*q[c+5];
     if(m.tone){
      const L=Math.hypot(nx,ny,nz)||1,X=nx/L,Y=ny/L,Z=Math.abs(nz/L);
      const lum=.32+.76*Math.max(0,-.46*X+.74*Y+.49*Z)+.12*Z;
      const spec=.55*Math.pow(Math.max(0,-.194*X+.485*Y+.853*Z),26)+.08*(1-Z)**3;
      for(let k=0;k<3;k++)colour[p*4+k]=255*(lum*m.tone[k]+spec);
      colour[p*4+3]=255;continue
     }
     const tx=A*q[a+6]+B*q[b+6]+C*q[c+6],ty=A*q[a+7]+B*q[b+7]+C*q[c+7],tz=A*q[a+8]+B*q[b+8]+C*q[c+8];
     const mx=(norm[t]-128)/128,my=(norm[t+1]-128)/128*q[a+9],mz=(norm[t+2]-128)/128;
     let X=nx*mz+tx*mx+(ny*tz-nz*ty)*my,Y=ny*mz+ty*mx+(nz*tx-nx*tz)*my,Z=nz*mz+tz*mx+(nx*ty-ny*tx)*my;
     const length=Math.sqrt(X*X+Y*Y+Z*Z)||1;
     X/=length;Y/=length;Z=Math.abs(Z/length);
     const ao=.26+.74*orm[t]/255,rough=orm[t+1]/255,metal=orm[t+2]/255;
     const keyLight=Math.max(0,-.47*X+.79*Y+.39*Z),edge=Math.max(0,.8*X+.54*Y-.26*Z);
     const refl=Y*Z*2,sky=Math.max(0,.25+refl*.75),strip=Math.max(0,1-Math.abs(refl-.48)*3.7);
     const fres=(1-Z)**3,gloss=1-rough*.68;
     const h1=Math.max(0,-.32*X+.52*Y+.79*Z),h2=Math.max(0,.68*X+.64*Y+.357*Z);
     const spec=(135*h1**(44-rough*31)+155*h2**24+42*strip*strip)*gloss+fres*(26+50*sky)+edge*edge*75;
     const light=(.55+keyLight*.82+sky*(.54+metal*.24))*ao;
     for(let k=0;k<3;k++){
      const lum=base[t+k]*light*tint[k]+ao*spec*(.94+k*.113)+sky*ao*(13+k*4);
      colour[p*4+k]=lum*(pose.night?.83-k*.08:1)+(emit?emit[t+k]*.95:0)
     }
     colour[p*4+3]=255
    }
   }
  }
 }
 layer.getContext('2d').putImageData(asset.buffer,0,0);asset.last=key;put()
}
