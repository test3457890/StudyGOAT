/* Group course controls and guide first-time users through real actions. */
function installNavigationTour(){
  const style=document.createElement('style');
  style.textContent=`
    #nav.nav-organized{display:grid;gap:10px}
    .nav-group{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}
    .nav-group-label{color:var(--muted);font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;min-width:76px;padding-top:13px}
    .nav-group-buttons{display:flex;gap:8px;flex-wrap:wrap;flex:1;min-width:0}
    .tour-target{position:relative;z-index:10001;outline:4px solid var(--gold)!important;outline-offset:4px;box-shadow:0 0 0 8px #ffd16644!important}
    .tour-panel{position:fixed;z-index:10002;right:16px;bottom:16px;width:min(390px,calc(100vw - 32px));padding:18px;border:2px solid var(--gold);border-radius:16px;background:#18243a;box-shadow:0 12px 36px #0009;color:var(--text);pointer-events:none}
    .tour-panel button{pointer-events:auto}
    .tour-panel h2{font-size:20px;margin:4px 0 8px}.tour-panel p{margin:4px 0 12px}.tour-panel .row{margin-top:8px}
    @media(max-width:600px){.nav-group{display:block}.nav-group-label{display:block;padding:0 0 6px}.tour-panel{left:10px;right:10px;bottom:10px;width:calc(100vw - 20px)}}`;
  document.head.appendChild(style);

  const groups=[['Navigate',[]],['Learn & create',[]],['Practice & review',[]],['Plan & tools',[]]];
  function classify(button){
    const label=button.getAttribute('aria-label')||button.textContent.trim();
    if(/Main menu|^.* Menu$|Topics/.test(label))return 0;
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
    const buttons=allButtons.filter(button=>!global||/Main menu|Upload & build|Test Review|Settings/.test(button.getAttribute('aria-label')||button.textContent));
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

  const steps=[
    {selector:'#courseCategories button:first-child',title:'Choose a category',body:'Click Classes to see the courses available to you.'},
    {selector:'#categoryCourses .course:first-child',title:'Open a course',body:'Click a course card to open its topics and study tools.'},
    {selector:'#nav [data-tour="learn"]',title:'Learn a topic',body:'Click Learn to find step-by-step lessons.'},
    {selector:'#nav [data-tour="play"]',title:'Practice by playing',body:'Click Play to see flashcards and study games.'},
    {selector:'#nav [data-tour="today"]',title:'See what is due',body:'Click Today for reviews, mistakes and a study plan.'},
    {selector:'#nav [data-tour="settings"]',title:'Keep your progress',body:'Click Settings to check browser saving and download a backup.'},
    {selector:'#settingsDialog [aria-label="Close settings"]',title:'Return to your study session',body:'Close Settings to continue exactly where you left off.'},
    {selector:'.brand-home',title:'Back to the main menu',body:'Click the goat at the top to return to the course categories.'}
  ];
  let active=false,index=0,target=null,panel=null;
  function stopTour(){
    active=false;if(target)target.classList.remove('tour-target');target=null;
    if(panel)panel.remove();panel=null;
    document.removeEventListener('click',onAction,true);document.removeEventListener('keydown',onKey,true);
  }
  function showStep(){
    if(!active)return;
    if(target)target.classList.remove('tour-target');
    target=document.querySelector(steps[index].selector);
    if(!target){setTimeout(showStep,100);return}
    (target.closest('#settingsDialog')?settingsDialog:document.body).appendChild(panel);
    target.classList.add('tour-target');target.scrollIntoView({block:'center',behavior:'instant'});
    panel.replaceChildren();
    const count=document.createElement('div');count.className='hint';count.textContent=`Step ${index+1} of ${steps.length}`;panel.appendChild(count);
    const heading=document.createElement('h2');heading.textContent=steps[index].title;panel.appendChild(heading);
    const body=document.createElement('p');body.textContent=steps[index].body;panel.appendChild(body);
    const row=document.createElement('div');row.className='row';panel.appendChild(row);
    const skip=document.createElement('button');skip.type='button';skip.textContent='End tour';skip.onclick=stopTour;row.appendChild(skip);
    if(index===steps.length-1){const finish=document.createElement('span');finish.className='hint';finish.textContent='Click the highlighted goat to finish.';row.appendChild(finish)}
  }
  function advance(){if(!active)return;if(index===steps.length-1){stopTour();return}index++;setTimeout(showStep,50)}
  function onAction(event){if(active&&target&&(event.target===target||target.contains(event.target)))advance()}
  function onKey(event){if(active&&target&&(event.key==='Enter'||event.key===' ')&&(event.target===target||target.contains(event.target)))advance()}
  function startTour(){
    stopTour();if(screen!=='menu')menu();
    active=true;index=0;panel=document.createElement('aside');panel.className='tour-panel';panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');document.body.appendChild(panel);
    document.addEventListener('click',onAction,true);document.addEventListener('keydown',onKey,true);showStep();
  }
  window.studyTour={start:startTour,stop:stopTour,get step(){return active?index:-1}};
  menu();
}
installNavigationTour();
