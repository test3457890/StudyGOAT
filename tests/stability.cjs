// One check per defect found in the stability audit. Each names the behavior a learner sees.
// Usage: npm run test:browser -- stability
const playwright=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const engine=process.env.BROWSER_ENGINE||'chromium';
const app='file://'+path.resolve(process.env.STUDYGOAT_FILE||'StudyGOAT.html');
const checks=[],check=(name,run,options={})=>checks.push({name,run,options});

// Speech that a test can finish, and that reports an end after a stop as some browsers do.
function fakeSpeech({local}){
 const spoken=[];let current=null;
 const synth={getVoices:()=>[{name:'Cloud Natural',lang:'en-US',voiceURI:'cloud',localService:false},...(local?[{name:'Built in',lang:'en-US',voiceURI:'device',localService:true}]:[])],
  speak(u){spoken.push(u);current=u},cancel(){const u=current;current=null;if(u)setTimeout(()=>u.onend?.({}),0)},pause(){},resume(){},paused:false,speaking:false,addEventListener(){},removeEventListener(){}};
 Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
 window.SpeechSynthesisUtterance=function(text){this.text=text};
 window.__spoken=spoken;window.__finishSpeech=()=>{const u=current;current=null;u?.onend?.({})};
}

check('Back to games works in the three algorithm games',async page=>{
 for(const start of ["studySuite.startTraversal('tree')","studySuite.startTraversal('graph')",'studySuite.startSorting()']){
  await page.evaluate(code=>{enterCourse('cs315');(0,eval)(code)},start);
  await page.getByRole('button',{name:'← Back to games'}).click();
  assert.equal(await page.evaluate(()=>screen),'play',start);
  assert.ok(await page.locator('#plT .chip').count()>5);
 }
});
check('The quiz group cheat sheet opens, even with quotes in the group name',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');prepHome()});
 await page.locator('#prepTopics .chip[data-id="sort"]').click();
 await page.locator('#pname').fill(`Week "3" <b>x</b> & it's due`);
 await page.getByRole('button',{name:'Create quiz group'}).click();
 await page.getByRole('button',{name:'📄 Cheat sheet'}).click();
 assert.equal(await page.locator('#cs h2').textContent(),`📄 Cheat sheet: Week "3" <b>x</b> & it's due`);
 assert.equal(await page.locator('#cs section').count(),1);
});
check('Quiz groups survive topics that no longer exist',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');S.preps=[{id:'half',name:'Half',date:'',course:'cs315',topics:['gone','sort'],scores:[]},{id:'none',name:'None',date:'',course:'cs315',topics:['gone'],scores:[]}];prepHome()});
 assert.match(await page.locator('#view').innerText(),/no longer available/);
 await page.evaluate(()=>openPrep('half'));assert.equal(await page.locator('.planrow').count(),1);
 await page.evaluate(()=>practiceGroup('half'));assert.equal(await page.locator('#quizPrompt').count(),1);
 await page.evaluate(()=>openPrep('none'));assert.match(await page.locator('#view').innerText(),/Pick new topics/);
 await page.locator('#prepTopics .chip[data-id="heap"]').click();
 await page.getByRole('button',{name:'Save changes'}).click();
 assert.deepEqual(await page.evaluate(()=>getPrep('none').topics),['heap']);
});
check('A saved test review opens after its class was deleted',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');S.reviews=[{id:'r1',course:'ugone',name:'Midterm',d:'2026-01-02',score:'',items:[{q:'Why?',your:'a',correct:'b',topic:'ugone-t',practice:[{q:'Pick',c:['x','y'],why:'x'}]}]}];trOpen('r1')});
 assert.match(await page.locator('#view').innerText(),/Class no longer available/);
 await page.getByRole('button',{name:/Practice the 1 similar/}).click();
 assert.equal(await page.locator('#quizPrompt').textContent(),'Pick');
});
check('Every question type gives a clear set of choices',async page=>{
 const bad=await page.evaluate(()=>{
  const out=[],text=html=>{const d=document.createElement('div');d.innerHTML=html;return d.textContent.replace(/\s+/g,' ').trim()};
  for(const id of Object.keys(TOPICS)){CC=TOPICS[id].course;for(let i=0;i<(TOPICS[id].gens.length>2?160:25);i++){
   const q=genQ(id),shown=q.choices.map(c=>text(c)||(/<svg|<img/.test(c)?c:''));
   if(shown.some(c=>!c)||shown.length<2||new Set(shown).size!==shown.length||!q.choices.includes(q.answer)||!text(q.why||'')||/\bNaN\b|\[object/.test(text(q.prompt+q.why)))out.push(id+': '+text(q.prompt).slice(0,80)+' | '+shown.join(' | '));
  }}
  for(let i=0;i<3000;i++){const q=genStackOps();if(q.choices.some(c=>!c.trim()))out.push('stack: blank choice')}
  return [...new Set(out)].slice(0,5);
 });
 assert.deepEqual(bad,[]);
});
check('Study cards show plain text and keep their saved levels',async page=>{
 const result=await page.evaluate(()=>{
  const coded=/&(?:#39|quot|amp|lt|gt|nbsp);/,out={cards:0,bad:[],ids:new Set()};
  // The id rule from earlier versions. Mastery is saved under these ids.
  const oldText=s=>String(s).replace(/<[^>]+>/g,'').replace(/&(amp|lt|gt);/g,(_,e)=>({amp:'&',lt:'<',gt:'>'}[e])).replace(/\s+/g,' ').trim();
  const oldIds=[];
  for(const id of Object.keys(TOPICS)){
   for(const [t] of GLOSS[id]||[])oldIds.push('g|'+id+'|'+t);
   for(const b of BANK[id]||[]){const f=oldText(b.q);if(f.length<=170)oldIds.push('b|'+id+'|'+f.slice(0,60))}
   for(const card of cardsFor([id])){out.cards++;if(coded.test(card.front+card.back))out.bad.push(card.id);out.ids.add(card.id)}
  }
  return {cards:out.cards,bad:out.bad.slice(0,3),missing:oldIds.filter(id=>!out.ids.has(id)).length,same:new Set(oldIds).size===out.ids.size};
 });
 assert.ok(result.cards>2000);assert.deepEqual(result.bad,[]);assert.equal(result.missing,0);assert.ok(result.same);
 await page.evaluate(()=>{enterCourse('security701');S.studyReview={old:{id:'old',topic:CT()[0],front:'The owner&#39;s &quot;key&quot;',back:'<p> tag',at:1}};S.reviewCards={old:1};startFlash([CT()[0]],false,true)});
 assert.equal(await page.locator('.fc-front .fc-text').textContent(),`The owner's "key"`);
 assert.equal(await page.locator('.fc-back .fc-text').textContent(),'<p> tag');
});
check('No study screen runs past the edge of a narrow phone',async page=>{
 const wide=await page.evaluate(()=>{
  const out=[],look=name=>{const extra=document.documentElement.scrollWidth-document.documentElement.clientWidth;if(extra>1)out.push(CC+' '+name+' '+extra)};
  for(const id of Object.keys(COURSES)){enterCourse(id);look('home');learn(CT()[0],0);look('lesson');practice(CT()[0]);look('practice');playHub();look('play');examSetup();look('test');examBuilder.setup();look('exam')}
  testReview(true);look('review');builder();look('builder');menu();look('menu');return out;
 });
 assert.deepEqual(wide,[]);
},{viewport:{width:320,height:640}});
check('Auto-Play Cram stops when another screen opens',async page=>{
 await page.evaluate(()=>{enterCourse('technician')});
 await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/Auto-Play Cram/.test(b.textContent)).click());
 await page.locator('#autocram-play').click();
 assert.equal(await page.evaluate(()=>__spoken.length),1);
 await page.locator('#nav').getByRole('button',{name:/Learn/}).first().click();
 await page.waitForTimeout(100);await page.evaluate(()=>__finishSpeech());
 await page.waitForTimeout(2600);
 assert.equal(await page.evaluate(()=>__spoken.length),1);
},{speech:{local:true}});
check('Auto-Play Cram never uses an online voice in Travel Mode',async page=>{
 const open=()=>page.evaluate(()=>{enterCourse('technician');[...document.querySelectorAll('button')].find(b=>/Auto-Play Cram/.test(b.textContent)).click()});
 await page.evaluate(()=>{S.set={...S.set,travelMode:true}});await open();
 assert.equal(await page.locator('#autocram-voice option').count(),1);
 await page.locator('#autocram-play').click();
 assert.equal(await page.evaluate(()=>__spoken.length),0);
 assert.match(await page.locator('#autocram-phase').textContent(),/No voice is available/);
 assert.equal(await page.locator('#autocram-play').textContent(),'Play Auto-Cram');
 await page.evaluate(()=>{S.set.travelMode=false});await open();await page.locator('#autocram-play').click();
 assert.equal(await page.evaluate(()=>__spoken[0].voice.voiceURI),'cloud');
},{speech:{local:false}});
check('The recall playlist does not reveal the answer after Stop',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');studySuite.startPlaylist(['sort'])});
 await page.getByLabel('Recall pause',{exact:true}).selectOption('3');
 await page.getByRole('button',{name:'🔊 Read prompt'}).click();
 await page.getByRole('button',{name:'Stop',exact:true}).click();
 await page.waitForTimeout(3300);
 assert.equal(await page.locator('.suite-feedback').first().isVisible(),false);
},{speech:{local:true}});
check('A built exam mixes answer positions and still grades them',async page=>{
 const start=()=>page.evaluate(()=>{enterCourse('security701');examBuilder.setup();const boxes=[...document.querySelectorAll('.exam-builder-types input')];boxes.forEach((box,i)=>{box.checked=i===0});document.querySelector('[aria-label="Question count"]').value='20';[...view.querySelectorAll('button')].find(b=>b.textContent==='Start practice exam').click()});
 await start();const places=new Set();
 for(let i=0;i<20;i++){
  const place=await page.evaluate(()=>{const s=S.examBlueprint.session,[,topic,n]=s.items[s.index].split(':'),right=stripH(BANK[topic][n].c[0]);return [...view.querySelectorAll('label')].findIndex(l=>l.textContent.trim()===right)});
  assert.ok(place>=0);places.add(place);await page.locator('#view label input').nth(place).check();
  if(i===2){
   // Leaving keeps the choice and the order.
   await page.getByRole('button',{name:'Save and leave'}).click();
   await page.getByRole('button',{name:'Resume saved exam'}).click();
   assert.equal(await page.locator('#view label input').nth(place).isChecked(),true);
  }
  await page.getByRole('button',{name:/Save answer and continue|Finish and review/}).click();
 }
 assert.ok(places.size>1,'correct answers were always in the same place');
 assert.match(await page.locator('#view h2').first().textContent(),/20 \/ 20/);
 const details=page.locator('#view details').first();await details.evaluate(d=>{d.open=true});
 const note=details.getByRole('button',{name:'Save question feedback'});await note.click();await note.click();
 assert.equal((await details.textContent()).split('Saved privately.').length-1,1);
});
check('A built exam saved by an earlier version keeps its answers',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');S.examBlueprint={attempts:[],session:{course:'cs315',items:['bst-multi','stack-multi'],index:1,answers:{'bst-multi':[0,1]},submitted:false,started:1}};examBuilder.setup()});
 await page.getByRole('button',{name:'Resume saved exam'}).click();
 for(const text of ['Push adds to the top','Pop removes the most recently pushed item','A stack can implement a depth first search'])await page.locator('#view label',{hasText:text}).locator('input').check();
 await page.getByRole('button',{name:'Finish and review'}).click();
 assert.match(await page.locator('#view h2').first().textContent(),/2 \/ 2/);
});
check('The focus timer shows whole minutes and repairs missing lengths',async page=>{
 const text=await page.evaluate(()=>{S.wellness={phase:'paused',remaining:24.5*60000,daily:''};studyWellness.open();return document.getElementById('wellnessClock').textContent});
 assert.equal(text,'24 min 30 sec');
 await page.getByRole('button',{name:'Start focus'}).click();
 assert.match(await page.locator('#wellnessClock').textContent(),/^(25 min 00|24 min 59) sec$/);
});
check('Browser shortcuts and form controls do not answer questions',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');startLightning(['sort','bigo','stack','queue'])});
 await page.keyboard.press('Control+f');await page.keyboard.press('Alt+ArrowLeft');
 assert.equal(await page.evaluate(()=>LT.history.length),0);
 await page.evaluate(()=>{learn('sort',0);LS.i=0;drawStep()});
 await page.keyboard.press('Alt+ArrowRight');assert.equal(await page.evaluate(()=>LS.i),0);
 await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>LS.i),1);
 await page.evaluate(()=>{startLightning(['sort','bigo','stack','queue']);ltAns(LT.cur.truth);startLightning(['sort','bigo','stack','queue']);window.__card=LT.cur});
 await page.waitForTimeout(260);
 assert.ok(await page.evaluate(()=>LT.cur===__card),'the last round changed the new round');
});
check('An empty Mistakes deck does not grade the last question again',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');S.set={...S.set,ans:'mc'};S.missed=[];practice('sort');reviewMistakes()});
 const before=await page.evaluate(()=>JSON.stringify([S.xp,S.stats]));
 await page.keyboard.press('1');await page.keyboard.press('2');
 assert.equal(await page.evaluate(()=>JSON.stringify([S.xp,S.stats])),before);
});
check('Keyboard focus stays in the activity after each action',async page=>{
 const focus=()=>page.evaluate(()=>{const e=document.activeElement;return e===document.body?'body':(e.getAttribute('aria-label')||e.textContent).trim().slice(0,40)});
 await page.evaluate(()=>{enterCourse('cs315');beginPracticeTest([1,2,3].map(()=>({type:'mc',topic:'sort',q:genQ('sort'),pts:1})),{ids:['sort'],types:['mc'],m:0})});
 const choice=page.locator('#qc .choices button').nth(1);await choice.focus();await page.keyboard.press('Enter');
 assert.equal(await choice.getAttribute('aria-pressed'),'true');assert.ok(await choice.evaluate(e=>e===document.activeElement));
 await page.getByRole('button',{name:'Next →'}).focus();await page.keyboard.press('Enter');
 assert.ok(await page.evaluate(()=>document.activeElement.classList.contains('prompt')));
 await page.evaluate(()=>{learn('sort',0)});
 await page.getByRole('button',{name:'Next →'}).focus();await page.keyboard.press('Enter');assert.equal(await focus(),'Next →');
 await page.evaluate(()=>{enterCourse('cs315');playHub()});
 const card=page.locator('.card.game',{hasText:'Flashcards'}).first();await card.focus();await page.keyboard.press('Space');
 assert.ok(await page.evaluate(()=>document.activeElement.classList.contains('fc')));
 await page.keyboard.press('Space');assert.ok(await page.evaluate(()=>FC.flip));
 await page.evaluate(()=>menu());await page.evaluate(()=>enterCourse('cs315'));
});
check('Settings keep keyboard focus after each change',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');settings();document.querySelectorAll('#settingsContent details').forEach(d=>{d.open=true})});
 const lost=await page.evaluate(async()=>{
  const out=[],menus=()=>[...document.querySelectorAll('#settingsContent select')];
  for(let i=0;i<menus().length;i++){
   document.querySelectorAll('#settingsContent details').forEach(d=>{d.open=true});
   const menu=menus()[i];if(!menu||menu.disabled||!menu.checkVisibility()||menu.getAttribute('aria-label')==='Jump to setting')continue;
   menu.focus();menu.selectedIndex=(menu.selectedIndex+1)%menu.options.length;menu.dispatchEvent(new Event('change',{bubbles:true}));
   await new Promise(done=>setTimeout(done,20)); // The option search is added after a redraw.
   if(document.activeElement.tagName!=='SELECT')out.push(menu.getAttribute('aria-label')||menu.id||menu.closest('label')?.textContent.slice(0,40));
  }
  return out;
 });
 assert.deepEqual(lost,[]);
});
check('Answers with quotes read normally after I don\'t know',async page=>{
 await page.evaluate(()=>{enterCourse('utahdriving');const q={topic:CT()[0],prompt:'Pick',viz:'',choices:['The arrow&#39;s way','No'],answer:'The arrow&#39;s way',why:'Because.'};
  beginPracticeTest([{type:'mc',topic:q.topic,q,pts:1}],{ids:[q.topic],types:['mc'],m:0});exUnknown()});
 assert.match(await page.locator('#qc .fb').first().textContent(),/The arrow's way/);
 await page.evaluate(()=>{startBlitz([CT()[0]]);BZ.res=[{q:{prompt:'Pick',answer:'The arrow&#39;s way',why:'Because.'}}];bzReviewPrevious()});
 assert.match(await page.locator('#gameReviewDialog').textContent(),/Answer: The arrow's way/);
});
check('Topic choices work from the keyboard and say if they are selected',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');examSetup()});
 const chip=page.locator('#exT .chip[data-id="sort"]');assert.equal(await chip.getAttribute('aria-pressed'),'true');
 await chip.focus();await page.keyboard.press('Space');assert.equal(await chip.getAttribute('aria-pressed'),'false');
 await page.getByRole('button',{name:'Select all'}).click();assert.equal(await chip.getAttribute('aria-pressed'),'true');
});
check('An emptied matching question counts as unanswered',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');const it=mkItem('match','sort',CT());beginPracticeTest([it],{ids:['sort'],types:['match'],m:0})});
 const menu=page.locator('.mrow select').first();await menu.selectOption({index:1});await menu.selectOption('');
 await page.getByRole('button',{name:'Submit test'}).click();
 assert.match(await page.locator('#exConf').textContent(),/1 unanswered/);
});
check('The daily goal counts when the goal is lowered',async page=>{
 const day=await page.evaluate(()=>{const today=new Date().toLocaleDateString('en-CA');S.dstreak=4;S.lastGoal=yesterday();S.day={d:today,n:12};setS('goal',10);bumpDay();const first=S.dstreak;bumpDay();return {first,then:S.dstreak,last:S.lastGoal===today}});
 assert.deepEqual(day,{first:5,then:5,last:true});
});
check('Two different missed questions are both saved',async page=>{
 const saved=await page.evaluate(()=>{S.missed=[];const q=prompt=>({topic:'sort',prompt,viz:'',choices:['a','b'],answer:'a',why:''});recordMiss(q('Sort 3 1 2'));recordMiss(q('Sort 9 8 7'));recordMiss(q('Sort 3 1 2'));return S.missed.map(m=>[m.id,m.prompt])});
 assert.equal(saved.length,2);assert.equal(saved[0][0],'sort|10|a|0');assert.notEqual(saved[0][0],saved[1][0]);
});
check('Two open windows add to the same progress',async (page,context)=>{
 const other=await context.newPage();await other.goto(app);await other.waitForFunction(()=>window.courseDownloads);
 await page.evaluate(()=>{enterCourse('cs315');for(let i=0;i<5;i++)recordAnswerAttempt('sort',true);S.xp+=50;save()});
 await other.waitForFunction(()=>S.stats.sort?.t===5);
 await other.evaluate(()=>{recordAnswerAttempt('heap',true);save()});
 await page.waitForTimeout(150);await page.reload();await page.waitForFunction(()=>window.courseDownloads);
 assert.deepEqual(await page.evaluate(()=>[S.stats.sort.t,S.stats.heap.t,S.xp]),[5,1,50]);
});
check('Progress and classes come back when the browser loses its saved record',async page=>{
 const again=async change=>{await page.evaluate(change);await page.reload();await page.waitForFunction(()=>window.courseDownloads);await page.evaluate(()=>safetyCopy.ready)};
 await page.evaluate(async()=>{enterCourse('cs315');recordAnswerAttempt('sort',true);S.xp=40;save();CUSTOM.courses.uone={code:'ONE',name:'One',kind:'other'};saveCustom([]);registerCustom();await safetyCopy.flush()});
 const old=await page.evaluate(()=>localStorage.getItem('cs315trainer'));
 // The whole record is missing.
 await again(()=>{localStorage.removeItem('cs315trainer');localStorage.removeItem('sg_custom')});
 assert.deepEqual(await page.evaluate(()=>[S.xp,S.stats.sort.t,!!COURSES.uone,JSON.parse(localStorage.getItem('cs315trainer')).xp]),[40,1,true,40]);
 assert.match(await page.locator('.toast').first().textContent(),/put it back/);
 // Only the newest answers are missing.
 await page.evaluate(async()=>{recordAnswerAttempt('heap',false);save();await safetyCopy.flush()});
 await page.evaluate(value=>localStorage.setItem('cs315trainer',value),old);await again(()=>{});
 assert.equal(await page.evaluate(()=>S.stats.heap?.t),1);
 // A current record is never replaced, and neither is one from an old version without a time.
 await again(()=>{S.xp=7;save()});assert.equal(await page.evaluate(()=>S.xp),7);
 await again(()=>localStorage.setItem('cs315trainer','{"xp":3,"stats":{}}'));assert.equal(await page.evaluate(()=>S.xp),3);
 // A reset stays a reset.
 await page.evaluate(()=>{settings();const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='Reset all progress');b.click();b.click()});
 await page.evaluate(()=>safetyCopy.flush());await again(()=>localStorage.removeItem('cs315trainer'));
 assert.deepEqual(await page.evaluate(()=>[S.xp,Object.keys(S.stats)]),[0,[]]);
 // Keys and chats stay out of the copy.
 const copy=await page.evaluate(()=>new Promise(done=>{const q=indexedDB.open('studygoat-safety-copy');q.onsuccess=()=>{const all=q.result.transaction('copies').objectStore('copies').getAllKeys();all.onsuccess=()=>done(all.result)}}));
 assert.deepEqual(copy.sort(),['classes','progress']);
});
check('Resetting progress also clears unfinished quizzes and tests',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');startQuiz(['sort']);beginPracticeTest([{type:'mc',topic:'sort',q:genQ('sort'),pts:1}],{ids:['sort'],types:['mc'],m:0});localStorage.setItem('sg_custom','{"courses":{}}');home();settings()});
 await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='Reset all progress');b.click();b.click()});
 const left=await page.evaluate(()=>Object.keys(localStorage).filter(k=>/quiz-v1|practice-test-v1/.test(k)));
 assert.deepEqual(left,[]);assert.ok(await page.evaluate(()=>localStorage.getItem('sg_custom')));
});
check('A damaged backup leaves current progress and classes alone',async page=>{
 await page.evaluate(()=>{S.xp=321;S.stats={sort:{r:2,t:3}};save();settings()});
 const restore=async text=>{await page.locator('input[onchange^="backupUp"]').setInputFiles({name:'b.json',mimeType:'application/json',buffer:Buffer.from(text)});await page.waitForFunction(()=>document.getElementById('bkMsg').textContent)};
 await restore(JSON.stringify({S:{stats:{},xp:1},CUSTOM:{courses:[1]}}));
 assert.match(await page.locator('#bkMsg').textContent(),/was not changed/);
 assert.deepEqual(await page.evaluate(()=>[S.xp,S.stats.sort.t]),[321,3]);
 await page.evaluate(()=>{document.getElementById('bkMsg').textContent=''});
 await restore(JSON.stringify({S:{stats:{heap:{r:1,t:1}},xp:9},CUSTOM:{courses:{},topics:{},batches:{},extra:{}}}));
 assert.match(await page.locator('#bkMsg').textContent(),/Restored/);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cs315trainer')).xp),9);
});
check('Full browser storage warns the learner and keeps the lesson usable',async page=>{
 await page.evaluate(()=>{enterCourse('cs315');Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};S.set={...S.set,ans:'mc'};startQuiz(['sort'])});
 for(let i=0;i<10;i++){await page.locator('#qc .choices button').first().click();await page.locator('#nx').click()}
 assert.match(await page.locator('#view').innerText(),/Quiz done/);
 assert.equal(await page.evaluate(()=>saveCustom([])),false);
 assert.match(await page.locator('.toast').last().textContent(),/not being saved/);
});
check('Copy buttons explain what to do when the browser blocks copying',async page=>{
 await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true});enterCourse('cs315');cheatSheet(['sort'])});
 const button=page.getByRole('button',{name:'📋 Copy as text'});await button.click();
 await page.getByRole('button',{name:/Copy blocked/}).waitFor();
});
check('A long mixed session offline keeps every answer',async (page,context)=>{
 await context.setOffline(true);
 const total=await page.evaluate(()=>{
  S.set={...S.set,ans:'mc'};let n=0;const ids=Object.keys(COURSES);
  for(let i=0;i<600;i++){enterCourse(ids[i%ids.length]);practice(CT()[i%CT().length]);answer(i%Math.max(1,cur.choices.length));n++;if(i%3===0)nextFn()}
  return n;
 });
 const count=()=>page.evaluate(()=>Object.values(S.stats).reduce((a,x)=>a+x.t,0));
 assert.equal(await count(),total);
 await page.waitForTimeout(150);await page.reload();await page.waitForFunction(()=>window.courseDownloads);
 assert.equal(await count(),total);assert.ok(await page.evaluate(()=>S.missed.length<=150));
});

(async()=>{
 const wanted=process.argv[2],browser=await playwright[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:engine==='chromium'?['--no-sandbox']:[]});
 const failed=[];let ran=0;
 for(const {name,run,options} of checks){
  if(wanted&&!name.includes(wanted))continue;ran++;
  const context=await browser.newContext({viewport:options.viewport||{width:1100,height:800}}),errors=[],requests=[];
  await context.route(/^https?:/,route=>{requests.push(route.request().url());return route.abort()});
  if(options.speech)await context.addInitScript(fakeSpeech,options.speech);
  const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>errors.push(error.stack||error.message));
  try{
   await page.goto(app);await page.waitForFunction(()=>window.courseDownloads);
   await run(page,context);
   assert.deepEqual(errors,[]);assert.deepEqual(requests,[],'built-in study made a network request');
  }catch(error){failed.push(name);console.error('FAILED: '+name+'\n'+(error.stack||error).toString().slice(0,900))}
  await context.close();
 }
 await browser.close();
 if(failed.length){console.error(failed.length+' of '+ran+' stability checks failed in '+engine);process.exit(1)}
 console.log(ran+' stability checks passed in '+engine);
})().catch(error=>{console.error(error);process.exit(1)});
