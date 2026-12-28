// The same pointer events and dead zone as the aircraft. This test cannot launch.
const stickTest27=()=>taxiActive26()&&lab27.page==='sticks'&&!taxi26.f;
let travel27;
function startTest27(){
 neutral();travel27={left:0,right:0,both:false,released:false};page27('sticks')
}
function testPanel27(){
 return '<div class="bar27">'+btn('← Hangar','lab27:')+'<b>Controller test</b>'+btn('Reset','padTest27')+'</div>'+
 '<p>Drag both sticks beyond halfway and release. The aircraft stays parked.</p>'+
 '<div class="sticks"><div id="leftStick" class="stick"><i></i></div><div id="rightStick" class="stick"><i></i></div></div>'+
 '<div class="key22"><span>Turn · lift</span><small id="input24"></small><span>Move · strafe</span></div>'+
 '<div class="note" id="test27" role="status"></div>'+
 '<p>On a phone, move both thumbs together. With a mouse, test each stick separately. If neither responds in a file preview, open the saved HTML in a browser or use the laptop host.</p>'
}
hook({padTest27:startTest27});
hooks.frame.push(()=>{
 if(!stickTest27()||!travel27)return;
 const t=travel27;
 const left=Math.min(1,Math.hypot(pad.yaw,pad.lift)),right=Math.min(1,Math.hypot(pad.x,pad.y));
 t.left=Math.max(t.left,left);t.right=Math.max(t.right,right);t.both=t.both||left>.5&&right>.5;
 const ok=t.left>.5&&t.right>.5;
 t.released=ok&&!left&&!right&&!rc24.held.size;
 rc24.mixed={...pad};showInput24();
 const mark=v=>Math.round(v*100)+'%';
 const el=$b('test27'),msg=(t.released?'Both sticks returned to centre':ok?'Release both sticks':'Move both sticks')+' · Peak L '+mark(t.left)+' / R '+mark(t.right)+' · '+(t.both?'Two contacts detected':'Two contacts untested')+' · '+(ink?.dataset?.renderer||'Canvas');
 if(el&&msg!==el.textContent)el.textContent=msg
});
function labels27(p){
 const t=lab27,b=p.basis;
 if(!t.view||taxi26.f)return;
 ctx.save();ctx.font='600 11px system-ui';ctx.textAlign='center';
 function tag(x,y,text,w=72){
  ctx.fillStyle='#081824e8';ctx.fillRect(x-w*.5,y-13,w,21);
  ctx.fillStyle='#92fadb';ctx.fillText(text,x,y+1,w-6)
 }
 if(t.view==='wires')for(let i=0;i<4;i++){
  if(!fitted27(i+6))continue;
  const [x,z]=hubs26[i],y=i<2?-.26:.86;
  const px=p.cx+p.scale*(b[0]*x+b[3]*y+b[6]*z),py=p.cy-p.scale*(b[1]*x+b[4]*y+b[7]*z);
  tag(px,py+(py>H/2?1:-1)*p.scale*1.33,'F'+(i+1),33)
 }
 if(t.view==='motor')tag(W*.5,26,'BLDC  /  Stator cutaway',159);
 if(t.view==='battery')tag(W*.5,26,fitted27(4)?choices27.pack[t.d.pack]+' · '+(12+t.d.pack*3)+' cell blocks':'Pack removed',171);
 if(!t.d.bits&&t.view!=='motor')tag(W/2,H/2,'Empty kit · Fit the hull to start',207);
 ctx.restore()
}
