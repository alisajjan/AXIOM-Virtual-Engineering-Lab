// Offline reader specific to the audited, indexed, single-material GLBs.
// All vertex counts, UVs, normals, tangents and texture maps come from the files.

function mul23(a,b){
 const r=[];
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)
  r.push(a[i]*b[4*j]+a[i+4]*b[4*j+1]+a[i+8]*b[4*j+2]+a[i+12]*b[4*j+3]);
 return r
}
function pose23(n){
 if(n.matrix)return n.matrix;
 const [x,y,z,w]=n.rotation||[0,0,0,1],[a,b,c]=n.scale||[1,1,1];
 return [a*(1-2*(y*y+z*z)),a*2*(x*y+w*z),a*2*(x*z-w*y),0,
 b*2*(x*y-w*z),b*(1-2*(x*x+z*z)),b*2*(y*z+w*x),0,
 c*2*(x*z+w*y),c*2*(y*z-w*x),c*(1-2*(x*x+y*y)),0,...(n.translation||[0,0,0]),1]
}
function parse23(key,bytes){
 const dv=new DataView(bytes),read=i=>dv.getUint32(i,true),len=read(12),bin=len+28;
 if(read(0)!==0x46546c67||read(4)!==2||read(8)!==bytes.byteLength||read(16)!==0x4e4f534a||read(bin-4)!==0x004e4942)throw Error('Invalid GLB');
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)));
 function arr(i){
  const a=d.accessors[i],v=d.bufferViews[a.bufferView],type={5125:Uint32Array,5126:Float32Array}[a.componentType];
  if(!type||v.byteStride&&v.byteStride!==({VEC2:8,VEC3:12,VEC4:16}[a.type]))throw Error('Unexpected vertex format');
  return new type(bytes,bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]))
 }
 if(key!=='evtol')throw Error('Unsupported model');
 const meshes=[];
 function walk(id,parent){
  const n=d.nodes[id],mat=mul23(parent,pose23(n));
  if(n.mesh!=null){
   const p=d.meshes[n.mesh].primitives[0],a=p.attributes;
   const xyz=arr(a.POSITION),normal=arr(a.NORMAL),tangent=arr(a.TANGENT),uv=arr(a.TEXCOORD_0);
   const count=xyz.length/3,vertices=new Float32Array(count*12);
   const offset=[mat[12],mat[13],mat[14]];
   function put(source,stride,i,k){
    const x=source[i*stride],y=source[i*stride+1],z=source[i*stride+2];
    const v=[0,1,2].map(j=>x*mat[j]+y*mat[4+j]+z*mat[8+j]);
    const size=k?Math.hypot(...v)||1:1;
    for(let j=0;j<3;j++)vertices[12*i+k+j]=v[j]/size+(!k?offset[j]:0)
   }
   for(let i=0;i<count;i++){
    put(xyz,3,i,0);put(normal,3,i,3);put(tangent,4,i,6);
    vertices[i*12+9]=tangent[i*4+3];vertices[i*12+10]=uv[i*2];vertices[i*12+11]=uv[i*2+1]
   }
   meshes.push({id:n.mesh,vertices,indices:arr(p.indices),centre:[0,0,0],spin:0})
  }
  for(const c of n.children||[])walk(c,mat)
 }
 for(const id of d.scenes[d.scene||0].nodes)walk(id,pose23({}));
 const m=d.materials[0],mr=m.pbrMetallicRoughness;
 const maps=[mr.baseColorTexture,mr.metallicRoughnessTexture,m.normalTexture,m.emissiveTexture].map(t=>{
  if(!t)return null;
  const im=d.images[d.textures[t.index].source],v=d.bufferViews[im.bufferView];
  return new Blob([new Uint8Array(bytes,bin+(v.byteOffset||0),v.byteLength)],{type:im.mimeType})
 });
 return {key,meshes,maps,span:10}
}
function texture23(blob){
 if(!blob)return Promise.resolve(null);
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(blob),im=new Image();
  im.onload=()=>{URL.revokeObjectURL(url);resolve(im)};
  im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Embedded texture unavailable'))};
  im.src=url
 })
}
