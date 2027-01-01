/* Optional focus breaks and reminders. No background push or external data transfer. */
function installStudyWellness(){
  const css=document.createElement('style');
  css.textContent='.wellness-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0}.wellness-row label{display:flex;gap:8px;align-items:center}.wellness-row input{max-width:100px}.wellness-row label{min-width:0}.wellness-row select{min-width:0;max-width:min(270px,55vw)}.wellness-clock{font-size:clamp(2rem,5vw,3.5rem);font-variant-numeric:tabular-nums;color:var(--gold);font-weight:800}.wellness-banner{padding:12px 16px;border:2px solid var(--gold);background:var(--reading-surface,#203555);border-radius:12px;margin:12px 0}.wellness-banner button{margin-left:12px}.wellness-help{max-width:72ch}';
  document.head.appendChild(css);
  const el=(tag,parent,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);parent.appendChild(e);return e;};
  const button=(parent,label,fn)=>{const b=el('button',parent,label);b.type='button';b.onclick=fn;return b;};
  const defaults={focus:25,rest:5,phase:'idle',endsAt:0,remaining:0,daily:'',notify:false,completedFocus:0};
  const state=()=>{
    if(!S.wellness||typeof S.wellness!=='object'||Array.isArray(S.wellness))S.wellness={};
    const s=S.wellness;
    // A backup from another version can lack a field. A missing length would stop the timer.
    for(const key of Object.keys(defaults))if(typeof s[key]!==typeof defaults[key]||Number.isNaN(s[key]))s[key]=defaults[key];
    return s;
  };
  const today=()=>new Date().toLocaleDateString('en-CA');
  const canNotify=()=>typeof Notification!=='undefined'&&window.isSecureContext&&Notification.permission==='granted';
  const activityKey='studygoat-last-study-v1',reminderKey='studygoat-last-reminder-v1';
  const snoozeKey='studygoat-reminder-snooze-v1';
  const days=['SU','MO','TU','WE','TH','FR','SA'];
  const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const selectedDays=s=>Array.isArray(s.reminderDays)?s.reminderDays:days;
  let lastStudy=0,snooze=null;
  function pendingSnooze(){
    try{return JSON.parse(localStorage.getItem(snoozeKey)||'null');}catch(e){return snooze;}
  }
  function setSnooze(value){
    snooze=value;
    try{
      if(value)localStorage.setItem(snoozeKey,JSON.stringify(value));
      else localStorage.removeItem(snoozeKey);
    }catch(e){}
  }
  function studyActivity(){
    try{return Math.max(lastStudy,Number(localStorage.getItem(activityKey))||0);}catch(e){return lastStudy;}
  }
  function stillIdle(s,start){return studyActivity()<start&&s.phase!=='focus';}
  const reminderDestinations={
    today:'Today dashboard',quiz:'Unfinished quiz',cards:'Due flashcards',lesson:'Next lesson'
  };
  function reminderAction(s){
    const destinations={
      quiz:{label:'Resume quiz',run:()=>{
        const draft=savedQuiz(CC);
        if(draft)drawQuiz(draft);
        else{window.studySuite?.dashboard();toast('There is no unfinished quiz for this course.');}
      }},
      cards:{label:'Review flashcards',run:()=>window.studyUpgrades?.startRecall(CT())},
      lesson:{label:'Open next lesson',run:()=>window.progressTools?.nextLesson(CC)}
    };
    const target=Object.hasOwn(destinations,s.reminderDestination)?destinations[s.reminderDestination]:
      {label:'Open Today',run:()=>window.studySuite?.dashboard()};
    return {label:target.label,run:()=>{
      if(s.reminderCourse&&Object.hasOwn(COURSES,s.reminderCourse)&&CC!==s.reminderCourse)enterCourse(s.reminderCourse);
      target.run();
    }};
  }
  function remind(s,start,again=false){
    const message=again?'Your study reminder is back. Ready to study?':
      s.onlyIfIdle?'Your study time has started. Ready to study?':'Your study time is here.';
    announce(message,{action:reminderAction(s),onSnooze:()=>setSnooze({until:Date.now()+10*60000,start,time:s.daily})});
  }
  function recordStudy(){
    lastStudy=Date.now();
    try{localStorage.setItem(activityKey,String(lastStudy));}catch(e){}
  }
  function checkReminder(s,now){
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.daily))return;
    const pending=pendingSnooze();
    if(pending&&pending.time===s.daily&&selectedDays(s).includes(days[new Date(pending.start).getDay()])){
      if(!s.onlyIfIdle||stillIdle(s,pending.start)){
        if(now<pending.until)return;
        setSnooze(null);
        if(now-pending.until<=2*60*60000){remind(s,pending.start,true);return;}
      }else setSnooze(null);
    }
    if(!selectedDays(s).includes(days[new Date(now).getDay()])||s.reminderSeen===today())return;
    const [hour,minute]=s.daily.split(':').map(Number);
    const start=new Date(now);start.setHours(hour,minute,0,0);
    const delay=s.onlyIfIdle?Math.min(60,Math.max(5,Number(s.reminderDelay)||15)):0;
    if(now<Number(start)+delay*60000)return;
    let alreadySent=false;
    const key=today()+' '+s.daily;
    try{
      alreadySent=localStorage.getItem(reminderKey)===key;
      if(!alreadySent)localStorage.setItem(reminderKey,key);
    }catch(e){}
    s.reminderSeen=today();
    if(alreadySent)return;
    if(s.onlyIfIdle&&(now-Number(start)>2*60*60000||!stillIdle(s,Number(start))))return;
    remind(s,Number(start));
  }
  function announce(message,{action,onSnooze,test=false}={}){
    let banner=document.getElementById('wellnessBanner');
    if(!banner){
      banner=document.createElement('div');
      banner.id='wellnessBanner';banner.className='wellness-banner';banner.setAttribute('role','status');
      nav.after(banner);
    }
    let notice;
    const close=()=>{banner.remove();notice?.close();};
    const open=()=>{close();action.run();};
    banner.replaceChildren();el('span',banner,message);
    if(action)button(banner,action.label,open);
    if(onSnooze)button(banner,'Snooze 10 minutes',()=>{onSnooze();close();});
    button(banner,'Dismiss',close);
    if(state().notify&&canNotify())try{
      notice=new Notification('StudyGOAT',{body:message,tag:test?'studygoat-test-reminder':onSnooze?'studygoat-study-reminder':'studygoat-wellness'});
      notice.onclick=()=>{window.focus();if(action)open();else close();};
      return true;
    }catch(e){}
    return false;
  }
  function check(){
    const s=state(),now=Date.now();
    if(s.phase==='focus'&&s.endsAt>0&&s.endsAt<=now){
      s.completedFocus=(s.completedFocus||0)+1;s.phase='break';s.endsAt=now+s.rest*60000;s.remaining=0;save();
      announce('Focus session complete. Take a '+s.rest+' minute break.');
    }else if(s.phase==='break'&&s.endsAt>0&&s.endsAt<=now){
      s.phase='idle';s.endsAt=0;s.remaining=0;save();
      announce('Break complete. Start another focus session whenever you are ready.');
    }
    checkReminder(s,now);
    const clock=document.getElementById('wellnessClock');
    if(clock){const left=Math.ceil((s.phase==='paused'?s.remaining:Math.max(0,s.endsAt-now))/1000);
      clock.textContent=s.phase==='idle'?'Ready':Math.floor(left/60)+' min '+(left%60).toString().padStart(2,'0')+' sec';
      const phase=document.getElementById('wellnessPhase');if(phase)phase.textContent=({idle:'Ready to study',focus:'Focus time',break:'Take a break',paused:'Paused'})[s.phase]||'Ready';
    }
  }
  function openWellness(){
    screen='wellness';LS=null;quiz=null;cur=null;activePrep=null;drawNav();view.replaceChildren();
    const s=state(),c=el('div',view);c.className='card';
    el('h2',c,'⏱ Study breaks and reminders');
    el('p',c,'Set a focus timer or schedule a study reminder. Your choices are saved in this browser.').className='wellness-help';
    const phase=el('p',c);phase.id='wellnessPhase';const clock=el('div',c);clock.id='wellnessClock';clock.className='wellness-clock';
    const times=el('div',c);times.className='wellness-row';
    function number(label,key,min,max){const wrap=el('label',times,label);const input=el('input',wrap);input.type='number';input.min=String(min);input.max=String(max);input.value=String(s[key]);input.setAttribute('aria-label',label);input.onchange=()=>{const n=Math.min(max,Math.max(min,Number(input.value)||min));s[key]=n;input.value=String(n);save();};return input;}
    number('Focus minutes','focus',5,120);number('Break minutes','rest',1,30);
    const actions=el('div',c);actions.className='wellness-row';
    button(actions,'Start focus',()=>{s.phase='focus';s.endsAt=Date.now()+s.focus*60000;s.remaining=0;save();check();});
    button(actions,'Pause / resume',()=>{if(s.phase==='focus'||s.phase==='break'){s.previousPhase=s.phase;s.remaining=Math.max(0,s.endsAt-Date.now());s.phase='paused';s.endsAt=0;}
      else if(s.phase==='paused'){s.phase=s.previousPhase==='break'?'break':'focus';s.endsAt=Date.now()+s.remaining;s.remaining=0;}save();check();});
    button(actions,'Stop timer',()=>{s.phase='idle';s.endsAt=0;s.remaining=0;save();check();});
    el('p',c,'Focus blocks completed: '+(s.completedFocus||0)+'. If you close the tab, your timer state is saved; elapsed time is checked when you reopen StudyGOAT.').className='hint';
    el('h3',c,'Study reminders');
    const reminder=el('div',c);reminder.className='wellness-row';
    const label=el('label',reminder,'Study time');const input=el('input',label);input.type='time';input.value=s.daily||'';input.setAttribute('aria-label','Study reminder time');
    input.onchange=()=>{setSnooze(null);s.daily=input.value;const [h,m]=s.daily.split(':').map(Number),d=new Date();
      const passed=d.getHours()>h||d.getHours()===h&&d.getMinutes()>=m;
      s.reminderSeen=!s.onlyIfIdle&&passed?today():'';save();check();};
    button(reminder,'Clear study time',()=>{setSnooze(null);s.daily='';input.value='';save();});
    const schedule=el('fieldset',c);
    el('legend',schedule,'Reminder days');
    const dayChoices=el('div',schedule);dayChoices.className='wellness-row';
    const choices=[];
    for(const day of ['MO','TU','WE','TH','FR','SA','SU']){
      const label=el('label',dayChoices,weekdays[days.indexOf(day)]);
      const checkbox=el('input',label);checkbox.type='checkbox';checkbox.value=day;
      checkbox.checked=selectedDays(s).includes(day);
      choices.push(checkbox);
      checkbox.onchange=()=>{
        s.reminderDays=choices.filter(choice=>choice.checked).map(choice=>choice.value);
        setSnooze(null);save();check();
      };
    }
    const idleLabel=el('label',c,'Remind me only if I haven’t studied');idleLabel.className='toggle';
    const idle=el('input',idleLabel);idle.type='checkbox';idle.checked=!!s.onlyIfIdle;
    const delayLabel=el('label',reminder,'Minutes after study time');
    const delay=el('input',delayLabel);delay.type='number';delay.min='5';delay.max='60';
    delay.value=String(s.reminderDelay||15);delay.disabled=!idle.checked;
    idle.onchange=()=>{s.onlyIfIdle=idle.checked;delay.disabled=!idle.checked;if(s.onlyIfIdle)s.reminderSeen='';save();check();};
    delay.onchange=()=>{s.reminderDelay=Math.min(60,Math.max(5,Number(delay.value)||15));delay.value=String(s.reminderDelay);save();};
    const route=el('div',c);route.className='wellness-row';
    const action=el('select',el('label',route,'Reminder opens'));
    for(const [value,label] of Object.entries(reminderDestinations)){
      el('option',action,label).value=value;
    }
    action.value=Object.hasOwn(reminderDestinations,s.reminderDestination)?s.reminderDestination:'today';
    action.onchange=()=>{s.reminderDestination=action.value;save();};
    const course=el('select',el('label',route,'Reminder course'));
    el('option',course,'Most recent course').value='';
    for(const [id,data] of Object.entries(COURSES)){
      el('option',course,data.code+' · '+data.name).value=id;
    }
    course.value=s.reminderCourse&&Object.hasOwn(COURSES,s.reminderCourse)?s.reminderCourse:'';
    course.onchange=()=>{s.reminderCourse=course.value;save();};
    const status=el('p',c);status.setAttribute('role','status');
    const delivery=el('div',c);delivery.className='row';
    const notifications=button(delivery,s.notify?'Disable browser notifications':'Enable browser notifications',async()=>{
      if(s.notify){s.notify=false;save();notifications.textContent='Enable browser notifications';status.textContent='Browser notifications disabled.';return;}
      if(typeof Notification==='undefined'||!window.isSecureContext){status.textContent='Browser notifications need a supported secure page (HTTPS). In-page alerts still work.';return;}
      try{const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();s.notify=permission==='granted';save();if(s.notify)notifications.textContent='Disable browser notifications';status.textContent=s.notify?'Enabled while this page is open.':'Permission not granted; in-page reminders still work.';}
      catch(e){status.textContent='This browser could not enable notifications. In-page reminders still work.';}
    });
    button(delivery,'Test reminder',()=>{
      const sent=announce('This is a test study reminder.',{action:reminderAction(s),test:true});
      status.textContent=sent?'Test reminder shown here and sent to your browser notifications.':
        'Test reminder shown here. Enable browser notifications to test a desktop alert.';
    });
    button(delivery,'Download a calendar reminder',()=>{
      if(!s.daily){status.textContent='Choose a study time first.';return;}
      const scheduled=selectedDays(s);
      if(!scheduled.length){status.textContent='Choose at least one reminder day.';return;}
      const [hour,minute]=s.daily.split(':').map(Number);const d=new Date();d.setHours(hour,minute,0,0);
      if(d.getTime()<Date.now())d.setDate(d.getDate()+1);
      while(!scheduled.includes(days[d.getDay()]))d.setDate(d.getDate()+1);
      const recurrence=scheduled.length===7?'FREQ=DAILY':'FREQ=WEEKLY;BYDAY='+scheduled.join(',');
      const date=d.getFullYear().toString()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
      const start=date+'T'+String(hour).padStart(2,'0')+String(minute).padStart(2,'0')+'00';
      const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyGOAT//Study Reminder//EN','BEGIN:VEVENT','UID:studygoat-daily-'+date+'@local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART:'+start,'DURATION:PT'+s.focus+'M','RRULE:'+recurrence,'SUMMARY:StudyGOAT review','DESCRIPTION:Open StudyGOAT and complete a short review.','BEGIN:VALARM','TRIGGER:-PT5M','ACTION:DISPLAY','DESCRIPTION:Time for a short StudyGOAT review','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
      const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),a=document.createElement('a');
      a.href=url;a.download='StudyGOAT Reminder.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent='Calendar reminder downloaded. Import it into your calendar and confirm its notification settings there.';
    });
    el('p',c,'Browser reminders work while StudyGOAT is open. For reminders after closing StudyGOAT, import the calendar file into a calendar with alerts. Calendar reminders follow the days and time you select. Snooze, inactivity checks, and study shortcuts work in StudyGOAT.').className='hint';
    check();
  }
  const priorNav=drawNav;
  drawNav=function(){priorNav();button(nav,'⏱ Breaks',openWellness);};
  setInterval(check,1000);check();
  window.addEventListener?.('focus',check);
  document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)check();});
  window.studyWellness={open:openWellness,check,recordStudy};
}
installStudyWellness();
