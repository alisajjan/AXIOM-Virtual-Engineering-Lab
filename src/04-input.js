function scaleInput(c,axes=[]){
 const axis=i=>Math.abs(axes[i]||0)>.14?axes[i]:0;
 const stick={x:axis(2),y:axis(3),lift:-axis(1),yaw:axis(0)};
 return Object.fromEntries(['x','y','lift','yaw'].map(k=>[k,clamp(((c[k]||0)+stick[k])*pilot.sensitivity,-1,1)]))
}
const padConnected=!/QtWebEngine\/5\./.test(window.navigator?.userAgent||"");
hooks.input.unshift(c=>mixPad24(c));
hooks.flight.push(()=>'<details><summary>Controls · '+pilot.sensitivity.toFixed(2)+'×</summary><p>Left stick or W/S and A/D for altitude and heading. Right stick or arrows to move. Standard gamepad axes 0–3. Voice uses an installed English pack.</p>'+rowB(...[.65,1,1.35].map(v=>btn(v+'×','sense:'+v,pilot.sensitivity===v)))+rowB(btn('Voice command','pilotMic'),btn('JARVIS','diagnose'))+'<small>Say launch, reset, chase, cockpit, cinematic or diagnose.</small></details>');
function voiceAction(txt){
 const a={'launch':'worldLaunch','chase':'cam:0','cockpit':'cam:1','cinematic':'cam:2','reset':'ground','diagnose':'diagnose'}[txt.trim().toLowerCase()];
 if(typeof a==='string')handleB(a);else hint('Say launch, chase, cockpit, cinematic, reset or diagnose')
}
async function voiceFlight(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 const fail=()=>hint('On-device English speech unavailable. Use buttons or sticks.');
 try{
 if(!R||!R.available||!('processLocally'in R.prototype)||await R.available({langs:['en-US'],processLocally:true})!=='available')return fail();
 if(!isWorld())return;
 const r=new R();r.lang='en-US';r.processLocally=true;if(!r.processLocally)return fail();
 r.onresult=e=>{if(isWorld())voiceAction(e.results[0][0].transcript)};r.onerror=fail;r.start();hint('Listening on device…')
 }catch{fail()}
}
hook({sense:x=>{pilot.sensitivity=+x;refresh()},pilotMic:voiceFlight});
