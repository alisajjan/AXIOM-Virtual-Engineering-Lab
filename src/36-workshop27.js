function top27(){
 const e=issues27()[0],s=history27();
 return '<div class="bar27"><b>'+(e?'Check · '+escText(e.label):'Ready · '+count27()+'/10 parts')+'</b><span>'+s.xp+' XP</span></div>'+
 '<div class="modes27">'+btn('Build &amp; wire','lab27:fit',true)+btn('Power','lab27:tune')+btn('Race','lab27:race')+btn('Data','lab27:data')+'</div>'+
 (e?'<p class="warn27">'+escText(e.text)+' '+btn('Inspect','lab27:'+e.page)+'</p>':'')
}
function badge27(){
 const t=lab27,e=issues27()[0],p=profile27(),count=t.d.patch.filter((j,i)=>i===j).length;
 return '<div class="bar27"><b>'+count27()+'/10 parts · '+count+'/6 lines</b><span>'+(e?'Locked':'Flight ready')+'</span></div>'+
 (t.reason?'<div class="warn27">'+escText(t.reason)+'</div>':'')+
 (e?'<div class="warn27"><b>'+escText(e.label)+'</b> · '+escText(e.text)+'</div>':'')+
 '<div class="stats27"><div>Mass<b>×'+p.mass.toFixed(2)+'</b></div><div>Drive<b>×'+p.power.toFixed(2)+'</b></div><div>Capacity<b>×'+p.capacity.toFixed(2)+'</b></div></div>'
}
const tabs27={fit:'Fit',tune:'Power',wire:'Wire',check:'Test',data:'Data'};
function work27(){
 const t=lab27,d=t.d,e=issues27()[0];
 if(t.page==='race')return roomPanel27();
 if(t.page==='sticks')return testPanel27();
 let body='';
 if(t.page==='fit')body='<div class="modes27">'+btn('Empty kit','empty27')+btn('Fit all','kit27')+btn(e?.page==='fit'?'Fit next':'Wiring →','next27',true)+'</div>'+
 '<div class="fitGrid27">'+names27.map((n,i)=>btn((fitted27(i)?'✓ ':'+ ')+n,'fit27:'+i,fitted27(i))).join('')+'</div>'+
 '<p>Tap a part to install or remove it. Start with the hull. Removing a connected part releases its lines.</p>'+rowB(btn('Exterior','view27:fit'),btn('Inside','view27:wires'),'<button id="spinTaxi26" data-act="spinTaxi26">'+(taxi26.spin?'Stop orbit':'Spin 360°')+'</button>');
 if(t.page==='tune')body=Object.entries(choices27).map(([k,items])=>'<div class="label27">'+({pack:'Energy pack',motor:'Motor set',skin:'Body finish'})[k]+'</div>'+rowB(...items.map((s,i)=>btn(s,'pick27:'+k+'-'+i,d[k]===i)))).join('')+
 rowB(btn('Copper core','view27:motor'),btn('Cells','view27:battery'),btn('Exterior','view27:'))+
 '<p>Range adds capacity and mass. Boost gives faster response at higher draw. These are game profiles. The finish is cosmetic. The motor cutaway illustrates one stator.</p>';
 if(t.page==='wire')body='<div class="modes27">'+btn('Clear leads','strip27')+btn('Connect all','wire27',true)+'</div>'+
 '<p>'+(t.port<0?'Tap a source on the left and then its destination on the right.':'Selected '+pads27[t.port][0]+' · choose a destination.')+'</p>'+
 '<div class="pads27">'+pads27.map(([a,b],i)=>btn(a,'from27:'+i,t.port===i)+btn(d.patch[i]===-1?'Open':'→ '+pads27[d.patch[i]][1]+' ×','unplug27:'+i,d.patch[i]===i)+btn(b,'to27:'+i)).join('')+'</div><small>Middle buttons disconnect. The four outputs represent fan harnesses.</small>';
 if(t.page==='check')body='<h3>Failure lab</h3><p>Each exercise sets a known wiring fault. Trace it, ask JARVIS and repair the circuit. Undo restores the previous wiring.</p>'+
 '<div class="fitGrid27">'+[['Polarity','reverse'],['Short','short'],['Open fan','open'],['Swap fans','swap']].map(([n,k])=>btn(n,'challenge27:'+k)).join('')+'</div>'+
 '<h3>Flight experiments</h3><p>Take off and open Faults under the sticks to stop one fan or drain the battery in the simulation.</p>'+btn('Compare builds','lab27:data');
 if(t.page==='data')body=data27();
 return '<section class="work27"><div class="bar27">'+btn('← Hangar','lab27:')+'<b>eVTOL / Lab</b>'+btn('Undo','undo27')+'</div>'+
 '<div class="modes27">'+Object.entries(tabs27).map(([k,v])=>btn(v,'lab27:'+k,k===t.page)).join('')+'</div>'+
 (taxi26.help?coach27():'')+badge27()+
 (e?rowB(btn('Repair first','repair27',true),btn('Why?','guide26')):'')+body+
 (!e?'<div class="take26">'+btn('Take off ↗','start26:fly',true)+btn('Auto route','start26:auto')+'</div>':'')+
 '<small>Relative game settings · '+(t.saved||'Local design')+'</small></section>'
}
function data27(){
 const t=lab27,p=t.probe,s=history27();
 return '<h3>Performance lab</h3><small>Simulated Summit runs · '+['Light','Standard','Heavy'][taxi26.load]+' payload · '+['calm','west wind','east wind'][taxi26.wind]+'</small>'+
 rowB(btn('Run 9 builds','review27',true),btn('Train ML','train27'))+
 (p?p.trace.map(([name,tool,result])=>'<article><b>'+name+'</b> · '+escText(tool)+'<p>'+escText(result)+'</p></article>').join('')+
 (p.rows.length?rowB(btn('Use fastest','use27:fastest'),btn('Use reserve','use27:reserve'),btn('CSV','csv27'))+
 '<table><thead><tr><th>Kit</th><th>4 m</th><th>Route</th><th>Left</th></tr></thead><tbody>'+p.rows.map(r=>'<tr><td>'+choices27.pack[r.pack]+' / '+choices27.motor[r.motor]+'</td><td>'+r.climb.toFixed(2)+' s</td><td>'+r.time.toFixed(1)+' s</td><td>'+r.energy.toFixed(1)+'%</td></tr>').join('')+'</tbody></table>':''):'<p>Run the solver across every pack and motor pair. Train ML compares a local model with the simulator.</p>')+
 '<h3>Local best · '+s.xp+' XP</h3><small>Valid touchdown +25, pad accuracy up to +50, manual flight +25, level turning speed up to +25. Best five on this browser.</small>'+
 s.best.map((v,i)=>'<div class="bar27"><b>#'+(i+1)+' · '+v.points+' XP</b><span>'+v.time+' s · '+(v.manual?'Manual':'Assisted')+'</span></div>').join('')+
 '<h3>Device check</h3>'+btn('Test controls','padTest27')+'<p>In flight, check the left and right stick percentages, renderer and frame rate under the controls. Use Full view to enlarge the scene.</p>'
}
function toolsFlight27(){
 return '<details class="exercise27"><summary>Faults &amp; device check</summary>'+
 '<p>Above 1 m, trigger a fault to see its effect. These end the flight.</p>'+rowB(btn('Stop fan 1','fault27:motor'),btn('Drain pack','fault27:battery'))+
 '<small id="perf27">Measuring frame rate…</small></details>'
}
let clock27=0,frames27=0;
hooks.frame.push(()=>{
 if(!taxiLive26())return;
 const now=performance.now();frames27++;
 if(now-clock27<800)return;
 const el=$b('perf27');
 if(el)el.textContent=(ink.dataset?.renderer||'Canvas')+' · '+Math.round(1000*frames27/(now-clock27))+' fps · '+W+' × '+H+' · '+(rc24.held.size||0)+' active sticks';
 clock27=now;frames27=0
});
