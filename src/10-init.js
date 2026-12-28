let worldPaint=0;
function canPaint(now){
 if(!isWorld()||pilot.quality==='High')return true;
 if(now-worldPaint<31)return false;
 worldPaint=now;return true
}
hooks.flight.push(()=>rowB(...['Low','Balanced','High'].map(v=>btn(v,'quality:'+v,pilot.quality===v))));
hook({quality:v=>{pilot.quality=v;W=0;if(cv)cv.resolutionScale=v==='Low'?.55:v==='High'?1:.8;refresh()}});
mission.mountPanel.push(()=>{
 const hints={8:'Check faults, choose a finish, then enter World.',9:'Pick a game. A ready kit is provided if needed.',10:'Replay the logged path or compare sectors.',11:'Pick a trial. Use the yellow map marker.'};
 if(hints[tab])hint(hints[tab]);
 if(isWorld())hint(pilot.damage||'Simulated · 1 m grid · yellow target · orange obstacles');
 if(tab!==5&&rotor)rotor.pause();
 if($b('bench').classList.toggle)$b('bench').classList.toggle('flying',isWorld())
});
function quickFlight(){flyNow25()}
if($b('fast'))$b('fast').onclick=()=>{openStudio(false);quickFlight()};
if(window.location&&typeof URLSearchParams!=='undefined'&&raceCode()){
 const w=$b('begin');w.textContent='Open race invite →';w.onclick=()=>{openStudio(false);go(9)}
}
