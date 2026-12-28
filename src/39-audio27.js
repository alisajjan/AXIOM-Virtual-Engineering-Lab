// Prefer a local device voice for the full answer. Embedded briefs are finite.
let brief27=null;
function cancelBrief27(){
 if(brief27){brief27.pause();brief27=null}
}
function voiceKey27(){
 const e=issues27()[0],f=taxi26.f,answer=lab27.answer||ask27('');
 if(e)return e.page==='fit'?'fit':e.label.startsWith('Short')?'short':e.label.startsWith('Reverse')?'reverse':e.label.startsWith('Open')?'open':'swap';
 if(f?.fault)return f.fault==='motor'?'loss':'drained';
 if(/pack\.|battery|storage|capacity .*Range/i.test(answer))return 'pack';
 if(/windings|coil|duct surrounds|lift units/.test(answer))return 'motor';
 if(/All six/.test(answer))return 'wire';
 if(/acceleration/.test(answer))return 'load';
 if(/led at/.test(answer))return 'lab';
 if(f)return distance26(f)<4?'approach':'travel';
 return /I can check/.test(answer)?'help':'ready'
}
function speak27(){
 if(localVoices24().length&&window.SpeechSynthesisUtterance){say24(lab27.answer||ask27(''));return}
 stop24();
 const clip=window.voiceBank27?.[voiceKey27()];
 if(!clip||typeof Audio==='undefined'){voiceNote24('Audio unavailable. Read the text above.');return}
 const a=brief27=new Audio('data:audio/ogg;base64,'+clip.audio);
 const fail=()=>{if(a===brief27)voiceNote24('This browser cannot play the audio summary.')};
 a.onplaying=()=>{if(a===brief27)voiceNote24('Playing offline summary')};
 a.onended=()=>{if(a===brief27){voiceNote24('Summary complete');brief27=null}};
 a.onerror=fail;
 try{const r=a.play();if(r)r.catch(fail)}catch{fail()}
}
