// Small fictional training area. Pads are targets, buildings are visual scenery.
stations26.push([-31,-18,'City'],[31,-18,'Airport']);
lab27.route=1;
const sites27=[
 [-16,-40,13,6,3.3,'terminal'],[-10,-43,2,2,7,'tower'],[16,-40,12,7,3.8,'terminal'],
 [43,-21,7,17,3.5,'terminal'],[42,-8,2.3,2.3,8.8,'tower'],[43,-38,8,11,4.4,'terminal'],
 [23,-51,8,6,3.5,'terminal'],[-44,-20,6,7,4,'terminal']
];
for(let k=0;k<19;k++){
 const row=Math.floor(k/6),x=-54+7.8*(k%6),y=-35-row*9.8;
 if(x>-22&&y>-48)continue;
 sites27.push([x,y,5+(k*13%3),5.8,5+(k*11%13),'city'])
}
function target27(f,to){
 f.to=to;
 const [x,y]=stations26[to];f.heading=Math.atan2(x-f.x,f.y-y);
 return f
}
function district27(g,project,objects,rect,poly,lamp,X,Y){
 rect('#566366',26.5,-54,9,26);
 rect('#39474e',27,-54,8,26);
 for(let j=0;j<6;j++){
  rect('#dfe6d9',27.7+1.21*j,-53,.59,3.9);
  rect('#dfe6d9',27.7+1.21*j,-33,.59,3.9)
 }
 for(let i=-50;i<=-30;i+=3){rect('#e1e7da',30.9,i,.2,1.4);lamp(26.7,i,'#77d7ff');lamp(35.3,i,'#77d7ff')}
 for(let j=2;j<4;j++){
  const [x,y]=stations26[j],a=Math.atan2(y,x),s=Math.sin(a),c=Math.cos(a),r=Math.hypot(x,y);
  const strip=(col,t0,t1,w)=>poly(col,[[t0,-w],[t1,-w],[t1,w],[t0,w]].map(([u,v])=>[u*c-v*s,u*s+v*c]));
  strip('#556463',4,r-2,2.55);strip('#37464a',4,r-2,2.25);
  for(let t=7;t<r-6;t+=3)strip('#ecbf65',t,t+1.4,.074)
 }
 for(const [x,y,w,d,h,type] of sites27){
  const p=project(x,y,0);
  if(!p||p[0]+w*p[2]*1.4<0||p[0]-w*p[2]*1.4>W||p[1]-h*p[2]*1.5>H)continue;
  const city=type==='city',tower=type==='tower';
  objects.push([p[3],()=>{
   function face(col,pts){
    const points=pts.map(v=>project(...v));if(points.some(v=>!v))return;
    g.beginPath();for(const q of points)g.lineTo(q[0],q[1]);g.closePath();g.fillStyle=col;g.fill()
   }
   function structure(a,b,z,l,tint,glass,n,detail){
    const x0=x-a/2,x1=x+a/2,y0=y-b/2,y1=y+b/2;
    function side(v,at,aa,bb){
     const pt=(u,k)=>v?[at,u,k]:[u,at,k];
     const pane=(c,u,w,f,t)=>face(c,[pt(u,f),pt(w,f),pt(w,t),pt(u,t)]);
     pane(v?tint[0]:tint[1],aa,bb,z,l);
     for(let j=0;j<n;j++){
      const low=z+(l-z)*(j+.16)/n,top=z+(l-z)*(j+.74)/n;
      pane(glass[v?0:1],aa+.04,bb-.04,low,top);
      if(detail||p[2]>7)for(let u=aa+.6;u<bb;u+=.84)pane(tint[v?0:1],u,u+.05,low,top);
      if(city&&j%3===0)pane('#ffce88',aa+.19,aa+.6,low,top)
     }
    }
    if(X<x0||X>x1)side(true,X<x0?x0:x1,y0,y1);
    if(Y<y0||Y>y1)side(false,Y<y0?y0:y1,x0,x1);
    face('#b8c3c2',[[x0,y0,l],[x1,y0,l],[x1,y1,l],[x0,y1,l]])
   }
   structure(w,d,0,h,city?['#506170','#899da7']:['#637582','#bdc7c9'],['#263e51','#365d72'],tower?0:city?Math.floor(h/1.48):2,false);
   if(tower){
    structure(4.15,4.15,h,h+1.64,['#4b535a','#dbd9c6'],['#20354a','#275873'],1,true);
    structure(4.53,4.53,h+1.64,h+1.9,['#515f67','#545f67'],[],0,false);
    structure(.12,.12,h+1.9,h+3.6,['#533c39','#df8c61'],[],0,false);
    const b=project(x,y,h+3.6);if(b){g.fillStyle='#ff8155';g.fillRect(b[0]-1.5,b[1]-1.5,3,3)}
   }else{
    structure(w*.58,d*.52,h,h+.46,['#4d626d','#92a5ab'],[],0,false);
    if(!city)structure(w+.44,d+.44,h-.16,h,['#d99936','#f7c666'],[],0,false)
   }
  }])
 }
}
function routes27(){
 return '<div class="label27">Destination · '+stations26[lab27.route][2]+'</div>'+rowB(...stations26.slice(1).map((a,i)=>btn(a[2],'route27:'+(i+1),lab27.route===i+1)))+
 '<small>City and airport buildings are scenery.</small>'
}
hook({route27:j=>{if([1,2,3].includes(+j)&&!taxi26.f){lab27.route=+j;refresh()}}});
