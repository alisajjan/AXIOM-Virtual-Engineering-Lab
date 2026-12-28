// Browsing a component never modifies the mounted kit. An unfitted slot can
// render any of its variants from an ephemeral copy, including an empty kit.
const catalog24={open:false,variant:null};
const browsing24=()=>tab===0&&!story&&catalog24.open&&!studio.isolate;
function openCatalog24(){catalog24.open=true;catalog24.variant=null}
function previewIndex24(){
 return catalog24.variant??(studio.arms?trimOf(S).arm:has(S,selectedB)?S.parts[selectedB]:1)
}
function sample24(){
 const copy=clone(S),n=previewIndex24();
 if(studio.arms){
  if(!has(copy,'F'))copy.parts.F=1;
  copy.trim22={...makeTrim(),...copy.trim22,arm:n}
 }else copy.parts[selectedB]=n;
 return copy
}
function previewName24(){
 const k=kind(selectedB),n=previewIndex24();
 return (studio.arms?armProfiles[n][0]+' arm':table[k][n][0]+' '+shortNames[k].toLowerCase())+
 (has(S,selectedB)&&n===(studio.arms?trimOf(S).arm:S.parts[selectedB])?' · fitted':' · preview')
}
function catalogTools24(){
 if(!browsing24())return '';
 return '<div class="part24">'+btn('‹','sample24:prev')+'<strong>'+escText(previewName24())+'</strong>'+btn('›','sample24:next')+'</div>'+
 '<div class="actions24">'+btn('Full drone','whole24')+btn(studio.apart?'Close layers':'Inside','apart22',studio.apart)+btn('Ask JARVIS','partAsk24')+'</div>'+
 '<small>Rotate to inspect. Choose a variant below to fit it.</small>'
}
function whole24(){
 catalog24.open=false;studio.isolate=studio.spin=studio.cut=studio.apart=false;
 resetPose22();refresh();$b('inner').scrollTop=0
}
hook({
 whole24,
 sample24:step=>{catalog24.variant=(previewIndex24()+(step==='next'?1:2))%3;refresh()},
 partAsk24:()=>{
  const name=studio.arms?'arms':selectedB;
  go(4);askB('explain '+name)
 }
});
mission.hooks.unshift((op,arg)=>{
 if(tab===0&&!story){
  if(['swap','arm22','slot','remove'].includes(op)){
   if(!studio.isolate)openCatalog24();
   if(op==='remove'){studio.isolate=false;openCatalog24()}
   catalog24.variant=null
  }
  if(op==='tab'&&arg==='0'&&browsing24()){whole24();return true}
 }
 return false
});
mission.mountPanel.push(()=>{
 if(browsing24()&&!lockedB)hint(previewName24()+' · drag to orbit')
});
function drawCatalog24(){
 if(ink.dataset)ink.dataset.component=browsing24()||tab===0&&studio.isolate?(studio.arms?'arms':selectedB):'';
 if(!browsing24())return false;
 drawIsolated(sample24());return true
}
// Mark each mounted location when the stack is opened. Clicking a tag selects
// that slot through the usual hit list without changing the assembly.
function labels24(){
 const map={E:'ESC',C:'FC',B:'BAT',F:'FRAME'};
 for(const hit of hits){
  if(!has(S,hit.id))continue;
  const {x,y,id}=hit;
  const central=map[id],dx=central?({E:-1,C:1,B:1,F:-1})[id]:(x<W/2?-1:1);
  const u=clamp(x+dx*(central?Math.min(105,W*.26):24),26,W-26);
  const v=clamp(y+(central?({E:-19,C:-26,B:26,F:18})[id]:id[0]==='P'?-13:12),16,H-16);
  strokeB([[x,y],[u,v]],'#aadfd4ac',1);
  const w=central?46:29;
  ctx.save();ctx.fillStyle='#071924ee';ctx.fillRect(u-w/2,v-10,w,20);
  ctx.fillStyle=selectedB===id?'#ffc266':'#9cf6df';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px monospace';ctx.fillText(central||id,u,v);ctx.restore();
  hit.x=u;hit.y=v
 }
}
