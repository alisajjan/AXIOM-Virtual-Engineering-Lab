function recoveryPanel(){
 let original='';
 try{original=localStorage.getItem('axiom.pilot.r2.original')}catch{}
 const held=[...localStores].filter(([key,x])=>!x.ok).map(([key])=>key===journal.storage?'flight log':'progress');
 return (held.length?'<p role="alert">Session only for '+held.join(' and ')+'. Stored data was unreadable, changed elsewhere or unavailable. Export before closing.</p>':'')+
 rowB(btn('Backup this session','backupSession'))+(saveWarning?'<p role="alert">'+escText(saveWarning)+'</p>':'')+
 (original?rowB(btn('Download first autosave','firstSave')):'')+
 '<p>Keep a local JSON copy before switching devices. The first saved design before an R2 edit is kept separately on this browser.</p>'
}
hook({backupSession:()=>saveObject('AXIOM-session.json',JSON.stringify({design:S,flights:journal.rows,progress:awards,localScores:leaderboard22}), 'application/json'),firstSave:()=>{
 try{const original=localStorage.getItem('axiom.pilot.r2.original');if(original)saveObject('AXIOM-first-design.json',original,'application/json');else hint('Original no longer available')}catch{hint('Storage unavailable')}
}});
window.addEventListener('storage',e=>{
 if((e.key===storageKey||e.key===null)&&!mission.inRoom&&!story)storeB()
});
mission.mountPanel.push(()=>{
 if(lockedB)hint(saveWarning);
 const tabs=$b('tabs'),active=tabs.querySelector?.('button.on');
 if(active&&tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=active.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2;
});
