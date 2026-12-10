/* Guided course dashboard. Original learning checks, not validated proficiency tests. */
let courseStage='A0', lessonId=null, studyMinutes=60, targetLevel='B2', diagnostic=null;
try{const c=JSON.parse(localStorage.getItem('toefl-course-preferences-v2')||'{}');if(STAGES.some(s=>s.level===c.stage))courseStage=c.stage;if([30,60,90,120].includes(c.minutes))studyMinutes=c.minutes;if(['B2','C1'].includes(c.target))targetLevel=c.target}catch{}
function saveCoursePrefs(){try{localStorage.setItem('toefl-course-preferences-v2',JSON.stringify({stage:courseStage,minutes:studyMinutes,target:targetLevel}))}catch{}}
const stageTopics=s=>TOPICS.filter(t=>t.m===s.m), stageWords=s=>TOPICS.filter(t=>t.m===s.v);
const lessonDone=t=>!!state.mastered[t.id]&&state.quiz[t.id]?.last===true;
function stageSummary(s){const ts=stageTopics(s),vs=stageWords(s),ps=PRACTICE.filter(p=>p.level===s.level);return {lessons:ts.length,done:ts.filter(lessonDone).length,words:vs.length,reviewed:vs.filter(t=>state.reviews[t.id]).length,practice:ps.length,completed:ps.filter(p=>state.practice[p.id]&&state.practice[p.id].last!==false).length}}
function course(){
 const root=$('#main'),s=STAGES.find(s=>s.level===courseStage)||STAGES[0];
 if(diagnostic){drawDiagnostic();return}
 if(lessonId){const t=TOPICS.find(x=>x.id===lessonId&&x.m===s.m);if(t){drawLesson(s,t);return}lessonId=null}
 const sums=STAGES.map(stageSummary),cur=stageSummary(s), next=stageTopics(s).find(t=>!lessonDone(t)), pct=Math.round(100*cur.done/cur.lessons);
 const alloc=[Math.round(studyMinutes*.20),Math.round(studyMinutes*.20),Math.round(studyMinutes*.20),Math.round(studyMinutes*.15),Math.round(studyMinutes*.15)];alloc.push(studyMinutes-alloc.reduce((a,b)=>a+b,0));
 root.innerHTML='<h2>Курс английского · с нуля до TOEFL</h2>'+
 '<section class="panel"><h3>Начните с подходящего уровня</h3><p>Сначала учим английский, затем ускоряем экзаменационную практику. Все уровни открыты. Проверка в приложении — учебная, не официальный CEFR или TOEFL.</p><div class="row"><button class="pill" id="diagnostic">Входная проверка</button><button class="pill" id="fromzero">Начать с нуля</button></div></section>'+
 '<section class="panel"><h3>Ваш маршрут</h3>'+STAGES.map((a,i)=>{const v=sums[i];return '<button class="pill stagepick '+(a.level===s.level?'selected':'')+'" data-level="'+a.level+'" style="display:block;width:100%;text-align:left;margin:7px 0"><span class="row spread"><strong>'+esc(a.level+' · '+a.title)+'</strong><small>'+v.done+'/'+v.lessons+' уроков</small></span><div class="bar"><i style="width:'+Math.round(100*v.done/v.lessons)+'%"></i></div></button>'}).join('')+
 '<p class="muted">B2 = TOEFL 4–4.5; C1 = 5–5.5. Уточните требование вуза. A0 — условное обозначение старта до A1.</p><label class="muted">Цель</label><select id="target"><option value="B2" '+(targetLevel==='B2'?'selected':'')+'>B2 — 4–4.5</option><option value="C1" '+(targetLevel==='C1'?'selected':'')+'>C1 — 5–5.5</option></select></section>'+
 '<section class="panel"><h2>'+esc(s.level+' · '+s.title)+'</h2><p>'+esc(s.goal)+'</p><div class="stats"><div class="stat"><strong>'+cur.done+'/'+cur.lessons+'</strong><span>Уроков</span></div><div class="stat"><strong>'+cur.reviewed+'/'+cur.words+'</strong><span>Слов изучено</span></div><div class="stat"><strong>'+cur.completed+'/'+cur.practice+'</strong><span>Практика</span></div></div><div class="bar"><i style="width:'+pct+'%"></i></div><div class="row"><button class="pill primary" id="resume">'+(next?'Продолжить: '+esc(next.title):'Повторить уроки')+'</button><button class="pill" id="stagewords">Лексика уровня</button><button class="pill" id="stagereview">Повторить слова</button><button class="pill" id="stagepractice">Все 4 навыка</button><button class="pill" id="stagecheck">Смешанный тест уровня</button></div><p class="muted">Урок засчитан, если вы отметили его освоенным и последний мини-тест верен. Это не подтверждение уровня CEFR.</p><details class="module"><summary>Все уроки уровня</summary>'+stageTopics(s).map((t,i)=>'<div class="topic"><div><h3>'+ (i+1)+'. '+esc(t.title)+'</h3><small>'+(lessonDone(t)?'Освоено и тест пройден':state.quiz[t.id]?.last===false?'Есть ошибка в тесте':'К изучению')+'</small></div><button class="pill" data-lesson="'+t.id+'">Открыть</button></div>').join('')+'</details></section>'+
 '<section class="panel"><h3>Ежедневный план</h3><label class="muted">Минут в день</label><select id="minutes">'+[30,60,90,120].map(n=>'<option '+(n===studyMinutes?'selected':'')+'>'+n+'</option>').join('')+'</select><table>'+[['Лексика и повторение',alloc[0]],['Новый урок и мини-тест',alloc[1]],['Аудирование: сначала смысл, затем текст',alloc[2]],['Чтение: смысл и детали',alloc[3]],['Письмо и устный ответ',alloc[4]],['Разбор ошибок, повтор трудного',alloc[5]]].map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+' мин</td></tr>').join('')+'</table><p>Учите 5–10 новых слов в контексте; повторяйте старые. Проговаривайте примеры вслух, затем составляйте свои. Один раз в неделю делайте смешанное повторение и разбирайте ошибки.</p><p class="muted">Ориентир Cambridge English: с нуля до B2 примерно 500–600 часов управляемого обучения, до C1 — 700–800. Приложение — часть программы; добавляйте живую речь, чтение и внешние занятия. Срок индивидуален.</p></section>'+
 '<section class="panel"><h3>Переход на следующий уровень</h3><p>Перед переходом проверьте, что понимаете новые тексты и записи без перевода, можете составлять собственные предложения и отвечать устно. Стремитесь к 80% и выше на новых учебных заданиях, но не считайте этот процент официальной оценкой.</p><p>На B1 начинайте все типы TOEFL без жёсткого таймера. На B2/C1 тренируйте темп, незнакомые темы и официальные пробные тесты.</p><a href="https://www.ets.org/toefl/test-takers/ibt/prepare.html" target="_blank" rel="noopener">Официальные материалы ETS</a><br><a href="https://www.ets.org/toefl/institutions/ibt/score-scale-update.html" target="_blank" rel="noopener">Шкала TOEFL и CEFR</a><br><a href="https://learnenglish.britishcouncil.org/" target="_blank" rel="noopener">British Council — дополнительный английский по уровням</a></section>';
 root.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{courseStage=b.dataset.level;lessonId=null;saveCoursePrefs();course()});
 root.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{lessonId=b.dataset.lesson;course();window.scrollTo(0,0)});
 $('#fromzero').onclick=()=>{courseStage='A0';lessonId=null;saveCoursePrefs();course()};
 $('#resume').onclick=()=>{lessonId=(next||stageTopics(s)[0]).id;course();window.scrollTo(0,0)};
 $('#stagewords').onclick=()=>{cardModule=String(s.v);mode='all';cardSearch='';startCards();go('cards')};
 $('#stagereview').onclick=()=>{cardModule=String(s.v);mode='due';cardSearch='';startCards();go('cards')};
 $('#stagecheck').onclick=()=>stageCheck(s);
 $('#stagepractice').onclick=()=>{practiceLevel=s.level;pm='all';kind='all';go('practice')};
 $('#target').onchange=e=>{targetLevel=e.target.value;saveCoursePrefs()};
 $('#minutes').onchange=e=>{studyMinutes=Number(e.target.value);saveCoursePrefs();course()};
 $('#diagnostic').onclick=()=>{diagnostic={i:0,answers:[],finished:false,options:null};drawDiagnostic()};
}
function drawLesson(s,t){
 const root=$('#main'),ts=stageTopics(s),i=ts.indexOf(t),q=state.quiz[t.id];
 root.innerHTML='<div class="row spread"><button class="pill" id="backlesson">← Уровень '+esc(s.level)+'</button><small>Урок '+(i+1)+' / '+ts.length+'</small></div>'+
 '<section class="panel" style="margin-top:12px"><h2>'+esc(t.title)+'</h2><h3>1. Правило</h3><p>'+esc(t.explain)+'</p><h3>2. Пример</h3><p class="example" lang="en">'+esc(t.example)+'</p><div class="row"><button class="pill" id="lessonhear">Прослушать пример</button><button class="pill" id="lessoncard">Карточка</button></div><h3 style="margin-top:16px">3. Активная практика</h3><p>Произнесите пример, закройте текст и составьте два своих предложения с этим правилом. Затем проверьте себя.</p><button class="pill primary" id="lessonquiz">Мини-тест</button><p class="muted" id="lessonstatus">'+(q?q.last?'Последний мини-тест: верно':'Последний мини-тест: ошибка — повторите':'Мини-тест ещё не пройден')+'</p><label class="row"><input type="checkbox" id="lessonmaster" '+(state.mastered[t.id]?'checked':'')+'> Могу объяснить правило и применить самостоятельно</label></section>'+
 '<div class="row spread"><button class="pill" id="lessonprev" '+(i===0?'disabled':'')+'>Предыдущий</button><button class="pill primary" id="lessonnext">'+(i===ts.length-1?'К уровню':'Следующий урок')+'</button></div><section class="panel" style="margin-top:12px" id="lessonai">'+askBlock()+'</section>';
 $('#backlesson').onclick=()=>{lessonId=null;course()};
 $('#lessonhear').onclick=()=>speak(t.example);
 $('#lessoncard').onclick=()=>{cardModule=String(s.m);mode='all';cardSearch='';startCards();pos=queue.indexOf(t.id);go('cards')};
 $('#lessonquiz').onclick=()=>quiz(t);
 $('#lessonmaster').onchange=e=>{if(e.target.checked)state.mastered[t.id]=true;else delete state.mastered[t.id];save()};
 $('#lessonprev').onclick=()=>{if(i>0){lessonId=ts[i-1].id;course();window.scrollTo(0,0)}};
 $('#lessonnext').onclick=()=>{lessonId=ts[i+1]?.id||null;course();window.scrollTo(0,0)};
 bindAI($('#lessonai'),()=> 'My approximate learning stage: '+s.level+'\nLesson: '+t.title+'\nExplanation: '+t.explain+'\nExample: '+t.example+'\nTeach this at my level, with Russian explanations and English practice.');
}
const DIAG=[
['A0','Какое слово означает «вода»?','water','window','bread','chair'],
['A0','Choose the correct greeting.','Hello!','Monday.','A book.','At five.'],
['A1','My parents ___ in London.','live','lives','living','is live'],
['A1','Where ___ you work?','do','does','are','has'],
['A2','I ___ my keys yesterday.','lost','lose','have lose','losing'],
['A2','We have known each other ___ 2020.','since','for','during','at'],
['B1','The building ___ in 1998.','was built','built it','is build','was building it'],
['B1','If I had more free time, I ___ a new language.','would learn','will learned','would learning','learned tomorrow'],
['B2','Could you tell me ___?','where the station is','where is the station','where does the station is','where the station be'],
['B2','The sample was small; ___, the findings require further investigation.','therefore','likewise','for example','in addition to'],
['C1','Only after the interview ___ why the question mattered.','did I realize','I did realized','I realize did','I had realize'],
['C1','The findings are promising, albeit preliminary. Which is closest in meaning?','The results look encouraging but are not final.','The results are definitive and universal.','The results were proven false.','The results are unrelated to the subject.']
];
function drawDiagnostic(){
 const root=$('#main'),d=diagnostic;
 if(d.i>=DIAG.length){
 let suggested='A0';for(let i=0;i<STAGES.length;i++){if(d.answers.slice(i*2,i*2+2).every(Boolean))suggested=STAGES[Math.min(i+1,STAGES.length-1)].level;else break}
 root.innerHTML='<h2>Входная проверка</h2><section class="panel"><h3>Рекомендуем начать с '+suggested+'</h3><p>'+d.answers.filter(Boolean).length+'/'+DIAG.length+' правильных. Это грубый ориентир по чтению и грамматике, не CEFR или прогноз TOEFL.</p><table>'+STAGES.map((s,i)=>'<tr><td>'+s.level+'</td><td>'+d.answers.slice(i*2,i*2+2).filter(Boolean).length+'/2</td></tr>').join('')+'</table><p>Дополнительно попробуйте аудирование, письмо и устную речь этого уровня. Если они заметно труднее, начните на уровень ниже.</p><button class="pill primary" id="acceptdiag">Выбрать '+suggested+'</button> <button class="pill" id="exitdiag">К курсу</button></section>';
 $('#acceptdiag').onclick=()=>{courseStage=suggested;lessonId=null;diagnostic=null;saveCoursePrefs();course()};
 $('#exitdiag').onclick=()=>{diagnostic=null;course()};return}
 const q=DIAG[d.i];if(!d.options)d.options=shuffle(q.slice(2).map((v,i)=>({v,i})));
 root.innerHTML='<div class="row spread"><h2>Входная проверка</h2><button class="pill" id="exitdiag">Выход</button></div><section class="panel"><small>Вопрос '+(d.i+1)+' / '+DIAG.length+'</small><div class="bar"><i style="width:'+(d.i/DIAG.length*100)+'%"></i></div><h3>'+esc(q[1])+'</h3><div class="choices">'+d.options.map(o=>'<button class="pill" data-dchoice="'+o.i+'">'+esc(o.v)+'</button>').join('')+'<button class="pill" id="unknown">Не знаю</button></div></section>';
 $('#exitdiag').onclick=()=>{diagnostic=null;course()};
 function answer(i){d.answers.push(i===0);d.i++;d.options=null;drawDiagnostic()}
 root.querySelectorAll('[data-dchoice]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.dchoice)));
 $('#unknown').onclick=()=>answer(-1);
}

function stageCheck(s){
 const items=shuffle([...shuffle(stageTopics(s)).slice(0,8),...shuffle(stageWords(s)).slice(0,8)]);
 let i=0,correct=0,locked=false,missed=[];const d=document.createElement('dialog');
 d.innerHTML='<div class="row spread"><h2>Смешанный тест '+esc(s.level)+'</h2><button id="close-stage" class="pill">Закрыть</button></div><div id="stage-test"></div>';
 document.body.append(d);d.addEventListener('close',()=>{d.remove();if(tab==='course'&&!lessonId)course()},{once:true});d.querySelector('#close-stage').onclick=()=>d.close();
 const body=d.querySelector('#stage-test');
 function draw(){
 if(i>=items.length){body.innerHTML='<h3>Результат: '+correct+'/'+items.length+' ('+Math.round(correct/items.length*100)+'%)</h3><p>Это проверка изученного материала, не оценка TOEFL. Для перехода дополнительно выполните задания всех четырёх навыков.</p>'+(missed.length?'<h3>Повторите ошибки</h3>'+missed.map(t=>'<p><strong>'+esc(t.title)+'</strong><br>'+esc(t.quiz.why)+'</p>').join(''):'<p>Ошибок нет. Продолжайте с новыми заданиями.</p>');return}
 const t=items[i],q=t.quiz,opts=shuffle(q.opts.map((v,j)=>({v,j})));locked=false;
 body.innerHTML='<p class="muted">'+(i+1)+' / '+items.length+'</p><h3>'+esc(q.q)+'</h3><div class="choices">'+opts.map(o=>'<button class="pill" data-stagechoice="'+o.j+'">'+esc(o.v)+'</button>').join('')+'</div><div id="stage-result" aria-live="polite"></div>';
 const buttons=[...body.querySelectorAll('[data-stagechoice]')];
 buttons.forEach(b=>b.onclick=()=>{if(locked)return;locked=true;const j=Number(b.dataset.stagechoice),ok=j===q.a;if(ok)correct++;else missed.push(t);const old=state.quiz[t.id]||{attempts:0,correct:0};state.quiz[t.id]={attempts:old.attempts+1,correct:old.correct+Number(ok),last:ok};save();buttons.forEach(x=>{x.disabled=true;x.classList.toggle('selected',Number(x.dataset.stagechoice)===q.a);x.classList.toggle('wrong',x===b&&!ok)});const result=body.querySelector('#stage-result');result.innerHTML='<div class="result '+(ok?'':'bad')+'"><strong>'+(ok?'Верно':'Неверно')+'</strong><p>'+esc(q.why)+'</p></div><button class="pill primary" id="stage-next">'+(i===items.length-1?'Результат':'Далее')+'</button>';result.querySelector('#stage-next').onclick=()=>{i++;draw()}})
 }
 draw();d.showModal();
}
