// A stick belongs to one contact for the entire drag, even if the panel redraws.
// Tracking is on the window. Pointer capture is only an optional enhancement.
const rc24={held:new Map(),swap:false,device:'',mixed:null,raw:[],lastMouse:0};
const axes24={leftStick:['yaw','lift',-1],rightStick:['x','y',1]};
const enabled24=()=>(tab===5&&live()||taxiLive26()||stickTest27())&&!story&&!$b('bench').hidden&&!(inArena22()&&run22.paused);
function radial24(x,y,dead=.055){
 const len=Math.hypot(x,y);
 if(!(len>dead))return [0,0];
 const a=Math.min(1,(len-dead)/(1-dead))/len;
 return [x*a,y*a]
}
function stickArt24(id,x,y){
 const el=$b(id);
 if(!el?.firstChild)return;
 const mag=Math.min(1,Math.hypot(x,y)),knob=el.firstChild;
 const t='translate('+Math.round(x*el.clientWidth*.322)+'px,'+Math.round(y*el.clientHeight*.322)+'px)';
 if(knob.style.transform!==t)knob.style.transform=t;
 const moving=mag>.03;
 el.classList.toggle('active24',moving);
 el.dataset.level=moving?Math.round(mag*100)+'%':'';
}
function stickWrite24(o){
 const [x,y,s]=axes24[o.id];pad[x]=o.x;pad[y]=o.y*s;stickArt24(o.id,o.x,o.y)
}
function release24(key){
 for(const [k,o] of rc24.held){
  if(key!=null&&key!==k)continue;
  o.x=o.y=0;stickWrite24(o);rc24.held.delete(k)
 }
 if(key==null)rc24.mixed=null
}
function mountSticks24(){
 if(!enabled24())release24();
 for(const id of Object.keys(axes24)){
  const e=$b(id);if(!e?.setAttribute)continue;
  e.setAttribute('aria-label',id==='leftStick'?'Turn and altitude. Drag sideways to turn or up to climb.':'Move. Drag up to fly forward or sideways to strafe.');
  e.oncontextmenu=ev=>ev.preventDefault()
 }
 for(const o of rc24.held.values())stickWrite24(o)
}
function move24(key,x,y){
 const o=rc24.held.get(key);if(!o)return false;
 if(!enabled24()){release24(key);return false}
 [o.x,o.y]=radial24((x-o.cx)/o.r,(y-o.cy)/o.r);
 stickWrite24(o);return true
}
function start24(key,target,x,y,type){
 if(!enabled24())return false;
 const node=target?.closest?.('.stick');
 if(!node||!axes24[node.id])return false;
 const id=node.id,b=node.getBoundingClientRect();
 if(!b.width||!b.height)return false;
 for(const [k,prev] of rc24.held)if(prev.id===id){
  // A native touch may follow its equivalent pointerdown. Prefer the touch ID.
  if(type==='touch'&&prev.type==='touchPointer')release24(k);else return false
 }
 rc24.held.set(key,{type,id,cx:b.left+b.width/2,cy:b.top+b.height/2,r:Math.min(b.width,b.height)*.355});
 return move24(key,x,y)
}
function bind24(){
 const bind=(name,fn)=>window.addEventListener(name,fn,{capture:true,passive:false});
 const prevent=e=>{if(e.cancelable)e.preventDefault()};
 bind('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  const key='p'+e.pointerId;
  if(!start24(key,e.target,e.clientX,e.clientY,e.pointerType==='touch'?'touchPointer':'pointer'))return;
  if(e.pointerType!=='touch')prevent(e);
  try{e.target.setPointerCapture?.(e.pointerId)}catch{}
 });
 bind('pointermove',function move(e){
  const k='p'+e.pointerId;
  if(e.pointerType==='mouse'&&!e.buttons){release24(k);return}
  if(move24(k,e.clientX,e.clientY))prevent(e)
 });
 for(const event of ['pointercancel','pointerup'])bind(event,e=>release24('p'+e.pointerId));
 for(const event of ['touchstart','touchmove','touchend','touchcancel'])bind(event,e=>{
  let used=false;
  for(const t of Array.from(e.changedTouches||[])){
   const k='t'+t.identifier;
   if(event==='touchstart')used=start24(k,t.target||e.target,t.clientX,t.clientY,'touch')||used;
   else if(event==='touchmove')used=move24(k,t.clientX,t.clientY)||used;
   else if(rc24.held.has(k)){release24(k);used=true}
  }
  if(used){rc24.lastMouse=performance.now()+650;prevent(e)}
 });
 if(!window.PointerEvent){
  bind('mousedown',e=>{if(!e.button&&performance.now()>rc24.lastMouse&&start24('mouse',e.target,e.clientX,e.clientY,'mouse'))prevent(e)});
  bind('mousemove',e=>{if(e.buttons===0)release24('mouse');else if(move24('mouse',e.clientX,e.clientY))prevent(e)});
  bind('mouseup',()=>release24('mouse'))
 }
 bind('pagehide',neutral);
 bind('resize',()=>release24());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){neutral();pauseHidden26();if(inArena22()&&live()&&!run22.paused)pauseCourse22()}});
}
if(document.addEventListener)bind24();
function readPad24(){
 let gamepad;
 try{
  if(padConnected)gamepad=Array.from(window.navigator?.getGamepads?.()||[]).find(p=>p&&p.connected!==false&&p.axes?.length>=2)
 }catch{}
 rc24.device=gamepad?(gamepad.mapping==='standard'?'Gamepad':'Controller'):'';
 const values=Array.from(gamepad?.axes||[],n=>Number.isFinite(n)?clamp(n,-1,1):0);
 const axis=i=>values[i]||0,button=i=>gamepad?.buttons?.[i]?.pressed?1:0;
 let left=radial24(axis(0),axis(1),.12);
 let right=radial24(axis(2),axis(3),.12);
 if(values.length===2){right=left;left=[button(15)-button(14),button(13)-button(12)]}
 if(rc24.swap)[left,right]=[right,left];
 rc24.raw=[...left,...right];
 return {yaw:left[0],lift:-left[1],x:right[0],y:right[1]}
}
function mixPad24(c){
 const hand=readPad24(),v={};
 for(const k of Object.keys(pad)){
  const drag=Array.from(rc24.held.values()).some(o=>axes24[o.id].includes(k));
  v[k]=clamp((drag?pad[k]:c[k]||hand[k]||0)*pilot.sensitivity,-1,1)
 }
 rc24.mixed={...v};return v
}
function showInput24(){
 if(!document.createElement||!enabled24())return;
 const v=rc24.mixed||controls();
 stickArt24('leftStick',v.yaw,-v.lift);stickArt24('rightStick',v.x,v.y);
 const src=rc24.held.size?'Stick':keys.size?'Keys':rc24.device||'';
 const bar=$b('input24');
 if(bar){
  const line=(src?src+'  ·  ':'')+Math.round(Math.min(1,Math.hypot(v.yaw,v.lift))*100)+'% L   '+Math.round(Math.min(1,Math.hypot(v.x,v.y))*100)+'% R';
  if(bar.textContent!==line)bar.textContent=line
 }
}
function setupRC24(){
 return '<details id="rc24"><summary>Controls &amp; gamepad</summary><p>Drag the left stick sideways to turn or vertically to climb. Drag the right stick up to fly forward. Release to brake in assisted flight.</p><p id="padStatus24">Press a gamepad button to make it visible.</p>'+
 rowB(btn('Standard sticks','layout24:0',!rc24.swap),btn('Swap sticks','layout24:1',rc24.swap))+
 rowB(...[.65,1,1.35].map((v,i)=>btn(['Gentle','Normal','Fast'][i],'sensitivity24:'+i,pilot.sensitivity===v)))+
 '<small>Layout applies to physical controllers. Sensitivity covers all controls. Two-axis pads use the D-pad for yaw and altitude.</small></details>'
}
function rcRefresh24(){
 refresh();const ui=$b('rc24');if(ui)ui.open=true
}
hook({layout24:v=>{rc24.swap=+v===1;rcRefresh24()},sensitivity24:i=>{pilot.sensitivity=[.65,1,1.35][+i]||1;rcRefresh24()}});
hooks.frame.push(()=>{
 if(tab!==5||!$b('rc24')?.open)return;
 const v=readPad24(),status=$b('padStatus24');
 if(!status)return;
 const msg=rc24.device?rc24.device+' · yaw '+v.yaw.toFixed(2)+' · lift '+v.lift.toFixed(2)+' · move '+v.x.toFixed(2)+' / '+v.y.toFixed(2):'No controller detected. Press a button on a connected gamepad, or use touch and keys.';
 if(status.textContent!==msg)status.textContent=msg
});
