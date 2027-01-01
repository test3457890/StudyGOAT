/* Adapter for the existing standalone study engine. No progress migration. */
'use strict';
function installStudyPrograms() {
const CERT = window.STUDYGOAT_CATALOG;
for(const p of CERT.classTopics||[]){
  BANK[p.id]=p.bank;GLOSS[p.id]=p.gloss;
  TOPICS[p.id]={name:p.name,short:p.name,icon:'',course:p.course,lec:p.source,notes:p.notes.map(esc),gens:[()=>bankQ(p.id)]};
  LESSONS[p.id]=p.lessons.map(mkLesson);
}
let fsmState=CERT.classModels?.turnstile.initial, fsmTrace=[];
function fsmLab(){
  screen='fsm';LS=null;quiz=null;cur=null;activePrep=null;if(EX?.timer)clearInterval(EX.timer);drawNav();
  const m=CERT.classModels.turnstile;
  view.innerHTML=`<div class="card"><h2>Finite state machine lab</h2><p>CPSC 222: turnstile, row-vector matrices, the ending-01 DFA and a keypad lock.</p><button onclick="home()">Back to class</button><h3>Turnstile</h3><p>State order: Locked, Unlocked. Rows represent current states; columns represent next states.</p><p>M_coin = [[0,1],[0,1]]<br>M_push = [[1,0],[1,0]]</p><button onclick="fsmEvent('coin')">Insert coin</button><button onclick="fsmEvent('push')">Push gate</button><button onclick="fsmReset()">Reset turnstile</button><div id="fsmState" role="status"></div><h3>Binary strings ending in 01</h3><p>Start q0; only q2 accepts. Empty input is allowed and rejected.</p><label>Binary string <input id="fsmWord" inputmode="numeric" placeholder="1101"></label><button onclick="fsmRecognize()">Trace string</button><div id="fsmResult" role="status"></div><h3>Keypad lock: 3, 1, 4, 1</h3><p>State k counts correct digits. A wrong digit resets to 0. State 4 outputs OPEN and stops processing. States 0 through 3 output LOCKED.</p><label>Keypad digits <input id="keypadDigits" inputmode="numeric" placeholder="3193141"></label><button onclick="keypadRecognize()">Trace keypad</button><div id="keypadResult" role="status"></div></div>`;
  fsmRender();
}
function fsmRender(){document.getElementById('fsmState').textContent='Current state: '+fsmState+'; vector '+(fsmState==='Locked'?'[1,0]':'[0,1]')+'. '+(fsmTrace.length?'Trace: '+fsmTrace.join(' → '):'No events yet.');}
function fsmEvent(event){const m=CERT.classModels.turnstile;if(!m.inputs.includes(event))return;if(!fsmTrace.length)fsmTrace.push(fsmState);fsmState=m.delta[fsmState][event];fsmTrace.push(event+': '+fsmState);fsmRender();}
function fsmReset(){fsmState=CERT.classModels.turnstile.initial;fsmTrace=[];fsmRender();}
function fsmRecognize(){
  const word=document.getElementById('fsmWord').value, out=document.getElementById('fsmResult');
  if(!/^[01]*$/.test(word)){out.textContent='Use only 0 and 1. Spaces and other symbols are not valid inputs.';return;}
  if(word.length>256){out.textContent='Use at most 256 symbols for a readable trace.';return;}
  const m=CERT.classModels.suffix01;let state=m.initial;const trace=[state];
  for(const ch of word){state=m.delta[state][ch];trace.push(ch+': '+state);}
  out.textContent=(word||'Empty string')+': '+trace.join(' → ')+'. Final state: '+state+'. '+(m.accepting.includes(state)?'Accepted.':'Rejected.');
}
function keypadRecognize(){
  const word=document.getElementById('keypadDigits').value,out=document.getElementById('keypadResult');
  if(!/^[0-9]*$/.test(word)){out.textContent='Use only digits 0 through 9, without spaces.';return;}
  if(word.length>256){out.textContent='Use at most 256 digits for a readable trace.';return;}
  const m=CERT.classModels.keypad;let k=m.initial,used=0;const trace=['0 (LOCKED)'];
  for(const ch of word){if(k===m.open)break;k=Number(ch)===m.code[k]?k+1:0;used++;trace.push(ch+': '+k+' ('+(k===m.open?'OPEN':'LOCKED')+')');}
  out.textContent=(word||'Empty input')+': '+trace.join(' → ')+'. Final state: '+k+'. '+(k===m.open?'OPEN.':'LOCKED.')+(used<word.length?' Stopped after '+used+' digits; remaining digits ignored.':'');
}
const certTrack = () => CERT.tracks.find(t => t.id === CC);
const certTopic = id => CERT.tracks.flatMap(t => t.topics).find(t => t.id === id);
function certRefs(refs) {
  return refs.map(r => {
    const s = CERT.sources[r.source];
    return `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.publisher)}: ${esc(s.title)}, ${esc(r.section)}</a>`;
  }).join(' · ');
}
const chartFigure=key=>typeof key==='string'&&CERT.faaChartFigures&&Object.hasOwn(CERT.faaChartFigures,key)?CERT.faaChartFigures[key]:null;
function chartDiagram(key){
  const f=chartFigure(key);if(!f)return '';
  return `<figure class="faaChartFigure"><img src="${f.dataUrl}" alt="${esc(f.alt)}" style="display:block;max-width:100%;height:auto"><figcaption>${esc(f.title)}. ${esc(f.notice)}</figcaption></figure><details><summary>Enlarge chart for reading</summary><div style="max-width:100%;overflow:auto;max-height:70vh"><img src="${f.dataUrl}" alt="${esc(f.alt)}" style="width:1536px;max-width:none;height:auto"></div></details><details><summary>Chart text description</summary><p>${esc(f.description)}</p></details>`;
}
// A chart image is over 1 MB and appears twice. Saved mistakes keep its name, because two copies can fill browser storage.
function keepChartsOut(state){
  let changed=false;
  for(const m of Array.isArray(state?.missed)?state.missed:[]){
    if(typeof m?.viz!=='string'||m.viz.length<100000)continue;
    const key=Object.keys(CERT.faaChartFigures||{}).find(key=>m.viz.includes(CERT.faaChartFigures[key].dataUrl));
    if(key){m.viz='';m.chart=key;changed=true;}
  }
  return changed;
}
window.withChart=m=>!m?.chart?m:chartFigure(m.chart)?{...m,viz:chartDiagram(m.chart)}:{...m,diagramMissing:true};
function certQuestion(topic, b) {
  const diagram=chartDiagram(b.figure)||(b.diagram?`<img src="${esc(b.diagram)}" alt="${esc(b.diagramAlt)}" style="max-width:100%">`:'');
  const q = Q(esc(b.q), diagram, esc(b.c[0]), b.c.slice(1).map(esc), `${esc(b.why)}<p class="hint">${esc(b.id)} · Objective ${esc(b.objectives.join(', '))}<br>${certRefs(b.refs)}</p>`);
  return Object.assign(q, {topic:topic.id, sourceId:b.id, objectives:b.objectives, refs:b.refs});
}
function registerCertificationCourses() {
  for (const t of CERT.tracks) {
    COURSES[t.id] = {code:t.code,name:t.name,icon:BADGE('Learn','#77d8c0'),prof:`${t.version} · ${t.status}`,color:'#77d8c0',kind:t.kind||'certification',foot:t.notice};
    for (const p of t.topics) {
      BANK[p.id] = p.bank.map(b => ({...b, q:esc(b.q),c:b.c.map(esc),why:certQuestion(p,b).why}));
      GLOSS[p.id] = p.gloss;
      TOPICS[p.id] = {name:p.name,short:p.name,icon:'',course:t.id,lec:'Objectives '+p.objectives.join(', '),notes:p.notes.map(esc),gens:[()=>certQuestion(p,pick(p.bank))]};
      LESSONS[p.id] = p.lessons.map(l => ({...mkLesson(l),gen:()=>certQuestion(p,pick(p.bank))}));
    }
  }
}
registerCertificationCourses();
applyExtras();
// Public-domain pool study is separate from the original lesson banks and short quizzes.
let poolSession=null,poolTimer=null;
function technicianPoolStopTimer(){if(poolTimer)clearInterval(poolTimer);poolTimer=null;}
function technicianPoolProgress(){
  const p=CERT.technicianPool;
  if(!S.technicianPool||S.technicianPool.version!==p.version)S.technicianPool={version:p.version,answers:{}};
  if(!S.technicianPool.answers||typeof S.technicianPool.answers!=='object'||Array.isArray(S.technicianPool.answers))S.technicianPool.answers={};
  return S.technicianPool.answers;
}
function technicianPoolIsCurrent(){
  const p=CERT.technicianPool,now=new Date().toISOString().slice(0,10);
  return now>=p.validFrom&&now<=p.validThrough;
}
function technicianPoolOpen(){
  if(CC!=='technician')return;
  window.studyUpgrades?.stop();
  technicianPoolStopTimer();screen='technicianpool';LS=null;cur=null;quiz=null;activePrep=null;poolSession=null;if(EX?.timer)clearInterval(EX.timer);EX=null;drawNav();
  const p=CERT.technicianPool,s=CERT.sources[p.source];
  const now=new Date().toISOString().slice(0,10),valid=technicianPoolIsCurrent();
  const answers=technicianPoolProgress(),known=p.questions.filter(q=>answers[q.id]),missed=known.filter(q=>!answers[q.id].correct);
  view.innerHTML=`<div class="card" id="poolSetup"><button onclick="home()">Back to Technician lessons</button><h2>NCVEC Technician pool study</h2><p>${esc(p.notice)}</p><p>Pool period: ${esc(p.validFrom)} to ${esc(p.validThrough)}. Source check: ${esc(p.checked)}. ${now>p.reviewBy?'Source review overdue; check official updates before studying.':''}</p>${valid?'':'<p role="alert">This pool is outside its validity period. Study is unavailable until the current pool is verified.</p>'}<p id="poolProgress">${known.length} distinct questions reviewed; ${missed.length} currently missed. Saved in your StudyGOAT progress.</p><label>Official group <select id="poolGroup" style="display:block;width:100%;max-width:100%;box-sizing:border-box" onchange="technicianPoolFilter()"><option value="all">All available groups</option>${p.groups.map(g=>`<option value="${g}">${g}: ${esc(p.groupTitles[g])} (${p.questions.filter(q=>q.group===g).length} available)</option>`).join('')}</select></label><label>Question ID <input id="poolQuery" type="search" placeholder="For example T5A05" oninput="technicianPoolFilter()"></label><label><input id="poolMissed" type="checkbox" onchange="technicianPoolFilter()"> Previously missed only</label><p id="poolMatch" role="status"></p><button id="poolStart" onclick="technicianPoolStart()" ${valid?'':'disabled'}>Start pool study</button><details><summary>Sources and pool completeness (${p.questions.length} questions)</summary><p><a href="${esc(s.url)}" target="_blank" rel="noopener">NCVEC release</a> · <a href="${esc(s.mirrorPage)}" target="_blank" rel="noopener">Revised PDF mirror and diagrams</a> · <a href="${esc(p.releaseUrl)}" target="_blank" rel="noopener">Release and corrections</a> · <a href="${esc(p.withdrawalsUrl)}" target="_blank" rel="noopener">Check withdrawals</a></p><p>Four February 19, 2026 prompt corrections are applied. ARRL lists no Technician withdrawals on the check date. Official answer letters and option order are preserved. The complete revised PDF and all three diagrams were checked through the KP4ARA Laurel VE Team mirror. Practice exams sample one question per group. No official credit is awarded.</p><ul>${p.excluded.map(q=>`<li>${esc(q.id)}: ${esc(q.reason)}</li>`).join('')}</ul></details><hr><h3>35-question practice exam</h3><p>One randomly selected question per official group, regardless of study filters. Answers are revealed after submission. The practice threshold is 26 correct out of 35, per <a href="${esc(p.exam.rulesUrl)}" target="_blank" rel="noopener">47 CFR 97.503(a)</a>.</p><label><input id="poolTimed" type="checkbox"> Optional 45-minute study timer</label><p>${esc(p.exam.timerNotice)}</p><button id="poolExam" onclick="technicianPoolExamStart()" ${valid?'':'disabled'}>Start 35-question practice exam</button></div><div id="poolQuestion"></div>`;
  technicianPoolFilter();
}
function technicianPoolMatches(){
  const group=document.getElementById('poolGroup').value,query=document.getElementById('poolQuery').value.trim().toUpperCase(),onlyMissed=document.getElementById('poolMissed').checked,answers=technicianPoolProgress();
  return CERT.technicianPool.questions.filter(q=>(group==='all'||q.group===group)&&q.id.startsWith(query)&&(!onlyMissed||answers[q.id]?.correct===false));
}
function technicianPoolFilter(){
  if(poolSession)window.studyUpgrades?.stop();
  technicianPoolStopTimer();poolSession=null;document.getElementById('poolQuestion').textContent='';const matches=technicianPoolMatches();
  document.getElementById('poolMatch').textContent=matches.length?matches.length+' questions available in this selection.':'No available questions match. Excluded questions cannot be selected.';
  document.getElementById('poolStart').disabled=!matches.length||!technicianPoolIsCurrent();
}
function technicianPoolStart(){
  if(!technicianPoolIsCurrent())return;
  const deck=shuffle(technicianPoolMatches());if(!deck.length)return;
  poolSession={deck,index:0,answered:false,correct:0,answers:{}};technicianPoolDraw();
}
function technicianPoolDrill(topic,ids){
  if(CC!=='technician'||!technicianPoolIsCurrent())return;
  const pool=CERT.technicianPool;
  const answers=technicianPoolProgress();
  const deck=ids ? pool.questions.filter(q=>q.group.startsWith(topic)&&ids.includes(q.id))
    : pool.groups.filter(group=>group.startsWith(topic)).map(group=>{
      const candidates=pool.questions.filter(q=>q.group===group);
      const missed=candidates.filter(q=>answers[q.id]?.correct===false);
      return pick(missed.length ? missed : candidates);
    });
  if(!deck.length||(ids&&deck.length!==ids.length)){technicianPoolOpen();return;}
  technicianPoolOpen();
  const question=document.getElementById('poolQuestion');
  document.getElementById('poolSetup').hidden=true;
  const bar=document.createElement('section');
  bar.className='card';
  bar.innerHTML=`<h2>${esc(topic)} NCVEC drill</h2><div class="row radio-drill-actions">
    <button type="button">${ids?'Back to picture guide':'Back to Ham Cram'}</button>
    <button type="button">Open full question pool</button>
  </div>`;
  const [back,fullPool]=bar.querySelectorAll('button');
  back.onclick=()=>ids ? window.technicianVisuals.open(topic) : window.technicianVisuals.openCram(topic);
  fullPool.onclick=technicianPoolOpen;
  question.before(bar);
  poolSession={deck:shuffle(deck),index:0,answered:false,correct:0,answers:{},drillTopic:topic,drafts:{}};
  technicianPoolDraw();
}
function technicianPoolDrillReview(){
  const topic=poolSession?.drillTopic;
  if(!topic)return;
  technicianPoolOpen();
  document.getElementById('poolQuery').value=topic;
  document.getElementById('poolMissed').checked=true;
  technicianPoolFilter();
  document.getElementById('poolStart').focus();
}
function technicianPoolChoose(index){
  const session=poolSession;
  if(!session?.drillTopic){technicianPoolAnswer(index);return;}
  if(session.answered||session.index>=session.deck.length)return;
  session.drafts[session.deck[session.index].id]=index;
  document.querySelectorAll('#poolQuestion .choices button').forEach((button,choice)=>
    button.setAttribute('aria-pressed',String(index===choice)));
  document.getElementById('poolUnknown').setAttribute('aria-pressed',String(index===-1));
  document.getElementById('poolCheck').disabled=false;
}
function technicianPoolDraw(){
  const session=poolSession,out=document.getElementById('poolQuestion');if(!session||!out)return;
  window.studyUpgrades?.stop();
  if(session.drillTopic&&session.index>=session.deck.length){
    const missed=session.deck.length-session.correct;
    out.innerHTML=`<div class="card"><h3 tabindex="-1">Drill complete</h3><p>${session.correct} correct out of ${session.deck.length}. ${missed?missed+' saved for missed-question review.':'You answered every question correctly.'}</p>
      ${missed?'<div class="row radio-drill-actions"><button type="button" id="poolDrillReview">Review missed questions from this topic</button></div>':''}</div>`;
    const review=document.getElementById('poolDrillReview');
    if(review)review.onclick=technicianPoolDrillReview;
    out.querySelector('h3').focus();
    return;
  }
  if(session.mode!=='exam'&&session.index>=session.deck.length){out.innerHTML=`<div class="card"><h3>Selection complete</h3><p>${session.correct} correct out of ${session.deck.length} in this study selection. This is not an exam result.</p><button onclick="technicianPoolOpen()">Choose another selection</button></div>`;return;}
  if(session.mode==='exam'&&session.index>=session.deck.length){technicianPoolExamFinish();return;}
  const q=session.deck[session.index];session.answered=false;
  const choose=session.drillTopic?'technicianPoolChoose':'technicianPoolAnswer';
  const unpressed=session.drillTopic?' aria-pressed="false"':'';
  const reviewHint=session.mode==='exam'?'Answers are revealed after submission.':'Answer feedback stays visible until you choose Next question.';
  out.innerHTML=`<div class="card">
    <p>Question ${session.index+1} of ${session.deck.length} · ${esc(q.id)} · Group ${esc(q.group)}</p>
    <h3 tabindex="-1">${esc(q.q)}</h3>${technicianPoolFigure(q)}
    ${session.mode==='exam'?'<p id="poolClock" role="timer"></p>':''}
    ${session.drillTopic?'<p class="hint">Say why you picked your answer, then select Check answer.</p>':''}
    <div class="choices">${q.choices.map((c,i)=>`<button onclick="${choose}(${i})"${unpressed}>${'ABCD'[i]}. ${esc(c)}</button>`).join('')}</div>
    <div class="row radio-drill-actions"><button id="poolUnknown" onclick="${choose}(-1)"${unpressed}>🤷 I don't know</button>
      ${session.drillTopic?'<button id="poolCheck" class="primary" disabled>Check answer</button>':''}
    </div>
    <div id="poolFeedback" role="status" aria-live="polite" tabindex="-1"></div>
    <div class="row radio-drill-actions">
      <button onclick="technicianPoolPrevious()" ${session.index===0?'disabled':''}>Previous question</button>
      <button id="poolNext" onclick="technicianPoolNext()" disabled>Next question</button>
    </div>
    <p class="hint">Use 1–4 or A–D to ${session.drillTopic?'select an answer.':'answer.'} ${reviewHint}</p>
    ${session.mode==='exam'?'<button onclick="technicianPoolExamFinish()">Submit practice exam now</button>':''}
  </div>`;
  const figure=q.figure&&CERT.technicianPool.figures[q.figure];
  const playback=document.createElement('div');
  out.querySelector('.choices').after(playback);
  window.studyUpgrades?.addReadAloud?.(playback,()=>[q.q,figure?.description,
    ...q.choices.map((choice,i)=>'Option '+'ABCD'[i]+': '+choice)
  ].filter(Boolean).join('. '),'Read question');
  const saved=session.answers[q.id];
  if(session.drillTopic){
    const picked=saved??session.drafts[q.id];
    if(picked!==undefined)technicianPoolChoose(picked);
    document.getElementById('poolCheck').onclick=()=>technicianPoolAnswer(session.drafts[q.id]);
    out.querySelector('h3').focus();
  }
  if(saved!==undefined)technicianPoolAnswer(saved,true);
  if(session.mode==='exam')technicianPoolExamTick();
}
function technicianPoolAnswer(index,revisit=false){
  const session=poolSession;if(!session||session.finished||session.index>=session.deck.length||session.answered||!Number.isInteger(index)||index< -1||index>3)return;
  window.studyUpgrades?.stop();
  const q=session.deck[session.index];session.answered=true;
  document.getElementById('poolUnknown').disabled=true;
  if(session.drillTopic)document.getElementById('poolCheck').disabled=true;
  if(session.mode==='exam'){
    session.answers[q.id]=index;
    document.querySelectorAll('#poolQuestion .choices button').forEach((b,i)=>{b.disabled=true;b.setAttribute('aria-pressed',String(i===index));});
    document.getElementById('poolFeedback').textContent=index<0?"I don't know recorded as incorrect. The answer key will appear after submission.":'Answer recorded. The answer key will appear after submission.';
    document.getElementById('poolNext').disabled=false;return;
  }
  const correct=index===q.answer;
  if(!revisit){
    session.answers[q.id]=index;
    if(correct)session.correct++;
    technicianPoolProgress()[q.id]={choice:index<0?null:index,correct,checked:new Date().toISOString()};save();
    if(correct)window.playCorrectChime?.();else if(index<0)window.playReviewChime?.();
  }
  document.querySelectorAll('#poolQuestion .choices button').forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.classList.add('ok');else if(i===index)b.classList.add('bad');});
  document.getElementById('poolFeedback').innerHTML=`<p>${correct?'Correct.':index<0?"I don't know — saved for review.":'Incorrect.'} Published NCVEC answer: ${'ABCD'[q.answer]}. ${esc(q.choices[q.answer])}</p>${technicianPoolExplanation(q)}`;
  const feedback=document.getElementById('poolFeedback'),playback=document.createElement('div');
  if(correct)feedback.classList.add('answer-correct');
  feedback.after(playback);
  window.studyUpgrades?.addReadAloud?.(playback,()=>[
    feedback.firstElementChild.textContent,CERT.technicianExplanations.items[q.id].text
  ].join(' '),'Read explanation',{groupLabel:'Explanation playback'});
  document.getElementById('poolNext').disabled=false;
  if(session.drillTopic&&!revisit)feedback.focus();
  const known=CERT.technicianPool.questions.filter(x=>technicianPoolProgress()[x.id]),missed=known.filter(x=>!technicianPoolProgress()[x.id].correct);
  document.getElementById('poolProgress').textContent=known.length+' distinct questions reviewed; '+missed.length+' currently missed. Saved in your StudyGOAT progress.';
}
function technicianPoolPrevious(){if(!poolSession||poolSession.finished||poolSession.index===0)return;poolSession.index--;technicianPoolDraw();}
function technicianPoolNext(){if(!poolSession?.answered||poolSession.finished)return;poolSession.index++;technicianPoolDraw();}
function technicianPoolExplanation(q){
  const explanation=CERT.technicianExplanations.items[q.id];
  return `<div class="poolExplanation" data-question="${esc(q.id)}"><h4>Why this answer fits</h4><p>${esc(explanation.text)}</p><p class="hint">Original StudyGOAT explanation, checked ${esc(CERT.technicianExplanations.checked)}. ${certRefs(explanation.refs)}</p></div>`;
}
function technicianPoolFigure(q){
  const f=q?.figure&&CERT.technicianPool.figures[q.figure];
  return f?`<figure><img src="${f.dataUrl}" alt="${esc(f.alt)}" style="display:block;max-width:100%;height:auto;background:white"><figcaption>${esc(f.title)}. Published NCVEC diagram.</figcaption></figure><details><summary>Diagram text description</summary><p>${esc(f.description)}</p></details>`:'';
}
function technicianPoolExamStart(){
  const p=CERT.technicianPool;
  if(!technicianPoolIsCurrent()||p.status!=='complete')return;
  technicianPoolStopTimer();
  const deck=p.groups.map(group=>shuffle(p.questions.filter(q=>q.group===group))[0]);
  if(deck.some(q=>!q)||deck.length!==p.exam.questionCount)return;
  const timed=document.getElementById('poolTimed').checked;
  poolSession={mode:'exam',deck:shuffle(deck),answers:{},index:0,answered:false,finished:false,end:timed?Date.now()+p.exam.optionalMinutes*60000:null};
  for(const id of ['poolGroup','poolQuery','poolMissed','poolStart','poolTimed','poolExam'])document.getElementById(id).disabled=true;
  if(timed)poolTimer=setInterval(technicianPoolExamTick,1000);
  technicianPoolDraw();
}
function technicianPoolExamTick(){
  const session=poolSession;if(screen!=='technicianpool'||CC!=='technician'||!session||session.finished){technicianPoolStopTimer();return;}
  const clock=document.getElementById('poolClock');
  if(!session.end){if(clock)clock.textContent='Untimed practice';return;}
  const seconds=Math.max(0,Math.ceil((session.end-Date.now())/1000));
  if(clock)clock.textContent='Study timer: '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  if(!seconds)technicianPoolExamFinish(true);
}
function technicianPoolExamFinish(expired=false){
  const session=poolSession;if(!session||session.mode!=='exam'||session.finished||screen!=='technicianpool')return;
  window.studyUpgrades?.stop();
  session.finished=true;technicianPoolStopTimer();
  const p=CERT.technicianPool,answers=technicianPoolProgress();let correct=0;
  for(const q of session.deck){const choice=session.answers[q.id],ok=choice===q.answer;if(ok)correct++;answers[q.id]={choice:choice>=0?choice:null,correct:ok,checked:new Date().toISOString()};}
  S.technicianPool.lastExam={correct,total:session.deck.length,passed:correct>=p.exam.passCount,expired,checked:new Date().toISOString()};save();
  const missed=p.questions.filter(q=>answers[q.id]?.correct===false).length;
  document.getElementById('poolProgress').textContent=p.questions.filter(q=>answers[q.id]).length+' distinct questions reviewed; '+missed+' currently missed. Saved in your StudyGOAT progress.';
  document.getElementById('poolQuestion').innerHTML=`<div class="card"><h3>Practice exam complete</h3><p>${expired?'Study timer expired. ':''}${correct} correct out of ${session.deck.length}. ${correct>=p.exam.passCount?'Meets':'Below'} the 26-of-35 practice threshold.</p><p>Unanswered questions count as incorrect. This practice result does not award a license or predict an official examination result.</p><button onclick="technicianPoolOpen()">Choose study or another practice exam</button><h3>Answer review</h3>${session.deck.map(q=>`<details><summary${session.answers[q.id]===q.answer?' class="answer-correct"':''}>${esc(q.id)}: ${session.answers[q.id]===q.answer?'Correct':'Review needed'}</summary><p>${esc(q.q)}</p>${technicianPoolFigure(q)}<p>Your answer: ${session.answers[q.id]===-1?"I don't know":Number.isInteger(session.answers[q.id])?'ABCD'[session.answers[q.id]]:'Unanswered'}. Published answer: ${'ABCD'[q.answer]}. ${esc(q.choices[q.answer])}</p>${technicianPoolExplanation(q)}</details>`).join('')}</div>`;
  document.querySelectorAll('#poolQuestion > .card > details').forEach((details,i)=>{
    const q=session.deck[i];
    window.studyUpgrades?.addReadAloud?.(details,()=>[
      ...Array.from(details.querySelectorAll(':scope > p'),paragraph=>paragraph.textContent),
      CERT.technicianExplanations.items[q.id].text
    ].join(' '),'Read review',{groupLabel:'Technician review playback'});
  });
}
document.addEventListener('keydown',e=>{
  if(screen!=='technicianpool'||!poolSession||/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||'')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(/^[1-4]$/.test(e.key)){e.preventDefault();technicianPoolChoose(Number(e.key)-1);}
  else if(/^[a-d]$/i.test(e.key)){e.preventDefault();technicianPoolChoose(e.key.toUpperCase().charCodeAt(0)-65);}
});

// Optional AI additions cannot silently enter the source-checked built-in banks.
const registerUserCourses = registerCustom;
registerCustom = function() { registerUserCourses(); registerCertificationCourses(); applyExtras(); };
const legacyRes = resHTML;
resHTML = function(id, open) {
  const classTopic=(CERT.classTopics||[]).find(p=>p.id===id);if(classTopic)return `<details class="res" ${open?'open':''}><summary>Lesson source</summary><p>${esc(classTopic.source)}</p></details>`;
  const p = certTopic(id);
  return p ? `<details class="res" ${open?'open':''}><summary>Sources and coverage</summary><p>Partial coverage: ${esc(p.objectives.join(', '))}</p>${certRefs(p.refs)}</details>` : legacyRes(id,open);
};
const legacyNav = drawNav;
drawNav = function() {
  if(screen==='driving'){
    // Directory navigation is global, while the selected course and its progress stay intact.
    screen='menu';
    try{legacyNav();}finally{screen='driving';}
    document.getElementById('sub').textContent='Driving Tests · All 50 states and DC';
    return;
  }
  legacyNav();
  const track=certTrack();
  const topics=nav.querySelector('button[onclick="home()"]');
  if(topics){
    const driving=track&&(track.jurisdiction||track.id==='drivingfoundations');
    const button=document.createElement('button');
    button.type='button';
    button.textContent=driving?'Driving Tests':track?'Certifications':'Classes';
    button.onclick=()=>{
      if(driving)drivingDirectory(track.jurisdiction||undefined);
      else openCourseCategory(track?'certifications':'classes');
      window.scrollTo(0,0);
    };
    topics.before(button);
  }
  if (!track || screen === 'menu') return;
  // Keep existing tools available for university courses. Verified tracks use sourced study modes.
  [...nav.querySelectorAll('button')].forEach(b=>{
    const action=b.getAttribute('onclick')||'';
    if (/^(tutor|agent|builder|testReview)\(/.test(action)) b.remove();
    if (action==='resources()') { b.textContent='Sources & coverage'; b.setAttribute('onclick','certSources()'); }
  });
};
const legacyHome = home;
home = function() {
  rememberBrowsePage('home:'+CC,home,CC);
  if (!certTrack()) {legacyHome();if(CC==='cpsc222')view.insertAdjacentHTML('afterbegin','<div class="card"><button onclick="fsmLab()">Open finite state machine lab</button></div>');return;}
  _home();
  if(certTrack().readingPlan)view.insertAdjacentHTML('afterbegin','<div class="card"><button onclick="studyRoute()">Open saved study path</button><p>Official reading assignments, linked lessons and a checklist saved with your progress.</p></div>');
  if(CC==='security701')view.insertAdjacentHTML('afterbegin','<div class="card"><button onclick="certSources()">Browse 28 objective areas</button><button onclick="accessReviewLab()">Open access review lab</button><p>Selected foundations in every SY0-701 objective area. Each objective remains partial. The fictional lab practices least privilege and account removal.</p></div>');
  if(CC==='security701')view.insertAdjacentHTML('afterbegin','<div class="card"><h3>Applied security exercises</h3>'+CERT.securityLabs.map(l=>'<button onclick="securityLab(\''+l.id+'\')">'+esc(l.title)+'</button>').join('')+'</div>');
  if(CC==='faa107')view.insertAdjacentHTML('afterbegin','<div class="card"><button onclick="chartLab()">Open synthetic chart lab</button></div>');
  if(CC==='faa107')view.insertAdjacentHTML('afterbegin','<div class="card"><button onclick="faaAcsOpen()">Browse detailed ACS knowledge codes</button><button onclick="practice(\'faa107_chart59\')">Practice published Figure 59</button><p>Published test chart practice is historical and not for navigation.</p></div>');
  if(CC==='technician')view.insertAdjacentHTML('afterbegin',`<section class="card radio-study" aria-labelledby="radio-study-title">
    <h2 id="radio-study-title">Technician exam prep</h2>
    <p>Open Ham Cram for picture guides on all ten topics. Each guide ends with six official pool questions.</p>
    <div class="row">
      <button class="primary" onclick="technicianVisuals.open('T1')">T1 FCC rules picture guide</button>
      <button class="primary" onclick="technicianVisuals.open('T5')">T5 Electrical principles picture guide</button>
      <button class="primary" onclick="technicianVisuals.openAutoCram()">Auto-Play Cram (409 Q&amp;A)</button>
      <button onclick="technicianVisuals.openCram()">Ham Cram</button>
      <button onclick="technicianPoolOpen()">Study all 409 NCVEC questions</button>
    </div>
  </section>`);
  view.insertAdjacentHTML('afterbegin', certNotice()+`<div class="row program-home-actions"><button onclick="certSources()">${certTrack().curriculum?'All 16 chapters & coverage':'Sources & coverage'}</button><button onclick="examSetup()">Practice test</button></div>`);
};
function certSourceIds(t) {
  const ids=new Set(t.topics.flatMap(p=>p.refs.map(r=>r.source)));
  if(t.providerInfo)ids.add(t.providerInfo.ref.source);
  return ids;
}
function certNotice() {
  const t=certTrack();
  const used=certSourceIds(t);
  const stale=[...used].some(id=>new Date(CERT.sources[id].reviewBy+'T23:59:59Z')<new Date());
  return `<div class="card"><h2>${esc(t.code)}: ${esc(t.status)} coverage</h2><p>${esc(t.notice)}</p>${t.providerInfo?`<p><strong>${esc(t.providerInfo.name)}</strong>. ${esc(t.providerInfo.summary)}</p><p>${certRefs([t.providerInfo.ref])}</p>`:''}<p class="hint">Sources checked ${esc(t.checked)}. ${stale?'Source review is overdue. Recheck official sources before relying on this content.':''} Independent study aid. No affiliation, credit, certification or pass guarantee.</p></div>`;
}
function securityLab(id){
  if(CC!=='security701')return;const lab=CERT.securityLabs.find(l=>l.id===id);if(!lab)return;
  screen='securitylab';LS=null;cur=null;quiz=null;activePrep=null;if(EX?.timer)clearInterval(EX.timer);EX=null;drawNav();
  view.innerHTML=`<div class="card" id="securityCaseLab"><button onclick="home()">Back to Security+</button><h2>${esc(lab.title)}</h2><p>${esc(lab.brief)}</p>${lab.cases.map((c,i)=>`<section><p>${esc(c.facts)}</p><label for="labChoice_${i}">Decision for case ${i+1}</label><select data-answer-choice id="labChoice_${i}" style="display:block;width:100%;max-width:100%;box-sizing:border-box"><option value="">Choose a decision</option>${lab.choices.map((choice,j)=>`<option value="${j}">${esc(choice)}</option>`).join('')}</select></section>`).join('')}<button onclick="checkSecurityLab('${lab.id}')">Check decisions</button><button onclick="securityLab('${lab.id}')">Reset this lab</button><p id="securityLabScore" role="status" aria-live="polite"></p><div id="securityLabFeedback"></div><p>Fictional exercise for objectives ${esc(lab.objectives.join(', '))}. ${certRefs(lab.refs)}</p></div>`;
  lab.cases.forEach((c,i)=>{const field=document.getElementById('labChoice_'+i),button=document.createElement('button'),result=document.createElement('p');button.textContent="🤷 I don't know";button.type='button';result.setAttribute('role','status');field.closest('section').append(button,result);button.onclick=()=>{if(field.dataset.unknown)return;field.dataset.unknown='1';field.disabled=true;button.disabled=true;result.textContent="I don't know. Answer: "+c.answer+'. '+c.why;window.playReviewChime?.();StudyWalk.readExplanation(result.parentElement,c.answer,c.why);const topic=certTrack()?.topics.find(p=>/access|identity|risk/i.test(p.name))?.id||certTrack()?.topics[0]?.id;markQuestionForReview(topic,'securitylab|'+lab.id+'|'+i,c.facts,c.answer,c.why);};});
}
function showLabAnswers(output,answers,footer=""){
  const newlyCorrect=answers.some((answer,index)=>answer.ok&&!output.children[index]?.classList.contains('answer-correct'));
  output.innerHTML=answers.map(({ok,text})=>`<p${ok?' class="answer-correct"':''}>${text}</p>`).join('')+footer;
  if(newlyCorrect)window.playCorrectChime?.();
}
function checkSecurityLab(id){
  if(CC!=='security701'||!document.getElementById('securityCaseLab'))return;
  const lab=CERT.securityLabs.find(l=>l.id===id);if(!lab)return;
  let score=0;const feedback=lab.cases.map((c,i)=>{
    const field=document.getElementById('labChoice_'+i),v=field.value,unknown=field.dataset.unknown==='1',selected=v===''?null:lab.choices[Number(v)],ok=!unknown&&selected===c.answer;
    if(ok)score++;return {ok,text:`Case ${i+1}: ${ok?'Correct':unknown?"I don't know":selected===null?'Unanswered':'Review'}. ${esc(c.answer)}. ${esc(c.why)}`};
  });
  document.getElementById('securityLabScore').textContent=score+' of '+lab.cases.length+' decisions correct. Practice only.';
  showLabAnswers(document.getElementById('securityLabFeedback'),feedback);
}
function chartLab(){
  if(CC!=='faa107')return;screen='chartlab';LS=null;cur=null;quiz=null;activePrep=null;if(EX?.timer)clearInterval(EX.timer);EX=null;drawNav();
  view.innerHTML=`<div class="card"><button onclick="home()">Back to Part 107</button><h2>Synthetic chart altitude lab</h2><p>Fictional cross-section, not to scale. It teaches altitude references and supplies no operational authorization.</p><svg viewBox="0 0 600 360" style="width:100%;max-width:600px" role="img" aria-labelledby="chartTitle chartDesc"><title id="chartTitle">Class C shelf and obstacle altitude exercise</title><desc id="chartDesc">A Class C shelf labeled 40 over 15 extends from 1,500 feet MSL to 4,000 feet MSL. Terrain is 1,000 feet MSL. An obstacle top is 1,200 feet MSL, with height 200 feet AGL.</desc><rect x="32" y="64" width="536" height="166" fill="#d946ef" fill-opacity="0.12" stroke="#d946ef" stroke-width="3"/><text x="52" y="94" fill="currentColor" font-size="17">Class C shelf</text><text x="470" y="105" fill="#c026d3" font-size="25">40</text><line x1="464" y1="114" x2="512" y2="114" stroke="#c026d3" stroke-width="2"/><text x="470" y="143" fill="#c026d3" font-size="25">15</text><text x="52" y="199" fill="currentColor" font-size="16">Floor: read the lower number</text><line x1="32" y1="302" x2="568" y2="302" stroke="currentColor" stroke-width="3"/><text x="52" y="335" fill="currentColor" font-size="16">Terrain: 1,000 ft MSL</text><path d="M380 302 L400 259 L420 302" fill="none" stroke="currentColor" stroke-width="2"/><text x="340" y="249" fill="currentColor" font-size="16">Obstacle: 1200 (200)</text></svg><p>The 40/15 figures omit two zeros and use MSL. The obstacle's parenthesized figure is AGL.</p>${[['Floor of this Class C shelf',['1,500 ft MSL','150 ft AGL','4,000 ft MSL']],['Floor height above this terrain',['500 ft AGL','1,500 ft AGL','2,500 ft AGL']],['Obstacle height above its base',['200 ft AGL','1,200 ft AGL','1,000 ft AGL']]].map(([q,choices],i)=>`<label for="chartChoice_${i}">${q}</label><select data-answer-choice id="chartChoice_${i}" style="display:block;width:100%;max-width:100%;box-sizing:border-box"><option value="">Choose an answer</option>${choices.map((c,j)=>`<option value="${j}">${c}</option>`).join('')}</select>`).join('')}<button onclick="checkChartLab()">Check chart answers</button><button onclick="chartLab()">Reset chart lab</button><p id="chartLabScore" role="status" aria-live="polite"></p><div id="chartLabFeedback"></div><p>${certRefs([{source:'faacharts2026',section:'VFR: airspace'},{source:'faacharts2026',section:'VFR: obstacles'}])}</p></div>`;
  const questions=['Floor of this Class C shelf','Floor height above this terrain','Obstacle height above its base'];
  const answers=['1,500 ft MSL','500 ft AGL','200 ft AGL'];
  const reasons=['15 x 100 = 1,500 feet MSL.','1,500 - 1,000 = 500 feet AGL above this terrain.','The parenthesized 200 is obstacle height above ground.'];
  questions.forEach((q,i)=>{const field=document.getElementById('chartChoice_'+i),button=document.createElement('button'),result=document.createElement('p');button.textContent="🤷 I don't know";button.type='button';result.setAttribute('role','status');field.insertAdjacentElement('afterend',result);field.insertAdjacentElement('afterend',button);button.onclick=()=>{if(field.dataset.unknown)return;field.dataset.unknown='1';field.disabled=true;button.disabled=true;result.textContent="I don't know. Answer: "+answers[i]+'. '+reasons[i];window.playReviewChime?.();const playback=document.createElement('div');result.after(playback);StudyWalk.readExplanation(playback,answers[i],reasons[i]);const topic=certTrack()?.topics.find(p=>/airspace|chart/i.test(p.name))?.id||certTrack()?.topics[0]?.id;markQuestionForReview(topic,'chartlab|'+i,q,answers[i],reasons[i]);};});
}
function checkChartLab(){
  if(CC!=='faa107'||!document.getElementById('chartChoice_0'))return;
  const reasons=['15 x 100 = 1,500 feet MSL.','1,500 - 1,000 = 500 feet AGL above this terrain.','The parenthesized 200 is obstacle height above ground.'];
  let score=0;const feedback=reasons.map((r,i)=>{const field=document.getElementById('chartChoice_'+i),unknown=field.dataset.unknown==='1',ok=!unknown&&field.value==='0';if(ok)score++;return {ok,text:`Question ${i+1}: ${ok?'Correct':unknown?"I don't know":'Review'}. ${r}`};});
  document.getElementById('chartLabScore').textContent=score+' of 3 chart answers correct.';
  showLabAnswers(document.getElementById('chartLabFeedback'),feedback,'<p>Being below a shelf does not establish permission to fly; check all applicable airspace, restrictions and operating requirements.</p>');
}

function studyRoute(){
  const t=certTrack();if(!t?.readingPlan)return;
  technicianPoolStopTimer();screen='readingplan';LS=null;cur=null;quiz=null;activePrep=null;
  if(EX?.timer)clearInterval(EX.timer);EX=null;drawNav();
  const progress=S.readingPlans?.[t.id]||{};
  view.innerHTML=`<div class="card"><button onclick="home()">Back to course</button><h2>${esc(t.code)} study path</h2><p>${esc(t.readingPlanNotice)}</p>${t.providerInfo?`<p>${certRefs([t.providerInfo.ref])}</p>`:''}<p id="routeProgress" role="status" aria-live="polite"></p><p>Checks record your own reading and preparation. They do not grade your work or award a credential.</p></div><div id="readingAssignments">${t.readingPlan.map((r,i)=>`<section class="card"><label><input id="routeCheck_${i}" type="checkbox" ${progress[r.id]?'checked':''} onchange="toggleRoute(${i},this.checked)"> Reviewed: ${esc(r.title)}</label><details><summary>Open assignment and study tools</summary><p>${esc(r.assignment)}</p><p>${esc(r.kind)}</p>${t.providerInfo?'':`<p><a href="${esc(r.url)}" target="_blank" rel="noopener">Open official reading for ${esc(r.title)}</a></p>`}${r.topics.map(id=>{const p=certTopic(id);return p?`<h3>${esc(p.name)}</h3>${p.lessons.map((l,j)=>`<button onclick="learn('${id}',${j})">${l.t}</button>`).join('')}`:'';}).join('')}${r.topics.some(id=>certTopic(id)?.bank.length)?`<button onclick="startRoutePractice(${i})">Practice selected lessons for ${esc(r.title)}</button>`:''}${r.poolGroup?`<button onclick="startPoolGroup('${r.poolGroup}')">Practice every ${esc(r.poolGroup)} pool item</button>`:''}</details></section>`).join('')}</div>`;
  window.choiceSearch?.addListSearch(document.getElementById('readingAssignments'),'section',{
    label:'Search reading assignments',noun:'assignment',minimum:5,fields:row=>[row.textContent]
  });
  routeProgress();
}
function routeProgress(){
  const t=certTrack(),node=document.getElementById('routeProgress');if(!t?.readingPlan||!node)return;
  const progress=S.readingPlans?.[t.id]||{},count=t.readingPlan.filter(r=>progress[r.id]).length;
  node.textContent=count+' of '+t.readingPlan.length+' assignments marked reviewed. Saved in this browser and included in Settings backups.';
}
function toggleRoute(index,checked){
  const t=certTrack(),r=t?.readingPlan?.[index];if(!r||typeof checked!=='boolean')return;
  S.readingPlans=S.readingPlans||{};S.readingPlans[t.id]=S.readingPlans[t.id]||{};
  if(checked)S.readingPlans[t.id][r.id]=true;else delete S.readingPlans[t.id][r.id];
  save();routeProgress();
}
function startRoutePractice(index){
  const t=certTrack(),r=t?.readingPlan?.[index];if(!r)return;
  const entries=t.topics.filter(p=>r.topics.includes(p.id)).flatMap(p=>p.bank.map(b=>({p,b})));
  if(!entries.length)return;
  runCertEntries(shuffle(entries).slice(0,10),0,{
    noticeId:'routePracticeScope',notice:r.title+': selected lesson practice. This does not test every official reading objective.'
  });
}
function startPoolGroup(group){
  if(CC!=='technician'||!CERT.technicianPool.groups.includes(group))return;
  technicianPoolOpen();document.getElementById('poolGroup').value=group;technicianPoolFilter();technicianPoolStart();
}

function certSources() {
  screen='sources';LS=null;cur=null;quiz=null;activePrep=null;drawNav();const t=certTrack();
  view.innerHTML=certNotice()+`<div class="card"><h3>Coverage checklist</h3><p>Listed objectives have introductory coverage only. A topic is not a complete objective.</p><div id="coverageTopics">${t.topics.map(p=>`<p>${esc(p.name)}: ${esc(p.objectives.join(', '))} · ${p.bank.length} checked questions<br>${certRefs(p.refs)}</p>`).join('')}</div><h3>Remaining work</h3><ul>${t.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul><h3>Source register</h3>${[...certSourceIds(t)].map(id=>{const s=CERT.sources[id];return `<p>${certRefs([{source:id,section:s.sections.join(', ')}])}<br>${esc(s.version)} · Effective: ${esc(s.effective)}<br>Checked ${esc(s.checked)} · Review by ${esc(s.reviewBy)}<br>${esc(s.rights)}</p>`}).join('')}</div>`;
  window.choiceSearch?.addListSearch(document.getElementById('coverageTopics'),':scope > p',{
    label:'Search coverage checklist',noun:'topic',minimum:5,fields:row=>[row.textContent]
  });
  if(t.readingPlan)view.insertAdjacentHTML('afterbegin','<div class="card"><button onclick="studyRoute()">Open saved study path</button></div>');
  if(t.acsInventory)view.insertAdjacentHTML('afterbegin',certACS(t));
  if(t.acsInventory?.detail)view.insertAdjacentHTML('afterbegin','<div class="card"><button onclick="faaAcsOpen()">Search detailed FAA knowledge codes</button></div>');
  if(t.curriculum)view.insertAdjacentHTML('afterbegin',certAchievements(t)+certCurriculum(t));
  if(t.objectiveMap)view.insertAdjacentHTML('afterbegin',certObjectiveMap(t));
}
function certACS(t){
  const a=t.acsInventory;
  return `<div class="card" id="acsCoverage"><h2>Remote Pilot ACS inventory</h2><p>${esc(a.version)}: ${a.tasks.length} tasks and ${a.codes.length} printed knowledge codes, including subordinate elements. Inventory completeness does not mean complete lesson coverage.</p>${a.tasks.map(task=>`<details><summary>${esc(task.id)}: ${esc(task.title)} (selected instruction)</summary><p>${task.codes.map(esc).join(', ')}</p>${task.topics.map(id=>`<button onclick="learn('${id}',0)">Study ${esc(certTopic(id).name)}</button>`).join('')}</details>`).join('')}<p><a href="${esc(a.url)}" target="_blank" rel="noopener">Read the full official ACS</a> · Checked ${esc(a.checked)}</p></div>`;
}
function faaAcsOpen(){
  const inventory=certTrack()?.acsInventory?.detail;if(!inventory)return;
  if(EX?.timer)clearInterval(EX.timer);EX=null;
  screen='faaacs';LS=null;cur=null;quiz=null;rev=null;activePrep=null;drawNav();
  view.innerHTML=`<div class="card"><button onclick="home()">Back to FAA lessons</button><h2>FAA ACS knowledge inventory</h2><p>${esc(inventory.version)}. ${esc(inventory.notice)}</p><label>Search ACS code or subject <input id="acsQuery" type="search" placeholder="UA.II.A.K1b or weather" oninput="faaAcsFilter()" style="display:block;width:100%;box-sizing:border-box"></label><label>Material available <select id="acsAvailability" onchange="faaAcsFilter()" style="display:block;width:100%;box-sizing:border-box"><option value="all">All knowledge codes</option><option value="related">Related partial lessons</option><option value="reading">Official reading only</option></select></label><p id="acsStatus" role="status" aria-live="polite"></p><p>Exact knowledge codes return that entry. Task codes and partial text return matching entries. Linked topics may address only part of an element; related practice is not a complete element test.</p></div><div id="acsResults"></div>`;
  faaAcsFilter();
}
function faaAcsFilter(){
  const inventory=certTrack()?.acsInventory?.detail;if(!inventory||!document.getElementById('acsResults'))return;
  const query=document.getElementById('acsQuery').value.trim().toLowerCase(),mode=document.getElementById('acsAvailability').value;
  const exact=inventory.elements.find(e=>e.id.toLowerCase()===query);
  const entries=inventory.elements.filter(e=>(!query||(exact?e.id===exact.id:(e.id+' '+e.description).toLowerCase().includes(query)))&&(mode==='all'||(mode==='related'?e.topics.length:!e.topics.length)));
  document.getElementById('acsStatus').textContent=`${entries.length} of ${inventory.elements.length} knowledge codes shown; ${inventory.elements.filter(e=>e.topics.length).length} have related partial lessons. No complete element coverage is claimed.`;
  document.getElementById('acsResults').innerHTML=entries.length?inventory.tasks.map(task=>{
    const matches=entries.filter(e=>e.task===task.id);if(!matches.length)return '';
    return `<section class="card"><h3>${esc(task.id)}: ${esc(task.title)}</h3>${matches.map(e=>`<details data-acs="${esc(e.id)}"><summary style="overflow-wrap:anywhere">${esc(e.id)}: ${esc(e.description)}</summary><p>${esc(e.status)}. <a href="${esc(CERT.sources[inventory.source].url)}#page=${e.pdfPage}" target="_blank" rel="noopener">Read official ACS page ${e.pdfPage}</a></p>${e.topics.length?e.topics.map(id=>`<button onclick="learn('${id}',0)">Study ${esc(certTopic(id).name)}</button><button onclick="practice('${id}')">Related practice: ${esc(certTopic(id).name)}</button>`).join(''):'<p>No mapped StudyGOAT lesson. Read this element in the complete FAA source and use appropriate additional instruction.</p>'}</details>`).join('')}</section>`;
  }).join(''):'<div class="card"><p>No knowledge codes match. Clear the search or change the availability filter.</p></div>';
}
function certObjectiveMap(t){
  return `<div class="card" id="objectiveCoverage"><h2>SY0-701 objective map</h2><p>All 28 objective areas have selected introductory material. Every area is partial. These links use the verified version 6.0 baseline, not a claim that the latest exam revision has been confirmed.</p>${[1,2,3,4,5].map(domain=>`<h3>Domain ${domain}</h3>${t.objectiveMap.filter(o=>o.domain===domain).map(o=>`<details data-objective="${esc(o.id)}"><summary>${esc(o.id)}: ${esc(o.title)} (partial)</summary><p>Still to study: ${o.gaps.map(esc).join('; ')}.</p>${o.topics.map(id=>`<button onclick="learn('${id}',0)">Study ${esc(certTopic(id).name)}</button>`).join('')}<button onclick="startObjectivePractice('${o.id}')">Practice objective ${esc(o.id)}</button></details>`).join('')}`).join('')}</div>`;
}
function startObjectivePractice(id){
  const t=certTrack(),objective=t?.objectiveMap?.find(o=>o.id===id);if(!objective)return;
  const entries=shuffle(t.topics.flatMap(p=>p.bank.filter(b=>b.objectives.includes(id)).map(b=>({p,b})))).slice(0,10);
  if(!entries.length)return;
  runCertEntries(entries,0,{
    noticeId:'objectivePracticeScope',notice:'Objective '+id+': '+objective.title+'. Selected practice only.'
  });
}
function accessReviewLab(){
  if(CC!=='security701')return;
  if(EX?.timer)clearInterval(EX.timer);EX=null;
  screen='accesslab';LS=null;quiz=null;cur=null;rev=null;activePrep=null;drawNav();
  const people=['Analyst','Payroll approver','Backup operator','Former contractor'];
  const permissions=['Active account','Read reports','Approve payroll','Run backups'];
  const initial=[[true,true,true,false],[true,true,true,true],[true,true,false,true],[true,true,false,false]];
  view.innerHTML=certNotice()+`<div class="card" id="accessReviewLab"><h2>Fictional access review</h2><p>Set each account to the minimum permissions required below. This exercise changes only this fictional table. It does not change real accounts. Original StudyGOAT exercise, not an official CompTIA performance-based question.</p><ul><li>Analyst: active account and read reports only.</li><li>Payroll approver: active account, read reports and approve payroll only.</li><li>Backup operator: active account and run backups only.</li><li>Former contractor: inactive account with no permissions.</li></ul><div style="overflow-x:auto"><table><caption>Required access review</caption><thead><tr><th scope="col">Role</th>${permissions.map(p=>`<th scope="col">${p}</th>`).join('')}</tr></thead><tbody>${people.map((person,i)=>`<tr><th scope="row">${person}</th>${permissions.map((p,j)=>`<td><label><input type="checkbox" id="access_${i}_${j}" aria-label="${person}: ${p}" ${initial[i][j]?'checked':''}></label></td>`).join('')}</tr>`).join('')}</tbody></table></div><button onclick="checkAccessReview()">Check access review</button><button onclick="accessReviewLab()">Reset access review</button><p id="accessReviewResult" role="status" aria-live="polite"></p><div id="accessReviewFeedback"></div><p>Objective 4.6: selected least-privilege and account-removal practice. ${certRefs([{source:'sec701',section:'4.6'},{source:'nistcsf2',section:'Appendix A: PR.AA'}])}</p></div>`;
  const check=document.querySelector('#accessReviewLab button[onclick="checkAccessReview()"]'),button=document.createElement('button');button.textContent="🤷 I don't know — show the correct access";button.type='button';check.insertAdjacentElement('afterend',button);button.onclick=()=>{if(button.disabled)return;check.disabled=true;button.disabled=true;document.getElementById('accessReviewLab').dataset.unknown='1';const result=document.getElementById('accessReviewResult');result.classList.remove('answer-correct');result.textContent="I don't know — saved for review. Reset the lab to try it yourself.";const answer='Analyst: active, read reports. Payroll approver: active, read reports, approve payroll. Backup operator: active, run backups. Former contractor: inactive, no permissions.';const feedback=document.getElementById('accessReviewFeedback');feedback.textContent=answer;window.playReviewChime?.();StudyWalk.readExplanation(feedback,answer,'Apply least privilege and remove former contractor access.');const topic=certTrack()?.topics.find(p=>/access|identity/i.test(p.name))?.id||certTrack()?.topics[0]?.id;markQuestionForReview(topic,'accesslab','Set each account to the minimum permissions required.',answer,'Apply least privilege and remove former contractor access.');};
}
function checkAccessReview(){
  if(CC!=='security701'||!document.getElementById('accessReviewLab')||document.getElementById('accessReviewLab').dataset.unknown)return;
  const expected=[[true,true,false,false],[true,true,true,false],[true,false,false,true],[false,false,false,false]];
  const people=['Analyst','Payroll approver','Backup operator','Former contractor'];
  const permissions=['Active account','Read reports','Approve payroll','Run backups'];
  let correct=0;const feedback=[];
  expected.forEach((row,i)=>row.forEach((value,j)=>{
    const field=document.getElementById(`access_${i}_${j}`);
    if(field.checked===value)correct++;
    else feedback.push(`${people[i]}: ${value?'enable':'remove'} ${permissions[j].toLowerCase()}.`);
  }));
  const result=document.getElementById('accessReviewResult');
  const newlyCorrect=correct===16&&!result.classList.contains('answer-correct');
  result.classList.toggle('answer-correct',correct===16);
  if(newlyCorrect)window.playCorrectChime?.();
  result.textContent=correct===16?'16 of 16 settings match. Each active role has only its assigned access, and the former contractor has no active account or permissions. Practice result only.':`${correct} of 16 settings match. Review the role requirements and adjust the settings.`;
  document.getElementById('accessReviewFeedback').innerHTML=feedback.length?`<ul>${feedback.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>Real access reviews also require authorization, identity verification, evidence, revocation of applicable sessions and tokens, and validation across connected systems. This table covers only the stated fictional permissions.</p>';
}
function certAchievements(t) {
  if(!t.achievements)return '';
  return `<div class="card" id="achievementMap"><h2>CAP achievement study map</h2><p>Select your next achievement or milestone. These are study summaries, not complete promotion checklists. Official assessments and squadron approval are required. Aerospace assignments are listed for planning; aerospace lessons are still pending.</p>${t.achievements.map(a=>`<details><summary>${esc(a.title)}${a.status==='needs verification'?' (needs verification)':''}</summary><p>${esc(a.leadership)}</p><p>Aerospace: ${esc(a.aerospace)}</p><ul>${a.actions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p><a href="${esc(a.url)}" target="_blank" rel="noopener">Official requirements: ${esc(a.title)}</a> · Checked ${esc(a.checked)}</p>${a.chapters.map(n=>`<button onclick="startChapterPractice(${n})">Review chapter ${n}</button>`).join('')}</details>`).join('')}</div>`;
}
function certCurriculum(t) {
  return `<div class="card" id="chapterCoverage"><h2>Learn to Lead: all 16 chapters</h2><p>Every chapter has selected lessons and original practice. Partial means the chapter still has uncovered objectives. Study the complete official reading as well. Chapter practice uses only that chapter's available topics.</p>${[1,2,3,4].map(v=>`<h3>Volume ${v}</h3>${t.curriculum.filter(c=>c.volume===v).map(c=>`<section><h4>Chapter ${c.chapter}: ${esc(c.title)}</h4><p>${esc(c.status)} · <a href="${esc(c.url)}" target="_blank" rel="noopener">Read official chapter ${c.chapter}</a></p>${c.topics.map(id=>`<button onclick="learn('${id}',0)">Study ${esc(certTopic(id).name)}</button>`).join('')}<button onclick="startChapterPractice(${c.chapter})">Practice chapter ${c.chapter}</button></section>`).join('')}`).join('')}</div>`;
}
function drivingDirectory(code='US-AZ') {
  rememberBrowsePage('driving',drivingDirectory,code);
  screen='driving';LS=null;quiz=null;cur=null;activePrep=null;drawNav();
  view.innerHTML=`<div class="card"><button onclick="menu()">Back to categories</button><h2>Driving Tests: all 50 states and DC</h2><label>Search states <input id="stateSearch" type="search" placeholder="State name or abbreviation" oninput="filterDrivingStates()"></label><p id="stateSearchStatus" role="status"></p><p>Choose your jurisdiction. National safety foundations are shared across all 50 states and DC. ${CERT.drivingJurisdictions.filter(j=>j.track).length} jurisdictions have selected local lessons. National foundations do not verify your state manual, traffic laws or permit-test requirements.</p><label>State or district <select id="drivingState" style="display:block;width:100%;max-width:100%;box-sizing:border-box">${CERT.drivingJurisdictions.map(j=>`<option value="${j.code}">${esc(j.name)}: ${j.track?'state-specific partial course':j.excluded?'not included in this copy':'national foundations only'}</option>`).join('')}</select></label><button onclick="openDrivingState()">View availability</button><div id="drivingAvailability" aria-live="polite"></div><div class="row"><button onclick="menu()">Back to courses</button><button id="manageDrivingCourses">Organize driving courses</button></div></div>`;
  document.getElementById('manageDrivingCourses').onclick=()=>window.libraryTools?.open('driving',filterDrivingStates);
  filterDrivingStates();
  document.getElementById('drivingState').value=code;openDrivingState();
}
function filterDrivingStates(){
  const query=document.getElementById('stateSearch').value.trim().toLocaleLowerCase();
  const matches=CERT.drivingJurisdictions.filter(j=>(j.name+' '+j.code.replace('US-','')).toLocaleLowerCase().includes(query));
  const courses=matches.filter(j=>j.track).map(j=>j.track);
  const order=window.libraryTools?.ordered('driving',courses,true)||courses;
  if(order.some((id,index)=>id!==courses[index])){
    const rank=new Map(order.map((id,index)=>[id,index]));
    matches.sort((a,b)=>(rank.get(a.track)??Infinity)-(rank.get(b.track)??Infinity));
  }
  const select=document.getElementById('drivingState'),previous=select.value;select.innerHTML=matches.map(j=>`<option value="${esc(j.code)}">${esc(j.name)}: ${j.track?'state-specific partial course':j.excluded?'not included in this copy':'national foundations only'}</option>`).join('');
  const exact=matches.find(j=>j.name.toLocaleLowerCase()===query||j.code.replace('US-','').toLocaleLowerCase()===query);
  if(exact)select.value=exact.code;
  else if(!query&&matches.some(j=>j.code===previous))select.value=previous;
  document.getElementById('stateSearchStatus').textContent=matches.length?matches.length+' jurisdictions found':'No states match your search.';
  if(matches.length)openDrivingState();else document.getElementById('drivingAvailability').textContent='Try another state name or abbreviation.';
}
function openDrivingState() {
  const j=CERT.drivingJurisdictions.find(j=>j.code===document.getElementById('drivingState').value);if(!j)return;
  const track=CERT.tracks.find(t=>t.id===j.track),source=track&&CERT.sources[track.topics[0].refs[0].source];
  const hidden=window.libraryTools?.hidden('driving',j.track),foundationsHidden=window.libraryTools?.hidden('driving','drivingfoundations');
  document.getElementById('drivingAvailability').innerHTML=`<h3>${esc(j.name)}: ${j.track?'partial course':j.excluded?'not included in this smaller copy':'national foundations only'}</h3>${j.track?`<p>Use the complete current official manual alongside this selected practice.</p>${source?`<p><a href="${esc(source.url)}" target="_blank" rel="noopener">Official source for these selected topics</a></p>`:''}${hidden?'<p>This course is hidden. Use Organize driving courses to show it.</p>':`<button onclick="enterCourse('${j.track}')">Open ${esc(j.name)} driving prep</button>`}`:j.excluded?'<p>Choose this state in Settings, Courses and storage, from the full app to include its lessons.</p>':'<p>State-specific permit lessons and questions are not built yet. The shared national course below covers safety principles only.</p>'}<p>Shared national material: attention, distraction, speed and seat-belt safety. This is the same four lessons and 16 questions for every jurisdiction.</p>${!COURSES.drivingfoundations?'':foundationsHidden?'<p>National foundations is hidden in your study list.</p>':'<button onclick="enterCourse(\'drivingfoundations\')">Study national driving foundations</button>'}<p><a href="https://www.usa.gov/state-motor-vehicle-services" target="_blank" rel="noopener">Find state motor vehicle services through USAGov</a>. Locate the current official driver manual and permit requirements for ${esc(j.name)}.</p>`;
}
const legacyMenu=menu;
let courseCategory='classes';
function openCourseCategory(category,search=''){
  if(category==='driving')return drivingDirectory();
  courseCategory=category==='certifications'||category==='government'?category:'classes';
  const current=courseCategory;
  rememberBrowsePage('category:'+current,openCourseCategory,current,search);
  legacyMenu();
  const cards=[...view.querySelectorAll('[data-library-course]')];
  const kept=new Map();
  for(const card of cards){
    const id=card.dataset.libraryCourse;
    const match=registryGroup(id)===current;
    if(!match)continue;
    if(current==='classes'){
      const line=card.querySelector('.muted'),st=courseStats(id);
      if(line)line.textContent=st.ids.length+' topics · '+st.lt+' lessons';
    }
    kept.set(id,card);
  }
  const title=current==='classes'?'Classes':current==='government'?'Government training prep':'Certifications';
  view.innerHTML=`<div class="card"><div class="row"><button onclick="menu()">Back to categories</button><button id="manageCourseCategory">Organize courses</button></div><h2>${title}</h2><label>Search ${title.toLowerCase()} <input id="courseSearch" type="search" placeholder="Search by name or course code"></label><p id="courseSearchStatus" role="status"></p></div><div class="menu" id="categoryCourses"></div>`;
  const grid=document.getElementById('categoryCourses'),input=document.getElementById('courseSearch');
  input.value=search;
  const update=()=>{
    const query=input.value,ids=[...kept.keys()];
    const order=window.libraryTools?.ordered(current,ids)||ids;
    let idsMatched=order.filter(id=>searchMatches(query,...courseSearchFields(id)));
    if(!idsMatched.length)idsMatched=order.filter(id=>courseTypoMatch(query,courseSearchFields(id)));
    const matches=idsMatched.map(id=>kept.get(id));
    grid.classList.toggle('library-list',window.libraryTools?.list(current)===true);
    grid.replaceChildren(...matches);
    document.getElementById('courseSearchStatus').textContent=matches.length?matches.length+' '+(matches.length===1?'course':'courses')+' found':'No courses match your search.';
  };
  document.getElementById('manageCourseCategory').onclick=()=>window.libraryTools?.open(current,()=>{
    const query=document.getElementById('courseSearch')?.value||'';
    openCourseCategory(current,query);
  });
  input.addEventListener('input',update);update();
  if(current==='classes')view.insertAdjacentHTML('beforeend','<div class="card"><h3>Class tools</h3><div class="row" style="margin-top:0"><button onclick="builder()">Upload & build a class</button><button onclick="testReview(true)">Review a graded test</button></div></div>');
}
function enableCourseSearch(){
  const input=document.getElementById('allCourseSearch'),panel=document.getElementById('allCourseResults');
  const grid=document.getElementById('allCourseMatches'),status=document.getElementById('allCourseStatus');
  const tracks=new Map(CERT.tracks.map(track=>[track.id,track]));
  const courses=Object.entries(COURSES).flatMap(([id,course])=>{
    if(window.libraryTools?.hiddenCourse(id))return [];
    const track=tracks.get(id),location=CERT.drivingJurisdictions.find(state=>state.track===id);
    const group=COURSE_GROUPS[registryGroup(id)];
    return [{label:course.code+' · '+course.name,group,
      terms:courseSearchFields(id),
      open:()=>enterCourse(id)}];
  });
  for(const state of CERT.drivingJurisdictions){
    if(state.track)continue;
    courses.push({label:state.name+' driving preparation',group:'Driving Tests',
      terms:[state.name,state.code,'Driving Tests'],open:()=>drivingDirectory(state.code)});
  }
  courses.sort((left,right)=>left.label.localeCompare(right.label));
  input.addEventListener('input',()=>{
    const query=input.value.trim();
    panel.hidden=!query;
    grid.replaceChildren();
    if(!query){status.textContent='';return;}
    let matches=courses.filter(course=>searchMatches(query,...course.terms));
    if(!matches.length)matches=courses.filter(course=>courseTypoMatch(query,[course.label,...course.terms]));
    status.textContent=matches.length?matches.length+' '+(matches.length===1?'course':'courses')+' found.':'No courses match your search.';
    for(const course of matches){
      const button=document.createElement('button');
      button.type='button';button.className='card';
      const name=document.createElement('strong');name.textContent=course.label;
      const group=document.createElement('span');group.textContent=course.group;group.className='hint';
      button.append(name,document.createElement('br'),group);
      button.onclick=course.open;grid.append(button);
    }
  });
  input.addEventListener('keydown',event=>{
    if(!input.value.trim()||!['Enter','ArrowDown'].includes(event.key))return;
    event.preventDefault();
    const first=grid.querySelector('button');
    if(event.key==='Enter')first?.click();
    else first?.focus();
  });
}
menu=function(){
  rememberBrowsePage('menu',menu);
  screen='menu';LS=null;quiz=null;cur=null;activePrep=null;if(EX?.timer)clearInterval(EX.timer);drawNav();
  const classes=Object.keys(COURSES).filter(id=>registryGroup(id)==='classes');
  const certifications=Object.keys(COURSES).filter(id=>registryGroup(id)==='certifications');
  const government=Object.keys(COURSES).filter(id=>registryGroup(id)==='government');
  const classCount=(window.libraryTools?.ordered('classes',classes)||classes).length;
  const certCount=(window.libraryTools?.ordered('certifications',certifications)||certifications).length;
  view.innerHTML=`<div class="card"><h2>What are you studying?</h2><label class="course-search-label">Search all courses <input id="allCourseSearch" type="search" autocomplete="off" placeholder="Course name, code, or state"></label></div><div class="menu" id="courseCategories"><button class="card" onclick="openCourseCategory('classes')"><h2>Classes</h2><p>${classCount} classes · University, custom and supplemental courses</p></button><button class="card" onclick="openCourseCategory('certifications')"><h2>Certifications</h2><p>${certCount} study programs · Includes FAA Part 107 drone prep and CAP</p></button><button class="card" onclick="openCourseCategory('government')"><h2>Government training prep</h2><p>${(window.libraryTools?.ordered('government',government)||government).length} supplemental courses; official credit comes from the provider</p></button><button class="card" onclick="openCourseCategory('driving')"><h2>Driving Tests</h2><p>All 50 states and DC · National foundations available everywhere · ${CERT.drivingJurisdictions.filter(j=>j.track).length} jurisdiction-specific partial courses</p></button></div>`;
  document.getElementById('courseCategories').previousElementSibling.insertAdjacentHTML('beforeend','<section class="all-course-results" id="allCourseResults" aria-label="Course search results" hidden><p id="allCourseStatus" role="status"></p><div class="menu" id="allCourseMatches"></div></section>');
  enableCourseSearch();
  addReleaseNotesButton();

  if(rejectedCustom.size){
    const notice=document.createElement('p');notice.setAttribute('role','alert');
    notice.textContent=rejectedCustom.size+' restored study area(s) have invalid identifiers and were kept in the backup but could not be opened. Review the source before rebuilding them.';
    view.prepend(notice);
  }
};
const legacyLearnHome=learnHome;
learnHome=function(){rememberBrowsePage('learn:'+CC,learnHome,CC);legacyLearnHome();if(certTrack()){
  const b=view.querySelector('[onclick="resources()"]');if(b)b.textContent='Sources & coverage';
}};
const legacyResources=resources;
resources=function(){if(certTrack())return certSources();return legacyResources();};
const legacyShow=show;
show=function(...args){legacyShow(...args);if(certTrack())document.querySelector('[onclick="askTutorQ()"]')?.remove();};
function weightedPracticeEntries(t){
  const bp=t.practiceBlueprint;if(!bp)return null;
  const all=t.topics.flatMap(p=>p.bank.map(b=>({p,b}))),selected=[];
  for(const group of bp.groups){
    const pool=all.filter(e=>bp.assignments[e.b.id]===group.id);
    if(pool.length<group.count)throw new Error('Not enough distinct questions for '+group.title+'.');
    selected.push(...shuffle(pool).slice(0,group.count));
  }
  if(selected.length!==bp.count||new Set(selected.map(e=>e.b.id)).size!==bp.count)throw new Error('Practice allocation could not be built without duplicates.');
  return shuffle(selected);
}
function practiceBlueprintSummary(t){
  const bp=t.practiceBlueprint;if(!bp)return '';
  return `<details><summary>Weighted practice allocation and source</summary><p>${esc(bp.scope)}</p><p>Suggested pacing: ${bp.suggestedMinutes} minutes. Timer selection is optional.</p><ul>${bp.groups.map(g=>`<li>${esc(g.title)}: ${g.count} questions (${g.publishedPercent!==undefined?g.publishedPercent+'% published weight':g.publishedRange.join('-')+'% published range'}).</li>`).join('')}</ul><p>${certRefs(bp.refs)}</p></details>`;
}
function practiceDomainResults(ex,t){
  const bp=ex.studyBlueprint;if(!bp)return '';
  const rows=bp.groups.map(g=>{
    const entries=ex.items.map((it,i)=>({it,i})).filter(({it})=>bp.assignments[it.q.sourceId]===g.id);
    const correct=entries.filter(({it,i})=>ex.ans[i]===it.q.choices.indexOf(it.q.answer)).length;
    const unanswered=entries.filter(({i})=>ex.ans[i]===undefined||ex.ans[i]===null).length;
    return `<tr><td>${esc(g.title)}</td><td>${correct} / ${entries.length}</td><td>${Math.round(100*correct/entries.length)}%</td><td>${unanswered}</td></tr>`;
  }).join('');
  return `<div class="card" id="practiceDomainResults"><h2>Review by study area</h2><p>${esc(bp.title)}. Raw study results only. Full curriculum coverage and provider scoring are not reproduced.</p><div style="overflow-x:auto"><table><thead><tr><th>Area</th><th>Correct</th><th>Raw percent</th><th>Unanswered</th></tr></thead><tbody>${rows}</tbody></table></div><p>Use the source/objective links to review weak areas. A strong result in this selected question bank does not establish full exam readiness.</p></div>`;
}
const legacyExamSetup=examSetup;
examSetup=function(){
  const t=certTrack();if(!t)return legacyExamSetup();
  screen='exam';LS=null;quiz=null;cur=null;rev=null;activePrep=null;if(EX?.timer)clearInterval(EX.timer);EX=null;drawNav();
  view.innerHTML=certNotice()+`<div class="card"><h2>Practice test</h2><p>The short quiz samples selected curriculum without duplicate questions.</p>${t.practiceBlueprint?`<label>Practice format <select id="certMode" style="display:block;width:100%;max-width:100%;box-sizing:border-box"><option value="short">Short foundation quiz (${t.exam.count} questions)</option><option value="weighted">${esc(t.practiceBlueprint.title)}</option></select></label>${practiceBlueprintSummary(t)}`:''}<p class="hint">Timed tests keep running if you leave or close them.</p><div class="row" id="testResume"></div><label>Practice timer (optional) <select id="certMinutes"><option value="0">Untimed</option><option value="10">10 minutes</option><option value="30">30 minutes</option>${t.practiceBlueprint?`<option value="${t.practiceBlueprint.suggestedMinutes}">${t.practiceBlueprint.suggestedMinutes} minutes</option>`:''}</select></label><p id="certPracticeError" role="alert"></p><div class="row"><button class="primary" onclick="startCertExam()">Start practice</button></div></div>`;
  practiceTestResumeButton(document.getElementById('testResume'),CC);
};
function startCertExam(){
  const t=certTrack();if(!t)return;
  const m=Number(document.getElementById('certMinutes').value),weighted=document.getElementById('certMode')?.value==='weighted';
  let entries;
  try{
    if(weighted)entries=weightedPracticeEntries(t);
    else{
      entries=t.topics.flatMap(p=>p.bank.map(b=>({p,b})));
      if(t.exam.mode==='official-pool')entries=[...new Set(entries.map(e=>e.b.group))].sort().map(g=>pick(entries.filter(e=>e.b.group===g)));
      else entries=shuffle(entries).slice(0,t.exam.count);
    }
  }catch(e){document.getElementById('certPracticeError').textContent=e.message;return;}
  runCertEntries(entries,m,weighted?{studyBlueprint:t.practiceBlueprint}:{});
}
function startChapterPractice(number){
  const t=certTrack(),chapter=t?.curriculum?.find(c=>c.chapter===number);if(!chapter)return;
  const entries=shuffle(t.topics.filter(p=>chapter.topics.includes(p.id)).flatMap(p=>p.bank.map(b=>({p,b})))).slice(0,10);
  runCertEntries(entries,0,{notice:'Chapter '+chapter.chapter+': '+chapter.title+'. Selected practice only.'});
}
function runCertEntries(entries,m,options={}){
  if(!confirmPracticeTestReplacement())return;
  activePrep=null;
  const items=entries.map(({p,b})=>({type:'mc',topic:p.id,q:certQuestion(p,b),pts:1}));
  beginPracticeTest(items,{ids:[...new Set(items.map(it=>it.topic))],types:['mc'],m,...options});
}
const legacySubmit=exSubmit;
exSubmit=function(timeUp){
  const t=certTrack();if(!EX)return;
  const domainResults=t?practiceDomainResults(EX,t):'';
  legacySubmit(timeUp);
  if(EX)return;
  if(domainResults)view.insertAdjacentHTML('beforeend',domainResults);
  if(t){
    const msg=view.querySelector('.score p');if(msg)msg.textContent=(timeUp?'Time ran out. ':'')+'Practice result only. This does not establish official exam readiness or certification.';
    view.querySelectorAll('button').forEach(b=>{if(/^(tutor|tutorAbout)\(/.test(b.getAttribute('onclick')||''))b.remove();});
  }
};
const legacyEndQuiz=endQuiz;
endQuiz=function(){legacyEndQuiz();if(certTrack()){const p=view.querySelector('.card > p');if(p)p.textContent='Practice result only. Review missed questions and the coverage gaps.';}};
// Existing answer-key formats remain unchanged; stable IDs prevent same-length prompt collisions.
const legacyQid=qid;
qid=function(q){return q.sourceId ? q.topic+'|'+q.sourceId : legacyQid(q);};
const saveProgress=save;
save=function(){keepChartsOut(S);saveProgress();};
const cleanProgress=normalizeProgress;
normalizeProgress=function(...args){const progress=cleanProgress(...args);keepChartsOut(progress);return progress;};
// Shrink progress saved by earlier versions. The save time stays the same, so newer synced progress still wins.
if(keepChartsOut(S))try{localStorage.setItem('cs315trainer',JSON.stringify(S));}catch(e){}
const legacyRecordMiss=recordMiss;
recordMiss=function(q,lastPick){legacyRecordMiss(q,lastPick);const m=(S.missed||[]).find(m=>m.id===qid(q));if(m&&q.sourceId)Object.assign(m,{sourceId:q.sourceId,objectives:q.objectives,refs:q.refs});};
// Export a self-contained app without saved progress, uploaded documents or API keys.
const basePristine=getPristine;
// A list of track ids makes a smaller copy. Without it, everything is included.
function selectedCatalog(ids){
  if(!Array.isArray(ids))return CERT;
  const keep=new Set(ids),pool=CERT.technicianPool;
  return {...CERT,partial:{total:CERT.partial?.total||CERT.tracks.length},
    tracks:CERT.tracks.filter(t=>keep.has(t.id)),
    drivingJurisdictions:CERT.drivingJurisdictions.map(j=>j.track&&!keep.has(j.track)?{...j,track:null,excluded:true}:j),
    technicianPool:keep.has('technician')?pool:{...pool,questions:[],figures:{}},
    technicianExplanations:keep.has('technician')?CERT.technicianExplanations:{},
    faaChartFigures:keep.has('faa107')?CERT.faaChartFigures:{}};
}
getPristine=function(ids){
  const d=new DOMParser().parseFromString(basePristine(),'text/html');
  if(typeof installPracticeWalkthroughs==='function'){
    const walkthrough=d.createElement('script');
    walkthrough.textContent=installPracticeWalkthroughs.toString()+';installPracticeWalkthroughs();';
    d.head.append(walkthrough);
  }
  if(typeof installCs315Walkthroughs==='function'){
    const cs315=d.createElement('script');
    cs315.textContent=installCs315Walkthroughs.toString()+';installCs315Walkthroughs();';
    d.head.append(cs315);
  }
  const catalog=d.createElement('script');
  catalog.textContent='window.STUDYGOAT_CATALOG = '+JSON.stringify(selectedCatalog(ids)).replace(/</g,'\\u003c')+';';
  d.body.append(catalog);
  const technician=d.createElement('script');
  technician.textContent=installTechnicianVisuals.toString()+';';
  d.body.append(technician);
  const adapter=d.createElement('script');
  adapter.textContent=installStudyPrograms.toString()+';installStudyPrograms();';
  d.body.append(adapter);
  if(typeof installCs315FinalReview==='function'){
    const review=d.createElement('script');
    review.textContent=installCs315FinalReview.toString()+';installCs315FinalReview();';
    d.body.append(review);
  }
  if(typeof installCs315ExamLab==='function'){
    const lab=d.createElement('script');
    lab.textContent=installCs315ExamLab.toString()+';installCs315ExamLab();';
    d.body.append(lab);
  }
  if(typeof installStudyUpgrades==='function'){
    const upgrades=d.createElement('script');
    upgrades.textContent=installStudyUpgrades.toString()+';installStudyUpgrades();';
    d.body.append(upgrades);
  }
  if(typeof installStudyAlgorithms==='function'){
    const algorithms=d.createElement('script');algorithms.textContent=installStudyAlgorithms.toString()+';installStudyAlgorithms();';d.body.append(algorithms);
  }
  for(const install of [typeof installCise320==='function'?installCise320:null,typeof installDefensivePreparedness==='function'?installDefensivePreparedness:null,typeof installStudySuite==='function'?installStudySuite:null,typeof installExamBuilder==='function'?installExamBuilder:null,typeof installStudyWellness==='function'?installStudyWellness:null,typeof installProgressTools==='function'?installProgressTools:null,typeof installStudyAI==='function'?installStudyAI:null,typeof installNavigationTour==='function'?installNavigationTour:null].filter(Boolean)){
    const feature=d.createElement('script');
    feature.textContent=install.toString()+';'+install.name+'();';
    d.body.append(feature);
  }
  if(typeof installLibraryTools==='function'){
    const feature=d.createElement('script');
    feature.textContent=installLibraryTools.toString()+';installLibraryTools();';
    d.body.append(feature);
  }
  if(typeof installCourseTransfer==='function'){
    const feature=d.createElement('script');
    feature.textContent=installCourseTransfer.toString()+';installCourseTransfer();';
    d.body.append(feature);
  }
  if(typeof installChoiceSearch==='function'){
    const feature=d.createElement('script');
    feature.textContent=installChoiceSearch.toString()+';installChoiceSearch();';
    d.body.append(feature);
  }
  if(typeof installTutorVideoLinks==='function'){
    const feature=d.createElement('script');
    feature.textContent=installTutorVideoLinks.toString()+';installTutorVideoLinks();';
    d.body.append(feature);
  }
  for(const install of [typeof installInterfaceLanguage==='function'?installInterfaceLanguage:null,typeof installSettingsCenter==='function'?installSettingsCenter:null,typeof installCourseAuthoring==='function'?installCourseAuthoring:null,typeof installCourseDownloads==='function'?installCourseDownloads:null].filter(Boolean)){
    const feature=d.createElement('script');
    feature.textContent=install.toString()+';'+install.name+'();';
    d.body.append(feature);
  }
  return '<!DOCTYPE html>\n'+d.documentElement.outerHTML;
};
const browseHistory=[];
let browseIndex=-1,browseMarker,restoringBrowsePage=false;
const browseSearchSelector='#allCourseSearch,#courseSearch,#stateSearch';
function saveBrowsePosition(){
  if(!browseMarker?.content||screen!==browseMarker.screen||view.firstElementChild!==browseMarker.content)return;
  Object.assign(browseHistory[browseIndex],{
    scroll:[window.scrollX,window.scrollY],
    search:view.querySelector(browseSearchSelector)?.value,
    state:view.querySelector('#drivingState')?.value
  });
}
function rememberBrowsePage(key,open,...args){
  if(!restoringBrowsePage)saveBrowsePosition();
  const page=key.split(':',1)[0];
  const marker={screen:page==='category'?'menu':page};
  browseMarker=marker;
  // Course and menu extensions can add controls after the base render.
  queueMicrotask(()=>{
    if(browseMarker===marker)marker.content=view.firstElementChild;
  });
  if(restoringBrowsePage)return;
  const current=browseHistory[browseIndex];
  if(current?.key===key){
    Object.assign(current,{open,args});
    return;
  }
  browseHistory.splice(++browseIndex,Infinity,{key,open,args});
}
function restoreBrowsePage(index){
  saveBrowsePosition();
  const {key,open,args,search,state,scroll=[0,0]}=browseHistory[index];
  restoringBrowsePage=true;
  try{
    if(key.startsWith('home:')||key.startsWith('learn:')){
      if(!Object.hasOwn(COURSES,args[0])){menu();return;}
      CC=args[0];
    }
    open(...args);
    const input=view.querySelector(browseSearchSelector);
    if(input&&search!==undefined){
      input.value=search;
      input.dispatchEvent(new Event('input'));
    }
    const select=view.querySelector('#drivingState');
    if(select&&state&&Array.from(select.options).some(option=>option.value===state)){
      select.value=state;
      openDrivingState();
    }
  }finally{
    restoringBrowsePage=false;
    browseIndex=index;
    window.scrollTo(...scroll);
  }
}

let swipeNotice;
function showSwipeNotice(direction){
  swipeNotice?.remove();
  const notice=document.createElement('div');
  notice.className='swipe-notice';
  notice.dataset.direction=direction<0?'back':'forward';
  notice.textContent=direction<0?'← Back':'Forward →';
  notice.setAttribute('aria-hidden','true');
  document.body.append(notice);
  swipeNotice=notice;
  setTimeout(()=>notice.remove(),680);
}

let swipeDistance=0,lastWheelTime=-Infinity,lastSwipeDirection=0;
window.addEventListener('wheel',event=>{
  const now=performance.now();
  if(now-lastWheelTime>180){swipeDistance=0;lastSwipeDirection=0;}
  lastWheelTime=now;
  if(event.defaultPrevented||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
  if(event.deltaMode!==0||Math.abs(event.deltaX)<=1.5*Math.abs(event.deltaY)){swipeDistance=0;return;}
  const direction=Math.sign(event.deltaX);
  if(direction===lastSwipeDirection)return;
  if(screen!==browseMarker?.screen||LS||!browseMarker.content||view.firstElementChild!==browseMarker.content||
     document.querySelector('dialog[open]')||window.studyTour?.step>=0)return;
  for(const node of event.composedPath()){
    if(!(node instanceof Element))continue;
    if(node.matches('input,textarea,select,[contenteditable]'))return;
    if(node.scrollWidth>node.clientWidth+1&&
       (node===document.scrollingElement||/^(auto|scroll)$/.test(getComputedStyle(node).overflowX)))return;
  }
  if(Math.sign(swipeDistance)!==direction)swipeDistance=0;
  swipeDistance+=event.deltaX;
  if(Math.abs(swipeDistance)<90)return;
  lastSwipeDirection=direction;
  swipeDistance=0;
  // Finger movement to the right produces a negative horizontal wheel delta.
  const index=browseIndex+direction;
  if(index>=0&&index<browseHistory.length){
    restoreBrowsePage(index);
    showSwipeNotice(direction);
  }
},{passive:true});

installTechnicianVisuals({
  poolIsCurrent:technicianPoolIsCurrent,stopPoolTimer:technicianPoolStopTimer,startDrill:technicianPoolDrill,
  poolFigure:id=>technicianPoolFigure(CERT.technicianPool.questions.find(q=>q.id===id))
});
Object.assign(window,{faaAcsOpen,faaAcsFilter,technicianPoolOpen,technicianPoolExamStart,technicianPoolExamFinish,technicianPoolFilter,technicianPoolStart,technicianPoolChoose,technicianPoolAnswer,technicianPoolPrevious,technicianPoolNext,securityLab,checkSecurityLab,chartLab,checkChartLab,studyRoute,toggleRoute,startRoutePractice,startPoolGroup,fsmLab,fsmEvent,fsmReset,fsmRecognize,keypadRecognize,certSources,startCertExam,startChapterPractice,startObjectivePractice,accessReviewLab,checkAccessReview,drivingDirectory,openDrivingState,openCourseCategory,filterDrivingStates});
if(screen==='menu')menu();else if(screen==='home')home();else drawNav(); // This file can arrive after study began.
}
installStudyPrograms();

// Course practice is loaded separately so the core adapter and course catalog stay unchanged.
const cs315ReviewScript=document.createElement('script');
cs315ReviewScript.async=false;
cs315ReviewScript.src='courses/cs315-final-review.js?v=20261205final';
document.body.appendChild(cs315ReviewScript);

const cs315PracticeScript=document.createElement('script');
cs315PracticeScript.async=false;
cs315PracticeScript.src='courses/cs315-exam-lab.js?v=20261230stability';
document.body.appendChild(cs315PracticeScript);

const studyUpgradesScript=document.createElement('script');
studyUpgradesScript.async=false;
studyUpgradesScript.src='courses/study-upgrades.js?v=20261230stability';
document.body.appendChild(studyUpgradesScript);

for(const feature of ['cise320.js','defensive-preparedness.js','algorithm-generators.js','study-suite.js','exam-builder.js','study-wellness.js','progress-tools.js','study-ai.js','navigation-tour.js']){
  const script=document.createElement('script');
  script.async=false;
  const versions={'cise320.js':'20261230stability','study-wellness.js':'20261230stability','exam-builder.js':'20261230stability','study-suite.js':'20261230stability','progress-tools.js':'20261230stability','navigation-tour.js':'20261230stability'};
  const version=versions[feature];
  script.src='courses/'+feature+(version?'?v='+version:'');
  document.body.appendChild(script);
}
const transferScript=document.createElement('script');
transferScript.async=false;
transferScript.src='courses/course-transfer.js?v=20261207searchaudit';
document.body.appendChild(transferScript);

const libraryScript=document.createElement('script');
libraryScript.async=false;
libraryScript.src='courses/library-tools.js?v=20261207searchaudit';
document.body.appendChild(libraryScript);

const searchScript=document.createElement('script');
searchScript.async=false;
searchScript.src='courses/choice-search.js?v=20261230stability';
document.body.appendChild(searchScript);

for(const feature of ['interface-language.js','settings-center.js','course-authoring.js','course-downloads.js']){
  const script=document.createElement('script');
  script.async=false;script.src='courses/'+feature+'?v=20261230stability';
  document.body.appendChild(script);
}

const tutorVideoScript=document.createElement('script');
tutorVideoScript.async=false;
tutorVideoScript.src='courses/tutor-video-links.js?v=20261230stability';
document.body.appendChild(tutorVideoScript);
