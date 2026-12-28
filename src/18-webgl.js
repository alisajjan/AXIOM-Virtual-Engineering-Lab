// Separate vertex array on the existing Pilot WebGL context. Restore the lab
// program and buffer so that switching between views does not change the model.
const vertex23=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 tangent;
layout(location=3) in vec2 coord;
uniform mat3 axes;
uniform vec3 offset;
uniform vec4 frame;
out vec3 N,T;
out float signT;
out vec2 UV;
void main(){
 vec3 p=axes*pos+offset;
 gl_Position=vec4(p.xy*frame.xy+frame.zw,-p.z/88.,1.);
 N=axes*normal;T=axes*tangent.xyz;signT=tangent.w;UV=coord;
}`;
const fragment23=`#version 300 es
precision highp float;
in vec3 N,T;
in float signT;
in vec2 UV;
uniform sampler2D baseMap,ormMap,normalMap,lampMap;
uniform vec3 finish;
uniform vec4 solid27;
uniform float evening;
out vec4 result;
void main(){
 if(solid27.a>.5){
  vec3 k=normalize(N);k.z=abs(k.z);
  float l=.32+.76*max(0.,dot(k,normalize(vec3(-.54,.86,.57))))+.12*k.z;
  float spec=pow(max(0.,dot(k,normalize(vec3(-.2,.5,.88)))),26.);
  result=vec4(solid27.rgb*l+.55*spec+.08*pow(1.-k.z,3.),1.);return;
 }
 vec4 paint=texture(baseMap,UV);
 if(paint.a<.31) discard;
 vec3 orm=texture(ormMap,UV).rgb;
 vec3 n=normalize(N),t=normalize(T-dot(T,n)*n),b=cross(n,t)*signT;
 vec3 detail=texture(normalMap,UV).rgb*2.-1.;
 n=normalize(mat3(t,b,n)*detail);
 n.z=abs(n.z);
 float ao=.26+.74*orm.r, rough=orm.g, metal=orm.b;
 float key=max(0.,dot(n,vec3(-.47,.79,.39)));
 float edge=max(0.,dot(n,vec3(.8,.54,-.26)));
 float refl=n.y*n.z*2.;
 float sky=max(0.,.25+refl*.75),strip=max(0.,1.-abs(refl-.48)*3.7);
 float fres=pow(1.-min(1.,n.z),3.),gloss=1.-rough*.68;
 float h1=max(0.,dot(n,vec3(-.32,.52,.79))),h2=max(0.,dot(n,vec3(.68,.64,.357)));
 float spec=(.53*pow(h1,44.-rough*31.)+.608*pow(h2,24.)+.165*strip*strip)*gloss+fres*(.102+.196*sky)+edge*edge*.294;
 float light=.55+key*.82+sky*(.54+metal*.24);
 vec3 albedo=paint.rgb*light*finish;
 vec3 lum=ao*(albedo+spec*vec3(.94,1.053,1.166)+sky*vec3(.051,.067,.082));
 lum*=mix(vec3(1.),vec3(.83,.75,.67),evening);
 result=vec4(lum+texture(lampMap,UV).rgb*.95,1.);
}`;
function upload23(asset,images){
 const g=glb,pr=g.createProgram(),vaos=[],textures=[],buffers=[];
 const restore=()=>{
  g.bindVertexArray(null);g.useProgram(programB);g.bindBuffer(g.ARRAY_BUFFER,buf);g.activeTexture(g.TEXTURE0);
 };
 const release=()=>{
  vaos.forEach(x=>g.deleteVertexArray(x));textures.forEach(x=>g.deleteTexture(x));buffers.forEach(x=>g.deleteBuffer(x));g.deleteProgram(pr)
 };
 const loc=k=>g.getUniformLocation(pr,k);
 try{
  for(const [type,src] of [[g.VERTEX_SHADER,vertex23],[g.FRAGMENT_SHADER,fragment23]]){
   const sh=g.createShader(type);
   g.shaderSource(sh,src);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
   g.attachShader(pr,sh);g.deleteShader(sh)
  }
  g.linkProgram(pr);
  if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));
  g.useProgram(pr);
  for(const m of asset.meshes){
   const vao=g.createVertexArray();vaos.push(vao);g.bindVertexArray(vao);
   for(const [target,data] of [[g.ARRAY_BUFFER,m.vertices],[g.ELEMENT_ARRAY_BUFFER,m.indices]]){
    const b=g.createBuffer();buffers.push(b);g.bindBuffer(target,b);g.bufferData(target,data,g.STATIC_DRAW)
   }
   for(const [i,n,off] of [[0,3,0],[1,3,12],[2,4,24],[3,2,40]]){
    g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,48,off)
   }
  }
  const ext=g.getExtension('EXT_texture_filter_anisotropic');
  images.forEach((im,i)=>{
   const tex=g.createTexture();textures.push(tex);
   g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tex);
   g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
   if(im)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);
   else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
   g.generateMipmap(g.TEXTURE_2D);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
   if(ext)g.texParameterf(g.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,g.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
   g.uniform1i(loc(['baseMap','ormMap','normalMap','lampMap'][i]),i)
  });
  if(g.getError()!==g.NO_ERROR)throw Error('GLB upload incomplete')
 }catch(e){release();throw e}finally{restore()}
 const solid=loc('solid27'),axes=loc('axes'),offset=loc('offset'),frame=loc('frame'),finish=loc('finish'),evening=loc('evening');
 return {release,draw(pose){
  g.viewport(0,0,surface.width,surface.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(pr);
  // The drone and air taxi share texture units while both models stay loaded.
  textures.forEach((tex,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tex)});
  g.uniform4f(frame,2*pose.scale/W,2*pose.scale/H,2*pose.cx/W-1,1-2*pose.cy/H);
  g.uniform3fv(finish,pose.tint);g.uniform1f(evening,Number(pose.night));
  asset.meshes.forEach((m,i)=>{
   if(m.hidden26)return;
   const r=axes23(m,pose);
   if(m.tone)g.uniform4f(solid,...m.tone,1);else g.uniform4f(solid,0,0,0,0);
   g.uniformMatrix3fv(axes,false,[r[0],r[4],r[8],r[1],r[5],r[9],r[2],r[6],r[10]]);
   g.uniform3f(offset,r[3],r[7],r[11]);g.bindVertexArray(vaos[i]);
   g.drawElements(g.TRIANGLES,m.indices.length,g.UNSIGNED_INT,0)
  });
  restore()
 }}
}
