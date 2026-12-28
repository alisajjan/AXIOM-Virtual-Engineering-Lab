// Independent, versioned eVTOL design. All ratios below are game settings.
const names27=['Hull','Cabin','Doors','Gear','Pack','Control board','Fan 1 · FR','Fan 2 · FL','Fan 3 · RR','Fan 4 · RL'];
const pads27=[['Pack +','Bus +'],['Pack −','Bus −'],['OUT 1','Fan 1'],['OUT 2','Fan 2'],['OUT 3','Fan 3'],['OUT 4','Fan 4']];
const choices27={pack:['Sprint','Tour','Range'],motor:['Eco','Cruise','Boost'],skin:['Pearl','Pacific','Ember']};
const designKey27='axiom.airtaxi.design.27',scoreKey27='axiom.airtaxi.scores.27';
const fresh27=()=>({v:1,bits:1023,patch:[0,1,2,3,4,5],pack:1,motor:1,skin:0});
const valid27=d=>d?.v===1&&Number.isInteger(d.bits)&&d.bits>=0&&d.bits<=1023&&(!d.bits||d.bits%2===1)&&
 ['motor','pack','skin'].every(k=>[0,1,2].includes(d[k]))&&Array.isArray(d.patch)&&d.patch.length===6&&d.patch.every(j=>Number.isInteger(j)&&j>=-1&&j<6);
function read27(key,accept,otherwise){
 try{const v=JSON.parse(localStorage.getItem(key));if(accept(v))return v}catch{}
 return otherwise
}
const lab27={d:read27(designKey27,valid27,fresh27()),page:'',view:'',port:-1,reason:'',undo:[],revision:1,answer:'',probe:null,saved:'',metrics:null};
const fitted27=(k,d=lab27.d)=>!!(d.bits&(1<<k));
const count27=(d=lab27.d)=>names27.filter((_,j)=>fitted27(j,d)).length;
const copy27=d=>({...d,patch:d.patch.slice()});
function profile27(d=lab27.d,load=taxi26.load){
 return {mass:1+.25*load+[-.08,0,.19][d.pack]+[-.03,0,.05][d.motor],
  power:[.81,1,1.24][d.motor],draw:[.85,1,1.28][d.motor],capacity:[.7,1,1.38][d.pack]}
}
function issues27(d=lab27.d){
 const errors=[],push=(label,text,page,fix)=>errors.push({label,text,page,fix});
 names27.forEach((s,j)=>{if(!fitted27(j,d))push('Missing '+s,'Install '+s+' in the assembly.','fit',b=>b.bits|=1<<j)});
 const w=d.patch;
 if(w[0]===w[1]&&w[0]>=0)push('Short circuit','Both pack leads share a pad. Separate + and − before starting.','wire',b=>{b.patch[0]=0;b.patch[1]=1});
 if(w[0]===1&&w[1]===0)push('Reverse polarity','The two supply leads are reversed. Match + to + and − to −.','wire',b=>{b.patch[0]=0;b.patch[1]=1});
 w.forEach((a,j)=>{
  if(a===j)return;
  const [from,to]=pads27[j];
  push(a<0?'Open line · '+from:'Wrong pad · '+from,from+(a<0?' is disconnected.':' goes to '+pads27[a][1]+'.')+' Connect it to '+to+'.','wire',b=>b.patch[j]=j)
 });
 return errors
}
function store27(){
 const t=lab27;t.revision++;t.port=-1;t.probe=null;t.reason=t.answer='';dirty=true;
 try{localStorage.setItem(designKey27,JSON.stringify(t.d));t.saved='Saved locally'}catch{t.saved='Session only'}
}
function change27(fn){
 const t=lab27;if(taxi26.f||!taxiActive26()||net27.sock)return;
 const next=copy27(t.d);fn(next);
 if(!valid27(next))return;
 if(JSON.stringify(next)!==JSON.stringify(t.d)){
  t.undo.push(t.d);if(t.undo.length>55)t.undo.shift();t.d=next;store27()
 }
 refresh()
}
function mount27(i){
 const t=lab27;
 if(!names27[i]||!Number.isInteger(i))return;
 if(i&&!fitted27(0)){t.reason='Fit the hull first.';refresh();return}
 if(i===0&&count27()>1){t.reason='Remove the other parts first or choose Empty kit. Undo restores the kit.';refresh();return}
 change27(d=>{
  d.bits^=1<<i;
  if(!fitted27(i,d)){
   if(i===4||i===5||i>=6)d.patch=d.patch.map((p,n)=>i===5||(i===4&&(p<2||n<2))||(i>=6&&[p,n].includes(i-4))?-1:p)
  }
 })
}
function connect27(i){
 const t=lab27,j=t.port;
 if(!pads27[j]||!pads27[i]){t.reason='Choose a source on the left, then a destination on the right.';refresh();return}
 if(!fitted27(5)||!fitted27(j<2?4:5)||!fitted27(i<2?5:i+4)){t.reason='Fit the pack, control board and the selected fan before wiring.';refresh();return}
 t.port=-1;change27(d=>d.patch[j]=i)
}
function page27(name,reset=true){
 if(taxi26.f||!taxiActive26())return;
 if(!['','fit','tune','wire','check','data','race','sticks'].includes(name))return;
 if(name!=='race'&&net27.sock)closeNet27();
 if(stickTest27())neutral();
 const t=lab27;t.page=name;t.port=-1;t.reason=t.answer='';taxi26.help=false;taxi26.spin=false;taxi26.part=0;taxi26.showFlow=false;stop24();
 setView27(name==='wire'?'wires':name==='tune'?'motor':name==='fit'?'fit':'',false);
 refresh();if(reset)$b('inner').scrollTop=0
}
function setView27(name,render=true){
 if(!['wires','motor','fit','battery',''].includes(name))return;
 lab27.view=name;fitTaxi26();
 if(name==='wires'){pitch=1.39;yaw=0}
 if(name==='motor'){pitch=.63;yaw=-.4}
 if(name==='battery'){pitch=.52;yaw=.48}
 if(render)refresh()
}
function repair27(){
 const e=issues27()[0];if(!e)return;
 change27(e.fix)
}
function step27(){
 const e=issues27()[0];if(!e)return page27('check');
 if(e.page==='fit')repair27();else page27('wire')
}
function challenge27(k){
 const t=lab27;if(!['reverse','short','open','swap'].includes(k))return;
 if(count27()!==10){t.reason='Finish fitting the kit before running this exercise.';refresh();return}
 change27(d=>{d.patch={reverse:[1,0,2,3,4,5],short:[0,0,2,3,4,5],open:[0,1,2,-1,4,5],swap:[0,1,3,2,4,5]}[k]});
 page27('wire')
}
hook({
 lab27:page27,view27:name=>setView27(name),fit27:i=>mount27(+i),next27:step27,
 empty27:()=>{page27('fit');change27(d=>{d.bits=0;d.patch.fill(-1)})},
 kit27:()=>change27(d=>{d.bits=1023}),wire27:()=>{if(count27()===10)change27(d=>d.patch=fresh27().patch);else{lab27.reason='Fit all ten parts first.';refresh()}},
 strip27:()=>change27(d=>d.patch.fill(-1)),repair27,challenge27,
 undo27:()=>{if(lab27.undo.length&&!taxi26.f&&!net27.sock){lab27.d=lab27.undo.pop();store27();refresh()}},
 from27:i=>{lab27.port=+i;lab27.reason='';refresh()},to27:i=>connect27(+i),
 unplug27:i=>change27(d=>d.patch[+i]=-1),
 pick27:i=>{const [k,j]=i.split('-');if(!Object.keys(choices27).includes(k))return;setView27(k==='pack'?'battery':k==='motor'?'motor':'',false);change27(d=>d[k]=+j)}
});
mission.depart.push(from=>{if(from===taxiTab26){closeNet27();lab27.view=lab27.page=lab27.answer='';stop24()}});
