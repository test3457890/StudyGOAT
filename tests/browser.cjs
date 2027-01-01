const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+path.resolve('StudyGOAT.html'));await page.waitForFunction(()=>typeof installStudyPrograms==='function'&&window.DEFENSIVE_PREP);
 const expectedClasses=['cise320','cpsc222','cs315','defprep'];
 const actualClasses=async target=>target.locator('#categoryCourses [data-library-course]').evaluateAll(cards=>cards.map(card=>card.dataset.libraryCourse).sort());
page.on('dialog',dialog=>dialog.message()==='Replace this course’s unfinished practice test?'?dialog.accept():dialog.dismiss());
const tracks=await page.evaluate(()=>window.STUDYGOAT_CATALOG.tracks.map(t=>t.id));
const certificationCount=await page.evaluate(()=>window.STUDYGOAT_CATALOG.tracks.filter(track=>!track.jurisdiction&&track.id!=='drivingfoundations'&&track.kind!=='government').length);
const governmentCount=await page.evaluate(()=>window.STUDYGOAT_CATALOG.tracks.filter(track=>track.kind==='government').length);
for(const [id,caseCount] of [['network009',5],['dodcui',1],['dodcyber',1],['supplychain',1],['ciscoccst',3],['dcsa_ci',2],['attackiq_attck',2],['fema_is100',2],['fema_is906',2]]){
 const {kind,topic}=await page.evaluate(id=>{
  const track=window.STUDYGOAT_CATALOG.tracks.find(track=>track.id===id);
  return {kind:track.kind,topic:track.topics[0].id};
 },id);
 const category=kind==='government'?'Government training prep':'Certifications';
 await page.locator('#courseCategories button').filter({hasText:category}).click();
 await page.locator(`#categoryCourses [data-library-course="${id}"]`).press('Enter');
 assert.equal(await page.evaluate(()=>CC),id,`${id} opens from the course directory`);
 await page.locator('#nav').getByRole('button',{name:'📘 Learn',exact:true}).click();
 await page.locator(`.pathrow[data-topic-id="${topic}"] button`).first().press('Enter');
 const walkthrough=page.locator('#lc');
 assert.match(await walkthrough.innerText(),/Step 1 of 3/);
 await walkthrough.getByRole('button',{name:'Next →'}).press('Enter');
 await page.keyboard.press('ArrowRight');
 assert.match(await walkthrough.innerText(),/Walkthrough complete!/);
 assert((await walkthrough.locator('.stepbox').innerText()).length>35);
 const cases=await page.evaluate(id=>{
  const {topics,collection}=window.STUDYGOAT_CATALOG.tracks.find(track=>track.id===id);
  const selected=collection||id==='network009'||id==='ciscoccst'?topics:topics.slice(3,4);
  return selected.flatMap(topic=>topic.lessons
   .filter(lesson=>lesson.steps.some(step=>step.ask))
   .map(lesson=>({topic:topic.id,title:lesson.t,steps:lesson.steps})));
 },id);
 assert.equal(cases.length,caseCount);
 for(const exercise of cases){
  await page.locator('#nav').getByRole('button',{name:'📘 Learn',exact:true}).click();
  await page.locator(`.pathrow[data-topic-id="${exercise.topic}"] button`).filter({hasText:exercise.title}).press('Enter');
  await walkthrough.getByLabel('Predict mode').check();
  for(const [index,step] of exercise.steps.entries()){
   if(index)await walkthrough.getByRole('button',{name:'Next →'}).press('Enter');
   if(step.ask){
    assert(await walkthrough.locator('.askbox').isVisible());
    assert.equal(await walkthrough.locator('.stepbox').count(),0);
    assert.equal(await walkthrough.getByText('Walkthrough complete!').count(),0);
    await walkthrough.locator('.choices button').filter({hasText:step.ask.a}).press('Enter');
    assert.match(await walkthrough.locator('.askbox[role="status"]').innerText(),/You predicted it/);
    assert.equal(await walkthrough.locator('.stepbox').innerText(),step.text);
   }
  }
  assert.match(await walkthrough.innerText(),/Walkthrough complete!/);
 }
 await page.getByRole('button',{name:'Sources & coverage'}).first().click();
 assert.match(await page.locator('#view h2').innerText(),/partial coverage/);
 if(id==='fema_is906')assert.match(await page.locator('#view').innerText(),/retired.*no FEMA credit/i);
 assert.match(await page.locator('#coverageTopics a').first().getAttribute('href'),/^https:\/\//);
 const before=await page.evaluate(topic=>S.stats[topic]?.t||0,topic);
 await page.evaluate(topic=>{practice(topic);answer(cur.choices.indexOf(cur.answer));},topic);
 assert.match(await page.locator('#fb').innerText(),/Correct/);
 await page.reload();await page.waitForFunction(()=>typeof installStudyPrograms==='function');
 assert.equal(await page.evaluate(topic=>S.stats[topic]?.t||0,topic),before+1,`${id} progress persists after reload`);
}
assert.equal(await page.locator('#courseCategories button').count(),4);
assert.match(await page.locator('.footer').innerText(),/Progress saves in this browser between sessions/);
assert(await page.evaluate(()=>{const a=document.querySelector('#view>.card').getBoundingClientRect(),b=document.querySelector('#courseCategories').getBoundingClientRect();return b.top-a.bottom>=16}),'Category cards have space below the intro');
await page.locator('#courseCategories button').filter({hasText:'Classes'}).click();assert.deepEqual(await actualClasses(page),expectedClasses);
assert(await page.evaluate(()=>{const a=document.querySelector('#view>.card').getBoundingClientRect(),b=document.querySelector('#categoryCourses').getBoundingClientRect(),c=document.querySelector('#view>.card:last-child').getBoundingClientRect();return b.top-a.bottom>=16&&c.top-b.bottom>=16}),'Course list and class tools have section spacing');
assert(await page.evaluate(()=>{const [a,b]=[...document.querySelectorAll('#view>.card:last-child .row button')].map(x=>x.getBoundingClientRect());return b.left-a.right>=8}),'Class tool buttons have space between them');
await page.locator('#courseSearch').fill('CPSC 222');assert.equal(await page.locator('.course').count(),1);
await page.locator('#courseSearch').fill('missing course');assert.equal(await page.locator('.course').count(),0);assert.match(await page.locator('#courseSearchStatus').innerText(),/No courses/);
await page.locator('#courseSearch').fill('');assert.deepEqual(await actualClasses(page),expectedClasses);
assert(!/Heather Marriott|Rizi Aznita/.test(await page.locator('body').innerText()));
await page.evaluate(()=>openCourseCategory('certifications'));assert.equal(await page.locator('.course').count(),certificationCount);
await page.locator('#courseSearch').fill('FAA');assert.equal(await page.locator('.course').count(),1);
await page.locator('.course').click();assert.equal(await page.evaluate(()=>CC),'faa107');
await page.getByRole('button',{name:'Go to main menu'}).click();assert.equal(await page.locator('#courseCategories button').count(),4);
await page.locator('#courseCategories button').filter({hasText:'Government training prep'}).click();
await page.locator('#courseSearch').fill('PS113.16');
assert.equal(await page.locator('#categoryCourses .course').count(),1);
const ps113=page.locator('#categoryCourses [data-library-course="dcsa_personnel"]');
assert.match(await ps113.innerText(),/Introduction to National Security for Security Practitioners PS113\.16 prep/);
await ps113.press('Enter');assert.equal(await page.evaluate(()=>CC),'dcsa_personnel');
await page.getByRole('button',{name:'Go to main menu'}).click();
// The state directory must not inherit a university course's title or course-only tools.
await page.evaluate(()=>{enterCourse('cpsc222');drivingDirectory();});
assert.equal((await page.locator('#ttl').innerText()).replace(/\s+/g,' ').trim(),'🐐 StudyGOAT');
assert.match(await page.locator('#sub').innerText(),/Driving Tests/);
assert.equal(await page.locator('#nav button').filter({hasText:'Topics'}).count(),0);
assert.equal(await page.evaluate(()=>CC),'cpsc222','Directory preserves selected course and progress');
await page.locator('#stateSearch').fill('NJ');assert.equal(await page.locator('#drivingState option').count(),1);assert.match(await page.locator('#drivingAvailability').innerText(),/New Jersey: partial/);
// Exact state names and abbreviations win over substring matches (Kansas/Arkansas).
for(const [query,code] of [['Kansas','US-KS'],['AR','US-AR'],['  kAnSaS  ','US-KS'],['Washington','US-WA']]){
 await page.locator('#stateSearch').fill(query);assert.equal(await page.locator('#drivingState').inputValue(),code,query);
}
await page.locator('#stateSearch').fill('Kansas');assert.equal(await page.locator('#drivingState option').count(),2,'Substring alternatives remain available');
await page.locator('#stateSearch').fill('no such state');assert.equal(await page.locator('#drivingState option').count(),0);assert.match(await page.locator('#stateSearchStatus').innerText(),/No states/);
await page.locator('#stateSearch').fill('');assert.equal(await page.locator('#drivingState option').count(),51);

const desktopViewport=page.viewportSize();
for(const width of [desktopViewport.width,390]){
 await page.setViewportSize({width,height:desktopViewport.height});
 const gaps=await page.evaluate(ids=>ids.map(id=>{
  enterCourse(id);
  const actions=view.querySelector(':scope > .program-home-actions');
  const topics=view.querySelector(':scope > .grid');
  const gap=(before,after)=>after.getBoundingClientRect().top-before.getBoundingClientRect().bottom;
  return {id,afterActions:gap(actions,actions.nextElementSibling),beforeTopics:gap(topics.previousElementSibling,topics)};
 }),tracks);
 for(const {id,afterActions,beforeTopics} of gaps){
  assert(afterActions>=16,`${id} needs space below its course actions at ${width}px`);
  assert(beforeTopics>=16,`${id} needs space above its topics at ${width}px`);
 }
}
await page.setViewportSize(desktopViewport);

for(const id of ['cs315','cpsc222',...tracks]){
 await page.evaluate(id=>enterCourse(id),id);assert(await page.locator('.topic').count()>0,id);
 await page.evaluate(()=>practice(CT()[0]));await page.evaluate(()=>{if(cur._typed){document.getElementById('tin').value=cur.answer;answerTyped();}else answer(cur.choices.indexOf(cur.answer));});assert.match(await page.locator('#fb').innerText(),/Correct/);
 await page.evaluate(()=>learn(CT()[0],0));assert(await page.locator('#lc').isVisible());
 await page.evaluate(()=>{while(LS.i<LS.steps.length-1)stepGo(1)});
 await page.evaluate(()=>playHub());assert(await page.locator('#view').innerText());
}
for(const id of tracks){await page.evaluate(id=>enterCourse(id),id);
 for(const topic of await page.evaluate(()=>CT())){
  await page.evaluate(topic=>practice(topic),topic);await page.evaluate(()=>answer(cur.choices.indexOf(cur.answer)));assert.match(await page.locator('#fb').innerText(),/Correct/);
  const lessons=await page.evaluate(topic=>LESSONS[topic].length,topic);
  for(let li=0;li<lessons;li++){await page.evaluate(({topic,li})=>learn(topic,li),{topic,li});await page.evaluate(()=>{while(LS.i<LS.steps.length-1)stepGo(1)});}
 }
await page.evaluate(()=>certSources());assert.match(await page.locator('#view').innerText(),/Source register/);
 await page.evaluate(()=>{examSetup();startCertExam();});const n=await page.evaluate(()=>EX.n);assert(n>0);if(id==='ciscoccst')assert.equal(n,18);assert.equal(await page.evaluate(()=>new Set(EX.items.map(x=>x.q.sourceId)).size),n);
 const expansion=await page.evaluate(id=>window.STUDYGOAT_CATALOG.tracks.find(track=>track.id===id).collection,id);
 if(expansion){
  assert.equal(n,4);
  assert(await page.evaluate(id=>EX.items.every(item=>item.topic.startsWith(id+'_')),id));
 }
 await page.evaluate(()=>{EX.items.forEach((it,i)=>EX.ans[i]=it.q.choices.indexOf(it.q.answer));exSubmit(false)});assert.match(await page.locator('.score').innerText(),/100%/);
 await page.evaluate(()=>{examSetup();startCertExam();EX.end=Date.now()-1;exTick()});assert.match(await page.locator('.score').innerText(),/Time ran out/);
 await page.evaluate(()=>reviewMistakes());assert.match(await page.locator('#view').innerText(),/./);
}
// Weighted MC allocation, timer, results, and reset through the actual UI.
for(const [id,n,minutes] of [['security701',90,90],['faa107',60,120],['network009',50,55]]){
 await page.evaluate(id=>{enterCourse(id);examSetup()},id);
 await page.locator('#certMode').selectOption('weighted');await page.locator('#certMinutes').selectOption(String(minutes));
 await page.getByRole('button',{name:'Start practice',exact:true}).click();
 const allocation=await page.evaluate(()=>{const bp=EX.studyBlueprint;return {n:EX.n,m:EX.m,unique:new Set(EX.items.map(it=>it.q.sourceId)).size,groups:bp.groups.map(g=>[g.count,EX.items.filter(it=>bp.assignments[it.q.sourceId]===g.id).length])}});
 assert.equal(allocation.n,n);assert.equal(allocation.m,minutes);assert.equal(allocation.unique,n);for(const [expected,actual] of allocation.groups)assert.equal(actual,expected);
 await page.evaluate(()=>{EX.items.forEach((it,i)=>EX.ans[i]=it.q.choices.indexOf(it.q.answer));exSubmit(false)});
 assert.match(await page.locator('.score').innerText(),/100%/);assert.equal(await page.locator('#practiceDomainResults tbody tr').count(),5);
 for(const row of await page.locator('#practiceDomainResults tbody tr').all()){assert.equal(await row.locator('td').nth(2).innerText(),'100%');assert.equal(await row.locator('td').nth(3).innerText(),'0');}
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Weighted result overflow');await page.setViewportSize({width:1280,height:900});
 await page.evaluate(()=>examSetup());await page.locator('#certMode').selectOption('weighted');await page.getByRole('button',{name:'Start practice',exact:true}).click();
 await page.evaluate(()=>{EX.items.forEach((it,i)=>{if(i>1)EX.ans[i]=it.q.choices.indexOf(it.q.answer);else if(i===1)EX.ans[i]=(it.q.choices.indexOf(it.q.answer)+1)%4});EX.end=Date.now()-1;exTick()});
 assert.match(await page.locator('.score').innerText(),/Time ran out/);
 const rows=await page.locator('#practiceDomainResults tbody tr').all();let correct=0,total=0,blank=0;for(const row of rows){const parts=(await row.locator('td').nth(1).innerText()).split('/').map(Number);correct+=parts[0];total+=parts[1];blank+=Number(await row.locator('td').nth(3).innerText());}assert.equal(total,n);assert.equal(correct,n-2);assert.equal(blank,1);
 await page.evaluate(()=>{examSetup();startCertExam()});assert.equal(await page.evaluate(()=>EX.n),10);assert.equal(await page.locator('#practiceDomainResults').count(),0);
}
// Objective navigation scopes practice by question objectives, including shared topics.
await page.evaluate(()=>enterCourse('security701'));
await page.getByRole('button',{name:'Browse 28 objective areas',exact:true}).click();
assert.equal(await page.locator('#objectiveCoverage details').count(),28);
for(const id of await page.evaluate(()=>window.STUDYGOAT_CATALOG.tracks.find(t=>t.id==='security701').objectives)){
 await page.evaluate(()=>certSources());
 await page.locator(`[data-objective="${id}"] summary`).click();
 await page.getByRole('button',{name:`Practice objective ${id}`,exact:true}).click();
 assert.match(await page.locator('#objectivePracticeScope').innerText(),new RegExp(`Objective ${id.replace('.','\\.')}:`));
 assert(await page.evaluate(id=>EX.items.every(it=>it.q.objectives.includes(id)),id));
 assert.equal(await page.evaluate(()=>new Set(EX.items.map(it=>it.q.sourceId)).size),await page.evaluate(()=>EX.n));
}
await page.evaluate(()=>home());await page.getByRole('button',{name:'Open access review lab',exact:true}).click();
await page.getByRole('button',{name:'Check access review',exact:true}).click();assert.match(await page.locator('#accessReviewResult').innerText(),/11 of 16/);
const accessExpected=[[true,true,false,false],[true,true,true,false],[true,false,false,true],[false,false,false,false]];
for(let i=0;i<4;i++)for(let j=0;j<4;j++)await page.locator(`#access_${i}_${j}`).setChecked(accessExpected[i][j]);
await page.getByRole('button',{name:'Check access review',exact:true}).click();assert.match(await page.locator('#accessReviewResult').innerText(),/16 of 16/);
await page.locator('#access_3_0').check();await page.getByRole('button',{name:'Check access review',exact:true}).click();assert.match(await page.locator('#accessReviewFeedback').innerText(),/Former contractor: remove active account/);
await page.getByRole('button',{name:'Reset access review',exact:true}).click();assert.equal(await page.locator('#accessReviewResult').innerText(),'');
await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Access lab mobile overflow');
await page.evaluate(()=>certSources());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Objective map mobile overflow');
await page.setViewportSize({width:1280,height:800});
await page.evaluate(()=>enterCourse('faa107'));
await page.getByRole('button',{name:'Browse detailed ACS knowledge codes',exact:true}).click();
assert.equal(await page.locator('#acsResults details').count(),176);
assert.equal(await page.locator('#acsResults section').count(),17);
await page.locator('#acsQuery').fill('  ua.ii.a.k1b  ');assert.equal(await page.locator('#acsResults details').count(),1);
await page.locator('[data-acs="UA.II.A.K1b"] summary').click();
assert.match(await page.getByRole('link',{name:'Read official ACS page 15',exact:true}).getAttribute('href'),/#page=15$/);
await page.getByRole('button',{name:'Study Airspace symbols and vertical reference',exact:true}).click();assert(await page.locator('#lc').isVisible());
await page.evaluate(()=>faaAcsOpen());await page.locator('#acsQuery').fill('UA.I.C.K2');assert.equal(await page.locator('#acsResults details').count(),1);
await page.locator('#acsResults summary').click();assert.match(await page.locator('#acsResults').innerText(),/No mapped StudyGOAT lesson/);
assert.equal(await page.locator('#acsResults button').count(),0);
await page.locator('#acsQuery').fill('');await page.locator('#acsAvailability').selectOption('related');assert.equal(await page.locator('#acsResults details').count(),75);
await page.locator('#acsAvailability').selectOption('reading');assert.equal(await page.locator('#acsResults details').count(),101);
await page.locator('#acsAvailability').selectOption('all');await page.locator('#acsQuery').fill('UA.I.B');assert((await page.locator('#acsResults details').count())>20);
await page.locator('#acsQuery').fill('not an ACS subject');assert.equal(await page.locator('#acsResults details').count(),0);assert.match(await page.locator('#acsResults').innerText(),/No knowledge codes match/);
await page.setViewportSize({width:390,height:844});await page.locator('#acsQuery').fill('');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'ACS mobile overflow');
await page.evaluate(()=>home());await page.getByRole('button',{name:'Practice published Figure 59',exact:true}).click();
await page.waitForFunction(()=>{const im=document.querySelector('.faaChartFigure img');return im&&im.complete&&im.naturalWidth>0});
assert.match(await page.locator('.faaChartFigure figcaption').innerText(),/not for navigation/i);
await page.getByText('Enlarge chart for reading',{exact:true}).click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Enlarged chart must scroll inside its container');
await page.evaluate(()=>answer(cur.choices.indexOf(cur.answer)));assert.match(await page.locator('#fb').innerText(),/Correct/);
await page.setViewportSize({width:1280,height:800});
// Uploaded lecture content is part of the existing discrete class.
await page.evaluate(()=>enterCourse('cpsc222'));
for(const topic of ['dmfsm','dmturnstile','dmsuffixdfa','dmfsmpython','dmmoore','dmmealy','dmpetri','dmkeypad']){
 await page.evaluate(topic=>practice(topic),topic);await page.evaluate(()=>answer(cur.choices.indexOf(cur.answer)));assert.match(await page.locator('#fb').innerText(),/Correct/);
 for(let i=0;i<2;i++){await page.evaluate(({topic,i})=>learn(topic,i),{topic,i});await page.evaluate(()=>{while(LS.i<LS.steps.length-1)stepGo(1)});assert(await page.locator('#lc').isVisible());}
}
await page.evaluate(()=>home());await page.getByRole('button',{name:'Open finite state machine lab',exact:true}).click();
await page.getByRole('button',{name:'Reset turnstile',exact:true}).click();
for(const label of ['Push gate','Insert coin','Insert coin','Push gate','Insert coin'])await page.getByRole('button',{name:label,exact:true}).click();
assert.match(await page.locator('#fsmState').innerText(),/Current state: Unlocked; vector \[0,1\]/);
await page.getByRole('button',{name:'Reset turnstile',exact:true}).click();assert.match(await page.locator('#fsmState').innerText(),/Locked; vector \[1,0\]. No events/);
for(const [word,result] of [['1101','Accepted.'],['011','Rejected.'],['','Rejected.'],['10x','Use only 0 and 1.']]){
 await page.locator('#fsmWord').fill(word);await page.getByRole('button',{name:'Trace string',exact:true}).click();assert((await page.locator('#fsmResult').innerText()).includes(result));
}
for(const [word,result] of [['314','Final state: 3. LOCKED.'],['312','Final state: 0. LOCKED.'],['3141','Final state: 4. OPEN.'],['3193141','Final state: 4. OPEN.'],['33','Final state: 0. LOCKED.'],['31419','remaining digits ignored.'],['','Final state: 0. LOCKED.'],['3x','Use only digits']]){
 await page.locator('#keypadDigits').fill(word);await page.getByRole('button',{name:'Trace keypad',exact:true}).click();assert((await page.locator('#keypadResult').innerText()).includes(result),word);
}
await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'FSM lab mobile overflow');
await page.setViewportSize({width:1280,height:800});
// Study routes preserve independent per-course progress and link only to available lessons.
for(const id of ['security701','faa107','capcadet','wfa','technician','arizonadriving','newjerseydriving']){
 await page.evaluate(id=>enterCourse(id),id);await page.getByRole('button',{name:'Open saved study path',exact:true}).click();
 const expected=await page.evaluate(()=>window.STUDYGOAT_CATALOG.tracks.find(t=>t.id===CC).readingPlan.length);
 assert.equal(await page.locator('#readingAssignments > section').count(),expected,id);
 await page.locator('#routeCheck_0').check();assert.match(await page.locator('#routeProgress').innerText(),/^1 of /);
}
await page.reload();await page.waitForFunction(()=>typeof installStudyPrograms==='function');
await page.evaluate(()=>{enterCourse('technician');studyRoute();});assert(await page.locator('#routeCheck_0').isChecked());
await page.locator('#readingAssignments details').first().locator('summary').click();
await page.getByRole('button',{name:'Practice every T0A pool item',exact:true}).click();
assert.equal(await page.locator('#poolGroup').inputValue(),'T0A');
assert(await page.evaluate(()=>document.getElementById('poolQuestion').textContent.includes('T0A')));
await page.evaluate(()=>{enterCourse('faa107');studyRoute();startRoutePractice(0);});assert.match(await page.locator('#routePracticeScope').innerText(),/Regulatory foundations/);
await page.evaluate(()=>certSources());assert.equal(await page.locator('#acsCoverage details').count(),17);
await page.evaluate(()=>home());await page.getByRole('button',{name:'Open synthetic chart lab',exact:true}).click();
await page.getByRole('button',{name:'Check chart answers',exact:true}).click();assert.match(await page.locator('#chartLabScore').innerText(),/0 of 3/);
for(let i=0;i<3;i++)await page.locator('#chartChoice_'+i).selectOption('0');
await page.getByRole('button',{name:'Check chart answers',exact:true}).click();assert.match(await page.locator('#chartLabScore').innerText(),/3 of 3/);
await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Chart lab mobile overflow');
await page.evaluate(()=>enterCourse('security701'));
for(const id of ['logtriage','firewall','baseline']){
 const lab=await page.evaluate(id=>window.STUDYGOAT_CATALOG.securityLabs.find(l=>l.id===id),id);
 await page.getByRole('button',{name:lab.title,exact:true}).click();
 await page.getByRole('button',{name:'Check decisions',exact:true}).click();assert.match(await page.locator('#securityLabScore').innerText(),/^0 of /);
 for(let i=0;i<lab.cases.length;i++)await page.locator('#labChoice_'+i).selectOption(String(lab.choices.indexOf(lab.cases[i].answer)));
 await page.getByRole('button',{name:'Check decisions',exact:true}).click();assert((await page.locator('#securityLabScore').innerText()).startsWith(lab.cases.length+' of '+lab.cases.length));
 await page.locator('#labChoice_0').selectOption(String((lab.choices.indexOf(lab.cases[0].answer)+1)%lab.choices.length));
 await page.getByRole('button',{name:'Check decisions',exact:true}).click();assert((await page.locator('#securityLabScore').innerText()).startsWith((lab.cases.length-1)+' of '));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Security lab mobile overflow');
 await page.evaluate(()=>home());
}
for(const id of ['faa107','technician','arizonadriving']){await page.evaluate(id=>{enterCourse(id);studyRoute();},id);await page.locator('#readingAssignments details').first().locator('summary').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),id+' reading route mobile overflow');}
await page.setViewportSize({width:1280,height:800});

// All chapters reach real lessons and scope practice to their mapped topics.
await page.evaluate(()=>enterCourse('capcadet'));await page.getByRole('button',{name:'All 16 chapters & coverage',exact:true}).click();
assert.equal(await page.locator('#achievementMap details').count(),21);
await page.locator('#achievementMap summary').filter({hasText:'Achievement 5'}).click();
assert.match(await page.locator('#achievementMap').innerText(),/Aerospace Dimensions module 4/);
await page.locator('#achievementMap').getByRole('button',{name:'Review chapter 5',exact:true}).first().click();
assert(await page.evaluate(()=>EX.items.every(x=>x.topic==='capcadet_chapter5')));
await page.evaluate(()=>certSources());
assert.equal(await page.locator('#chapterCoverage section').count(),16);
assert.equal(await page.locator('#chapterCoverage a').count(),16);
assert.equal(await page.locator('#chapterCoverage button').filter({hasText:/^Practice chapter /}).count(),16);
await page.locator('#chapterCoverage button').first().click();assert(await page.locator('#lc').isVisible());
for(let chapter=1;chapter<=16;chapter++){
 await page.evaluate(()=>certSources());await page.getByRole('button',{name:`Practice chapter ${chapter}`,exact:true}).click();
 const scoped=await page.evaluate(chapter=>{const c=window.STUDYGOAT_CATALOG.tracks.find(t=>t.id==='capcadet').curriculum.find(c=>c.chapter===chapter);return EX.items.every(x=>c.topics.includes(x.topic))&&new Set(EX.items.map(x=>x.q.sourceId)).size===EX.n&&EX.n>=8;},chapter);assert(scoped,`Chapter ${chapter} practice scope`);
 await page.evaluate(()=>{EX.items.forEach((it,i)=>EX.ans[i]=it.q.choices.indexOf(it.q.answer));exSubmit(false)});assert.match(await page.locator('.score').innerText(),/100%/);
}
await page.evaluate(()=>menu());await page.locator('#courseCategories button').filter({hasText:'Driving Tests'}).click();
assert.equal(await page.locator('#drivingState option').count(),51);
// Every state and DC now reaches its own course and exposes the matching official source.
for(const j of await page.evaluate(()=>window.STUDYGOAT_CATALOG.drivingJurisdictions)){
 await page.evaluate(()=>drivingDirectory());await page.locator('#drivingState').selectOption(j.code);await page.getByRole('button',{name:'View availability',exact:true}).click();
 const availability=await page.locator('#drivingAvailability').innerText();
 assert(availability.includes(j.name+': '+(j.track?'partial course':'national foundations only')));
 assert.equal(await page.locator('#drivingAvailability button').count(),j.track?2:1);
 if(j.track){const source=await page.evaluate(id=>{const d=window.STUDYGOAT_CATALOG,t=d.tracks.find(t=>t.id===id);return d.sources[t.topics[0].refs[0].source].url;},j.track);assert.equal(await page.getByRole('link',{name:'Official source for these selected topics',exact:true}).getAttribute('href'),source);await page.getByRole('button',{name:`Open ${j.name} driving prep`,exact:true}).click();assert.equal(await page.evaluate(()=>CC),j.track);}
}
// All 50 states and DC expose real shared study without claiming state-specific completion.
await page.evaluate(()=>drivingDirectory());
for(const code of await page.locator('#drivingState option').evaluateAll(els=>els.map(e=>e.value))){
 await page.locator('#drivingState').selectOption(code);await page.getByRole('button',{name:'View availability',exact:true}).click();
 assert(await page.getByRole('button',{name:'Study national driving foundations',exact:true}).isVisible());
}
await page.getByRole('button',{name:'Study national driving foundations',exact:true}).click();assert.equal(await page.evaluate(()=>CC),'drivingfoundations');
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{enterCourse('capcadet');certSources();});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'CAP mobile overflow');
await page.evaluate(()=>drivingDirectory());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Directory mobile overflow');
// Exercise every new sign illustration through the real question generator.
await page.evaluate(()=>enterCourse('arizonadriving'));
const visualCases=await page.evaluate(()=>window.STUDYGOAT_CATALOG.tracks.find(t=>t.id==='arizonadriving').topics.flatMap(t=>t.bank.map((b,i)=>b.diagram?{topic:t.id,index:i,length:t.bank.length}:null).filter(Boolean)));
assert.equal(visualCases.length,3);
for(const v of visualCases){
 await page.evaluate(v=>{practice(v.topic);const old=Math.random;try{Math.random=()=>(v.index+0.1)/v.length;show(genQ(v.topic),()=>practice(v.topic));}finally{Math.random=old;}},v);
 assert(await page.locator('#qc img').isVisible());
 await page.waitForFunction(()=>{const im=document.querySelector('#qc img');return im&&im.complete&&im.naturalWidth>0});
 assert(await page.locator('#qc img').getAttribute('alt'));
}
// Separate NCVEC study preserves answer letters, diagrams, feedback and saved review state.
await page.evaluate(()=>enterCourse('technician'));await page.getByRole('button',{name:'Study all 409 NCVEC questions',exact:true}).click();
const recovered=await page.evaluate(()=>{const results=[];for(const answers of [undefined,null,[],0]){S.technicianPool={version:window.STUDYGOAT_CATALOG.technicianPool.version,answers,lastExam:{correct:7}};technicianPoolOpen();results.push({answers:S.technicianPool.answers,lastExam:S.technicianPool.lastExam.correct});}return results;});
assert.deepEqual(recovered,Array.from({length:4},()=>({answers:{},lastExam:7})),'Malformed answer history recovers without erasing the last exam');
assert.match(await page.locator('#view').innerText(),/All 409/);
for(const id of ['T5B03','T5B04','T5B05','T5B06','T5B07','T5B08','T6A09','T6C02','T6C03','T6C04','T6C05','T6C06','T6C07','T6C08','T6C09','T6C10','T6C11','T6D10']){
 await page.locator('#poolQuery').fill(id);assert(!(await page.locator('#poolStart').isDisabled()));await page.locator('#poolStart').click();
 const hasFigure=await page.evaluate(id=>!!window.STUDYGOAT_CATALOG.technicianPool.questions.find(q=>q.id===id).figure,id);
 if(hasFigure){assert(await page.locator('#poolQuestion img').evaluate(img=>img.complete&&img.naturalWidth>0));assert(await page.locator('#poolQuestion details').filter({hasText:'Diagram text description'}).count());}
 await page.evaluate(()=>technicianPoolOpen());
}
await page.locator('#poolQuery').fill('T1A01');await page.locator('#poolStart').click();assert.match(await page.locator('#poolQuestion').innerText(),/T1A01/);
await page.locator('#poolQuestion .choices button').nth(0).click();assert.match(await page.locator('#poolFeedback').innerText(),/Incorrect.*Published NCVEC answer: C/);
await page.evaluate(()=>technicianPoolAnswer(2));assert.equal(await page.evaluate(()=>S.technicianPool.answers.T1A01.correct),false,'Repeated answers are locked');
assert.equal(await page.locator('#poolQuestion .choices button:disabled').count(),4);assert(await page.locator('#poolFeedback a').first().isVisible());
await page.reload();await page.evaluate(()=>{enterCourse('technician');technicianPoolOpen()});await page.locator('#poolMissed').check();await page.locator('#poolQuery').fill('T1A01');assert.match(await page.locator('#poolMatch').innerText(),/^1 questions/);
await page.locator('#poolStart').click();await page.keyboard.press('3');assert.match(await page.locator('#poolFeedback').innerText(),/Correct/);await page.locator('#poolNext').click();assert.match(await page.locator('#poolQuestion').innerText(),/Selection complete/);
await page.evaluate(()=>technicianPoolOpen());await page.locator('#poolMissed').check();await page.locator('#poolQuery').fill('T1A01');assert(await page.locator('#poolStart').isDisabled(),'Corrected question leaves missed-only selection');
await page.locator('#poolMissed').uncheck();await page.locator('#poolQuery').fill('');await page.locator('#poolGroup').selectOption('T6C');assert.match(await page.locator('#poolMatch').innerText(),/^12 questions/);
await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'NCVEC setup mobile overflow');
await page.locator('#poolStart').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'NCVEC question mobile overflow');
await page.evaluate(()=>{window.realPoolDate=Date;window.Date=class extends Date{constructor(...args){super(...(args.length?args:['2031-01-01T12:00:00Z']))}};technicianPoolOpen()});assert(await page.locator('#poolStart').isDisabled(),'Expired pool cannot be started');await page.evaluate(()=>{Date=window.realPoolDate;delete window.realPoolDate;technicianPoolOpen()});
// Complete exams draw one from every group, with no answer leakage before submission.
for(let run=0;run<20;run++){
 await page.evaluate(()=>{technicianPoolOpen();document.getElementById('poolQuery').value='T1A01';technicianPoolExamStart()});
 const selected=await page.evaluate(()=>{const selected=[];for(let i=0;i<35;i++){const id=document.querySelector('#poolQuestion .card>p').textContent.match(/T\d[A-Z]\d\d/)[0];const q=window.STUDYGOAT_CATALOG.technicianPool.questions.find(q=>q.id===id);selected.push({id,group:q.group});technicianPoolAnswer(q.answer);technicianPoolNext();}return selected;});
 assert.equal(selected.length,35);assert.equal(new Set(selected.map(q=>q.id)).size,35);assert.equal(new Set(selected.map(q=>q.group)).size,35);
}
await page.evaluate(()=>{technicianPoolOpen();technicianPoolExamStart();technicianPoolAnswer(window.STUDYGOAT_CATALOG.technicianPool.questions.find(q=>document.querySelector('#poolQuestion .card>p').textContent.includes(q.id)).answer)});
assert.equal(await page.locator('#poolQuestion .ok,#poolQuestion .bad').count(),0,'Exam does not reveal correctness');
assert(!/Published NCVEC answer/.test(await page.locator('#poolFeedback').innerText()));
assert.equal(await page.locator('#poolQuestion .poolExplanation').count(),0,'Exam explanations stay hidden before submission');
await page.evaluate(()=>{technicianPoolNext();for(let i=1;i<35;i++){const q=window.STUDYGOAT_CATALOG.technicianPool.questions.find(q=>document.querySelector('#poolQuestion .card>p').textContent.includes(q.id));technicianPoolAnswer(i<26?q.answer:(q.answer+1)%4);technicianPoolNext();}});
assert.match(await page.locator('#poolQuestion').innerText(),/26 correct out of 35. Meets/);
assert.equal(await page.locator('#poolQuestion .poolExplanation').count(),35,'Submitted exam reveals all explanations');
assert.equal(await page.evaluate(()=>S.technicianPool.lastExam.passed),true);
const lastExam=await page.evaluate(()=>JSON.stringify(S.technicianPool.lastExam));await page.reload();await page.evaluate(()=>{enterCourse('technician');technicianPoolOpen()});assert.equal(await page.evaluate(()=>JSON.stringify(S.technicianPool.lastExam)),lastExam);
await page.evaluate(()=>{technicianPoolExamStart();for(let i=0;i<35;i++){const q=window.STUDYGOAT_CATALOG.technicianPool.questions.find(q=>document.querySelector('#poolQuestion .card>p').textContent.includes(q.id));technicianPoolAnswer(i<25?q.answer:(q.answer+1)%4);technicianPoolNext();}});
assert.match(await page.locator('#poolQuestion').innerText(),/25 correct out of 35. Below/);
await page.evaluate(()=>{technicianPoolOpen();document.getElementById('poolTimed').checked=true;technicianPoolExamStart();technicianPoolAnswer(window.STUDYGOAT_CATALOG.technicianPool.questions.find(q=>document.querySelector('#poolQuestion .card>p').textContent.includes(q.id)).answer);window.realExamNow=Date.now;Date.now=()=>window.realExamNow()+46*60000;});
await page.waitForFunction(()=>document.getElementById('poolQuestion').textContent.includes('Study timer expired.'));assert.match(await page.locator('#poolQuestion').innerText(),/Study timer expired. 1 correct out of 35/);
await page.evaluate(()=>{Date.now=window.realExamNow;delete window.realExamNow;});assert.equal(await page.evaluate(()=>S.technicianPool.lastExam.expired),true);
const before=await page.evaluate(()=>JSON.stringify(S.technicianPool.lastExam));await page.evaluate(()=>technicianPoolExamFinish());assert.equal(await page.evaluate(()=>JSON.stringify(S.technicianPool.lastExam)),before,'Repeated submission is locked');
await page.evaluate(()=>{technicianPoolOpen();document.getElementById('poolTimed').checked=true;technicianPoolExamStart();home();});await page.waitForTimeout(1100);assert(!/Practice exam complete/.test(await page.locator('#view').innerText()),'Leaving exam does not submit a background result');
await page.evaluate(()=>{window.realPoolDate=Date;window.Date=class extends Date{constructor(...args){super(...(args.length?args:['2031-01-01T12:00:00Z']))}};technicianPoolOpen();technicianPoolExamStart()});assert(await page.locator('#poolExam').isDisabled());assert.equal(await page.locator('#poolQuestion').innerText(),'');await page.evaluate(()=>{Date=window.realPoolDate;delete window.realPoolDate;});
const stats=await page.evaluate(()=>JSON.stringify(S.stats));await page.reload();assert.equal(await page.evaluate(()=>JSON.stringify(S.stats)),stats);
// Every official item reaches its own original explanation through real study flow.
const explanationFailures=await page.evaluate(()=>{
 enterCourse('technician');technicianPoolOpen();const data=window.STUDYGOAT_CATALOG,failed=[];
 for(const q of data.technicianPool.questions){
  document.getElementById('poolQuery').value=q.id;technicianPoolFilter();technicianPoolStart();
  if(document.querySelector('#poolQuestion .poolExplanation'))failed.push(q.id+': early explanation');
  technicianPoolAnswer(q.answer);
  const explanation=document.querySelector('#poolFeedback .poolExplanation');
  if(!explanation||explanation.dataset.question!==q.id||explanation.querySelector('p').textContent!==data.technicianExplanations.items[q.id].text)failed.push(q.id+': explanation mismatch');
 }
 return failed;
});assert.deepEqual(explanationFailures,[]);
await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Explanation mobile overflow');
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>enterCourse(window.STUDYGOAT_CATALOG.tracks[0].id));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Mobile overflow');await page.screenshot({path:'/tmp/studygoat-mobile.png',fullPage:true});
await page.evaluate(()=>{menu();openCourseCategory('classes')});await page.locator('.course[role=button]').first().focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>screen),'home');
const fs=require('node:fs'),os=require('node:os');
const exportDir=fs.mkdtempSync(path.join(os.tmpdir(),'studygoat-export-'));
const exportPath=path.join(exportDir,'StudyGOAT.html');
fs.writeFileSync(exportPath,await page.evaluate(()=>getPristine()));
const exported=await browser.newPage();await exported.goto('file://'+exportPath,{waitUntil:'domcontentloaded'});
assert.equal(await exported.locator('#courseCategories button').count(),4);await exported.evaluate(()=>openCourseCategory('classes'));assert.deepEqual(await actualClasses(exported),expectedClasses);await exported.evaluate(()=>openCourseCategory('certifications'));assert.equal(await exported.locator('.course[role=button]').count(),certificationCount,'Export preserves categorized study tracks');await exported.locator('#categoryCourses [data-library-course="ciscoccst"]').click();assert.equal(await exported.evaluate(()=>CC),'ciscoccst');await exported.evaluate(()=>openCourseCategory('government'));assert.equal(await exported.locator('.course[role=button]').count(),governmentCount);
await exported.evaluate(()=>{enterCourse('cs315');practice('sort',genPart)});
await exported.locator('#unknownBtn').click();
await exported.getByRole('button',{name:'Walk me through it'}).click();
assert.match(await exported.locator('.practice-walkthrough').innerText(),/Step 1 of/,'Export embeds the walkthrough offline');
await exported.evaluate(()=>{enterCourse('technician');technicianPoolOpen()});assert.match(await exported.locator('#view').innerText(),/All 409/);assert.match(await exported.locator('#poolProgress').innerText(),/^0 distinct/);
await exported.locator('#poolQuery').fill('T6C02');await exported.locator('#poolStart').click();assert(await exported.locator('#poolQuestion img').evaluate(img=>img.complete&&img.naturalWidth>0),'Export embeds offline diagrams');
await exported.evaluate(()=>technicianPoolAnswer(window.STUDYGOAT_CATALOG.technicianPool.questions.find(q=>q.id==='T6C02').answer));assert.match(await exported.locator('.poolExplanation').innerText(),/resistor symbol/,'Export embeds original explanations');
await exported.evaluate(()=>{technicianPoolOpen();technicianPoolExamStart()});assert.match(await exported.locator('#poolQuestion').innerText(),/Question 1 of 35/);
await exported.close();fs.rmSync(exportDir,{recursive:true,force:true});
// Restored and generated labels are data, even when they resemble markup.
const metadataTrap='<img data-metadata-trap src=x onerror="window.metadataTriggered=true">';
await page.evaluate(trap=>{
 CUSTOM.courses.uxss={code:trap,name:trap,prof:trap,lang:trap,badge:trap,color:'red;position:absolute',kind:'code'};
 CUSTOM.topics.uxss_topic={course:'uxss',name:trap,short:trap,icon:trap,lec:trap,
  notes:[trap],bank:[{q:trap,c:['yes','no'],why:trap}],gloss:[[trap,'Safe text'],['Two','Second'],['Three','Third'],['Four','Fourth']],
  lessons:[{t:'Overview',idea:[trap],recipe:['Read'],steps:[{text:'Read'}]}]};
 CUSTOM.courses["u' onclick='alert(1)"]={code:'invalid',name:'invalid'};
 CUSTOM.courses.cs315={code:'overwritten',name:'overwritten'};
 CUSTOM.topics.code={course:'uxss',name:'overwritten'};
 saveCustom();registerCustom();menu();
},metadataTrap);
assert.equal(await page.locator('[data-metadata-trap]').count(),0,'Menu treats custom metadata as text');
assert.equal(await page.locator('[role=alert]').count(),1,'Invalid identifiers are visible to the owner');
assert.equal(await page.evaluate(()=>COURSES.cs315.name),'Data Structures & Analysis of Algorithms','Built-in course cannot be overwritten');
assert.equal(await page.evaluate(()=>TOPICS.code.name),'C Code Tracing','Built-in topic cannot be overwritten');
await page.evaluate(()=>openCourseCategory('classes'));
assert(await page.locator('.course').filter({hasText:metadataTrap}).count());
for(const route of ['home()','practice("uxss_topic")','examSetup()','learnHome()','learn("uxss_topic",0)','resources()','tutor()','agent()','playHub()','startFlash(["uxss_topic"])']){
 await page.evaluate(route=>{enterCourse('uxss');eval(route)},route);
 assert.equal(await page.locator('[data-metadata-trap]').count(),0,route);
 assert.equal(await page.evaluate(()=>window.metadataTriggered),undefined,route);
}
await page.evaluate(()=>{S.reviews=[{id:'rmetadata',course:'uxss',name:'Review',d:'2026-11-19',items:[{q:'Question',your:'',correct:'yes',why:'',fix:'',topic:'uxss_topic',practice:[]}]}];trOpen('rmetadata')});
assert.equal(await page.locator('[data-metadata-trap]').count(),0,'Review topic labels are escaped');
await page.reload();await page.evaluate(()=>{enterCourse('uxss');home()});
assert.equal(await page.locator('[data-metadata-trap]').count(),0,'Reload remains safe');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.sg_custom).courses.uxss.name),metadataTrap,'Original backup data remains intact');
assert.equal(await page.evaluate(()=>window.metadataTriggered),undefined,'Metadata did not run script');
assert.deepEqual(errors,[]);console.log('PASS: original and new courses, correct scoring, lessons, games hub, sources, distinct exam questions, timeout, mistakes, persistence, mobile width and keyboard entry');await browser.close();})().catch(e=>{console.error(e);process.exit(1)});
