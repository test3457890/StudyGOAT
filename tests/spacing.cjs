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
  ['Driving directory','drivingDirectory()'],
  ['CS 315 topics',"enterCourse('cs315')"],
  ['Videos and code','resources()'],
  ['Learning path','learnHome()'],
  ['Lesson',"learn('sort',0)"],
  ['Practice question',"practice('sort')"],
  ['Practice feedback',"answerUnknown()"],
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
  ['Exam builder setup','examBuilder.setup()'],
  ['Exam builder question',"[...view.querySelectorAll('button')].find(b=>b.textContent==='Start practice exam').click()"],
  ['Breaks and reminders','studyWellness.open()'],
  ['Security+ course',"enterCourse('security701')"],
  ['Security+ study path','studyRoute()'],
  ['FAA chart lab',"enterCourse('faa107');chartLab()"],
  ['FAA knowledge inventory','faaAcsOpen()'],
  ['Technician pool',"enterCourse('technician');technicianPoolOpen()"],
  ['Driving course',"enterCourse('arizonadriving')"],
  ['Settings dialog','settings()'],
  ['Course organizer',"libraryTools.open('classes')"],
  ['Course transfer','courseTransfer.open()'],
  ['Course transfer search results',"document.querySelector('.transfer-dialog .choice-search-inline input').value='faa';document.querySelector('.transfer-dialog .choice-search-inline input').dispatchEvent(new Event('input'))"]
];

async function scan(page){
  return page.evaluate(()=>{
    const modal=[...document.querySelectorAll('dialog[open]')].at(-1);
    const roots=modal?[modal]:[document.querySelector('#nav'),document.querySelector('#view')];
    const issues=[];
    let count=0;
    const rendered=el=>{
      if(!el)return false;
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
          const previous=button.previousElementSibling;
          if(previous?.matches('button,select,.choice-search-field,label:has(> select)'))check(previous,button,8);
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
    for(const width of [390,1100]){
      await page.setViewportSize({width,height:844});
      await page.goto(url);
      await page.waitForFunction(()=>window.choiceSearch&&window.courseTransfer&&window.libraryTools&&window.studyWellness&&window.cs315Lab&&window.progressTools);
      for(const [name,setup] of screens){
        // Start each screen with prior dialogs closed, except the nested dropdown search.
        if(name!=='Course transfer search results')await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close()));
        await page.evaluate(code=>{window.eval(code);},setup);
        if(name==='Main menu with saved lesson')await page.locator('.resume-lesson').waitFor();
        if(name==='Main menu with search results')await page.locator('#allCourseMatches button').first().waitFor();
        const result=await scan(page);
        checked+=result.count;
        if(result.issues.length)failures.push({width,screen:name,...result});
      }
    }
    assert(checked>=150,'Expected to measure the shared controls across the study flows');
    assert.deepEqual(failures,[],'Cramped controls on wide and narrow screens');
    console.log('Spacing: '+screens.length+' screens at two widths, '+checked+' spacing measurements passed');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
