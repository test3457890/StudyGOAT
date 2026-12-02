const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

async function checkCourseTransfer(browser){
  const url='file://'+path.resolve('StudyGOAT.html');
  const source=await browser.newPage({acceptDownloads:true});
  const target=await browser.newPage({acceptDownloads:true,viewport:{width:390,height:844}});
  try{
    await source.goto(url);
    await source.waitForFunction(()=>window.courseTransfer);
    await source.evaluate(()=>{
      enterCourse('security701');
      const track=STUDYGOAT_CATALOG.tracks.find(track=>track.id===CC);
      const [first,second]=CT(),card=cardsFor([first])[0].id;
      window.transferFixture={course:CC,first,second,card,reading:track.readingPlan[0].id};
      S.stats[first]={r:7,t:10};
      S.stats[second]={r:2,t:4};
      S.done={[doneKey(first,0)]:1};
      S.cards={[card]:4};
      S.readingPlans={[CC]:{[window.transferFixture.reading]:true}};
      S.exams=[{d:'2026-12-02',r:8,n:10,c:CC}];
      S.set={goatIcon:'gold'};
      save();
    });
    const fixture=await source.evaluate(()=>transferFixture);
    await source.getByRole('button',{name:'Transfer course progress'}).click();
    const [download]=await Promise.all([
      source.waitForEvent('download'),
      source.getByRole('button',{name:'Download course progress'}).click()
    ]);
    const file=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
    assert.equal(file.course,fixture.course);
    assert.equal(file.set,undefined);

    await target.goto(url);
    await target.waitForFunction(()=>window.courseTransfer);
    await target.evaluate(({first,card,course})=>{
      S.stats={sort:{r:3,t:3},[first]:{r:4,t:6}};
      S.cards={[card]:2};
      S.exams=[{d:'2026-12-02',r:8,n:10,c:course}];
      save();
    },fixture);
    await target.getByRole('button',{name:'Transfer course progress'}).click();
    const input=target.getByLabel('Course progress file');
    const preview=async data=>{
      await input.setInputFiles({name:'course.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    };
    const apply=target.getByRole('button',{name:'Import this course'});
    await preview(file);
    await target.getByText('Answer counts differ for 1 topic').waitFor();
    assert.equal(await target.evaluate(({second})=>S.stats[second],fixture),undefined);
    await target.evaluate(({first})=>{S.stats[first]={r:5,t:7};save();},fixture);
    await apply.click();
    await target.getByText(/Progress changed since the preview/).waitFor();
    await apply.click();
    await target.getByText(/^Imported Security/).waitFor();
    await target.getByText('Older answer totals kept',{exact:true}).click();
    await target.getByText(/5\/7 from this computer/).waitFor();
    const kept=await target.evaluate(({course,first,second,card,reading})=>({
      first:S.stats[first],second:S.stats[second],other:S.stats.sort,
      lesson:S.done[doneKey(first,0)],card:S.cards[card],reading:S.readingPlans[course][reading],scores:S.exams.length
    }),fixture);
    assert.deepEqual(kept,{first:{r:5,t:7},second:{r:2,t:4},other:{r:3,t:3},lesson:1,card:4,reading:true,scores:1});

    await preview(file);
    await apply.click();
    await target.getByText(/already contains the progress/).waitFor();
    const [recovery]=await Promise.all([
      target.waitForEvent('download'),
      target.getByRole('button',{name:'Download pre-import copy'}).click()
    ]);
    const earlier=JSON.parse(fs.readFileSync(await recovery.path(),'utf8'));
    assert.deepEqual(earlier.counts[fixture.first],{r:5,t:7});
    assert.equal(earlier.counts[fixture.second],undefined);

    await preview(file);
    await target.getByRole('radio',{name:/Use the file’s counts/}).check();
    await apply.click();
    await target.getByText(/^Imported Security/).waitFor();
    assert.deepEqual(await target.evaluate(({first})=>S.stats[first],fixture),{r:7,t:10});
    await preview({...file,counts:{...file.counts,sort:{r:5,t:8}}});
    await target.getByText(/Some data does not match this course/).waitFor();
    assert.equal(await apply.isVisible(),false);

    // Two devices share one answer and each has made a separate attempt.
    const shared='a'.repeat(32),fromSource='b'.repeat(32),onTarget='c'.repeat(32);
    const {first,second}=fixture;
    const log={...file,attempts:{[first]:{[shared]:1,[fromSource]:0}}};
    await target.evaluate(({first,shared,onTarget})=>{
      S.answerAttempts={[first]:{[shared]:1,[onTarget]:1}};
      S.stats[first]={r:9,t:12};
      save();
    },{first,shared,onTarget});
    await preview(log);
    await target.getByText(/^1 new answer attempt with/).waitFor();
    await apply.click();
    await target.getByText(/^Imported Security/).waitFor();
    const result=await target.evaluate(first=>[S.stats[first],Object.keys(S.answerAttempts[first]).sort()],first);
    assert.deepEqual(result,[{r:9,t:13},[shared,fromSource,onTarget]]);
    await preview(log);
    await apply.click();
    await target.getByText(/already contains the progress/).waitFor();
    await preview({...log,attempts:{[second]:{[shared]:0}}});
    await target.getByText(/answer ID that conflicts/).waitFor();
    assert.equal(await apply.isVisible(),false);
    await preview({...file,schema:'studygoat-course-progress-v1',attempts:undefined});
    await apply.click();
    await target.getByText(/already contains the progress/).waitFor();
    await target.getByText('1 new answer attempt added · 1 already saved').waitFor();
    await target.getByRole('button',{name:'Close',exact:true}).click();
    await target.reload();
    await target.waitForFunction(()=>window.courseTransfer);
    await target.getByRole('button',{name:'Transfer course progress'}).click();
    await target.getByText('1 new answer attempt added · 1 already saved').waitFor();
    await target.evaluate(()=>{recordAnswerAttempt('sort',true);save();});
    const undo=target.getByRole('button',{name:'Undo last import'});
    await undo.click();
    await target.getByText(/^Undid the last import for Security/).waitFor();
    assert.deepEqual(await target.evaluate(first=>S.stats[first],first),{r:9,t:12});
    assert.deepEqual(await target.evaluate(()=>S.stats.sort),{r:4,t:4});
    assert.equal(await undo.isVisible(),false);
    await preview(log);
    await apply.click();
    await target.getByText(/^Imported Security/).waitFor();
    await target.evaluate(first=>{recordAnswerAttempt(first,true);save();},first);
    await undo.click();
    await target.getByText(/Undo would remove newer progress/).waitFor();
    assert.deepEqual(await target.evaluate(first=>S.stats[first],first),{r:10,t:14});
  }finally{
    await source.close();
    await target.close();
  }
}

async function checkQuizResume(browser){
  const page=await browser.newPage();
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.progressTools);
    await page.evaluate(()=>{enterCourse('cs315');startQuiz(['sort']);});
    const prompt=await page.locator('#qc .prompt').innerText();
    await page.getByRole('button',{name:"I don't know"}).click();
    await page.reload();
    await page.waitForFunction(()=>window.progressTools);
    const resume=page.getByRole('button',{name:/Resume quiz/});
    await resume.click();
    assert.equal(await page.locator('#qc .prompt').innerText(),prompt);
    assert.match(await page.locator('#fb').innerText(),/I don't know/);
    await page.getByRole('button',{name:/Read explanation/}).waitFor();
    assert.deepEqual(await page.evaluate(()=>[S.stats.sort.t,Object.keys(S.answerAttempts.sort).length]),[1,1]);
    await page.getByRole('button',{name:/Next →/}).click();
    for(let i=1;i<10;i++){
      await page.getByRole('button',{name:"I don't know"}).click();
      await page.getByRole('button',{name:/Next →/}).click();
    }
    await page.getByRole('heading',{name:'Quiz done: 0 / 10'}).waitFor();
    await page.evaluate(()=>menu());
    assert.equal(await resume.count(),0);
    assert.deepEqual(await page.evaluate(()=>[S.stats.sort.t,Object.keys(S.answerAttempts.sort).length]),[10,10]);
  }finally{await page.close();}
}

async function checkPracticeTestResume(browser){
  const page=await browser.newPage();
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.progressTools);
    await page.evaluate(()=>{enterCourse('cs315');examSetup();});
    await page.locator('#exN').selectOption('10');
    await page.evaluate(()=>document.querySelectorAll('#exT .chip').forEach(chip=>chip.classList.toggle('sel',chip.dataset.id==='sort')));
    await page.getByRole('button',{name:'Start test',exact:true}).click();
    const snapshot=await page.evaluate(()=>{
      EX.i=EX.items.findIndex(it=>it.type==='wr');
      exDraw();
      return {end:EX.end,id:EX.id,index:EX.i,question:EX.items[EX.i].q.prompt};
    });
    await page.locator('#tin').fill('unfinished written answer');
    await page.getByRole('button',{name:'Flag',exact:false}).click();
    await page.getByRole('button',{name:'Save and leave'}).click();
    assert.equal(await page.evaluate(()=>EX),null);
    await page.getByRole('button',{name:/^Resume test ·/}).waitFor();
    page.once('dialog',dialog=>dialog.dismiss());
    await page.getByRole('button',{name:'Start test',exact:true}).click();
    assert.equal(await page.evaluate(()=>savedPracticeTest(CC).id),snapshot.id);
    await page.reload();
    await page.waitForFunction(()=>window.progressTools);
    await page.getByRole('button',{name:/^Resume test ·/}).click();
    assert.equal(await page.locator('#tin').inputValue(),'unfinished written answer');
    assert.deepEqual(await page.evaluate(()=>({
      end:EX.end,id:EX.id,index:EX.i,question:EX.items[EX.i].q.prompt
    })),snapshot);
    await page.getByRole('button',{name:'Flagged'}).waitFor();

    await page.evaluate(()=>{
      const draft=savedPracticeTest(CC);
      draft.end=Date.now()-1000;
      localStorage.setItem(practiceTestKey(CC),JSON.stringify(draft));
    });
    await page.reload();
    await page.waitForFunction(()=>window.progressTools);
    await page.getByRole('button',{name:/View expired test/}).click();
    await page.getByText('Time ran out.').waitFor();
    assert.equal(await page.evaluate(()=>(S.exams||[]).length),1);
    assert.equal(await page.evaluate(()=>savedPracticeTest(CC)),null);
    await page.reload();
    await page.waitForFunction(()=>window.progressTools);
    assert.equal(await page.getByRole('button',{name:/Resume test|View expired test/}).count(),0);

    await page.evaluate(()=>{enterCourse('security701');examSetup();});
    await page.locator('#certMode').selectOption('weighted');
    await page.getByRole('button',{name:'Start practice',exact:true}).click();
    await page.getByRole('button',{name:'Next →',exact:true}).click();
    await page.reload();
    await page.waitForFunction(()=>window.progressTools);
    await page.getByRole('button',{name:/^Resume test ·/}).click();
    assert.deepEqual(await page.evaluate(()=>[EX.i,EX.n,Boolean(EX.studyBlueprint)]),[1,90,true]);
    await page.getByRole('button',{name:'Submit test',exact:true}).click();
    await page.getByRole('button',{name:'Yes, grade it'}).click();
    await page.getByRole('heading',{name:'Review by study area'}).waitFor();
    assert.equal(await page.evaluate(()=>savedPracticeTest(CC)),null);
  }finally{await page.close();}
}

async function checkReminderShortcuts(browser){
  const page=await browser.newPage();
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.studyWellness&&window.progressTools);
    await page.evaluate(()=>{enterCourse('cs315');startQuiz(['sort']);enterCourse('cpsc222');});
    await page.getByRole('button',{name:/Breaks/}).click();
    await page.getByLabel('Reminder course').selectOption('cs315');
    await page.getByLabel('Reminder opens').selectOption('quiz');
    await page.getByRole('button',{name:'Test reminder'}).click();
    await page.getByText('This is a test study reminder.').waitFor();
    await page.locator('#wellnessBanner').getByRole('button',{name:'Resume quiz'}).click();
    assert.equal(await page.evaluate(()=>CC),'cs315');
    assert.equal(await page.evaluate(()=>screen),'quiz');
    assert.equal(await page.locator('#wellnessBanner').count(),0);
    await page.getByRole('button',{name:/Breaks/}).click();
    assert.equal(await page.getByLabel('Reminder opens').inputValue(),'quiz');
    await page.getByLabel('Reminder opens').selectOption('lesson');
    await page.getByRole('button',{name:'Test reminder'}).click();
    await page.getByRole('button',{name:'Open next lesson'}).click();
    assert.equal(await page.evaluate(()=>screen),'learn');
    await page.getByRole('button',{name:/Breaks/}).click();
    await page.getByLabel('Reminder opens').selectOption('cards');
    await page.getByRole('button',{name:'Test reminder'}).click();
    await page.locator('#wellnessBanner').getByRole('button',{name:'Review flashcards'}).click();
    await page.getByRole('heading',{name:/Recall Sprint/}).waitFor();
  }finally{await page.close();}
}

async function checkTutorAudio(browser){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
    window.spoken=[];
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      speaking:false,paused:false,current:null,
      getVoices(){return [{voiceURI:'test-voice',lang:'en-US',name:'Test voice'}];},
      speak(utterance){this.current=utterance;this.speaking=true;spoken.push(utterance);},
      cancel(){this.current=null;this.speaking=false;this.paused=false;},
      pause(){this.paused=true;},
      resume(){this.paused=false;},
      finish(){const current=this.current;this.cancel();current?.onend();}
    }});
  });
  await page.goto('file://'+path.resolve('StudyGOAT.html'));
  await page.waitForFunction(()=>window.studyUpgrades&&window.progressTools);
  await page.evaluate(()=>{
    enterCourse('cs315');
    S.set={...S.set,speechRate:1.25,speechVoice:'test-voice'};
    AI=(_,options)=>{
      options.onText({text:'Working on the reply'});
      return new Promise(resolve=>{window.completeReply=text=>resolve({text});});
    };
    tutor();
  });
  const ask=page.locator('#tin2');
  const read=page.getByRole('button',{name:'Read aloud'});
  await ask.fill('How does a stack work?');
  await page.getByRole('button',{name:'Send',exact:true}).click();
  assert.equal(await read.count(),0,'An in-progress reply cannot be read');
  await page.evaluate(()=>completeReply('**Stacks** put the newest item on top.\n\n```c\npush(5);\n```\n\n'+
    'The next operation checks the top item. '.repeat(140)+'End of the reply.'));
  await read.waitFor();
  assert.equal(await page.evaluate(()=>spoken.length),0,'A reply does not play by itself');
  await read.click();
  await page.getByRole('button',{name:'Pause / Resume'}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.paused),true);
  await page.getByRole('button',{name:'Pause / Resume'}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.paused),false);
  const played=await page.evaluate(()=>{
    while(speechSynthesis.current)speechSynthesis.finish();
    return {text:spoken.map(u=>u.text).join(' '),rate:spoken[0].rate,voice:spoken[0].voice.voiceURI};
  });
  assert.match(played.text,/Stacks put the newest item on top\. push\(5\);/);
  assert.match(played.text,/End of the reply\.$/);
  assert.doesNotMatch(played.text,/Copy|```|\*\*/);
  assert.equal(played.rate,1.25);
  assert.equal(played.voice,'test-voice');
  await ask.fill('What about pop?');
  await page.getByRole('button',{name:'Send',exact:true}).click();
  await page.evaluate(()=>completeReply('Pop removes the top item.'));
  await read.nth(1).waitFor();
  assert.equal(await read.count(),2);
  await read.last().click();
  assert.equal(await page.evaluate(()=>spoken.at(-1).text),'Pop removes the top item.');
  await page.getByRole('group',{name:'Reply playback'}).last().getByRole('button',{name:'Stop',exact:true}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);
  await page.evaluate(()=>tutor());
  assert.equal(await read.count(),2,'Existing replies keep the playback controls');
  await page.reload();
  await page.waitForFunction(()=>window.studyUpgrades&&window.progressTools);
  await page.evaluate(()=>tutor());
  assert.equal(await read.count(),2,'Tutor replies return after closing or reloading the app');
  assert.equal(await page.evaluate(()=>AI),null,'Opening saved replies does not require an AI connection');
  await read.first().click();
  await page.getByRole('button',{name:/New chat/}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);
  assert.equal(await read.count(),0);
  await page.reload();
  await page.waitForFunction(()=>window.studyUpgrades&&window.progressTools);
  await page.evaluate(()=>tutor());
  assert.equal(await read.count(),0,'New chat clears the saved transcript');
  await page.evaluate(()=>{enterCourse('cs315');learn('sort',0);stepGo(1);});
  assert.equal(await page.evaluate(()=>LS.i),1);
  await page.reload();
  await page.getByRole('button',{name:/Resume lesson/}).click();
  assert.equal(await page.evaluate(()=>LS.i),1,'The last lesson resumes at its saved step');

  await page.evaluate(()=>{practice('sort');answerUnknown();});
  await page.getByRole('button',{name:'Read explanation'}).press('Enter');
  assert.equal(await page.evaluate(()=>answered),true,'Reading the explanation must not advance the question');
  assert(await page.evaluate(()=>speechSynthesis.current?.text.includes('The answer is')));
  await page.evaluate(()=>examSetup());
  await page.getByRole('button',{name:'Start test',exact:true}).click();
  await page.getByRole('button',{name:'Read test question'}).click();
  assert(await page.evaluate(()=>speechSynthesis.current?.text.trim().length>0));
  assert.equal(await page.evaluate(()=>speechSynthesis.current.text.includes('Correct answer:')),false);
  await page.evaluate(()=>{
    S.reviews=[{id:'audio',name:'Audio test',course:'cs315',d:'Test day',items:[
      {topic:'sort',q:'When is insertion sort useful?',your:'Never',correct:'On nearly sorted data',why:'It has fewer moves.',practice:[]}
    ]}];
    trOpen('audio');
  });
  await page.getByRole('button',{name:'Read review'}).click();
  assert(await page.evaluate(()=>speechSynthesis.current?.text.includes('It has fewer moves.')));
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  try{
    const page=await browser.newPage({acceptDownloads:true});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.studyWellness&&window.progressTools&&window.examBuilder&&window.STUDYGOAT_ALGORITHMS);
    await page.evaluate(()=>{enterCourse('cs315');S.suiteGames={played:7,correct:6};save();});
    await page.reload();
    await page.waitForFunction(()=>window.studyWellness&&window.progressTools);
    assert.equal(await page.evaluate(()=>S.suiteGames.played),7);
    await page.evaluate(()=>settings());
    assert.match(await page.locator('#settingsDialog').innerText(),/Browser save check passed/);
    const [download]=await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button',{name:'Download my progress (.json)'}).click()
    ]);
    const backup=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
    assert.equal(backup.schema,'studygoat-progress-v1');
    assert.equal(backup.progress.suiteGames.played,7);
    await page.evaluate(()=>{S.suiteGames.played=9;save();});
    await page.locator('#settingsDialog input[type="file"]').last().setInputFiles({name:'StudyGOAT Progress Backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
    await page.getByRole('button',{name:'Restore backup and replace current progress'}).click();
    await page.waitForFunction(()=>document.querySelector('#progressRestoreResult')?.textContent.includes('Backup restored'),null,{timeout:10000});
    assert.equal(await page.evaluate(()=>S.suiteGames.played),7);
    await page.getByRole('button',{name:'Close settings'}).click();
    await page.evaluate(()=>window.studySuite.startPlaylist(CT()));
    await page.getByRole('combobox',{name:'Recall pause'}).selectOption('5');
    await page.reload();
    assert.equal(await page.evaluate(()=>S.audioPlaylist.pauseSeconds),5);
    await page.getByRole('button',{name:/Breaks/}).click();
    await page.getByRole('button',{name:'Start focus'}).click();
    await page.evaluate(()=>{S.wellness.endsAt=Date.now()-1;window.studyWellness.check();});
    assert.equal(await page.evaluate(()=>S.wellness.phase),'break');
    await page.evaluate(()=>window.studySuite.startTraversal('tree'));
    assert.equal(await page.locator('svg[role="img"]').count(),1);
    assert.ok((await page.locator('svg[role="img"]').getAttribute('aria-label')).includes('Root'));
    const answers=await page.evaluate(()=>[
      window.examBuilder.grade({type:'typed',answer:'2i+1',accept:['2*i+1']},'2*i+1'),
      window.examBuilder.grade({type:'multi',correct:[0,2]},[0,2]),
      window.examBuilder.grade({type:'multi',correct:[0,2]},[0])
    ]);
    assert.deepEqual(answers,[true,true,false]);
    await page.evaluate(()=>enterCourse('cise320'));
    assert.equal(await page.evaluate(()=>CT().length),11);
    assert.equal(await page.evaluate(()=>CT().reduce((n,id)=>n+BANK[id].length,0)),44);
    await page.reload();
    await page.waitForFunction(()=>window.CISE320);
    assert.equal(await page.evaluate(()=>CC),'cise320');
    await page.evaluate(()=>learn('cise320ch1',0));
    assert.match(await page.locator('#view').innerText(),/Ethics, authorization and scope/);
    assert.equal(await page.evaluate(()=>getPristine().includes('function installCise320')),true);
    assert.deepEqual(errors,[]);
    await checkTutorAudio(browser);
    await checkCourseTransfer(browser);
    await checkQuizResume(browser);
    await checkPracticeTestResume(browser);
    await checkReminderShortcuts(browser);
    console.log('Browser: progress restore, breaks, SVG, CISE 320 course and exam grading passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
