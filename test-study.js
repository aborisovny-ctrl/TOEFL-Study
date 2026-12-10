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
 const doc={querySelector:node,querySelectorAll:()=>[],addEventListener(){},createElement:()=>node('new'),body:node('body'),documentElement:{dataset:{version:'2.1.0'}}};
 const storeMap=new Map();const store={getItem:k=>storeMap.get(k)||null,setItem:(k,v)=>storeMap.set(k,v)};
 const code=scripts.slice(0,5).map(p=>src[p]).join('\n')+
 '\nconst out={};out.course=$(\"#main\").innerHTML.includes(\"Курс английского\");lessonId=stageTopics(STAGES[0])[0].id;course();out.lesson=$(\"#main\").innerHTML.includes(\"lesson-answer\");$(\"#lesson-answer\").value=\"g\";$(\"#check-drill\").onclick();out.drill=$(\"#drill-feedback\").textContent.startsWith(\"Верно\");lessonId=null;go(\"practice\");out.practice=$(\"#main\").innerHTML.includes(\"practice-style\");const audioTask=PRACTICE.find(p=>p.level===\"A0\"&&p.audio);practiceStyle=\"study\";openTask(audioTask);out.audioStudy=$(\"#main\").innerHTML.includes(\"id=\\\"slow\\\"\");practiceStyle=\"test\";openTask(audioTask);out.audioTest=run.test&&!run.heard&&$(\"#main\").innerHTML.includes(\"id=\\\"taskbody\\\" hidden\")&&!$(\"#main\").innerHTML.includes(\"id=\\\"slow\\\"\");go(\"cards\");cardModule=String(STAGES[0].v);cardDirection=\"ru\";startCards();cards();out.reverse=$(\"#card-area\").innerHTML.includes(\"recall-input\");$(\"#recall-input\").value=TOPICS.find(t=>t.id===queue[pos]).title;$(\"#recall-check\").onclick();out.recall=flipped;go(\"sheet\");out.sheet=$(\"#main\").innerHTML.includes(\"Конспект\");go(\"progress\");out.progress=$(\"#main\").innerHTML.includes(\"Прогресс\");go(\"rules\");out.rules=$(\"#main\").innerHTML.includes(\"Официальный формат ETS\");const old=validate({mastered:{t1:true},reviews:{},quiz:{},practice:{}});out.migration=old.mastered.t1===true&&Object.keys(old.drafts).length===0;const sample=PRACTICE.find(p=>p.type===\"write\");old.drafts[sample.id]=\"\";const rt=validate(JSON.parse(JSON.stringify(old)));out.draft=Object.hasOwn(rt.drafts,sample.id)&&rt.drafts[sample.id]===\"\";const p=PRACTICE.find(p=>p.id===\"y1\");out.cloze=correctTaskAnswer(p,\"frequent able\")&&correctTaskAnswer(p,\"quent reliable\")&&!correctTaskAnswer(p,\"frequent wrong\");out.beginnerDrills=Object.keys(BEGINNER_DRILLS).length===26;return out;';
 const out=new Function('document','localStorage','navigator','window','location','clearInterval','setInterval','alert','confirm',code)(doc,store,{onLine:true},{scrollTo(){}},{protocol:'https:',hostname:'example.test'},()=>{},()=>0,()=>{},()=>true);
 for(const [k,v] of Object.entries(out))assert(v,'UI/logic check failed: '+k);
 const cacheAssets=JSON.parse(src['sw.js'].match(/const ASSETS=(\[[^\n]+\]);/)[1]);
 for(const p of PRACTICE.filter(p=>p.file))assert(cacheAssets.includes('./'+p.file),'Missing audio asset '+p.id);
 assert(src['index.html'].includes('data-version="2.1.0"')&&src['sw.js'].includes('toefl-study-v2.1.0'),'Version/cache mismatch');
 return {cards:TOPICS.length,vocabulary:TOPICS.filter(t=>t.id.startsWith('v')).length,lessons:TOPICS.filter(t=>t.id.startsWith('l')).length,practice:PRACTICE.length,uiChecks:Object.keys(out),rangeChecks:10,syntax:scripts.length,assets:cacheAssets.length};
}
if(typeof module!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');const names=['data.js','foundation.js','practice-bank.js','course-ui.js','app.js','sw.js','index.html'];const src=Object.fromEntries(names.map(name=>[name,fs.readFileSync(path.join(__dirname,name),'utf8')]));console.log(JSON.stringify(runChecks(src),null,2));}
