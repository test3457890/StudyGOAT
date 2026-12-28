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
      recordMiss({topic:first,prompt:'<b>Original question</b>',answer:'Yes',choices:['Yes','No'],why:'Review the lesson.',viz:'<svg></svg>'},'No');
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
    assert.equal(file.schema,'studygoat-course-progress-v3');
    assert.equal(file.missed[0].prompt,'Original question');
    assert.equal(file.missed[0].lastPick,'No');
    assert.equal(file.missed[0].diagramMissing,true);
    await source.getByLabel('Include saved mistakes as text').uncheck();
    const [withoutMistakes]=await Promise.all([
      source.waitForEvent('download'),
      source.getByRole('button',{name:'Download course progress'}).click()
    ]);
    assert.deepEqual(JSON.parse(fs.readFileSync(await withoutMistakes.path(),'utf8')).missed,[]);

    await target.goto(url);
    await target.waitForFunction(()=>window.courseTransfer);
    await target.evaluate(({first,card,course})=>{
      S.stats={sort:{r:3,t:3},[first]:{r:4,t:6}};
      recordMiss({topic:first,prompt:'Existing question',answer:'True',choices:['True','False'],why:'Retain this question.'});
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
    assert.deepEqual(await target.evaluate(()=>S.missed.map(q=>q.prompt)),['Existing question','Original question']);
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
    const suspect='<img src=x onerror=window.transferCodeRan=true> text';
    const log={...file,attempts:{[first]:{[shared]:1,[fromSource]:0}},
      missed:[...file.missed,{...file.missed[0],id:first+'|new-question',prompt:suspect}]};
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
    assert.equal(await target.evaluate(first=>S.missed.find(q=>q.id===first+'|new-question').prompt.startsWith('&lt;img'),first),true);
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
    await target.mouse.click(1,10);
    await target.getByRole('dialog',{name:'Transfer course progress'}).waitFor({state:'hidden'});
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
    assert.equal(await target.evaluate(first=>S.missed.some(q=>q.id===first+'|new-question'),first),false);
    assert.equal(await target.evaluate(()=>S.missed.length),2);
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
    await page.getByRole('combobox',{name:/^Reminder course\b/}).selectOption('cs315');
    await page.getByRole('combobox',{name:/^Reminder opens\b/}).selectOption('quiz');
    await page.getByRole('button',{name:'Test reminder'}).click();
    await page.getByText('This is a test study reminder.').waitFor();
    await page.locator('#wellnessBanner').getByRole('button',{name:'Resume quiz'}).click();
    assert.equal(await page.evaluate(()=>CC),'cs315');
    assert.equal(await page.evaluate(()=>screen),'quiz');
    assert.equal(await page.locator('#wellnessBanner').count(),0);
    await page.getByRole('button',{name:/Breaks/}).click();
    assert.equal(await page.getByRole('combobox',{name:/^Reminder opens\b/}).inputValue(),'quiz');
    await page.getByRole('combobox',{name:/^Reminder opens\b/}).selectOption('lesson');
    await page.getByRole('button',{name:'Test reminder'}).click();
    await page.getByRole('button',{name:'Open next lesson'}).click();
    assert.equal(await page.evaluate(()=>screen),'learn');
    await page.getByRole('button',{name:/Breaks/}).click();
    await page.getByRole('combobox',{name:/^Reminder opens\b/}).selectOption('cards');
    await page.getByRole('button',{name:'Test reminder'}).click();
    await page.locator('#wellnessBanner').getByRole('button',{name:'Review flashcards'}).click();
    await page.getByRole('heading',{name:/Recall Sprint/}).waitFor();
  }finally{await page.close();}
}

async function checkLibrary(browser){
  const page=await browser.newPage({viewport:{width:1040,height:840}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.libraryTools);
    await page.evaluate(()=>{
      CUSTOM.courses.umyclass={code:'TEST 101',name:'Test class'};
      CUSTOM.topics.umytopic={course:'umyclass',name:'Test topic',notes:['original custom note']};
      CUSTOM.batches['umyclass-0']={course:'umyclass',notes:['original upload']};
      registerCustom();saveCustom();
      S.stats.sort={r:1,t:2};S.stats.umytopic={r:1,t:1};
      S.done[doneKey('sort',0)]=1;save();menu();
    });
    await page.getByRole('button',{name:'Settings'}).click();
    await page.getByText('Storage and course data',{exact:true}).click();
    await page.getByText(/^Standalone app: about/).waitFor();
    await page.getByText(/^StudyGOAT browser data: about/).waitFor();
    await page.getByText(/^TEST 101 · Test class — .* saved here/).waitFor();
    const storageSearch=page.getByRole('searchbox',{name:'Search course storage'});
    await storageSearch.fill('TEST 101');
    assert.equal(await page.locator('.library-storage li:visible').count(),1);
    await page.getByRole('button',{name:'Close settings'}).click();

    await page.locator('#courseCategories button').filter({hasText:'Classes'}).click();
    const library=page.getByRole('dialog',{name:'Organize Classes'});
    const courseCards=page.locator('#categoryCourses > [data-library-course]');
    const initial=await courseCards.evaluateAll(nodes=>nodes.map(node=>node.dataset.libraryCourse));
    await page.getByRole('button',{name:'Organize courses'}).click();
    await library.getByRole('button',{name:/Move CS 315 .* later/}).click();
    await library.getByRole('combobox',{name:/^Layout\b/}).selectOption('list');
    await library.getByRole('button',{name:/Hide CS 315/}).click();
    await page.mouse.click(2,10);
    await library.waitFor({state:'hidden'});
    assert.equal(await courseCards.filter({hasText:'CS 315'}).count(),0);
    assert.equal(await page.locator('#categoryCourses.library-list').count(),1);

    await page.reload();
    await page.waitForFunction(()=>window.libraryTools);
    await page.evaluate(()=>openCourseCategory('classes'));
    await page.getByRole('button',{name:'Organize courses'}).click();
    await library.getByRole('button',{name:/Show CS 315/}).click();
    let order=await courseCards.evaluateAll(nodes=>nodes.map(node=>node.dataset.libraryCourse));
    assert.deepEqual(order.slice(0,2),[initial[1],initial[0]]);
    const progress=library.getByRole('button',{name:/Clear saved progress for CS 315/});
    page.once('dialog',dialog=>dialog.dismiss());
    await progress.click();
    assert.equal(await page.evaluate(()=>S.stats.sort.t),2);
    page.once('dialog',dialog=>dialog.accept());
    await progress.click();
    assert.equal(await page.evaluate(()=>S.stats.sort),undefined);
    assert.equal(await page.evaluate(()=>S.done[doneKey('sort',0)]),undefined);
    assert.equal(await page.evaluate(()=>S.stats.umytopic.t),1);
    assert.equal(await page.evaluate(()=>Boolean(LESSONS.sort.length)),true);
    page.once('dialog',dialog=>dialog.accept());
    await library.getByRole('button',{name:/Delete TEST 101/}).click();
    assert.deepEqual(await page.evaluate(()=>[COURSES.umyclass,TOPICS.umytopic,S.stats.umytopic,CUSTOM.batches['umyclass-0']]),[undefined,undefined,undefined,undefined]);
    await library.getByRole('button',{name:'Close',exact:true}).click();

    await page.evaluate(()=>enterCourse('cs315'));
    const topics=page.locator('[data-library-topic]');
    order=await topics.evaluateAll(nodes=>nodes.map(node=>node.dataset.libraryTopic));
    await page.getByRole('button',{name:'Organize topics'}).click();
    const topicDialog=page.getByRole('dialog',{name:'Organize topics'});
    await topicDialog.getByRole('button',{name:/Move .* later/}).first().click();
    await topicDialog.getByRole('combobox',{name:/^Layout\b/}).selectOption('list');
    await page.keyboard.press('Escape');
    assert.deepEqual(await topics.evaluateAll(nodes=>nodes.slice(0,2).map(node=>node.dataset.libraryTopic)),[order[1],order[0]]);
    assert.equal(await page.locator('.grid.library-list').count(),1);
    const topicSearch=page.getByRole('searchbox',{name:'Search topics'});
    await topicSearch.fill('heap');
    const filteredOrder=await topics.evaluateAll(nodes=>nodes.map(node=>node.dataset.libraryTopic));
    assert.ok(filteredOrder.includes('heap'));
    await page.getByRole('button',{name:'Organize topics'}).click();
    await topicDialog.getByRole('combobox',{name:/^Layout\b/}).selectOption('grid');
    await page.keyboard.press('Escape');
    assert.equal(await topicSearch.inputValue(),'heap');
    assert.deepEqual(await topics.evaluateAll(nodes=>nodes.map(node=>node.dataset.libraryTopic)),filteredOrder);
  }finally{await page.close();}
}

async function checkSearch(browser){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.choiceSearch&&window.courseTransfer&&window.libraryTools);
    const search=page.getByRole('searchbox',{name:'Search all courses'});
    const matches=page.getByRole('region',{name:'Course search results'});
    await search.fill('cpsc222');
    await matches.getByRole('button',{name:/CPSC 222.*Classes/}).waitFor();
    assert.equal(await matches.getByRole('button').count(),1);
    await search.fill('security+');
    await matches.getByRole('button',{name:/Security\+.*Certifications/}).waitFor();
    await search.fill('AZ');
    await matches.getByRole('button',{name:/Arizona Driving Prep.*Driving Tests/}).waitFor();
    await search.fill('missing-course-content');
    await matches.getByText('No courses match your search.').waitFor();
    await search.fill('');
    await matches.waitFor({state:'hidden'});
    await page.locator('#courseCategories button').filter({hasText:'Classes'}).click();
    await page.getByRole('searchbox',{name:'Search classes'}).fill('cs315');
    assert.equal(await page.locator('#categoryCourses .course').count(),1);

    const topicSearch=page.getByRole('searchbox',{name:'Search topics'});
    const topicCards=page.locator('[data-library-topic]');
    for(const [course,query,id] of [
      ['cs315','big o from code','bigo'],
      ['security701','1.4','security701_crypto'],
      ['technician','station identification','technician_identify'],
      ['arizonadriving','right of way','arizonadriving_yield']
    ]){
      await page.evaluate(course=>enterCourse(course),course);
      assert.equal(await topicSearch.inputValue(),'');
      const initial=await topicCards.count();
      await topicSearch.fill(query);
      await page.locator('[data-library-topic="'+id+'"]').waitFor();
      assert.ok((await topicCards.count())<initial);
      await topicSearch.fill('zzyyqq-no-topic');
      await page.getByText('No topics match your search.',{exact:true}).waitFor();
      assert.equal(await topicCards.count(),0);
      await topicSearch.fill('');
      assert.equal(await topicCards.count(),initial);
    }
    await topicSearch.fill('right of way');
    await page.locator('[data-library-topic="arizonadriving_yield"]').getByRole('button',{name:/Learn/}).click();
    await page.locator('#lc').waitFor();
    await page.evaluate(()=>{enterCourse('cs315');menu();});

    await page.getByRole('button',{name:'Transfer course progress'}).click();
    const transfer=page.getByRole('dialog',{name:'Transfer course progress'});
    const option=transfer.getByRole('searchbox',{name:'Search export courses'});
    await option.fill('no matching option');
    await transfer.getByText('No courses match your search.').waitFor();
    await option.press('Escape');
    assert.equal(await option.inputValue(),'');
    assert.equal(await transfer.isVisible(),true);
    assert.equal(await page.locator('#transfer-course').inputValue(),'cs315');
    await option.fill('FAA Part107');
    await transfer.getByRole('button',{name:/FAA Part 107/}).waitFor();
    await option.press('Enter');
    assert.equal(await page.locator('#transfer-course').inputValue(),'faa107');
    await transfer.getByRole('button',{name:'Close',exact:true}).click();

    await page.evaluate(()=>{enterCourse('cs315');tutor();});
    await page.getByRole('searchbox',{name:'Search tutor topics'}).fill('B trees');
    await page.locator('.choice-search-inline').getByRole('button',{name:'B-Trees',exact:true}).click();
    assert.equal(await page.evaluate(()=>TUT.topic),'btree');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    for(const [setup,selector,label] of [
      ['examSetup','#exT','Search test topics'],
      ['prepHome','#prepTopics','Search quiz topics'],
      ['playHub','#plT','Search deck topics']
    ]){
      await page.evaluate(name=>window[name](),setup);
      const filter=page.getByRole('searchbox',{name:label});
      const sorting=page.locator(selector+' .chip[data-id="sort"]');
      const heap=page.locator(selector+' .chip[data-id="heap"]');
      if(!(await sorting.evaluate(el=>el.classList.contains('sel'))))await sorting.click();
      const selected=await sorting.evaluate(el=>el.classList.contains('sel'));
      await filter.fill('heap');
      assert.equal(await sorting.isVisible(),false);
      assert.equal(await sorting.evaluate(el=>el.classList.contains('sel')),selected);
      assert.ok(await heap.isVisible());
      const heapWasSelected=await heap.evaluate(el=>el.classList.contains('sel'));
      await heap.click();
      await filter.fill('');
      assert.ok(await sorting.isVisible());
      assert.equal(await heap.evaluate(el=>el.classList.contains('sel')),!heapWasSelected);
    }
    await page.evaluate(()=>builder());
    const builderSearch=page.getByRole('searchbox',{name:'Search existing courses'});
    const arizona=page.locator('.builder-groups [data-course-id="arizonadriving"]');
    assert.equal(await arizona.isVisible(),false);
    await builderSearch.fill('Arizona');
    await arizona.waitFor();
    await builderSearch.fill('nothing-matches-this-course');
    await page.getByText('No courses match your search.',{exact:true}).waitFor();
    await builderSearch.fill('');
    assert.equal(await arizona.isVisible(),false);
    await builderSearch.fill('Arizona');
    await arizona.click();
    await page.getByRole('heading',{name:/Add class documents.*Arizona/}).waitFor();

    await page.evaluate(()=>{enterCourse('cs315');learnHome();});
    const pathSearch=page.getByRole('searchbox',{name:'Search learning path'});
    await pathSearch.fill('Big O from code');
    assert.equal(await page.locator('.pathrow:visible').count(),1);
    await page.getByRole('button',{name:/Big O from code/}).click();
    await page.locator('#lc').waitFor();
    await page.evaluate(()=>{menu();openCourseCategory('certifications');});
    await page.getByRole('button',{name:'Organize courses'}).click();
    const organizer=page.getByRole('dialog',{name:'Organize Certifications'});
    await organizer.getByRole('searchbox',{name:'Search this list'}).fill('part 107');
    assert.equal(await organizer.locator('.library-item:visible').count(),1);
    await organizer.getByRole('combobox',{name:/Layout/}).selectOption('list');
    assert.equal(await organizer.locator('.library-item:visible').count(),1);
    await organizer.getByRole('button',{name:'Close',exact:true}).click();
    await page.evaluate(()=>{enterCourse('security701');certSources();});
    const coverage=page.getByRole('searchbox',{name:'Search coverage checklist'});
    await coverage.fill('digital signatures');
    assert.ok(await page.locator('#coverageTopics > p:visible').count()>0);
    assert.ok(await page.locator('#coverageTopics > p[hidden]').count()>0);
    await page.evaluate(()=>studyRoute());
    const assignments=page.getByRole('searchbox',{name:'Search reading assignments'});
    await assignments.fill('nothing-matches-reading');
    assert.equal(await page.locator('#readingAssignments > section:visible').count(),0);
    await assignments.fill('');
    assert.ok(await page.locator('#readingAssignments > section:visible').count()>=5);

    await page.evaluate(()=>{enterCourse('cs315');resources();});
    // The page covers videos, code and references, so every course shares one label.
    const resourceSearch=page.getByRole('searchbox',{name:'Search video and resource topics',exact:true});
    assert.match(await page.locator('#view h2').first().innerText(),/Videos & C code/);
    await resourceSearch.fill('heap');
    assert.ok(await page.locator('#r_heap').isVisible());
    assert.equal(await page.locator('#r_sort').isVisible(),false);
    await page.evaluate(()=>{enterCourse('cise320');resources();});
    assert.match(await page.locator('#view h2').first().innerText(),/Videos & resources/);
    const resourceCards=page.locator('#view [id^="r_"]:visible');
    const allResources=await resourceCards.count();
    await resourceSearch.fill('wireless');
    const matchingResources=await resourceCards.count();
    assert.ok(matchingResources>0&&matchingResources<allResources);
    await resourceSearch.fill('');
    assert.equal(await resourceCards.count(),allResources);

    await page.evaluate(()=>{
      cs315Lab.home();
      S.cs315Lab.attempts=Array.from({length:5},(_,i)=>({at:Date.now()-i*1000,mode:'quiz',score:0,total:1,
        review:[{id:i===0?8:1,options:[0,1],answer:1}]}));
      S.exams=Array.from({length:5},(_,i)=>({at:Date.now()-i*1000,r:0,n:1,c:'cs315',
        review:[{topic:i===0?'Heaps':'Big O'}]}));
      S.reviews=Array.from({length:5},(_,i)=>({id:'test'+i,name:i===2?'Heap review':'Sample review '+i,course:'cs315',d:'2026-12-07',items:[]}));
    });
    await page.getByRole('button',{name:'Completed attempts',exact:true}).click();
    await page.getByRole('searchbox',{name:'Search completed attempts'}).fill('Stacks and queues');
    assert.equal(await page.locator('#view li:visible').count(),1);
    await page.evaluate(()=>cs315TestHistory());
    await page.getByRole('searchbox',{name:'Search completed tests'}).fill('heaps');
    assert.equal(await page.locator('#view li:visible').count(),1);
    await page.evaluate(()=>testReview(true));
    await page.getByRole('searchbox',{name:'Search saved test reviews'}).fill('heap review');
    assert.equal(await page.locator('#savedTestReviews .trrow:visible').count(),1);

    // A picker that starts small gains inline search when more options arrive.
    await page.evaluate(()=>{
      const host=document.createElement('label');host.textContent='Example picker';
      const select=document.createElement('select');select.id='testSearchGrowth';
      select.add(new Option('First'));select.add(new Option('Second'));host.append(select);
      view.append(host);
    });
    await page.getByRole('button',{name:'Search options for Example picker'}).waitFor();
    await page.evaluate(()=>{const select=document.getElementById('testSearchGrowth');
      for(let i=0;i<8;i++)select.add(new Option('More '+i));
    });
    await page.getByRole('searchbox',{name:'Search example picker'}).fill('More 7');
    await page.getByRole('searchbox',{name:'Search example picker'}).press('Enter');
    assert.equal(await page.locator('#testSearchGrowth').inputValue(),'More 7');
  }finally{await page.close();}
}


async function checkCs315Assessment(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    async function startInOrder(name){
      await view.getByRole('button',{name,exact:true}).evaluate(button=>{
        const random=Math.random;
        try{Math.random=()=>0.99999;button.click();}finally{Math.random=random;}
      });
    }
    await click('Exam mode');
    assert(!(await view.getByRole('checkbox',{name:'Use a timer'}).isChecked()));
    await startInOrder('Start exam');
    assert.deepEqual(await page.evaluate(()=>S.cs315Lab.assessments.paperExam.items.map(item=>item.kind)),
      [...Array(20).fill('mc'),...Array(5).fill('draw')]);
    assert.equal(await view.getByRole('timer').count(),0);
    assert.equal(await view.getByText('Show hint',{exact:true}).count(),0);
    const wrong=await page.evaluate(()=>S.cs315Lab.assessments.paperExam.items[0].order.findIndex(index=>index!==0));
    await view.getByRole('radio').nth(wrong).check();
    assert.equal(await view.locator('.answer-correct').count(),0);
    await click('Next');
    await click('Previous');
    assert(await view.getByRole('radio').nth(wrong).isChecked());
    await page.evaluate(()=>{
      for(let i=0;i<24;i++)[...view.querySelectorAll('button')].find(button=>button.textContent==='Next').click();
    });
    assert.equal(await view.getByRole('button',{name:'Check answer'}).count(),0);
    assert.equal(await view.getByText('Worked answer',{exact:true}).count(),0);
    assert.equal(await view.locator('.cs315-worksheet-box').count(),2);
    await view.getByRole('textbox',{name:'Node 1'}).fill('12');
    await view.getByRole('textbox',{name:'Node 2'}).fill('30');
    await click('Back to practice');
    await page.reload();
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    await click('Resume exam');
    assert.equal(await view.getByRole('textbox',{name:'Node 2'}).inputValue(),'30');
    await click('Finish');
    await view.getByRole('heading',{name:'Score: 4 / 100'}).waitFor();
    assert.equal(await view.locator('details').count(),25);
    assert.match(await view.locator('details').first().innerText(),/Hint:|Correct answer:/);
    await click('Review again');
    assert.equal(await view.locator('details').count(),24);
    await click('Back to practice');
    await click('Completed attempts');
    await view.getByRole('button',{name:/Exam mode.*1 \/ 25/}).click();
    await view.getByRole('heading',{name:'Score: 4 / 100'}).waitFor();
    await click('Back to completed attempts');
    await click('Back to practice');
    await click('Kahoot-style speed round');
    await startInOrder('Start speed round');
    assert.deepEqual(await page.evaluate(()=>S.cs315Lab.assessments.speed.items.map(item=>item.kind)),
      ['mc','mc','mc','multi','multi','tf','tf','draw']);
    await view.getByRole('timer').waitFor();
    for(let i=0;i<3;i++)await click('Next');
    await page.evaluate(()=>{window.correctChimes=0;window.playCorrectChime=()=>window.correctChimes++;});
    await view.getByRole('checkbox').nth(0).check();
    await view.getByRole('checkbox').nth(1).check();
    await click('Check answer');
    await view.getByText('Correct.',{exact:true}).waitFor();
    assert(await view.getByRole('checkbox').first().isDisabled());
    assert.equal(await page.evaluate(()=>window.correctChimes),1);
    await click('Next');
    await view.getByRole('checkbox').nth(0).check();
    await click('Check answer');
    assert(await view.getByText('Review again after the round.',{exact:true}).isVisible());
    assert.equal(await page.evaluate(()=>window.correctChimes),1);
    await click('Next');
    await view.getByRole('radio',{name:'True',exact:true}).check();
    await click('Check answer');
    await view.getByText('Correct.',{exact:true}).waitFor();
    await page.evaluate(()=>{S.cs315Lab.assessments.speed.end=Date.now()-1;});
    await view.getByRole('heading',{name:'Score: 25 / 100'}).waitFor();
    await view.getByText('2 / 8 correct. Time ran out.',{exact:true}).waitFor();
    await click('Back to practice');
    await click('Exam mode');
    await view.getByRole('checkbox',{name:'Use a timer'}).check();
    await view.getByRole('spinbutton',{name:'Minutes'}).fill('1');
    await click('Start exam');
    await view.getByRole('timer').waitFor();
    await page.evaluate(()=>{S.cs315Lab.assessments.paperExam.end=Date.now()-1;});
    await view.getByRole('heading',{name:'Score: 0 / 100'}).waitFor();
    await view.getByText('0 / 25 correct. Time ran out.',{exact:true}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }finally{await page.close();}
}

async function checkDrawIt(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');learn('hash',0);});
    const videoIds=await page.locator('.vidbox a[href*="watch?v="]').evaluateAll(links=>links.map(a=>new URL(a.href).searchParams.get('v')));
    assert.deepEqual(videoIds,['shs0KM3wKv8','KyUTuwz_b7Q','fwkDJWRqs54','zeMa9sg-VJM','BoZbu1cR0no','H5e9V5x92vI','7eLDTtbzX4M']);
    await page.getByText('Search uses the same path as insert. Stop when you find the key (FOUND) or hit an empty box (NOT FOUND).',{exact:true}).waitFor();
    await page.evaluate(()=>cs315Lab.home());
    await page.getByRole('button',{name:'Hash table practice',exact:true}).click();
    const hashPractice=page.locator('#view');
    const checkHash=hashPractice.getByRole('button',{name:'Check',exact:true});
    await checkHash.click();
    assert.match(await hashPractice.innerText(),/Key 2 slot: enter a number from 0 to 9/);
    assert.equal(await hashPractice.getByRole('button',{name:'Walk me through it'}).count(),0);
    await hashPractice.getByRole('textbox',{name:'Key 2 slot',exact:true}).fill('2');
    const key12=hashPractice.getByRole('textbox',{name:'Key 12 slot',exact:true});
    await key12.fill('8');
    await key12.press('Enter');
    assert.match(await hashPractice.innerText(),/1 of 1 all correct this visit/);
    await hashPractice.getByRole('button',{name:'Walk me through it'}).click();
    const walk=hashPractice.getByRole('region',{name:'Question walkthrough'});
    const nextStep=walk.getByRole('button',{name:'Next',exact:true});
    const notes=[];
    while(true){
      notes.push(await walk.locator('.stepbox').innerText());
      if(await nextStep.isDisabled())break;
      await nextStep.click();
    }
    assert.match(notes[0],/Start with the table/);
    assert.equal(notes.filter(note=>note.includes('triggers H2')).length,1);
    assert.ok(notes.some(note=>note.includes('Move 6 slots per retry')));
    assert.match(notes.at(-1),/Key 2 slot: 2.*Key 12 slot: 8/);
    assert(await checkHash.isDisabled());
    await hashPractice.getByRole('button',{name:'New problem'}).click();
    assert(await checkHash.isEnabled());
    for(const mode of ['Linear probing','Quadratic probing','Chaining','Deletion and search','Mixed']){
      const control=hashPractice.getByRole('button',{name:mode,exact:true});
      await control.click();
      assert.equal(await control.getAttribute('aria-pressed'),'true');
      assert(await hashPractice.getByRole('textbox').count()>=2);
      assert.equal(await hashPractice.getByRole('button',{name:'Walk me through it'}).count(),0);
    }
    await hashPractice.getByRole('button',{name:'Back to practice'}).click();
    await page.getByRole('button',{name:'Mixed five questions',exact:true}).click();
    const mixed=await page.evaluate(()=>S.cs315Lab.session.ids.join(','));
    await page.getByRole('button',{name:'Back to practice',exact:true}).click();
    await page.getByRole('button',{name:'Hash table questions',exact:true}).click();
    await page.getByRole('heading',{name:'Size 7, key 25. What is the home slot?'}).waitFor();
    assert.match(await page.locator('#view pre.code').innerText(),/key % size/);
    await page.getByText('Show hint',{exact:true}).click();
    await page.getByText('Write 25 as a multiple of 7 plus a remainder.',{exact:true}).waitFor();
    const seen=await page.evaluate(()=>{
      const session=S.cs315Lab.hashSession,questions=[];
      const click=label=>[...view.querySelectorAll('button')].find(b=>b.textContent===label).click();
      for(const id of session.ids){
        const heading=view.querySelector('h2').textContent;
        const hint=view.querySelector('details summary').textContent;
        view.querySelectorAll('.card > button')[session.options[id].indexOf(0)+1].click();
        questions.push([heading,hint,view.querySelector('p.answer-correct').textContent]);
        click(session.index===session.ids.length-1?'See results':'Next question');
      }
      return questions;
    });
    assert.equal(seen.length,28);
    assert(seen.every(([,hint,feedback])=>hint==='Show hint'&&feedback.startsWith('Correct. ')));
    assert.match(seen[14][0],/load factor/);
    assert.match(seen[15][0],/key \* 2/);
    assert(seen.some(([prompt])=>prompt.includes('perfect for this set')));
    assert.match(seen.at(-1)[0],/lookup cost/);
    assert.equal(await page.evaluate(()=>S.cs315Lab.session.ids.join(',')),mixed,'The ordered round keeps the other quiz intact');
    await page.getByRole('button',{name:'Back to practice',exact:true}).click();
    await page.getByRole('button',{name:'Draw it',exact:true}).click();
    const draw=page.locator('.cs315-draw'),fields=draw.locator('input[inputmode="numeric"]');
    const check=draw.getByRole('button',{name:'Check',exact:true});
    assert.equal(await fields.count(),10);
    await draw.getByRole('button',{name:'23',exact:true}).click();
    await fields.nth(3).click();
    assert.equal(await fields.nth(3).inputValue(),'23');
    await check.click();
    assert.equal(await fields.nth(3).getAttribute('aria-invalid'),'false');
    assert.equal(await fields.nth(4).getAttribute('aria-invalid'),'true');
    for(const [index,key] of [[4,'43'],[5,'13'],[6,'33']])await fields.nth(index).fill(key);
    await check.click();
    assert.match(await draw.locator('p.answer-correct').innerText(),/10 \/ 10/);
    assert.match(await draw.locator('ol').innerText(),/slot 3 held 23 → slot 4 was empty, place 43/);
    await page.evaluate(()=>{window.print=()=>{window.printRequested=true;};});
    await draw.getByRole('button',{name:'Print worksheet'}).click();
    assert(await page.evaluate(()=>window.printRequested));
    await page.emulateMedia({media:'print'});
    const worksheet=page.locator('.cs315-worksheet');
    assert(await worksheet.isVisible());
    assert(!(await draw.isVisible()));
    assert.equal(await worksheet.locator('.cs315-worksheet-box').count(),10);
    assert(!/Worked answer|slot 3 held/.test(await worksheet.innerText()));
    await page.emulateMedia({media:'screen'});
    const select=draw.getByRole('combobox',{name:'Exercise',exact:true});
    for(const [name,expected] of [
      ['Hash tables: Quadratic probing',[[0,'13'],[3,'20'],[6,'6']]],
      ['Hash tables: Double hashing',[[1,'13'],[3,'48'],[4,'20'],[6,'6']]],
      ['Linked lists: Insert a node',[[0,'12'],[1,'21'],[2,'30']]],
      ['Linked lists: Delete a node',[[0,'12'],[1,'30']]],
      ['Hash tables: Linear probing with key * 2',[[2,'1'],[3,'11'],[4,'21']]],
      ['Hash tables: Quadratic probing with key * 3',[[2,'31'],[3,'1'],[4,'11'],[7,'21']]],
      ['Hash tables: Double hashing with key * 3 step',[[1,'31'],[2,'1'],[5,'11'],[8,'21']]],
      ['Hash tables: Double hashing with a repeating path',[[0,'12'],[2,'32'],[4,'2'],[6,'22'],[8,'42']]]
    ]){
      await select.selectOption({label:name});
      for(const [index,key] of expected)await fields.nth(index).fill(key);
      await check.click();
      assert.equal(await draw.locator('input[aria-invalid="true"]').count(),0,name);
      assert(await draw.locator('p.answer-correct').isVisible(),name);
    }
    assert.match(await draw.locator('ol li').last().innerText(),/52.*slot 4 repeats.*no reachable empty slot/);
    await page.emulateMedia({media:'print'});
    assert.match(await worksheet.innerText(),/H2\(key\) = \(key \* 3\) % 10/);
    assert.equal(await worksheet.locator('.cs315-worksheet-box').count(),10);
    assert(!/no reachable empty slot/.test(await worksheet.innerText()));
    await page.emulateMedia({media:'screen'});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }finally{await page.close()}
}





async function checkAvlPractice(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    await click('AVL rotation practice');
    await view.getByText('Question 1 / 13 · AVL trees',{exact:true}).waitFor();
    await view.getByText('Show hint',{exact:true}).click();
    await view.getByText('Count the number of levels a search can visit.',{exact:true}).waitFor();
    await view.getByRole('radio',{name:'O(log n)',exact:true}).check();
    await click('Check answer');
    await view.getByText('Correct.',{exact:true}).waitFor();
    await click('Next');
    await click('Back to practice');
    await page.reload();
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    await click('Resume AVL rotation practice');
    const answers=[
      ['Balance is -1, so this node is balanced',null],
      ['The first one with a subtree height difference greater than 1',null],
      ['Right at 50',50],['Left at 20',20],['Left at 20, then right at 50',50],['Right at 45, then left at 15',15],
      ['One right rotation at the unbalanced node',null],['Follow the left child without rotating',null]
    ];
    for(const [answer,root] of answers){
      if(root)await view.getByRole('img',{name:new RegExp('^Root '+root)}).waitFor();
      await view.getByRole('radio',{name:answer,exact:true}).check();
      await click('Check answer');
      await view.getByText('Correct.',{exact:true}).waitFor();
      await click('Next');
    }
    const multi=[
      ['Left 3, right 2','Left 2, right 2'],
      ['Left-Left','Right-Right'],
      ['For Left-Right, rotate left at the left child','For Right-Left, rotate right at the right child'],
      ['A search follows one path using BST comparisons','A rotation preserves the inorder order of the keys','The worst-case search cost is logarithmic']
    ];
    for(const [index,choices] of multi.entries()){
      for(const choice of choices)await view.getByRole('checkbox',{name:choice,exact:true}).check();
      await click('Check answer');
      await view.getByText(index===0?'Review again after the round.':'Correct.',{exact:true}).waitFor();
      await click(index===multi.length-1?'Finish':'Next');
    }
    await view.getByRole('heading',{name:'Score: 92 / 100'}).waitFor();
    await click('Review again');
    assert.equal(await view.locator('details').count(),1);
    await click('Retry missed questions');
    for(const choice of [...multi[0],'Left 0, right 0'])await view.getByRole('checkbox',{name:choice,exact:true}).check();
    await click('Finish');
    await view.getByRole('heading',{name:'Score: 100 / 100'}).waitFor();
    await click('Review again');
    await view.getByText('No questions to review.',{exact:true}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }finally{await page.close();}
}

async function checkStackQueueTracing(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    await click('Big O code reading');
    const earlier=await page.evaluate(()=>S.cs315Lab.bigoCodeSession.ids);
    await click('Back to practice');
    await click('Stack and queue tracing');
    await view.getByText('Question 1 / 13 · Stacks and queues',{exact:true}).waitFor();
    await click('Stack: 9. Queue: 7.');
    await click('Next question');
    assert.match(await view.locator('pre.code').innerText(),/printf.*pop/);
    await view.getByText('Show hint',{exact:true}).click();
    await view.getByText(/Cross out a popped value/).waitFor();
    await click('Back to practice');
    await page.reload();
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    await click('Resume stack and queue tracing');
    await view.getByText('Question 2 / 13 · Stacks and queues',{exact:true}).waitFor();
    const answers=['8 6 3','12 12 4','9 12 4','3, 6','if (top < 0)','6 2 8','31 31 46',
      'Slot 0; front value 70','42 17','Report full','30 20 40','9 2'];
    for(const [index,answer] of answers.entries()){
      assert(await view.locator('pre.code').isVisible());
      await click(answer);
      assert.match(await view.locator('p.answer-correct').innerText(),/^Correct\./);
      await click(index===answers.length-1?'See results':'Next question');
    }
    await view.getByRole('heading',{name:'13 / 13'}).waitFor();
    assert.equal(await view.locator('details pre.code').count(),12);
    assert.deepEqual(await page.evaluate(()=>S.cs315Lab.bigoCodeSession.ids),earlier);
    await click('Completed attempts');
    await view.getByRole('button',{name:/Stack and queue tracing.*13 \/ 13/}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }finally{await page.close();}
}

async function checkBigOCode(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    await click('Mixed five questions');
    const mixed=await page.evaluate(()=>S.cs315Lab.session.ids);
    await click('Back to practice');
    await click('Big O code reading');
    await view.getByText('Question 1 / 14 · Big O',{exact:true}).waitFor();
    assert.match(await view.locator('pre.code').innerText(),/int i = 6; i < 6/);
    await view.getByText('Show hint',{exact:true}).click();
    await view.getByText(/Write the first value of i/).waitFor();
    await click('0');
    await click('Next question');
    await click('Back to practice');
    await page.reload();
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    await click('Resume Big O code reading');
    const answers=['Θ(1)','1','Θ(1)','Θ(n)','1, 2, 4, 8, 16','Θ(log n)','20, 10, 5, 2','Θ(n)',
      'Θ(n)','10','Θ(n log n)','Θ(n)','Θ(1)'];
    for(const [index,label] of answers.entries()){
      assert(await view.locator('pre.code').isVisible(),'Every code trace renders as a code block');
      await click(label);
      assert.match(await view.locator('p.answer-correct').innerText(),/^Correct\./);
      await click(index===answers.length-1?'See results':'Next question');
    }
    await view.getByRole('heading',{name:'14 / 14'}).waitFor();
    assert.equal(await view.locator('details pre.code').count(),14);
    assert.deepEqual(await page.evaluate(()=>S.cs315Lab.session.ids),mixed);
    await click('Completed attempts');
    await view.getByRole('button',{name:/Big O code reading.*14 \/ 14/}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }finally{await page.close();}
}

async function checkCs315CheatSheet(browser,savePdf){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');learnHome();});
    const view=page.locator('#view');
    await view.getByRole('button',{name:'Printable cheat sheet',exact:true}).click();
    const preview=view.getByRole('region',{name:'Live print preview'});
    const print=view.getByRole('button',{name:'Print cheat sheet',exact:true});
    const choices=view.getByRole('group',{name:'Include on your sheet'});
    const extras=view.getByRole('group',{name:'Optional extras'});
    const required=['Big O growth order','Read loops by hand','Tree traversals','Hash formulas','Hash search and deletion',
      'AVL rotations','Stacks and queues','Linked list insert','Linked list delete','Linked list reverse'];
    for(const name of required){
      assert(await choices.getByRole('checkbox',{name,exact:true}).isChecked());
      assert(await preview.getByRole('heading',{name,exact:true}).isVisible());
    }
    assert.match(await preview.innerText(),/newNode->next = p->next/);
    await preview.getByRole('heading',{name:'Hash formulas',exact:true}).waitFor();
    const optional=['Factorial growth','Selection sort','Heap sort'];
    for(const name of optional)assert(!(await extras.getByRole('checkbox',{name,exact:true}).isChecked()));
    assert.doesNotMatch(await preview.innerText(),/selection sort|heap sort|O\(n!\)/i);
    const hash=choices.getByRole('checkbox',{name:'Hash formulas',exact:true});
    await hash.uncheck();
    assert.equal(await preview.getByRole('heading',{name:'Hash formulas',exact:true}).count(),0);
    await view.getByRole('button',{name:'Back',exact:true}).click();
    await view.getByRole('heading',{name:/Learning path/}).waitFor();
    await page.evaluate(()=>cs315Lab.home());
    await view.getByRole('button',{name:'Cheat sheet',exact:true}).click();
    assert(!(await hash.isChecked()));
    await hash.check();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.evaluate(()=>{window.printCalls=0;window.print=()=>window.printCalls++;});
    await print.click();
    assert.equal(await page.evaluate(()=>window.printCalls),1);

    async function verifyPrint(){
      await page.emulateMedia({media:'print'});
      assert(!(await print.isVisible()));
      assert(await preview.isVisible());
      assert(await preview.locator('.cs315-note-sheet').evaluate(sheet=>{
        return sheet.scrollHeight<=sheet.clientHeight+1&&sheet.scrollWidth<=sheet.clientWidth+1;
      }));
      const pdf=await page.pdf({preferCSSPageSize:true});
      const syntax=pdf.toString('latin1');
      assert.equal((syntax.match(/\/Type \/Page\b/g)||[]).length,1);
      assert.match(syntax,/\/MediaBox\s*\[0 0 720 576\]/);
      await page.emulateMedia({media:'screen'});
      return pdf;
    }
    const defaultPdf=await verifyPrint();
    if(savePdf)await savePdf(defaultPdf);
    for(const name of optional){
      await extras.getByRole('checkbox',{name,exact:true}).check();
      assert(await preview.getByRole('heading',{name,exact:true}).isVisible());
    }
    assert.match(await preview.innerText(),/O\(n!\)/);
    await verifyPrint();
    for(const box of await view.getByRole('checkbox').all())await box.uncheck();
    assert(await print.isDisabled());
    assert(await preview.getByText('Choose an item to start your sheet.').isVisible());
  }finally{await page.close();}
}

async function checkCs315Remaining(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    await click('Remaining topics');
    assert.match(await view.locator('pre.code').innerText(),/trace\(n - 1\)/);
    await click('Back to practice');
    await click('Resume remaining topics');
    const answers=['2 1 0 1 2','3','12 and 14','101','{2}','10',
      'In the parent as a separator and in the right leaf as a data key','7, 11, 15, 19'];
    for(const [index,answer] of answers.entries()){
      await view.getByRole('radio',{name:answer,exact:true}).check();
      await click('Check answer');
      assert.equal(await view.locator('.answer-correct').innerText(),'Correct.');
      await click(index===answers.length-1?'Finish':'Next');
    }
    await view.getByRole('heading',{name:'Score: 100 / 100'}).waitFor();
    await click('Back to practice');
    await click('Draw it');
    const draw=view.locator('.cs315-draw');
    const picker=draw.getByRole('combobox',{name:'Exercise',exact:true});
    const inputs=draw.locator('.cs315-draw-cell input');
    const worksheet=view.locator('.cs315-worksheet');
    const exercises=[
      ['Sorting: Bubble pass',[3,7,2,5,8],/Swap 8 with 2/],
      ['Sorting: Insertion step',[2,4,6,9,8],/Shift 9 right/],
      ['Sorting: Merge two runs',[1,2,7,7,10,12],/Take the left 7 first/],
      ['Sorting: Quick sort partition',[2,4,5,8,6],/Swap the pivot 5/],
      ['Linked lists: Insert at the front',[9,14,26],/Set HEAD to 9/],
      ['Linked lists: Insert at the back',[15,23,31],/Update tail/],
      ['Linked lists: Reverse a list',[28,12,5],/Move HEAD to 28/],
      ['Linked lists: Append in a circular list',[3,6,8,3],/last arrow goes from 8 back to 3/],
      ['Huffman: Build a tree',[18,7,11,3,4,5,6],/codes are A = 00/]
    ];
    for(const [label,values,worked] of exercises){
      await picker.selectOption({label});
      assert.equal(await inputs.count(),values.length);
      for(const [index,value] of values.entries())await inputs.nth(index).fill(String(index===0?99:value));
      await click('Check');
      assert.equal(await draw.locator('input[aria-invalid="true"]').count(),1);
      await inputs.first().fill(String(values[0]));
      await click('Check');
      const count=values.length;
      assert.equal(await draw.locator('p.answer-correct').innerText(),count+' / '+count+' boxes correct.');
      assert(await draw.getByText(worked).isVisible());
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.emulateMedia({media:'print'});
      assert.equal(await worksheet.locator('.cs315-worksheet-box').count(),count);
      assert.equal(await worksheet.getByText(worked).count(),0);
      const pdf=await page.pdf({format:'Letter'});
      assert.equal((pdf.toString('latin1').match(/\/Type \/Page\b/g)||[]).length,1);
      await page.emulateMedia({media:'screen'});
    }
    await page.evaluate(()=>{
      S.cs315Lab.assessments={paperExam:{mode:'paperExam',items:[{kind:'draw',id:31}],index:0,answers:{},checked:false,end:null}};
      cs315Lab.home();
    });
    await click('Resume exam');
    assert.equal(await draw.locator('.cs315-tree-answer input').count(),7);
    assert.equal(await view.getByText('Show hint').count(),0);
    for(const [index,value] of exercises.at(-1)[1].entries())await inputs.nth(index).fill(String(value));
    await click('Finish');
    await view.getByRole('heading',{name:'Score: 100 / 100'}).waitFor();
    await view.getByText(/Correct: Build a Huffman tree/).click();
    assert(await view.getByText(/codes are A = 00/).isVisible());
  }finally{await page.close();}
}

async function checkCs315ShortFacts(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    await click('Short facts');
    await view.getByText('Show hint',{exact:true}).click();
    assert(await view.getByText('Think of the keys as dividers between children.').isVisible());
    const answers=['5','Middle leaf: [24, 30, 35]','18','There is no confirmed expansion','1/4',
      'Expected O(log n), worst-case O(n)','Complete shape and every parent is at most each child',
      'Swap 16 with 4','The problem is in both P and NP','Yes. Set y to true.'];
    for(const answer of answers){
      await view.getByRole('radio',{name:answer,exact:true}).check();
      await click('Check answer');
      assert.equal(await view.locator('.answer-correct').innerText(),'Correct.');
      await click('Next');
    }
    const checks=view.getByRole('checkbox');
    assert.equal(await checks.count(),4);
    await checks.nth(0).check();
    await click('Back to practice');
    await click('Resume short facts');
    assert(await checks.nth(0).isChecked());
    await checks.nth(1).check();
    await click('Check answer');
    assert(await view.getByText('Review again after the round.').isVisible());
    await click('Next');
    for(const index of [0,2,3])await checks.nth(index).check();
    await click('Check answer');
    assert.equal(await view.locator('.answer-correct').innerText(),'Correct.');
    await click('Finish');
    await view.getByRole('heading',{name:'Score: 92 / 100'}).waitFor();
    assert(await view.getByText(/The halting problem is undecidable/).isVisible());
    await click('Review again');
    assert(await view.getByText(/Which decision problems are in NP/).isVisible());
    await click('Back to practice');
    await click('Draw it');
    const draw=view.locator('.cs315-draw');
    const select=draw.getByRole('combobox',{name:'Exercise',exact:true});
    const fields=draw.locator('.cs315-tree-answer input');
    const worksheet=view.locator('.cs315-worksheet');
    const exercises=[
      ['Heaps: Insert into a min-heap',['3','10','6','19','13','11','8'],/Swap 3 with the root/,/Root 6/],
      ['Heaps: Remove the minimum',['4','6','7','9','12','10',''],/Swap with 6/,/Root 2/]
    ];
    for(const [label,values,worked,root] of exercises){
      await select.selectOption({label});
      await draw.getByRole('img',{name:root}).waitFor();
      assert.equal(await fields.count(),7);
      for(const [index,value] of values.entries())await fields.nth(index).fill(index===0?'99':value);
      await click('Check');
      assert.equal(await draw.locator('input[aria-invalid="true"]').count(),1);
      await fields.nth(0).fill(values[0]);
      await click('Check');
      assert.match(await draw.locator('p.answer-correct').innerText(),/^7 \/ 7/);
      assert(await draw.getByText(worked).isVisible());
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.emulateMedia({media:'print'});
      assert.equal(await worksheet.getByRole('img',{name:root}).count(),1);
      assert.equal(await worksheet.locator('.cs315-worksheet-box').count(),7);
      assert.equal(await worksheet.getByText(worked).count(),0);
      const pdf=await page.pdf({format:'Letter'});
      assert.equal((pdf.toString('latin1').match(/\/Type \/Page\b/g)||[]).length,1);
      await page.emulateMedia({media:'screen'});
    }
    await page.evaluate(()=>{
      S.cs315Lab.assessments={paperExam:{mode:'paperExam',items:[{kind:'draw',id:22}],index:0,answers:{},checked:false,end:null}};
      cs315Lab.home();
    });
    await click('Resume exam');
    assert(await fields.nth(6).isVisible());
    assert.equal(await view.getByText('Show hint').count(),0);
    for(const [index,value] of exercises[1][1].entries())await fields.nth(index).fill(value);
    await click('Finish');
    await view.getByRole('heading',{name:'Score: 100 / 100'}).waitFor();
    await view.getByText(/Correct: Remove the minimum/).click();
    assert(await view.getByText(/Swap with 6/).isVisible());
  }finally{await page.close();}
}

async function checkCs315Graphs(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    await click('Graph questions');
    await click('R to Q');
    await click('Next question');
    await click('Back to practice');
    await click('Resume graph questions');
    await view.getByRole('heading',{name:/Can J reach G/}).waitFor();
    const answers=['No','BFS','3','8','B to D (4)','Skip P to R','Dijkstra','It returns 3 even though the shortest cost is 1'];
    for(const [index,answer] of answers.entries()){
      await click(answer);
      assert.match(await view.locator('p.answer-correct').innerText(),/^Correct\./);
      await click(index===answers.length-1?'See results':'Next question');
    }
    await view.getByRole('heading',{name:'9 / 9'}).waitFor();
    await click('Back to practice');
    await click('Draw it');
    const draw=view.locator('.cs315-draw');
    const picker=draw.getByRole('combobox',{name:'Exercise',exact:true});
    const worksheet=view.locator('.cs315-worksheet');
    const exercises=[
      ['Graphs: BFS order',['a','b','c','d','e'],/C next/],
      ['Graphs: DFS order',['A','B','D','C','E'],/Return to D/],
      ['Graphs: Dijkstra distances',['0','3','2','5','6'],/Improve D to 5/]
    ];
    for(const [label,values,step] of exercises){
      await picker.selectOption({label});
      const graph=draw.getByRole('img',{name:/Undirected graph/});
      await graph.waitFor();
      assert.equal(await graph.locator('circle').count(),5);
      assert.equal(await graph.locator('rect').count(),label.includes('Dijkstra')?6:0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      const fields=draw.locator('.cs315-draw-cell input');
      assert.equal(await fields.count(),5);
      for(const [index,value] of values.entries())await fields.nth(index).fill(index===3?'99':value);
      await click('Check');
      assert.equal(await draw.locator('input[aria-invalid="true"]').count(),1);
      await fields.nth(3).fill(values[3]);
      await click('Check');
      assert.match(await draw.locator('p.answer-correct').innerText(),/^5 \/ 5/);
      assert(await draw.getByText(step).isVisible());
      await page.emulateMedia({media:'print'});
      assert.equal(await worksheet.getByRole('img',{name:/Undirected graph/}).count(),1);
      assert.equal(await worksheet.locator('.cs315-worksheet-box').count(),5);
      assert.equal(await worksheet.getByText(step).count(),0);
      const pdf=await page.pdf({format:'Letter'});
      assert.equal((pdf.toString('latin1').match(/\/Type \/Page\b/g)||[]).length,1);
      await page.emulateMedia({media:'screen'});
    }
    await page.evaluate(()=>{
      S.cs315Lab.assessments={paperExam:{mode:'paperExam',items:[{kind:'draw',id:20}],index:0,answers:{},checked:false,end:null}};
      cs315Lab.home();
    });
    await click('Resume exam');
    await draw.getByRole('img',{name:/weight 6/}).waitFor();
    assert.equal(await draw.getByText(/infinity/).count(),0);
    for(const [index,value] of exercises.at(-1)[1].entries())await draw.locator('.cs315-draw-cell input').nth(index).fill(value);
    await click('Finish');
    await view.getByRole('heading',{name:'Score: 100 / 100'}).waitFor();
    await view.getByText(/Correct: Run Dijkstra/).click();
    assert(await view.getByText(/Improve D to 5/).isVisible());
  }finally{await page.close();}
}

async function checkCs315Trees(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    const view=page.locator('#view');
    const click=name=>view.getByRole('button',{name,exact:true}).click();
    await click('Tree questions');
    await view.getByRole('heading',{name:/Read this tree in inorder/}).waitFor();
    assert.match(await view.getByRole('img',{name:/Root 40/}).getAttribute('aria-label'),/40: left 20, right 60/);
    const seen=await page.evaluate(()=>{
      const s=S.cs315Lab.treeSession,questions=[];
      const click=label=>[...view.querySelectorAll('button')].find(button=>button.textContent===label).click();
      for(const id of s.ids){
        questions.push({prompt:view.querySelector('h2').textContent,diagram:!!view.querySelector('svg[role="img"]')});
        view.querySelectorAll('.card > button')[s.options[id].indexOf(0)+1].click();
        click(s.index===s.ids.length-1?'See results':'Next question');
      }
      return questions;
    });
    assert.equal(seen.length,9);
    assert(seen.every(({diagram})=>diagram));
    await view.getByRole('heading',{name:'9 / 9'}).waitFor();
    await click('Back to practice');
    await click('Draw it');
    const draw=view.locator('.cs315-draw'),select=draw.getByRole('combobox',{name:'Exercise',exact:true});
    const all=[
      ['Trees: Inorder',[10,20,30,40,50,60]],
      ['Trees: Preorder',[40,20,10,30,60,50]],
      ['Trees: Postorder',[10,30,20,50,60,40]],
      ['Trees: Valid BST check',[1,null]],
      ['Trees: Find the BST violation',[0,45]],
      ['Trees: BST insert',[40,20,60,10,30,50,70]],
      ['Trees: BST delete a leaf',[40,20,60,null,30,50,70]],
      ['Trees: BST delete with one child',[40,10,60,null,null,50,70]],
      ['Trees: BST delete with two children',[50,20,60,10,30,null,70]]
    ];
    async function fill(values){
      const inputs=draw.getByRole('textbox');
      assert.equal(await inputs.count(),values.length);
      for(const [i,value] of values.entries())if(value!==null)await inputs.nth(i).fill(String(value));
    }
    for(const [name,values] of all){
      await select.selectOption({label:name});
      await draw.getByRole('img',{name:/Root 40/}).waitFor();
      await fill(values);
      await draw.getByRole('button',{name:'Check',exact:true}).click();
      assert.equal(await draw.locator('input[aria-invalid="true"]').count(),0,name);
      assert.match(await draw.locator('p.answer-correct').innerText(),new RegExp(values.length+' / '+values.length));
      assert(await draw.getByRole('heading',{name:'Worked answer'}).isVisible());
    }
    const worksheet=view.locator('.cs315-worksheet');
    await page.emulateMedia({media:'print'});
    assert(await worksheet.isVisible());
    assert(!(await draw.isVisible()));
    assert.equal(await worksheet.locator('.cs315-tree-answer .cs315-worksheet-box').count(),7);
    assert(!(await page.locator('#nav').isVisible()));
    assert(await worksheet.locator('.cs315-tree-answer').evaluate(tree=>{
      const cells=[...tree.querySelectorAll('.cs315-worksheet-box')].map(box=>box.parentElement.getBoundingClientRect());
      return cells.every((cell,i)=>cells.slice(i+1).every(next=>
        cell.right<=next.left||next.right<=cell.left||cell.bottom<=next.top||next.bottom<=cell.top));
    }));
    assert.equal(await worksheet.getByRole('img',{name:/Root 40/}).count(),1);
    assert.equal(await worksheet.getByRole('heading',{name:'Worked answer'}).count(),0);
    const pdf=await page.pdf({format:'Letter'});
    assert.equal((pdf.toString('latin1').match(/\/Type \/Page\b/g)||[]).length,1);
    await page.emulateMedia({media:'screen'});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.evaluate(()=>{
      S.cs315Lab.assessments={paperExam:{mode:'paperExam',items:[{kind:'draw',id:17}],index:0,answers:{},checked:false,end:null}};
      cs315Lab.home();
    });
    await click('Resume exam');
    assert.equal(await draw.locator('.cs315-tree-answer input').count(),7);
    assert.equal(await draw.getByRole('heading',{name:'Worked answer'}).count(),0);
    await fill(all.at(-1)[1]);
    await click('Finish');
    await view.getByRole('heading',{name:'Score: 100 / 100'}).waitFor();
  }finally{await page.close();}
}

async function checkHashingLessons(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab&&window.studyUpgrades);
    await page.evaluate(()=>{enterCourse('cs315');learn('hash',0);});
    await page.getByRole('button',{name:'Double hashing',exact:true}).click();
    assert.match(await page.locator('.stepbox').innerText(),/P\(i, key\) = \(H\(key\) \+ i × H2\(key\)\) % 11/);
    await page.getByRole('button',{name:'Deletion & search',exact:true}).click();
    await page.getByRole('checkbox',{name:'Predict mode'}).check();
    const next=page.getByRole('button',{name:'Next →',exact:true});
    await next.click();
    await page.locator('.askbox').getByRole('button',{name:/DEL/}).click();
    assert.match(await page.locator('.askbox.answer-correct').innerText(),/predicted/);
    await next.click();
    await page.locator('.askbox').getByRole('button',{name:/\. 1$/}).click();
    assert.match(await page.locator('.stepbox').innerText(),/6 → 0 → 1/);
    await page.getByRole('button',{name:'Paper practice',exact:true}).click();
    for(const method of ['Linear probing','Quadratic probing','Double hashing','Separate chaining']){
      await next.click();
      await page.getByRole('heading',{name:method,exact:true,level:4}).waitFor();
      const answer=page.locator('.stepbox details');
      assert.equal(await answer.getAttribute('open'),null);
      await answer.locator('summary').click();
      assert.match(await answer.innerText(),/Final table|final chain/);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The answer fits a narrow screen');
    }
    const verified=await page.evaluate(()=>{
      const offset={linear:i=>i,quadratic:i=>i*i,double:(i,key)=>i*(5-key%5)};
      for(const [method,delta] of Object.entries(offset)){
        for(let trial=0;trial<100;trial++){
          const {deleted,home,keys,search,reuse}=hashExercise(method,false);
          for(const [target,trace,success] of [[keys[2],search,true],[keys[3],reuse,false]]){
            const goal=deleted[trace.at(-1)];
            if(deleted[home]!=='DEL'||trace[0]!==home||goal!==(success?target:null))return false;
            if(!trace.every((slot,i)=>slot===(target%7+delta(i,target))%7))return false;
            if(!trace.slice(0,-1).every(slot=>deleted[slot]!==null&&deleted[slot]!==target))return false;
          }
        }
      }
      return true;
    });
    assert(verified,'Generated deletion traces match independent probe arithmetic');
    const key13=await page.evaluate(()=>{
      const random=Math.random,rolls=[0.9,0.9];
      try{
        Math.random=()=>rolls.shift()??random();
        return genHashFunctions();
      }finally{Math.random=random;}
    });
    assert.match(key13.prompt,/Insert 13/);
    assert.equal(key13.answer,'Slot 5');
    assert.equal(new Set(key13.choices).size,4);
    await page.getByRole('button',{name:'Hash functions & cost',exact:true}).click();
    await page.getByRole('checkbox',{name:'Predict mode'}).uncheck();
    assert.match(await page.locator('.stepbox').innerText(),/both 1 and 11 start at slot 2/);
    await page.getByRole('button',{name:'Practice this',exact:false}).click();
    assert.match(await page.locator('#qc .prompt').innerText(),/Size 10.*key \*/);
  }finally{await page.close()}
}

async function checkFinalReview(browser){
  const page=await browser.newPage();
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315FinalReview&&window.cs315Lab&&window.studyUpgrades);
    await page.evaluate(()=>enterCourse('cs315'));
    for(const [id,title] of [['huffman','Huffman Encoding'],['astar','A* Shortest Path'],['bplus','B+ Trees'],['pvsnp','P vs. NP']]){
      await page.locator('[data-library-topic="'+id+'"]').getByText(title,{exact:true}).waitFor();
    }
    await page.locator('[data-library-topic="huffman"]').getByRole('button',{name:'Learn'}).click();
    await page.getByRole('heading',{name:'Build a Huffman tree from frequencies',level:3}).waitFor();
    await page.getByText(/Merge D and C first/).waitFor();
    await page.evaluate(()=>examSetup());
    assert.deepEqual(await page.evaluate(()=>['btree','huffman','astar','bplus','pvsnp'].map(id=>
      document.querySelector('#exT [data-id="'+id+'"]').classList.contains('sel'))),Array(5).fill(true));
    await page.getByRole('button',{name:/CPSC 315 exam practice/}).click();
    await page.waitForFunction(()=>window.choiceSearch);
    const practiceSearch=page.getByRole('searchbox',{name:'Search practice topics'});
    await practiceSearch.fill('not a study area');
    await page.getByText('No topics match your search.',{exact:true}).waitFor();
    await practiceSearch.fill('a star');
    await practiceSearch.press('ArrowDown');
    assert.equal(await page.evaluate(()=>document.activeElement.textContent),'A*');
    await page.keyboard.press('Enter');
    assert.equal(await page.getByRole('combobox',{name:'Focus on a topic'}).inputValue(),'A*');
    for(const width of [1100,390]){
      await page.setViewportSize({width,height:820});
      assert(await page.locator('.cs315-practice-actions').evaluate(row=>{
        const buttons=[...row.querySelectorAll('button')].map(button=>button.getBoundingClientRect());
        return buttons.slice(1).every((box,index)=>{
          const previous=buttons[index];
          return box.top>=previous.bottom+10||box.left>=previous.right+10;
        });
      }),'Exam practice buttons have room on wide and narrow screens');
    }
    await page.getByRole('button',{name:'Final Cram',exact:true}).click();
    assert(await page.evaluate(()=>{
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      return rect('.cs315-practice-topics').top-rect('.cs315-practice-actions').bottom>=16&&
        rect('.cs315-practice-progress').top-rect('.cs315-practice-topics').bottom>=16;
    }),'Cram actions, topic controls, and progress are spaced apart');
    assert(await page.locator('.cs315-practice-topics').evaluate(section=>{
      const picker=section.querySelector('select').getBoundingClientRect();
      const search=section.querySelector('input[type="search"]').getBoundingClientRect();
      return search.left>=picker.right+10||search.top>=picker.bottom+6;
    }),'Search has space from the topic dropdown');
    await page.getByRole('heading',{name:'CS 315 Final Cram'}).waitFor();
    const cramSearch=page.getByRole('searchbox',{name:'Search Final Cram topics'});
    await cramSearch.fill('huff');
    await cramSearch.press('Enter');
    assert.equal(await page.getByRole('combobox',{name:'Focus on one final topic'}).inputValue(),'Huffman');
    await page.getByRole('button',{name:'Start topic round'}).click();
    const prompt=await page.locator('#view h2').innerText();
    await page.getByRole('button',{name:/I don't know/}).click();
    await page.getByText(/^I don't know. Answer:/).waitFor();
    await page.reload();
    await page.waitForFunction(()=>window.cs315Lab);
    await page.evaluate(()=>enterCourse('cs315'));
    await page.getByRole('button',{name:/CPSC 315 exam practice/}).click();
    await page.getByRole('button',{name:'Final Cram',exact:true}).click();
    await page.getByRole('button',{name:'Resume Final Cram'}).click();
    assert.equal(await page.locator('#view h2').innerText(),prompt);
    await page.getByText(/^I don't know. Answer:/).waitFor();
    const embedded=await page.evaluate(()=>getPristine());
    assert(embedded.includes('function installCs315FinalReview'));
    assert(embedded.indexOf('function installCs315FinalReview')<embedded.indexOf('function installCs315ExamLab'));
  }finally{await page.close();}
}

async function checkTutorVideos(browser){
  const page=await browser.newPage();
  const original='Here are some video search terms you can use on YouTube:\n\n'+
    '- **Insertion sort visualizer** (an animation)\n- **Insertion sort in C programming** (code step by step)\n'+
    '- **Computerphile sorting algorithms** (a comparison)';
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.tutorVideoLinks&&window.progressTools&&window.studyUpgrades);
    await page.evaluate(reply=>{
      localStorage.setItem('studygoat-tutor-v1:cs315',JSON.stringify({turns:[
        {role:'user',content:'can you find vidoes to teach me how to do this'},
        {role:'assistant',content:reply}]}));
      enterCourse('cs315');tutor();
    },original);
    const video=page.getByRole('link',{name:'Insertion sort in 2 minutes',exact:true});
    assert.equal(await video.getAttribute('href'),'https://www.youtube.com/watch?v=JU767SDMDvA');
    assert.equal(await page.getByRole('link',{name:'Insertion Sort in C (CodeChef)',exact:true}).getAttribute('href'),
      'https://www.youtube.com/watch?v=QpmENH8tv2E');
    const search=page.getByRole('link',{name:'Search YouTube: Insertion sort in C programming',exact:true});
    assert.equal(new URL(await search.getAttribute('href')).searchParams.get('search_query'),'Insertion sort in C programming');
    assert.equal(await search.getAttribute('target'),'_blank');
    assert.equal(await search.getAttribute('rel'),'noopener noreferrer');
    assert.equal(await page.getByRole('link',{name:/Bubble sort/}).count(),0);
    await page.reload();
    await page.waitForFunction(()=>window.tutorVideoLinks&&window.progressTools);
    await page.evaluate(()=>tutor());
    await video.waitFor();
    await search.waitFor();
    assert.equal(await page.evaluate(()=>AI),null,'Saved video links do not require a connected tutor');

    await page.evaluate(()=>{
      AI=async()=>({text:'[Walkthrough](https://youtu.be/JU767SDMDvA?t=30)\n\n'+
        'Another clip is https://www.youtube.com/watch?v=DFG-XuyPYUQ.\n\n'+
        '[Fake host](https://www.youtube.com.example.org/watch?v=JU767SDMDvA) and [unsafe](javascript:alert(1)).'});
      tutor();
    });
    await page.locator('#tin2').fill('Can you recommend more insertion sort videos?');
    await page.getByRole('button',{name:'Send',exact:true}).click();
    const reply=page.locator('.tutor-reply').last();
    assert.equal(await reply.getByRole('link',{name:'Walkthrough',exact:true}).getAttribute('href'),
      'https://www.youtube.com/watch?v=JU767SDMDvA&t=30');
    assert.equal(await reply.getByRole('link').count(),2,'Only recognized YouTube URLs become links');
    assert.equal(await reply.getByRole('link',{name:'Fake host',exact:true}).count(),0);
    assert.equal(await reply.getByRole('link',{name:'unsafe',exact:true}).count(),0);
  }finally{await page.close();}
}

async function checkTutorWebsites(browser){
  const page=await browser.newPage();
  try{
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.tutorVideoLinks&&window.progressTools&&window.studyUpgrades);
    await page.evaluate(()=>{
      enterCourse('cpsc222');
      AI=async()=>({text:window.tutorFixture});
      tutor();
    });
    const ask=page.locator('#tin2');
    const reply=page.locator('.tutor-reply').last();
    async function send(question,answer){
      await page.evaluate(text=>{window.tutorFixture=text;},answer);
      await ask.fill(question);
      await page.getByRole('button',{name:'Send',exact:true}).click();
      await page.getByRole('button',{name:'Send',exact:true}).waitFor();
      await page.waitForFunction(()=>!TUT.ctl);
    }
    await send('Can you give me websites about finite state machines? No videos.',
      '[OpenDSA](https://opendsa-server.cs.vt.edu/) and https://docs.python.org/3/.\n\n'+
      '[Bad protocol](javascript:alert(1)), [Local](https://127.0.0.1/), [Video](https://youtu.be/JU767SDMDvA).');
    assert.equal(await reply.getByRole('link',{name:'OpenDSA'}).getAttribute('href'),'https://opendsa-server.cs.vt.edu/');
    assert.equal(await reply.getByRole('link').count(),2);
    assert.equal(await page.locator('.tutor-video-links').count(),0);
    await send('Can you find some websites about set operations?',
      'Try these website search terms:\n\n- **OpenDSA set operations examples**');
    const search=page.getByRole('link',{name:'Search the web: OpenDSA set operations examples'});
    assert.equal(new URL(await search.getAttribute('href')).searchParams.get('q'),'OpenDSA set operations examples');
    assert.equal(await page.getByRole('link',{name:/Search YouTube/}).count(),0);
    await send('Can you read this and explain a set intersection?',
      'A set intersection contains shared elements. https://docs.python.org/3/');
    assert.equal(await reply.getByRole('link').count(),0);
    await page.reload();
    await page.waitForFunction(()=>window.tutorVideoLinks&&window.progressTools);
    await page.evaluate(()=>tutor());
    await search.waitFor();

    await page.evaluate(()=>{
      enterCourse('cs315');
      AI=async()=>({text:window.tutorFixture});
      tutor();
    });
    await send('Can you recommend websites and videos for insertion sort?',
      '[Reference](https://cs50.harvard.edu/)');
    await page.getByRole('link',{name:'Reference',exact:true}).waitFor();
    await page.getByRole('link',{name:'Insertion sort in 2 minutes',exact:true}).waitFor();
  }finally{await page.close();}
}

async function checkCorrectFeedback(browser){
  const page=await browser.newPage();
  try{
    await page.addInitScript(()=>{
      window.chimeNotes=[];
      window.AudioContext=class {
        state='running';
        get currentTime(){return performance.now()/1000;}
        createOscillator(){return{frequency:{},connect(){},start(){chimeNotes.push(this.frequency.value);},stop(){}};}
        createGain(){return{gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
      };
    });
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab);
    const notes=()=>page.evaluate(()=>window.chimeNotes);
    const labAnswerIndex=()=>page.evaluate(()=>{
      const round=S.cs315Lab.session;
      return round.options[round.ids[round.index]].indexOf(0)+1;
    });
    await page.evaluate(()=>{enterCourse('cs315');cs315Lab.home();});
    await page.getByRole('button',{name:'Mixed five questions'}).click();
    await page.locator('#view .card > button').nth(await labAnswerIndex()).click();
    const correct=page.locator('#view p.answer-correct[role=status]');
    assert.match(await correct.innerText(),/^Correct\./);
    assert.equal(await correct.evaluate(node=>getComputedStyle(node).backgroundColor),'rgb(31, 107, 69)');
    assert.deepEqual(await notes(),[523.25,783.99]);
    await page.getByRole('button',{name:'Back to practice',exact:true}).click();
    await page.getByRole('button',{name:'Resume saved questions'}).click();
    await correct.waitFor();
    assert.equal((await notes()).length,2,'Resuming shows the box silently');
    await page.getByRole('button',{name:'Next question'}).click();
    await page.waitForFunction(()=>performance.now()/1000>=answerChimeUntil);
    await page.getByRole('button',{name:/I don\x27t know/}).click();
    assert.equal(await correct.count(),0);
    assert.deepEqual(await notes(),[523.25,783.99,440,349.23],'An explicit reveal plays the distinct review chime');
    await page.getByRole('button',{name:'Back to practice',exact:true}).click();
    await page.getByRole('button',{name:'Cumulative final review (25)'}).click();
    await page.locator('#view .card > button').nth(await labAnswerIndex()).click();
    await page.getByText(/^Answer recorded\./).waitFor();
    assert.equal(await correct.count(),0);
    assert.equal((await notes()).length,4,'A deferred exam answer never signals correctness');
    const waitForChime=()=>page.waitForFunction(()=>performance.now()/1000>=answerChimeUntil);
    for(const course of ['cpsc222','arizonadriving','faa107']){
      await waitForChime();
      const prior=(await notes()).length;
      await page.evaluate(id=>{enterCourse(id);setS('ans','mc');startQuiz(CT());},course);
      const choice=await page.evaluate(()=>cur.choices.indexOf(cur.answer));
      await page.locator('#qc .choices button').nth(choice).click();
      assert.match(await page.locator('#fb.answer-correct').innerText(),/^Correct!/);
      assert.equal((await notes()).length,prior+2,course+' gets the same correct-answer chime');
    }
    await waitForChime();
    const beforeLab=(await notes()).length;
    await page.evaluate(()=>chartLab());
    await page.locator('#chartChoice_0').selectOption('0');
    const checkChart=page.getByRole('button',{name:'Check chart answers'});
    await checkChart.click();
    assert.equal(await page.locator('#chartLabFeedback .answer-correct').count(),1);
    assert.equal((await notes()).length,beforeLab+2);
    await waitForChime();
    await checkChart.click();
    assert.equal((await notes()).length,beforeLab+2,'Checking the same lab answers is silent');
    await page.evaluate(()=>{enterCourse('security701');accessReviewLab();});
    await page.getByRole('button',{name:'Check access review',exact:true}).click();
    assert.equal(await page.locator('#accessReviewResult.answer-correct').count(),0);
    await page.evaluate(()=>{for(const id of ['0_2','1_3','2_1','3_0','3_1'])document.getElementById('access_'+id).checked=false;});
    await page.getByRole('button',{name:'Check access review',exact:true}).click();
    assert.match(await page.locator('#accessReviewResult.answer-correct').innerText(),/^16 of 16/);
    assert.equal((await notes()).length,beforeLab+4);
    await page.getByRole('button',{name:'Settings'}).click();
    await page.getByRole('checkbox',{name:'Chimes for correct answers and review'}).uncheck();
    await page.getByRole('button',{name:'Close settings'}).click();
    await page.reload();
    await page.waitForFunction(()=>window.studyUpgrades);
    await page.evaluate(()=>{enterCourse('cs315');setS('ans','mc');practice('bigo');});
    const choice=await page.evaluate(()=>cur.choices.indexOf(cur.answer));
    await page.locator('#qc .choices button').nth(choice).click();
    assert.match(await page.locator('#fb.answer-correct').innerText(),/^Correct!/);
    await page.locator('#nx').click();
    await page.locator('#unknownBtn').click();
    assert.deepEqual(await notes(),[],'Muting persists after reload for both the correct and review chimes');
  }finally{await page.close();}
}

async function checkStudyAudio(browser){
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

  await page.evaluate(()=>window.cs315Lab.home());
  await page.getByRole('button',{name:'Final Cram',exact:true}).click();
  await page.getByRole('button',{name:'Start focused round (12)'}).click();
  const cramPrompt=await page.locator('#view h2').textContent();
  const choices=await page.locator('#view .card > button').allTextContents();
  const options=choices.slice(1,choices.findIndex(text=>text.includes("I don't know")));
  const diagram=await page.locator('#view .cs315-tree-prompt svg').evaluateAll(nodes=>nodes[0]?.getAttribute('aria-label')||'');
  const spokenQuestion=[cramPrompt,diagram,...options.map((text,i)=>'Option '+(i+1)+': '+text)].filter(Boolean).join('. ');
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);
  assert.equal(await page.getByRole('button',{name:'Read explanation'}).count(),0);
  await page.getByRole('button',{name:'Read question'}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.current.text),spokenQuestion);
  await page.getByRole('button',{name:/I don't know/}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);
  const explanation=await page.locator('#view p[role="status"]').textContent();
  await page.getByRole('button',{name:'Read explanation'}).click();
  assert.equal(await page.evaluate(()=>{
    const chunks=[];
    while(speechSynthesis.current){
      chunks.push(speechSynthesis.current.text);
      speechSynthesis.finish();
    }
    return chunks.join(' ');
  }),explanation);
  await page.getByRole('button',{name:'Next question'}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);
  await page.evaluate(()=>{
    for(let i=1;i<12;i++){
      [...view.querySelectorAll('button')].find(b=>b.textContent.includes("I don't know")).click();
      [...view.querySelectorAll('button')].find(b=>['Next question','See results'].includes(b.textContent)).click();
    }
  });
  await page.getByRole('button',{name:'Read review'}).first().click();
  assert.match(await page.evaluate(()=>speechSynthesis.current.text),/Your answer: I don't know\. Correct:/);
  await page.evaluate(()=>window.cs315Lab.home());
  await page.getByRole('button',{name:'Cumulative final review (25)'}).click();
  await page.getByRole('button',{name:/I don't know/}).click();
  await page.getByRole('button',{name:'Read question'}).click();
  assert.doesNotMatch(await page.evaluate(()=>speechSynthesis.current.text),/Answer recorded|Correct:/);
  assert.equal(await page.getByRole('button',{name:'Read explanation'}).count(),0);
  await page.evaluate(()=>window.cs315Lab.home());
  await page.getByRole('button',{name:'Write C code'}).click();
  await page.getByRole('button',{name:'Read coding prompt'}).click();
  assert(await page.evaluate(()=>speechSynthesis.current.text.includes(view.querySelector('h3').textContent)));
  await page.getByRole('combobox',{name:'Coding exercise'}).selectOption({index:1});
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);

  await page.evaluate(()=>window.examBuilder.setup());
  await page.getByRole('checkbox',{name:'Multiple choice',exact:true}).uncheck();
  await page.getByRole('checkbox',{name:'Written / code tracing',exact:true}).uncheck();
  await page.getByRole('button',{name:'Start practice exam'}).click();
  await page.getByRole('button',{name:'Read question'}).click();
  assert.match(await page.evaluate(()=>speechSynthesis.current.text),/Option 1:.*Option 2:/);
  assert.doesNotMatch(await page.evaluate(()=>speechSynthesis.current.text),/Correct choice:|You selected:/);
  for(let i=0;i<5;i++)await page.getByRole('button',{name:/I don't know/}).click();
  await page.getByRole('button',{name:'Read review'}).first().click();
  assert.match(await page.evaluate(()=>speechSynthesis.current.text),/Your answer: I don't know\. Correct:/);

  await page.evaluate(()=>{enterCourse('technician');technicianPoolOpen();});
  await page.locator('#poolQuery').fill('T6C02');
  await page.locator('#poolStart').click();
  await page.getByRole('button',{name:'Read question'}).click();
  assert(await page.evaluate(()=>{
    const pool=window.STUDYGOAT_CATALOG.technicianPool;
    const q=pool.questions.find(q=>q.id==='T6C02');
    const text=speechSynthesis.current.text;
    return text.includes(pool.figures[q.figure].description.replace(/\s+/g,' '))&&text.includes('Option D: '+q.choices[3]);
  }));
  await page.locator('#poolUnknown').click();
  await page.getByRole('button',{name:'Read explanation'}).click();
  assert.match(await page.evaluate(()=>speechSynthesis.current.text),/Published NCVEC answer:/);
  await page.locator('#poolQuery').fill('T6C03');
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);
  await page.locator('#poolExam').click();
  await page.locator('#poolUnknown').click();
  assert.equal(await page.getByRole('button',{name:'Read explanation'}).count(),0);
  await page.getByRole('button',{name:'Submit practice exam now'}).click();
  await page.locator('#poolQuestion > .card > details > summary').first().click();
  await page.getByRole('button',{name:'Read review'}).first().click();
  const spokenReview=await page.evaluate(()=>{
    const chunks=[];
    while(speechSynthesis.current){
      chunks.push(speechSynthesis.current.text);
      speechSynthesis.finish();
    }
    return chunks.join(' ');
  });
  assert.match(spokenReview,/Published answer:/);

  await page.evaluate(()=>{enterCourse('cs315');window.studyUpgrades.startRecall(['sort']);});
  assert.equal(await page.getByRole('button',{name:'Read answer'}).count(),0);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await page.getByRole('button',{name:'Read answer'}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.current.text),await page.locator('.study-recall-answer').textContent());
  await page.getByRole('button',{name:'I remembered it'}).click();
  assert.equal(await page.evaluate(()=>speechSynthesis.speaking),false);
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
    await checkCorrectFeedback(browser);
    await checkStudyAudio(browser);
    await checkTutorVideos(browser);
    await checkTutorWebsites(browser);
    await checkCourseTransfer(browser);
    await checkQuizResume(browser);
    await checkPracticeTestResume(browser);
    await checkReminderShortcuts(browser);
    await checkLibrary(browser);
    await checkSearch(browser);
    await checkFinalReview(browser);
    await checkHashingLessons(browser);
    await checkDrawIt(browser);
    await checkCs315Assessment(browser);
    await checkCs315Trees(browser);
    await checkCs315Graphs(browser);
    await checkCs315ShortFacts(browser);
    await checkCs315Remaining(browser);
    await checkCs315CheatSheet(browser);
    await checkBigOCode(browser);
    await checkStackQueueTracing(browser);
    await checkAvlPractice(browser);
    console.log('Browser: progress restore, breaks, SVG, CISE 320 course and exam grading passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
