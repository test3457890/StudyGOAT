const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  try{
    const page=await browser.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      window.spoken=[];
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
      Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){spoken.push(u.text);}}});
    });
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.examBuilder&&window.studyUpgrades&&window.studySuite&&window.cs315Lab);
    await page.evaluate(()=>enterCourse('cs315'));

    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>practice('sort',genPart));
    assert.equal(await page.getByRole('button',{name:'Walk me through it'}).count(),0);
    await page.locator('#unknownBtn').click();
    assert.match(await page.locator('#fb').innerText(),/I don't know.*answer is/i);
    assert.ok(await page.evaluate(()=>S.missed.length>0));
    assert.ok(await page.evaluate(()=>flashReviewDeck(['sort']).some(c=>c.missed)));
    const trigger=page.getByRole('button',{name:'Walk me through it'});
    await trigger.click();
    const walkthrough=page.getByRole('region',{name:'Question walkthrough'});
    const next=walkthrough.getByRole('button',{name:'Next',exact:true});
    const back=walkthrough.getByRole('button',{name:'Back',exact:true});
    assert.match(await walkthrough.innerText(),/Step 1 of/);
    assert.doesNotMatch(await walkthrough.locator('.stepbox').innerText(),/Answer:/);
    assert.ok(await back.isDisabled());
    assert.ok((await next.boundingBox()).height>=44);
    assert.match(await walkthrough.evaluate(el=>getComputedStyle(el).animationName),/^none$/);
    await page.keyboard.press('ArrowRight');
    assert.match(await walkthrough.innerText(),/Step 2 of/);
    await page.keyboard.press('ArrowLeft');
    assert.match(await walkthrough.innerText(),/Step 1 of/);
    while(await next.isEnabled())await next.click();
    assert.equal(await walkthrough.locator('.stepbox').innerText(),
      'Answer: '+await page.evaluate(()=>cur.answer)+' · A partition takes O(n).');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await walkthrough.getByRole('button',{name:'Try it yourself'}).click();
    assert.equal(await page.getByRole('button',{name:'Walk me through it'}).count(),0);
    const selected=await page.evaluate(()=>{cur._typed=false;return cur.choices.findIndex(c=>c!==cur.answer);});
    await page.evaluate(i=>answer(i),selected);
    assert.ok(await page.getByRole('button',{name:'Walk me through it'}).isVisible());
    await page.evaluate(()=>{
      const base=genQ;
      genQ=id=>id==='sort'?Object.assign(genPart(),{topic:id,_typed:true}):base(id);
      startQuiz(['sort'],null,true);
    });
    await page.locator('#unknownBtn').click();
    await page.locator('#nx').click();
    const draftPrompt=await page.locator('#quizPrompt').innerText();
    await page.locator('#tin').fill('7, 3, ');
    assert.ok(await page.locator('#nx').isHidden());
    await page.locator('#prevQ').click();
    assert.match(await page.locator('#fb').innerText(),/I don't know/);
    await page.reload();
    await page.waitForFunction(()=>window.studyUpgrades);
    await page.evaluate(()=>{enterCourse('cs315');startQuiz(['sort']);});
    assert.ok(await page.getByRole('button',{name:'Walk me through it'}).isVisible());
    await page.locator('#nx').click();
    assert.equal(await page.locator('#quizPrompt').innerText(),draftPrompt);
    assert.equal(await page.locator('#tin').inputValue(),'7, 3, ');
    assert.ok(await page.locator('#nx').isHidden());
    assert.equal(await page.evaluate(()=>quiz.res.length),1);

    await page.evaluate(()=>startFlash(['sort']));
    const flashId=await page.evaluate(()=>FC.deck[FC.i].id);
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.ok(await page.locator('.fc.flipped').isVisible());
    assert.ok(await page.evaluate(id=>!!S.reviewCards[id],flashId));
    await page.getByRole('button',{name:'Next card'}).click();
    assert.equal(await page.getByRole('button',{name:'Next card'}).count(),0);
    await page.getByRole('button',{name:'Previous card'}).click();
    assert.equal(await page.evaluate(()=>FC.deck[FC.i].id),flashId);
    await page.getByRole('button',{name:'Next card'}).click();
    assert.equal(await page.evaluate(()=>FC.learn.length),1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.setViewportSize({width:1280,height:800});

    await page.evaluate(()=>startBlitz(['sort']));
    await page.locator('#bzPauseBtn').click();
    const paused=await page.evaluate(()=>BZ.left);
    await page.waitForTimeout(350);
    assert.equal(await page.evaluate(()=>BZ.left),paused);
    assert.equal(await page.locator('#bzPlay').isVisible(),false);
    await page.locator('#bzPauseBtn').click();
    await page.locator('#bzUnknown').click();
    assert.equal(await page.evaluate(()=>BZ.res[0].pick),"I don't know");
    assert.match(await page.locator('#bzFb').innerText(),/Answer:/);
    await page.getByRole('button',{name:/Next question/}).click();
    const blitzPrompt=await page.locator('#bzPlay .prompt').innerText();
    await page.getByRole('button',{name:'Review previous questions'}).click();
    const blitzReview=page.getByRole('dialog',{name:'Previous questions'});
    assert.ok(await blitzReview.getByRole('button',{name:'Read explanation'}).isVisible());
    assert.equal(await page.evaluate(()=>BZ.paused),true);
    await blitzReview.getByRole('button',{name:'Return to current question'}).click();
    assert.equal(await page.locator('#bzPlay .prompt').innerText(),blitzPrompt);
    assert.equal(await page.evaluate(()=>BZ.res.length),1);

    await page.evaluate(()=>startMatch(['sort','avl','sets']));
    await page.locator('#mtUnknown').click();
    assert.match(await page.locator('#mtFeedback').innerText(),/means/);
    await page.getByRole('button',{name:'Continue'}).click();
    assert.equal(await page.evaluate(()=>MT.done),1);

    await page.evaluate(()=>startLightning(['sort','avl','sets']));
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.ok(await page.evaluate(()=>LT.unknownAt>0));
    assert.match(await page.locator('#ltFeedback').innerText(),/means/);
    await page.getByRole('button',{name:'Continue'}).click();
    await page.getByRole('button',{name:'Review previous questions'}).click();
    const lightningReview=page.getByRole('dialog',{name:'Previous questions'});
    assert.match(await lightningReview.innerText(),/Answer: (Match|No match)/);
    await lightningReview.getByRole('button',{name:'Return to current question'}).click();
    assert.equal(await page.evaluate(()=>LT.history.length),1);

    await page.evaluate(()=>{examSetup();document.querySelectorAll('#exTy .chip').forEach(c=>c.classList.toggle('sel',c.dataset.k==='mc'));document.getElementById('exN').value='10';document.getElementById('exM').value='0';startExam();});
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.equal(await page.evaluate(()=>EX.ans[0]),'__unknown__');
    assert.ok(await page.evaluate(()=>!!EX.unknown[0]));
    await page.getByRole('button',{name:'Read explanation'}).click();
    assert.match(await page.evaluate(()=>spoken.join(' ')),/Correct answer:/);
    await page.evaluate(()=>exSet(0));
    assert.equal(await page.evaluate(()=>EX.ans[0]),'__unknown__');
    await page.evaluate(()=>exSubmit(false));
    assert.match(await page.locator('#view').innerText(),/Your answer:\s*I don't know/);

    await page.evaluate(()=>window.examBuilder.setup());
    await page.getByRole('button',{name:'Start practice exam'}).click();
    for(let i=0;i<5;i++)await page.getByRole('button',{name:/I don't know/}).click();
    assert.ok(await page.evaluate(()=>Object.keys(S.studyReview||{}).some(id=>id.includes('blueprint'))));
    assert.match(await page.locator('#view').innerText(),/Your answer: I don't know/);

    await page.setViewportSize({width:390,height:844});
    await page.evaluate(()=>window.cs315Lab.home());
    await page.getByRole('button',{name:'Mixed five questions'}).click();
    await page.evaluate(()=>{
      const session=S.cs315Lab.session;
      session.ids=[243,244];
      session.options={243:[0,1,2,3],244:[0,1,2,3]};
      cs315Lab.home();
    });
    await page.getByRole('button',{name:'Resume saved questions'}).click();
    assert.match(await page.locator('#view h2').innerText(),/Delete root 40/);
    assert.ok(await page.getByRole('button',{name:'Next question'}).isDisabled());
    assert.ok(await page.getByRole('button',{name:'Previous question'}).isDisabled());
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.equal(await page.evaluate(()=>S.cs315Lab.session.selected[243]),-1);
    await page.getByRole('button',{name:'Read explanation'}).click();
    assert.match(await page.evaluate(()=>spoken.join(' ')),/smallest key in the right subtree/);
    await page.getByRole('button',{name:'Walk me through it'}).click();
    const bst=page.getByRole('region',{name:'Question walkthrough'});
    const stepNext=bst.getByRole('button',{name:'Next',exact:true});
    await bst.getByRole('button',{name:'Read this step'}).click();
    assert.match(await page.evaluate(()=>spoken.at(-1)),/inorder successor/);
    while(await stepNext.isEnabled())await stepNext.click();
    assert.equal(await bst.locator('.stepbox').innerText(),'Answer: 50');
    assert.ok(await bst.getByRole('img').isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.getByRole('button',{name:'Next question'}).click();
    assert.ok(await page.getByRole('button',{name:'See results'}).isDisabled());
    await page.getByRole('button',{name:'Previous question'}).click();
    assert.match(await page.locator('#view h2').innerText(),/Delete root 40/);
    assert.equal(await page.evaluate(()=>S.cs315Lab.answers[243].attempts),1);
    await page.setViewportSize({width:1280,height:800});

    await page.evaluate(()=>window.studyUpgrades.startRecall(['sort']));
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.ok(await page.locator('.study-recall-answer').isVisible());
    await page.getByRole('button',{name:'Next card'}).click();

    await page.evaluate(()=>window.studySuite.startTraversal('tree'));
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.match(await page.locator('.suite-feedback').innerText(),/Answer:/);
    await page.evaluate(()=>window.studySuite.startSorting());
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.match(await page.locator('.suite-feedback').innerText(),/Next:/);
    await page.evaluate(()=>window.studySuite.startPlaylist(['sort']));
    await page.getByRole('button',{name:/I don't know/}).click();
    assert.ok(await page.locator('.suite-feedback').isVisible());

    await page.evaluate(()=>{enterCourse('technician');technicianPoolOpen();technicianPoolStart();});
    await page.locator('#poolUnknown').click();
    assert.match(await page.locator('#poolFeedback').innerText(),/Published NCVEC answer/);
    assert.ok(await page.evaluate(()=>Object.values(S.technicianPool.answers).some(q=>q.choice===null&&q.correct===false)));
    await page.evaluate(()=>technicianPoolOpen());
    await page.locator('#poolExam').click();
    await page.locator('#poolUnknown').click();
    assert.match(await page.locator('#poolFeedback').innerText(),/answer key will appear after submission/i);
    await page.evaluate(()=>technicianPoolExamFinish());
    await page.locator('#poolQuestion details').first().locator(':scope > summary').click();
    assert.match(await page.locator('#poolQuestion details').first().innerText(),/Your answer: I don't know/);

    await page.evaluate(()=>{enterCourse('security701');securityLab(window.STUDYGOAT_CATALOG.securityLabs[0].id);});
    await page.locator('#labChoice_0').locator('xpath=..').getByRole('button',{name:/I don't know/}).click();
    assert.match(await page.locator('#labChoice_0').locator('xpath=..').innerText(),/Answer:/);
    await page.evaluate(()=>checkSecurityLab(window.STUDYGOAT_CATALOG.securityLabs[0].id));
    assert.match(await page.locator('#securityLabFeedback').innerText(),/I don't know/);
    await page.evaluate(()=>accessReviewLab());
    await page.getByRole('button',{name:/I don't know.*correct access/}).click();
    assert.match(await page.locator('#accessReviewFeedback').innerText(),/Former contractor: inactive/);
    await page.evaluate(()=>{enterCourse('faa107');chartLab();});
    await page.locator('#chartChoice_0 + button').click();
    await page.evaluate(()=>checkChartLab());
    assert.match(await page.locator('#chartLabFeedback').innerText(),/I don't know/);

    assert.deepEqual(errors,[]);
    console.log('PASS: unknown controls, pause, answer reveal, scoring, saved review, and separate exam flows');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
