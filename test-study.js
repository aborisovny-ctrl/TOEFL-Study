function runChecks(src){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const scripts=['data.js','foundation.js','practice-bank.js','course-ui.js','app.js','sw.js'];
 for(const p of scripts)new Function(src[p]);
 const d=new Function(src['data.js']+'\n'+src['foundation.js']+'\n'+src['practice-bank.js']+'\nreturn {MODULES,TOPICS,PRACTICE,STAGES};')();
 const {MODULES,TOPICS,PRACTICE,STAGES}=d;
 const examKinds=['Complete the Words','Read in Daily Life','Read an Academic Passage','Listen and Choose a Response','Listen to a Conversation','Listen to an Announcement','Listen to an Academic Talk','Build a Sentence','Write an Email','Write for an Academic Discussion','Listen and Repeat','Take an Interview'];
 assert(new Set(TOPICS.map(t=>t.id)).size===TOPICS.length,'Duplicate topic IDs');
 assert(new Set(PRACTICE.map(p=>p.id)).size===PRACTICE.length,'Duplicate task IDs');
 for(const t of TOPICS){assert(MODULES[t.m]&&t.title&&t.front&&t.back&&t.example&&t.explain,'Missing topic data '+t.id);assert(t.quiz.q&&t.quiz.why&&t.quiz.opts.length===4&&new Set(t.quiz.opts).size===4&&!!t.quiz.opts[t.quiz.a],'Invalid quiz '+t.id)}
 for(const p of PRACTICE){
  assert(STAGES.some(s=>s.level===p.level)&&MODULES[p.m]&&p.prompt,'Invalid task '+p.id);
  if(p.type==='mc')assert(p.opts.length===4&&new Set(p.opts).size===4&&!!p.opts[p.a]&&p.why,'Bad MC '+p.id);
  if(p.type==='order')assert(p.answers.every(a=>a.toLowerCase().split(/\s+/).sort().join(' ')===p.tokens.join(' ').toLowerCase().split(/\s+/).sort().join(' ')),'Bad order '+p.id);
  if(p.type==='text'&&p.kind.startsWith('Complete the Words')){const blanks=[...p.prompt.matchAll(/\b([a-zA-Z]+)(_+)/g)];const full=p.answers.map(a=>a.split(' ')).find(a=>a.length===blanks.length&&a.every((w,i)=>w.toLowerCase().startsWith(blanks[i][1].toLowerCase())&&w.length===blanks[i][1].length+blanks[i][2].length));assert(!!full,'Bad cloze lengths '+p.id)}
  if(['speak','write'].includes(p.type))assert(p.model&&p.rubric&&p.seconds>0,'Missing model or timer '+p.id);
 }
 for(const l of ['B1','B2','C1'])for(const k of examKinds)assert(PRACTICE.some(p=>p.level===l&&p.kind===k),'Missing '+l+' '+k);
 const handlers={};const ranges=new Function('self',src['sw.js']+'\nreturn parseByteRange;')({addEventListener:(k,fn)=>handlers[k]=fn});
 for(const [range,size,expected] of [['bytes=0-1',10,[0,1]],['bytes=3-',10,[3,9]],['bytes=-4',10,[6,9]],['bytes=-20',10,[0,9]],['bytes=7-99',10,[7,9]],['bytes=10-',10,null],['bytes=5-3',10,null],['bytes=-0',10,null],['bytes=0-1,3-5',10,null],['bytes=0-1',0,null]]){const r=ranges(range,size);assert(JSON.stringify(r?[r.start,r.end]:null)===JSON.stringify(expected),'Bad byte range '+range)}
 const nodes=new Map();
 function node(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',textContent:'',value:'',dataset:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},querySelector(s){return node(k+'/'+s)},querySelectorAll(){return[]},addEventListener(){},replaceChildren(){},append(){},after(){},pause(){},showModal(){},close(){},remove(){},click(){this.onclick?.()}});return nodes.get(k)}
 const doc={querySelector:node,querySelectorAll:()=>[],addEventListener(){},createElement:()=>node('new'),body:node('body'),documentElement:{dataset:{version:'2.4.0'}}};
 const storeMap=new Map();const store={getItem:k=>storeMap.get(k)||null,setItem:(k,v)=>storeMap.set(k,v)};
 const code=scripts.slice(0,5).map(p=>src[p]).join('\n')+
 '\nconst out={};out.course=$(\"#main\").innerHTML.includes(\"Курс английского\");lessonId=stageTopics(STAGES[0])[0].id;course();out.lesson=$(\"#main\").innerHTML.includes(\"lesson-answer\");$(\"#lesson-answer\").value=\"g\";$(\"#check-drill\").onclick();out.drill=$(\"#drill-feedback\").textContent.startsWith(\"Верно\");lessonId=null;go(\"practice\");out.practice=$(\"#main\").innerHTML.includes(\"practice-style\");const audioTask=PRACTICE.find(p=>p.level===\"A0\"&&p.audio);practiceStyle=\"study\";openTask(audioTask);out.audioStudy=$(\"#main\").innerHTML.includes(\"id=\\\"slow\\\"\");practiceStyle=\"test\";openTask(audioTask);out.audioTest=run.test&&!run.heard&&$(\"#main\").innerHTML.includes(\"id=\\\"taskbody\\\" hidden\")&&!$(\"#main\").innerHTML.includes(\"id=\\\"slow\\\"\");go(\"cards\");cardModule=String(STAGES[0].v);cardDirection=\"ru\";startCards();cards();out.reverse=$(\"#card-area\").innerHTML.includes(\"recall-input\");$(\"#recall-input\").value=TOPICS.find(t=>t.id===queue[pos]).title;$(\"#recall-check\").onclick();out.recall=flipped;go(\"sheet\");out.sheet=$(\"#main\").innerHTML.includes(\"Конспект\");go(\"progress\");out.progress=$(\"#main\").innerHTML.includes(\"Прогресс\");go(\"rules\");out.rules=$(\"#main\").innerHTML.includes(\"Официальный формат ETS\");const old=validate({mastered:{t1:true},reviews:{},quiz:{},practice:{}});out.migration=old.mastered.t1===true&&Object.keys(old.drafts).length===0;const sample=PRACTICE.find(p=>p.type===\"write\");old.drafts[sample.id]=\"\";const rt=validate(JSON.parse(JSON.stringify(old)));out.draft=Object.hasOwn(rt.drafts,sample.id)&&rt.drafts[sample.id]===\"\";const p=PRACTICE.find(p=>p.id===\"y1\");out.cloze=correctTaskAnswer(p,\"frequent able\")&&correctTaskAnswer(p,\"quent reliable\")&&!correctTaskAnswer(p,\"frequent wrong\");out.beginnerDrills=Object.keys(BEGINNER_DRILLS).length===26;return out;';
 const out=new Function('document','localStorage','navigator','window','location','clearInterval','setInterval','alert','confirm',code)(doc,store,{onLine:true},{scrollTo(){}},{protocol:'https:',hostname:'example.test'},()=>{},()=>0,()=>{},()=>true);
 for(const [k,v] of Object.entries(out))assert(v,'UI/logic check failed: '+k);
 const cacheAssets=JSON.parse(src['sw.js'].match(/const ASSETS=(\[[^\n]+\]);/)[1]);
 assert(!cacheAssets.some(p=>/\.mp3$/i.test(p)),'Legacy MP3s must not be precached');
 assert(src['index.html'].includes('data-version="2.4.0"')&&src['sw.js'].includes('toefl-study-v2.4.0'),'Version/cache mismatch');

 // Targeted v2.2 audio and learning regression checks. Browser APIs are mocked.
 const app=src['app.js'];
 const cut=(name,next)=>app.slice(app.indexOf('function '+name+'('),app.indexOf(next,app.indexOf('function '+name+'(')));
 const speech=app.slice(app.indexOf('let speechGeneration='),app.indexOf('function quiz'));
 const synth={cancel(){},getVoices(){return [{lang:'ru-RU',name:'Russian'},{lang:'en-US',name:'Enhanced',localService:true},{lang:'en-GB',name:'English'}]},speak(u){this.calls.push(u)},calls:[]};
 const speechApi=new Function('window','speechSynthesis','SpeechSynthesisUtterance','alert',speech+'\nfunction stopSpeech(){speechGeneration++;speechSynthesis.cancel()}\nreturn {englishVoice,audioSegments,speak,stopSpeech,voiceDescription,voicePool};')({speechSynthesis:synth},synth,function(t){this.text=t},()=>{});
 assert(speechApi.englishVoice(synth.getVoices()).name==='Enhanced','English voice preference');
 const premium={lang:'en-US',name:'Premium',localService:true},enhanced={lang:'en-US',name:'Enhanced',localService:true},standard={lang:'en-US',name:'Standard',localService:true,default:true},remote={lang:'en-US',name:'Premium remote',localService:false},gb={lang:'en-GB',name:'Enhanced UK',localService:true};
 assert(speechApi.englishVoice([standard,enhanced,premium,remote])===premium,'Premium local first');
 assert(speechApi.englishVoice([standard,enhanced,remote],1)===enhanced,'No downgrade to standard for second speaker');
 assert(speechApi.englishVoice([standard,gb])===gb,'Enhanced English before standard US');
 assert(speechApi.englishVoice([standard,remote])===standard,'Local fallback before remote');
 assert(speechApi.voiceDescription([standard]).includes('Резервный')&&speechApi.voiceDescription([enhanced]).includes('Улучшенный'),'Explicit fallback status');
 assert(speechApi.voicePool([{lang:'ru-RU',name:'Premium',localService:true}]).length===0,'Reject non-English voices');

 const turns=speechApi.audioSegments('Student: Hello. Assistant: Hi. Student: Thanks.');
 assert(turns.length===3&&turns[0].voice===turns[2].voice&&turns[1].voice!==turns[0].voice,'Dialogue roles');
 speechApi.speak('Student: Hello. Assistant: Hi.');speechApi.stopSpeech();synth.calls[0].onend();assert(synth.calls.length===1,'Cancelled speech must not resume');
 const task={audio:'test'},status={};let studyCall=null;
 new Function('$','pi','speak','voiceDescription','let audioRequest=0;'+cut('playStudyAudio','function stopSpeech')+';playStudyAudio(pi,.75)')(()=>status,task,(...args)=>studyCall=args,()=> 'Enhanced');
 assert(studyCall&&studyCall[0]===task.audio&&studyCall[1]===.75*.95,'Study uses synthesized speech at requested speed');
 assert(!cut('showTask','const wordCount').includes('id="taskaudio"')&&!cut('playTestAudio','function selfReviewMarkup').includes('taskaudio'),'No packaged playback paths');
 const r={heard:false},button={disabled:false},body={hidden:true};let finish,fail;
 new Function('$','run','pi','speak','voiceDescription',cut('playTestAudio','function selfReviewMarkup')+';playTestAudio(pi,run)')(s=>({'#natural':button,'#audio-status':status,'#taskbody':body}[s]||null),r,task,(t,rate,d,f)=>{finish=d;fail=f},()=> 'Enhanced');
 assert(button.disabled&&!r.heard&&body.hidden,'Test remains locked during playback');finish();fail();assert(r.heard&&!body.hidden&&button.disabled,'Test playback settles once');
 const draftState={drafts:{p:'old'},practice:{p:{draft:'previous'}}};
 const fresh=new Function('state','practiceStyle','p','cleanup','showTask','window','shuffle','let pi,run;'+cut('openTask','const normalize')+';openTask(p);return run;')(draftState,'test',{id:'p'},()=>{},()=>{},{scrollTo(){}},x=>x);
 assert(fresh.test&&fresh.draft==='','Test mode must not expose previous drafts');
 assert(['A0','A1','A2'].every(l=>PRACTICE.filter(p=>p.level===l&&p.id.startsWith('sound-')).length===4),'Beginner listening coverage');
 assert(src['course-ui.js'].includes('id="stagelistening"'),'Listening course route');
 assert(app.includes('!chunks.some(c=>c.size>0)')&&app.includes('recorder.onerror='),'Recording guards');
 assert(app.includes('request!==audioRequest')&&app.includes('Текст записи (после прослушивания)'),'Audio error and transcript guards');
 assert(app.includes('Четыре навыка')&&app.includes('Нет заданий по этим фильтрам.'),'Progress and empty state');
 const alphabetCheck=new Function(src['data.js']+'\n'+src['foundation.js']+'\n'+src['practice-bank.js']+'\n'+src['course-ui.js']+'\nreturn {ALPHABET,BEGINNER_EXAMPLES,letterSpeech};')();
 assert(alphabetCheck.ALPHABET.length===26&&new Set(alphabetCheck.ALPHABET.map(x=>x[0])).size===26,'All alphabet letters');
 assert(PRACTICE.filter(p=>p.id.startsWith('alpha-')).length===26,'Alphabet listening coverage');
 assert(Object.keys(alphabetCheck.BEGINNER_EXAMPLES).length===9,'Guided A0 examples');
 assert(alphabetCheck.letterSpeech('A')==='The letter A.'&&alphabetCheck.letterSpeech('Z')==='The letter zee.','Contextual letter pronunciation');
 assert(speechApi.audioSegments(['The letter A.','The letter B.']).length===2,'Separated letter utterances');
 assert(speechApi.audioSegments('Customer: Hi. Clerk: Hello.').length===2,'Clerk dialogue role');
 assert(speechApi.audioSegments('Researcher: Hi. Supervisor: Hello.').length===2,'Research dialogue role');
 assert(app.includes('id="voice-choice"')&&app.includes("localStorage.setItem('toefl-voice-uri'"),'Manual voice choice');
 return {targetedAudioLearningChecks:27,cards:TOPICS.length,vocabulary:TOPICS.filter(t=>t.id.startsWith('v')).length,lessons:TOPICS.filter(t=>t.id.startsWith('l')).length,practice:PRACTICE.length,uiChecks:Object.keys(out),rangeChecks:10,syntax:scripts.length,assets:cacheAssets.length};
}
if(typeof module!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');const names=['data.js','foundation.js','practice-bank.js','course-ui.js','app.js','sw.js','index.html'];const src=Object.fromEntries(names.map(name=>[name,fs.readFileSync(path.join(__dirname,name),'utf8')]));console.log(JSON.stringify(runChecks(src),null,2));}
