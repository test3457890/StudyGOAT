/* Group course controls and guide first-time users through real actions. */
function installNavigationTour(){
  const style=document.createElement('style');
  style.textContent=`
    #nav.nav-organized{display:grid;gap:10px}
    .nav-group{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}
    .nav-group-label{color:var(--muted);font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;min-width:76px;padding-top:13px}
    .nav-group-buttons{display:flex;gap:8px;flex-wrap:wrap;flex:1;min-width:0}
    .tour-target{outline:2px solid var(--gold);outline-offset:4px}
    .tour-panel{padding:16px 18px;border:1px solid var(--gold);border-radius:14px;background:var(--panel);scroll-margin:12px}
    #view>.tour-panel{margin-bottom:16px}
    #view>.card:has(+.tour-panel+#courseCategories){display:none}
    .tour-panel h2{font-size:20px;margin:4px 0 6px}
    .tour-panel p{margin:0 0 10px}
    @media(max-width:600px){.nav-group{display:block}.nav-group-label{display:block;padding:0 0 6px}}`;
  document.head.appendChild(style);

  const groups=[['Navigate',[]],['Learn & create',[]],['Practice & review',[]],['Plan & tools',[]]];
  function classify(button){
    const label=button.getAttribute('aria-label')||button.textContent.trim();
    if(/Main menu|^.* Menu$|Topics|Take a tour|^(Classes|Certifications|Driving Tests)$/.test(label))return 0;
    if(/Learn|Videos|tutor|teacher|AI Builder|Play|Add docs|Upload & build/.test(label))return 1;
    if(/Quiz Prep|Mixed Quiz|Practice Test|Mistakes|Test Review|exam practice|Build exam/.test(label))return 2;
    return 3;
  }
  function mark(button){
    const label=button.getAttribute('aria-label')||button.textContent.trim();
    if(/Topics/.test(label))button.dataset.tour='topics';
    else if(/📘 Learn/.test(label))button.dataset.tour='learn';
    else if(/🎮 Play/.test(label))button.dataset.tour='play';
    else if(/Today/.test(label))button.dataset.tour='today';
    else if(label==='Settings')button.dataset.tour='settings';
  }
  function organize(){
    const global=screen==='menu'||screen==='builder'&&!BLD.cid||screen==='treview'&&TRV.global||screen==='driving';
    const allButtons=[...nav.children].filter(e=>e.tagName==='BUTTON');
    const buttons=allButtons.filter(button=>!global||/Main menu|Upload & build|Test Review|Settings|Breaks/.test(button.getAttribute('aria-label')||button.textContent));
    for(const button of allButtons)if(!buttons.includes(button))button.remove();
    if(!buttons.length)return;
    if(screen==='menu'){
      const tour=document.createElement('button');
      tour.type='button';
      tour.innerHTML=goatIconHTML()+' Take a tour';
      tour.onclick=startTour;
      buttons.push(tour);
    }
    nav.classList.add('nav-organized');
    for(const group of groups)group[1].length=0;
    for(const button of buttons){mark(button);groups[classify(button)][1].push(button)}
    for(const [label,items] of groups){if(!items.length)continue;
      const row=document.createElement('div');row.className='nav-group';row.setAttribute('role','group');row.setAttribute('aria-label',label);
      const heading=document.createElement('span');heading.className='nav-group-label';heading.textContent=label;row.appendChild(heading);
      const controls=document.createElement('div');controls.className='nav-group-buttons';controls.append(...items);row.appendChild(controls);nav.appendChild(row);
    }
  }
  const previousNav=drawNav;
  drawNav=function(){previousNav.apply(this,arguments);organize()};

  let panel=null, current=null, opener=null;
  const observer=new MutationObserver(showStep);

  function getStep(){
    const firstSection=[...view.children].find(element=>element!==panel);
    const categories=view.querySelector('#courseCategories');
    if(categories)return {
      index:0,anchor:categories,title:'Choose what to study',
      body:'Choose Classes, Certifications, Government training prep, or Driving Tests. Search by course name, acronym or state. The tour will follow your choice.'
    };
    if(view.querySelector('#categoryCourses'))return {
      index:1,anchor:firstSection,target:view.querySelector('#courseSearch'),title:'Find your course',
      body:'Search by name or course code, then open any course card.'
    };
    if(screen==='driving')return {
      index:1,anchor:firstSection,target:view.querySelector('#stateSearch'),title:'Find your driving course',
      body:'Search by state or district, then open its driving prep or the shared national course.'
    };
    if(screen==='home'){
      const learnButton=nav.querySelector('[data-tour="learn"]');
      if(learnButton&&CT().some(id=>LESSONS[id]?.length))return {
        index:2,anchor:learnButton.closest('.nav-group'),target:learnButton,title:'Find the lessons',
        body:'Type in Search topics to filter the course cards, or choose Learn to browse all lessons.'+
          (CC==='cs315'?' For a quick drill, open CPSC 315 exam practice and use Search practice topics.':'')
      };
      return {
        index:4,anchor:firstSection,title:'You’re ready to study',
        body:'Choose a topic on this page to start practicing.'
      };
    }
    if(screen==='learn'&&LS)return {
      index:4,anchor:firstSection,title:'Your first lesson is ready',
      body:'Work through the example, then choose Practice this to try a question. Today shows what to review when you come back.'
    };
    if(screen==='learn'&&view.querySelector('.path'))return {
      index:3,anchor:firstSection,title:'Open your first lesson',
      body:'Use Search learning path to find a topic or lesson, then open a lesson you want to work on.'
    };
    if(screen==='topic'&&cur)return {
      index:4,anchor:firstSection,title:'Your first practice question is ready',
      body:'Try the question or choose I don’t know to see the explanation.'
    };
    return null;
  }
  function stopTour(restoreFocus=true){
    if(!panel)return;
    observer.disconnect();
    current?.target?.classList.remove('tour-target');
    panel.remove();
    panel=null;
    current=null;
    document.removeEventListener('keydown',onKey);
    if(restoreFocus){
      const next=opener?.isConnected?opener:(view.querySelector('h2')||view.querySelector('button'));
      if(next?.matches('h2'))next.tabIndex=-1;
      next?.focus();
    }
    opener=null;
  }
  function showStep(){
    if(!panel)return;
    const step=getStep();
    if(!step?.anchor){stopTour(false);return}
    if(panel.isConnected&&current?.index===step.index&&current.anchor===step.anchor&&current.target===step.target)return;
    current?.target?.classList.remove('tour-target');
    current=step;
    step.target?.classList.add('tour-target');
    step.anchor.before(panel);
    const count=panel.querySelector('#tour-progress');
    const heading=panel.querySelector('h2');
    const finish=step.index===4;
    count.textContent=finish?'Quick tour complete':'Quick tour · Step '+(step.index+1)+' of 4';
    heading.textContent=step.title;
    panel.querySelector('#tour-instructions').textContent=step.body;
    panel.querySelector('button').textContent=finish?'Start studying':'End tour';
    heading.focus({preventScroll:true});
    panel.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function onKey(event){
    if(event.key!=='Escape'||settingsDialog.open)return;
    event.preventDefault();
    stopTour();
  }
  function startTour(event){
    stopTour(false);
    if(!view.querySelector('#courseCategories'))menu();
    opener=event?.currentTarget;
    panel=document.createElement('aside');
    panel.className='tour-panel';
    panel.setAttribute('aria-label','StudyGOAT tour');
    panel.innerHTML='<div id="tour-progress" class="hint"></div><h2 tabindex="-1" aria-describedby="tour-progress tour-instructions"></h2><p id="tour-instructions"></p><button type="button"></button>';
    panel.querySelector('button').onclick=()=>stopTour();
    observer.observe(view,{childList:true});
    observer.observe(nav,{childList:true});
    document.addEventListener('keydown',onKey);
    showStep();
  }
  window.studyTour={start:startTour,stop:stopTour,get step(){return current?.index??-1}};
  if(screen==='menu')menu();else drawNav(); // Never leave a course that was opened while this loaded.
}
installNavigationTour();
