const pilot={color:null,world:false,cam:0,sim:'Beginner',night:false,location:[18.5204,73.8567],map:'grid',zoom:17,sensitivity:1,damage:'',sound:false,quality:'Balanced',saved:[]};
const hooks={step:[],frame:[],hud:[],end:[],input:[],ask:[],flight:[],start:[]};
const isWorld=()=>pilot.world&&tab===5&&!story;
const assist=q=>hooks.ask.some(fn=>fn(q));
const recordEnd=f=>hooks.end.forEach(fn=>fn(f));
function pilotInput(c){if(!story&&!isWorld())c=mixPad24(c);if(isWorld())for(const fn of hooks.input)c=fn(c);return c}
function afterStep(f){if(!story)for(const fn of hooks.step)fn(f)}
function pilotFrame(dt,now){if(!story)for(const fn of hooks.frame)fn(dt,now)}
function pilotHUD(time){if(inArena22()){valleyHud22(run22);return}if(isWorld())for(const fn of hooks.hud)fn(time)}
function go(t){handleB('tab:'+t)}
function hint(text){$b('hintB').textContent=text}
function hook(actions){mission.hooks.unshift((op,arg)=>{if(!Object.prototype.hasOwnProperty.call(actions,op))return false;actions[op](arg);return true})}
const $pilot=id=>document.getElementById(id);
function flightPanel(){return (story?'':rowB(btn('Lab flight','labFly',!pilot.world),btn('World','world',pilot.world)))+(isWorld()?worldPanel():originalFlightPanel())}
function hangar(){if(inspecting())return sectionPanel();
 const a=aircraft(S),ready=!flightBlock(S);if(!ready&&!a.issues.length)a.issues.push({msg:flightBlock(S)});
 return '<h3>Hangar · '+ids.filter(i=>has(S,i)).length+' / 12</h3><div class="instrument"><b>'+total(S).toFixed(1)+' g</b><b>'+a.max.toFixed(2)+' N</b><b>'+a.energy.toFixed(1)+' Wh</b></div><small>Simulated mass · available thrust · usable energy</small>'+
 '<div class="note">'+(ready?'Preflight clear · hover drive '+(100*a.hover).toFixed(1)+'%':a.issues.slice(0,4).map(f=>escText(f.msg)).join('<br>'))+'</div>'+
 (ready?'<button class="launch22" data-act="deck22">Flight deck <span>↗</span></button>':'')+(ready?rowB(btn('Enter world','world',true),btn('Race','raceMenu')):rowB(btn('Build','tab:0'),btn('Wire','tab:1'),btn('Diagnose','diagnose')))+
 (slots(1).some(i=>has(S,i))?rowB(btn('Inspect motor','inspect:'+slots(1).find(i=>has(S,i)))):'')+'<h3>Finish</h3>'+rowB(...palette().map(([n,c],i)=>btn(n,'paint:'+i,c===pilot.color)))+
 '<small>Changes the existing model accents. All stock finishes remain available.</small>'+hangarExtras.map(fn=>fn()).join('')
}
const paints=[['Stock',null],['Ice',0x8acaff],['Ember',0xff7952],['Lime',0xc8fd75]],hangarExtras=[];
function palette(){return paints}
titles.push('Hangar');panels.push(hangar);
hook({paint:i=>{pilot.color=palette()[+i][1];refresh()},labFly:()=>{pilot.world=false;go(5)},world:()=>{pilot.world=true;go(5)}});
const oldLaunch=mission.commands.fly;
mission.commands.fly=()=>{const ok=oldLaunch();if(ok&&!story)hooks.start.forEach(fn=>fn(mission.flight));return ok};
