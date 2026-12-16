const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

const screens=[
  ['Main menu','menu()'],
  ['Main menu with saved lesson',"enterCourse('cs315');learn('bigo',0);menu()"],
  ['Main menu with search results',"document.getElementById('allCourseSearch').value='CS 315';document.getElementById('allCourseSearch').dispatchEvent(new Event('input',{bubbles:true}))"],
  ['Class directory',"openCourseCategory('classes')"],
  ['Certification directory',"openCourseCategory('certifications')"],
  ['Government training directory',"openCourseCategory('government')"],
  ['Driving directory','drivingDirectory()'],
  ['CS 315 topics',"enterCourse('cs315')"],
  ['Videos and code','resources()'],
  ['Learning path','learnHome()'],
  ['Lesson',"learn('sort',0)"],
  ['Practice question',"practice('sort')"],
  ['Practice feedback',"answerUnknown()"],
  ['Mixed Quiz prompt',"const question=genPart();question.topic='sort';drawQuiz({order:Array.from({length:10},(_,i)=>i%2?'tree':'sort'),i:0,res:[],ids:['sort','tree'],pid:null,question})"],
  ['Mixed Quiz unknown feedback',"answerUnknown()"],
  ['Mixed Quiz open walkthrough',"view.querySelector('.walk-trigger').click()"],
  ['Mixed Quiz restored feedback',"document.getElementById('nx').click();quizBack()"],
  ['Practice Test setup','examSetup()'],
  ['Practice Test question','startExam()'],
  ['Quiz Prep','prepHome()'],
  ['Coding Teacher','tutor()'],
  ['Math Tutor',"enterCourse('cpsc222');tutor()"],
  ['Games and flashcards',"enterCourse('cs315');playHub()"],
  ['Traversal game',"studySuite.startTraversal('tree')"],
  ['Today dashboard','studySuite.dashboard()'],
  ['Feedback','studySuite.feedback()'],
  ['Test Review','testReview(true)'],
  ['Class builder','builder()'],
  ['CS 315 exam practice',"enterCourse('cs315');cs315Lab.home()"],
  ['CS 315 topic search results',"document.querySelector('.choice-search-inline input').value='tree';document.querySelector('.choice-search-inline input').dispatchEvent(new Event('input'))"],
  ['Final Cram',"view.querySelector('.cs315-practice-actions button').click()"],
  ['CS 315 mixed practice prompt',"cs315Lab.home();[...view.querySelectorAll('button')].find(b=>b.textContent==='Mixed five questions').click();Object.assign(S.cs315Lab.session,{ids:[243,244],options:{243:[0,1,2,3],244:[0,1,2,3]}});cs315Lab.home();[...view.querySelectorAll('button')].find(b=>b.textContent==='Resume saved questions').click()"],
  ['CS 315 mixed practice unknown feedback',"[...view.querySelectorAll('button')].find(b=>b.textContent.includes(\"I don't know\")).click()"],
  ['CS 315 mixed practice open walkthrough',"view.querySelector('.walk-trigger').click()"],
  ['CS 315 mixed practice closed walkthrough',"view.querySelector('[data-step=close]').click()"],
  ['CS 315 mixed practice next question',"[...view.querySelectorAll('button')].find(b=>b.textContent==='Next question').click()"],
  ['CS 315 mixed practice largest text feedback',"setS('readSize',34);[...view.querySelectorAll('button')].find(b=>b.textContent.includes(\"I don't know\")).click()"],
  ['CS 315 mixed practice largest text open walkthrough',"view.querySelector('.walk-trigger').click()"],
  ['Flashcards unknown feedback',"setS('readSize',null);startFlash(['sort']);fcUnknown()"],
  ['Match unknown feedback',"startMatch(['sort','avl','sets']);mtUnknown()"],
  ['Blitz unknown feedback',"startBlitz(['sort']);document.getElementById('bzUnknown').click()"],
  ['Exam builder setup','examBuilder.setup()'],
  ['Exam builder question',"[...view.querySelectorAll('button')].find(b=>b.textContent==='Start practice exam').click()"],
  ['Breaks and reminders','studyWellness.open()'],
  ['Security+ course',"enterCourse('security701')"],
  ['Security+ study path','studyRoute()'],
  ['FAA chart lab',"enterCourse('faa107');chartLab()"],
  ['FAA knowledge inventory','faaAcsOpen()'],
  ['Technician pool',"enterCourse('technician');technicianPoolOpen()"],
  ['Technician topics',"enterCourse('technician')"],
  ['Technician picture guide at largest text',"setS('readSize',34);view.querySelector('.radio-study button:nth-child(2)').click();view.querySelector('#radio-guide-step').value='1';view.querySelector('#radio-guide-step').dispatchEvent(new Event('change'));view.querySelector('.radio-formula summary').click()"],
  ['Technician drill at largest text',"view.querySelector('#radio-guide-drill button').click();view.querySelector('.choices button').click()"],
  ['Technician drill feedback at largest text',"view.querySelector('#poolCheck').click()"],
  ['Technician drill next question',"view.querySelector('#poolNext').click();setS('readSize',null)"],
  ['Technician Ham Cram actions at largest text',"setS('readSize',34);technicianVisuals.openCram('T7')"],
  ['Technician signal-flow picture guide at largest text',"view.querySelector('#cram-picture-guide').click()"],
  ['Technician schematic picture guide at largest text',"technicianVisuals.openCram('T6');view.querySelector('#cram-picture-guide').click();view.querySelector('#radio-guide-step').value='3';view.querySelector('#radio-guide-step').dispatchEvent(new Event('change'));view.querySelector('figure + details summary').click()"],
  ['Driving course',"setS('readSize',null);enterCourse('arizonadriving')"],
  ['Settings dialog','settings()'],
  ['Course organizer',"libraryTools.open('classes')"],
  ['Course transfer','courseTransfer.open()'],
  ['Course transfer search results',"document.querySelector('.transfer-dialog .choice-search-inline input').value='faa';document.querySelector('.transfer-dialog .choice-search-inline input').dispatchEvent(new Event('input'))"]
];

async function scan(page){
  return page.evaluate(()=>{
    const modal=[...document.querySelectorAll('dialog[open]')].at(-1);
    const roots=modal?[modal]:[document.querySelector('.app > header'),document.querySelector('#nav'),document.querySelector('#view')];
    const issues=[];
    let count=0;
    const rendered=el=>{
      if(!el || el.closest('[aria-hidden="true"]'))return false;
      for(let details=el.parentElement?.closest('details:not([open])');details;details=details.parentElement?.closest('details:not([open])')){
        if(!details.querySelector(':scope > summary')?.contains(el))return false;
      }
      const bounds=el.getBoundingClientRect();
      return bounds.width>1&&bounds.height>1&&getComputedStyle(el).visibility!=='hidden';
    };
    const describe=el=>(el.getAttribute('aria-label')||el.textContent||el.id||el.tagName).trim().replace(/\s+/g,' ').slice(0,50);
    function check(a,b,min){
      if(!rendered(a)||!rendered(b))return;
      const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
      const horizontalOverlap=Math.min(x.right,y.right)-Math.max(x.left,y.left);
      const verticalOverlap=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
      if(horizontalOverlap<=1&&verticalOverlap<=1)return; // Diagonally separated controls.
      const gap=verticalOverlap>1?-horizontalOverlap:-verticalOverlap;
      count++;
      if(gap<min-0.75)issues.push({
        pair:[describe(a),describe(b)],gap:Math.round(gap*10)/10,
        parent:a.parentElement.className||a.parentElement.id||a.parentElement.tagName
      });
    }
    const control='button,select,input,textarea,label,.choice-search-field,.chip,a.card';
    for(const root of roots.filter(Boolean)){
      for(const group of root.querySelectorAll('.row,.formrow,.nav-group-buttons,.choice-search-field,.wellness-row,.exam-builder-types,.suite-actions,.study-audio,.settings-head')){
        const children=[...group.children].filter(el=>el.matches(control)&&rendered(el));
        for(let i=1;i<children.length;i++)check(children[i-1],children[i],6);
      }
      if(root.id==='view'){
        const section='.card,.grid,.menu,.split,.split2,.quickrow,.prepbar';
        for(const panel of root.children){
          const previous=panel.previousElementSibling;
          if(panel.matches(section)&&previous?.matches(section))check(previous,panel,14);
        }
      }
      for(const group of root.querySelectorAll('.card,section,details,fieldset,.fb')){
        for(const button of group.querySelectorAll(':scope > button')){
          let previous=button.previousElementSibling;
          while(previous&&!rendered(previous))previous=previous.previousElementSibling;
          if(previous?.matches('button,select,.choice-search-field,label:has(> select)'))check(previous,button,8);
        }
      }
      // Detect button collisions even when neither control uses a shared row.
      const buttons=[...root.querySelectorAll('button')].filter(rendered)
        .map(button=>({button,bounds:button.getBoundingClientRect()}))
        .sort((a,b)=>a.bounds.top-b.bounds.top);
      for(const [i,{button,bounds}] of buttons.entries()){
        for(let j=i+1;j<buttons.length&&buttons[j].bounds.top<bounds.bottom-1;j++){
          const next=buttons[j];
          if(button.contains(next.button)||next.button.contains(button))continue;
          if(Math.min(bounds.right,next.bounds.right)-Math.max(bounds.left,next.bounds.left)>1){
            check(button,next.button,0);
          }
        }
      }
      for(const search of root.querySelectorAll('input[type="search"]')){
        if(!rendered(search))continue;
        const label=search.closest('label');
        const next=label?.nextElementSibling;
        check(search,next,10);
        if(search.id==='allCourseSearch'){
          const panel=search.closest('.card');
          check(search,panel.querySelector('.resume-lesson'),16);
          check(search,document.querySelector('#allCourseMatches button'),16);
        }
        if(root.matches('.choice-search'))check(search,root.querySelector('.choice-search-results button'),16);
        const inline=search.closest('.choice-search-inline');
        if(inline){
          check(search,inline.parentElement.querySelector('select'),10);
          check(search,inline.querySelector('.choice-search-results button'),16);
        }
      }
      for(const select of root.querySelectorAll('select')){
        if(!rendered(select)||select.disabled||select.multiple||select.size>1||select.options.length<10||
           select.closest('.mrow,[data-answer-choice]'))continue;
        const search=select.id==='drivingState'?document.getElementById('stateSearch'):
          select.closest('.choice-search-field')?.querySelector('.choice-search-inline input');
        if(!rendered(search))issues.push({finding:'Long dropdown without visible search',control:describe(select)});
      }
    }
    return {count,issues};
  });
}

(async()=>{
  const browser=await chromium.launch({headless:true,
    ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  try{
    const page=await browser.newPage();
    const url=pathToFileURL(path.resolve('StudyGOAT.html')).href;
    let checked=0;
    const failures=[];
    const widths=[320,390,768,1366];
    for(const width of widths){
      await page.setViewportSize({width,height:844});
      await page.goto(url);
      await page.waitForFunction(()=>window.choiceSearch&&window.courseTransfer&&window.libraryTools&&window.studyWellness&&window.cs315Lab&&window.progressTools);
      for(const [name,setup] of screens){
        // Start each screen with prior dialogs closed, except the nested dropdown search.
        if(name!=='Course transfer search results')await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close()));
        try {
          await page.evaluate(code=>{window.eval(code);},setup);
        } catch(error) {
          throw new Error(width+'px '+name+' setup failed',{cause:error});
        }
        if(name==='Main menu with saved lesson')await page.locator('.resume-lesson').waitFor();
        if(name==='Main menu with search results')await page.locator('#allCourseMatches button').first().waitFor();
        const result=await scan(page);
        checked+=result.count;
        if(result.issues.length)failures.push({width,screen:name,...result});
      }
    }
    assert(checked>=150,'Expected to measure the shared controls across the study flows');
    assert.equal(failures.length,0,'Cramped controls on wide and narrow screens:\n'+
      failures.map(({width,screen,issues})=>width+'px '+screen+' ('+issues.length+'): '+JSON.stringify(issues.slice(0,4))).join('\n'));
    console.log('Spacing: '+screens.length+' screen states at '+widths.length+' widths, '+checked+' spacing measurements passed');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
