const cities={Pune:[18.5204,73.8567],Mumbai:[19.076,72.8777],Delhi:[28.6139,77.209],Riyadh:[24.7136,46.6753],Dubai:[25.2048,55.2708],London:[51.5074,-.1278],Tokyo:[35.6762,139.6503],'New York':[40.7128,-74.006],Sydney:[-33.8688,151.2093]};
let cv=null,terrainH=0,panMap=false,tokenLoad=0,flatKey='',mapStatus='Offline local grid';
const d2r=Math.PI/180;
const wrap=x=>((x+180)%360+360)%360-180;
function merc(lat,lon,z){
 const n=256*2**z;
 return [(lon+180)/360*n,(1-Math.asinh(Math.tan(clamp(lat,-85.05112878,85.05112878)*d2r))/Math.PI)/2*n]
}
function ll(x,y,z){const n=256*2**z;return [Math.atan(Math.sinh(Math.PI*(1-2*clamp(y/n,0,1))))/d2r,wrap(x/n*360-180)]}
function gps(f){
 const [lat,lon]=pilot.location;
 return [clamp(lat-(f?.y||0)/111320,-89.9999,89.9999),wrap(lon+(f?.x||0)/(111320*Math.max(.0001,Math.cos(lat*d2r))))]
}
function spawnAt(coords){
 if(!coords||coords.length!==2||!coords.every(Number.isFinite)||Math.abs(coords[0])>90||Math.abs(coords[1])>180){hint('Enter latitude, longitude or a listed city');return false}
 if(mission.flight?.status==='Flying'){hint('Reset flight before moving spawn');return false}
 ground();pilot.location=[coords[0],wrap(coords[1])];terrainH=0;flatKey='';refresh();return true
}
function searchSite(q){
 const found=Object.keys(cities).find(k=>k.toLowerCase()===q.trim().toLowerCase());
 return spawnAt(found?cities[found]:q.trim().split(/[,\s]+/).map(Number))
}
function flatMap(){
 if(!isWorld()||pilot.map!=='flat')return;
 const layer=$b('tiles'),z=pilot.zoom,n=2**z;
 const [x,y]=merc(...gps(mission.flight),z);
 const key=[x-W/2,x+W/2,y-H/2,y+H/2].map(v=>Math.floor(v/256)).concat(z,W,H).join('/');
 if(flatKey!==key){
 flatKey=key;layer.replaceChildren();
 for(let i=Math.floor((x-W/2)/256);i<=Math.floor((x+W/2)/256);i++)
 for(let j=Math.max(0,Math.floor((y-H/2)/256));j<=Math.min(n-1,Math.floor((y+H/2)/256));j++){
 const el=document.createElement('img');el.alt='';el.referrerPolicy='strict-origin-when-cross-origin';
 el.style.left=(256*i)+'px';el.style.top=(256*j)+'px';el.onerror=()=>{if(pilot.map==='flat'&&layer.contains(el)){mapStatus='Map offline · grid available';hint(mapStatus)}};
 el.src='https://tile.openstreetmap.org/'+z+'/'+((i%n+n)%n)+'/'+j+'.png';layer.append(el)
 }
 }
 layer.style.transform='translate('+(W/2-x)+'px,'+(H/2-y)+'px)';
 layer.style.filter=pilot.night?'brightness(.48) saturate(.7)':'none'
}
function setMap(type){
 tokenLoad++;if(cv){cv.destroy();cv=null}
 pilot.map=type;flatKey='';panMap=type==='flat';mapStatus=type==='flat'?'Tap map to set spawn':'Offline local grid';
 const tiles=$b('tiles');tiles.replaceChildren?.();refresh()
}
async function earth(){
 const field=$b('ionKey');let key=field.value.trim();field.value='';if(!key)return hint('Enter a scoped read-only ion token locally.');
 setMap('grid');const ticket=++tokenLoad;hint('Loading Cesium…');
 try{
 if(!window.Cesium){
 const base='https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/';window.CESIUM_BASE_URL=base;
 const css=document.createElement('link');css.href=base+'Widgets/widgets.css';css.rel='stylesheet';document.head.append(css);
 await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=base+'Cesium.js';script.onload=resolve;script.onerror=reject;document.head.append(script)})
 }
 if(ticket!==tokenLoad||!isWorld())return;
 const C=window.Cesium,resource=await C.IonResource.fromAssetId(2275207,{accessToken:key});key='';
 const tiles=await C.Cesium3DTileset.fromUrl(resource,{maximumScreenSpaceError:pilot.quality==='Low'?32:16});
 if(ticket!==tokenLoad||!isWorld()){tiles.destroy();return}
 pilot.map='3d';syncMap();
 cv=new C.Viewer('ion',{animation:false,timeline:false,infoBox:false,geocoder:false,baseLayer:false,baseLayerPicker:false,globe:false,homeButton:false,fullscreenButton:false,navigationHelpButton:false,sceneModePicker:false,selectionIndicator:false,requestRenderMode:true});
 cv.scene.primitives.add(tiles);cv.scene.screenSpaceCameraController.enableInputs=false;
 cv.scene.highDynamicRange=false;
 cv.scene.renderError.addEventListener(()=>{if(ticket===tokenLoad){setMap('grid');hint('3D unavailable · choose Flat map')}});
 mapStatus='Google Photorealistic 3D Tiles · Cesium ion';refresh();placeCamera()
 }catch{if(ticket===tokenLoad){setMap('grid');hint('3D unavailable. Check ion access or choose Flat map.')}}
}
function placeCamera(){
 if(!cv||!isWorld())return;
 const C=window.Cesium,f=mission.flight,[lat,lon]=gps(f),a=f?.heading||0;
 const pt=C.Cartographic.fromDegrees(lon,lat);
 try{const sample=cv.scene.sampleHeight(pt);if(Number.isFinite(sample))terrainH=sample}catch{}
 const heading=pilot.cam===2?(f?.time||0)*.36:a,dist=!f?180:pilot.cam===1?0:pilot.cam===2?22:9;
 cv.camera.setView({destination:C.Cartesian3.fromDegrees(lon-Math.sin(heading)*dist/(111320*Math.max(.001,Math.cos(lat*d2r))),lat-Math.cos(heading)*dist/111320,terrainH+(f?.z||0)+(!f?250:pilot.cam===1?1.5:dist*.62)),orientation:{heading,pitch:pilot.cam===1?-.13:-.6,roll:pilot.cam===1?(f?.roll||0):0}});
 cv.scene.requestRender()
}
function syncMap(){
 const flat=pilot.map==='flat',visible=isWorld()&&pilot.map!=='grid';
 $b('geoLayer').hidden=!visible;$b('credits').hidden=!flat;$b('tiles').hidden=!flat;$b('ion').hidden=flat;
 if(visible&&flat&&W)flatMap()
}
function sitePanel(){
 return '<details open><summary>Spawn · '+pilot.location.map(x=>x.toFixed(5)).join(', ')+'</summary><small>'+mapStatus+'</small>'+
 rowB('<input id="site" placeholder="City or lat, lon" list="cityList"><datalist id="cityList">'+Object.keys(cities).map(k=>'<option>'+k+'</option>').join('')+'</datalist>',btn('Go','site'))+
 rowB(btn('Grid','grid'),btn('Flat map','flat'),btn('−','mapOut'),btn('+','mapIn'))+
 '<small>Flat map loads OSM online. Tap a point before launch. Grid stays local.</small><details><summary>Cesium ion · optional online</summary><p>Use only an existing free allowance with Google 3D Tiles enabled. Session only.</p>'+rowB('<input type="password" autocomplete="off" id="ionKey" placeholder="Read-only ion token">',btn('Load 3D','ion'))+'</details></details>'
}
function worldPanel(){return '<h3>World · simulated</h3>'+hooks.flight.map(fn=>fn()).join('')+sitePanel()}
const oldUp=ink.onpointerup;
ink.onpointerup=e=>{
 if(isWorld()&&pilot.map==='flat'&&dragB&&Math.hypot(e.clientX-dragB[0],e.clientY-dragB[1])<6&&!mission.flight){
 const rect=ink.getBoundingClientRect(),[x,y]=merc(...pilot.location,pilot.zoom);dragB=null;
 spawnAt(ll(x+e.clientX-rect.left-W/2,y+e.clientY-rect.top-H/2,pilot.zoom));return}
 oldUp(e)
};
mission.mountPanel.push(syncMap);
hook({site:()=>searchSite($b('site').value),grid:()=>setMap('grid'),flat:()=>setMap('flat'),ion:earth,mapOut:()=>{pilot.zoom=Math.max(1,pilot.zoom-2);setMap('flat')},mapIn:()=>{pilot.zoom=Math.min(19,pilot.zoom+2);setMap('flat')}});
function worldGround(){if(inArena22()){valley22(run22);return}
 const canvas=$b('terrain'),g=canvas.getContext('2d');if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}g.clearRect(0,0,W,H);
 if(pilot.map==='flat')flatMap();else if(cv)placeCamera();
 if(pilot.map==='grid'){
 const f=mission.flight,u=40/(1+(f?.z||0)*.12);
 g.fillStyle=pilot.night?'#051327':'#1c3843';g.fillRect(0,0,W,H);
 g.strokeStyle=pilot.night?'#203a54':'#315662';g.lineWidth=1;
 for(let i=-Math.ceil(W/u);i<=Math.ceil(W/u);i++){const x=W/2+(i-(f?.x||0)%1)*u;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
 for(let j=-Math.ceil(H/u);j<=Math.ceil(H/u);j++){const y=H/2+(j-(f?.y||0)%1)*u;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 }
}
