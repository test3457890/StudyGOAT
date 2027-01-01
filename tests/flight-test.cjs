const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);
  await page.waitForFunction(()=>window.libraryTools&&window.choiceSearch&&window.CISE320);
  const counts=await page.evaluate(()=>Object.keys(COURSES).reduce((out,id)=>(out[registryGroup(id)]++,out),{classes:0,certifications:0,government:0,driving:0}));
  for(const group of ['classes','certifications','government']){
   await page.evaluate(g=>openCourseCategory(g),group);
   const ids=await page.locator('#categoryCourses [data-library-course]').evaluateAll(cards=>cards.map(card=>card.dataset.libraryCourse));
   assert.equal(ids.length,counts[group]);
   assert(await page.evaluate(({ids,group})=>ids.every(id=>registryGroup(id)===group),{ids,group}));
  }
  await page.evaluate(()=>menu());
  await page.locator('#allCourseSearch').fill('FCC');
  assert.match(await page.locator('#allCourseMatches').innerText(),/Amateur Radio Technician/);
  await page.locator('#allCourseSearch').fill('HAM');
  assert.match(await page.locator('#allCourseMatches').innerText(),/Amateur Radio Technician/);
  await page.evaluate(()=>openCourseCategory('certifications'));
  await page.locator('#courseSearch').fill('FCC');
  assert.equal(await page.locator('#categoryCourses [data-library-course="technician"]').count(),1);
  await page.evaluate(()=>{enterCourse('cise320');resources()});
  assert.equal(await page.locator('#view .vidbox').count(),11);
  assert.match(await page.locator('#view').innerText(),/SQL Injection \(Professor Messer, instructor video\)/);
  assert.equal(await page.locator('#view .refbox').count(),11);
  await page.evaluate(()=>learn('cise320ch7',1));
  assert.match(await page.locator('#view').innerText(),/Tabletop lab/);
  const typo=await page.evaluate(()=>{
   const find=query=>Object.keys(COURSES).filter(id=>courseTypoMatch(query,courseSearchFields(id)));
   return {wilderness:find('wildreness'),amateur:find('amatuer radio'),ethical:find('ethcal haking'),number:find('CS 316'),short:find('zcc'),noise:find('qqqqzzzz')};
  });
  assert(typo.wilderness.includes('wfa'));assert(typo.amateur.includes('technician'));assert(typo.ethical.includes('cise320'));
  assert.deepEqual([typo.number,typo.short,typo.noise],[[],[],[]]);
  await page.evaluate(()=>menu());
  await page.locator('#allCourseSearch').fill('ethcal haking');
  assert.match(await page.locator('#allCourseMatches').innerText(),/CISE 320/);
  await page.evaluate(()=>enterCourse('cise320'));
  await page.evaluate(()=>tutor());
  assert.match(await page.locator('#view h2').innerText(),/Study teacher/);
  assert.doesNotMatch(await page.evaluate(()=>tutorRules()),/Teach in C/);
  await page.locator('#tin2').fill('authorization');
  await page.getByRole('button',{name:'Find in course (no AI)'}).click();
  assert.match(await page.locator('#tlog').innerText(),/Course notes \(no AI tokens\)/);
  const sanitized=await page.evaluate(()=>studyExplanationHTML('<b>Rule</b><p class="hint"><a href="https://example.com" onclick="bad()">Source</a></p><img src=x onerror="bad()"><script>bad()</script><a href="javascript:bad()">unsafe</a>'));
  assert.match(sanitized,/<b>Rule<\/b>/);
  assert.match(sanitized,/href="https:\/\/example.com\//);
  assert.doesNotMatch(sanitized,/onclick|onerror|javascript:|<script|<img|bad\(\)/);
  assert.match(await page.evaluate(()=>studyExplanationHTML('')),/No reviewed explanation/);
  const feedback=await page.evaluate(()=>{enterCourse('technician');const q=genQ(CT()[0]);screen='topic';view.innerHTML='<div id="qc"></div>';show(q,()=>{});answer(q.choices.indexOf(q.answer));return document.getElementById('fb').textContent});
  assert.doesNotMatch(feedback,/<p class=|<a href=/);
  // Mock the transport in-page: prove policy dispatch and bounded loopback URL,
  // not actual local model availability or Gemini service availability.
  const ai=await page.evaluate(async()=>{
   const calls=[],original=window.fetch;
   window.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body||'{}')});return new Response(JSON.stringify({message:{content:'local reply'}}),{status:200})};
   try{
    // A new profile has no settings object until the first setS call.
    setS('aiProv','local');setS('travelMode',true);setS('localModel','gemma3:1b');pickProvider();
    let blocked;try{await gemCall('question',{},false)}catch(e){blocked=e.code}
    const reply=await localCall('test');
    S.set.localModel='other:cloud';let rejected;try{await localCall('test')}catch(e){rejected=e.code}
    return {calls,blocked,reply,rejected};
   }finally{window.fetch=original;S.set.travelMode=false;S.set.aiProv='off';pickProvider()}
  });
  assert.equal(ai.blocked,'ai_policy');assert.equal(ai.reply,'local reply');assert.equal(ai.rejected,'local_model');
  assert.equal(ai.calls.length,1);assert.equal(ai.calls[0].url,'http://127.0.0.1:11434/api/chat');
  assert.equal(ai.calls[0].body.keep_alive,0);
  // Mock pdf.js and speech to check what the app asks them to do.
  const media=await page.evaluate(async()=>{
   const pdfOptions=[],oldPdf=window.pdfjsLib,oldWorker=window.pdfjsWorker;
   window.pdfjsWorker={};window.pdfjsLib={getDocument:options=>{pdfOptions.push(options);return {promise:Promise.resolve({numPages:0})}}};
   const file=new File(['%PDF'],'notes.pdf',{type:'application/pdf'});
   await readFileText(file);await pdfPagesToImages(file,1);window.pdfjsLib=oldPdf;window.pdfjsWorker=oldWorker;
   const spoken=[],online={name:'Online',voiceURI:'online',lang:'en-US',localService:false},installed={name:'Installed',voiceURI:'installed',lang:'en-US',localService:true};
   let voices=[online];
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voices,speak:u=>spoken.push(u.voice?.voiceURI??'default'),cancel(){},pause(){},resume(){}}});
   window.SpeechSynthesisUtterance=function(text){this.text=text};
   const listen=()=>{const b=[...view.querySelectorAll('button')].find(b=>/Listen|Play|Read/.test(b.textContent));b.click();return b.textContent};
   setS('travelMode',true);setS('speechVoice','online');enterCourse('cs315');studySuite.startPlaylist(CT());listen();
   const travelOnline=spoken.length;voices=[online,installed];listen();const travelInstalled=spoken.slice();
   setS('travelMode',false);listen();const normal=spoken.at(-1);setS('speechVoice','');
   return {evalOff:pdfOptions.map(o=>o.isEvalSupported),travelOnline,travelInstalled,normal};
  });
  assert.deepEqual(media.evalOff,[false,false],'Uploaded PDF fonts cannot run script');
  assert.equal(media.travelOnline,0,'Travel Mode never uses an online voice');
  assert.deepEqual(media.travelInstalled,['installed']);assert.equal(media.normal,'online');
  await page.evaluate(()=>manualCourseCreator());
  for(const [field,value] of Object.entries({manualCode:'SYN 101',manualName:'Synthetic travel course',manualTags:'FCC, synthetic',manualTopic:'Numbers',manualSource:'Original synthetic example',manualSteps:'One plus one is two.\nTwo plus two is four.',manualQuestion:'How many is two plus two?',manualCorrect:'4',manualWrong:'2\n3\n5',manualWhy:'Add two pairs.'}))await page.locator('#'+field).fill(value);
  await page.getByRole('button',{name:'Preview manual course'}).click();
  assert.match(await page.locator('#manualStatus').innerText(),/Valid structure/);
  await page.getByRole('button',{name:'Import as a new local course'}).click();
  assert.equal(await page.evaluate(()=>COURSES[CC].name),'Synthetic travel course');
  assert.deepEqual(await page.evaluate(()=>COURSES[CC].tags),['FCC','synthetic']);
  await page.evaluate(()=>settings());
  await page.getByRole('combobox',{name:'Jump to setting',exact:true}).selectOption({label:'Go to Storage and course data'});
  assert(await page.locator('details.library-storage').evaluate(e=>e.open));
  const crypto=await page.evaluate(async()=>{
    const input={schema:'studygoat-progress-v1',progress:{xp:123,stats:{}}},password='synthetic-test-password';
    const enc=await progressTools.encryptBackup(input,password),decoded=await progressTools.decryptBackup(enc,password);
    let rejected=false;try{await progressTools.decryptBackup(enc,'incorrect-passphrase')}catch{rejected=true}
    return {decoded,rejected,encrypted:JSON.stringify(enc)};
  });
  assert.equal(crypto.decoded.progress.xp,123);assert(crypto.rejected);assert(!crypto.encrypted.includes('"xp"'));
  // Missed chart questions must not copy a 1.4 MB image into saved progress.
  const charts=await browser.newContext(),chart=await charts.newPage();chart.on('pageerror',e=>errors.push(e.message));
  const open=()=>chart.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href).then(()=>chart.waitForFunction(()=>window.studyWellness));
  await open();
  const missed=await chart.evaluate(()=>{
    enterCourse('faa107');const seen=new Map();
    for(let i=0;i<2000&&seen.size<BANK.faa107_chart59.length;i++){const q=TOPICS.faa107_chart59.gens[0]();seen.set(q.sourceId,q)}
    seen.forEach(q=>recordMiss(q,'wrong'));
    save();return {stored:JSON.parse(localStorage.cs315trainer).missed.length,size:localStorage.cs315trainer.length,count:BANK.faa107_chart59.length};
  });
  assert(missed.count>2);assert.equal(missed.stored,missed.count,'Every missed chart question is saved');assert(missed.size<100000,'Saved progress stays small: '+missed.size);
  await open();await chart.evaluate(()=>{enterCourse('faa107');reviewMistakes()});
  assert(await chart.locator('.faaChartFigure img').first().evaluate(async img=>{await img.decode();return img.naturalWidth>1000}),'The chart returns in review');
  await chart.evaluate(()=>answer(cur.choices.indexOf(cur.answer)));
  assert.equal(await chart.evaluate(()=>S.missed.length),missed.count-1,'A correct review answer still clears the mistake');
  // Progress and backups written by earlier versions still hold the image.
  const old=await chart.evaluate(()=>{const q=TOPICS.faa107_chart59.gens[0]();
    const row={id:qid(q),topic:q.topic,prompt:q.prompt,viz:q.viz,choices:q.choices,answer:q.answer,why:q.why,sourceId:q.sourceId};
    const restored=normalizeProgress({...S,missed:[row]}).missed[0];
    localStorage.setItem('cs315trainer',JSON.stringify({...S,xp:77,ts:1234,missed:[row]}));return {size:localStorage.cs315trainer.length,restored:[restored.id,restored.viz,restored.chart],id:row.id}});
  assert(old.size>2000000);assert.deepEqual(old.restored,[old.id,'','figure59'],'A restored backup keeps the mistake without the image');
  await open();const repaired=await chart.evaluate(()=>{const p=JSON.parse(localStorage.cs315trainer);return {size:localStorage.cs315trainer.length,xp:p.xp,ts:p.ts,id:p.missed[0].id}});
  assert(repaired.size<100000);assert.deepEqual([repaired.xp,repaired.ts,repaired.id],[77,1234,old.id],'Old progress shrinks without losing data');
  // A save that fails is announced.
  await chart.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};save()});
  assert.match(await chart.locator('.toast').last().innerText(),/not being saved/);
  await charts.close();
  assert.deepEqual(errors,[]);
  console.log('Flight regressions: directories, aliases, ethical-hacking resources, safe explanations, local policy, manual import, authenticated backup and small chart mistakes passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
