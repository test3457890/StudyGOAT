/* Optional focus breaks and reminders. No background push or external data transfer. */
function installStudyWellness(){
  const css=document.createElement('style');
  css.textContent='.wellness-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0}.wellness-row label{display:flex;gap:8px;align-items:center}.wellness-row input{max-width:100px}.wellness-clock{font-size:clamp(2rem,5vw,3.5rem);font-variant-numeric:tabular-nums;color:var(--gold);font-weight:800}.wellness-banner{padding:12px 16px;border:2px solid var(--gold);background:#203555;border-radius:12px;margin:12px 0}.wellness-banner button{margin-left:12px}.wellness-help{max-width:72ch}';
  document.head.appendChild(css);
  const el=(tag,parent,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);parent.appendChild(e);return e;};
  const button=(parent,label,fn)=>{const b=el('button',parent,label);b.type='button';b.onclick=fn;return b;};
  const state=()=>{if(!S.wellness||typeof S.wellness!=='object')S.wellness={focus:25,rest:5,phase:'idle',endsAt:0,remaining:0,daily:'',notify:false,completedFocus:0};return S.wellness;};
  const today=()=>new Date().toLocaleDateString('en-CA');
  const canNotify=()=>typeof Notification!=='undefined'&&window.isSecureContext&&Notification.permission==='granted';
  const activityKey='studygoat-last-study-v1',reminderKey='studygoat-last-reminder-v1';
  let lastStudy=0;
  function recordStudy(){
    lastStudy=Date.now();
    try{localStorage.setItem(activityKey,String(lastStudy));}catch(e){}
  }
  function checkReminder(s,now){
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.daily)||s.reminderSeen===today())return;
    const [hour,minute]=s.daily.split(':').map(Number);
    const start=new Date(now);start.setHours(hour,minute,0,0);
    const delay=s.onlyIfIdle?Math.min(60,Math.max(5,Number(s.reminderDelay)||15)):0;
    if(now<Number(start)+delay*60000)return;
    let activity=lastStudy,alreadySent=false;
    const key=today()+' '+s.daily;
    try{
      activity=Math.max(activity,Number(localStorage.getItem(activityKey))||0);
      alreadySent=localStorage.getItem(reminderKey)===key;
      if(!alreadySent)localStorage.setItem(reminderKey,key);
    }catch(e){}
    s.reminderSeen=today();
    if(alreadySent)return;
    if(s.onlyIfIdle){
      if(now-Number(start)>2*60*60000||activity>=Number(start)||s.phase==='focus')return;
      announce('Your study time has started. Open StudyGOAT and try a short review.');
    }else announce('Your study time is here. Open Today to review a few cards.');
  }
  function announce(message){
    let banner=document.getElementById('wellnessBanner');
    if(!banner){banner=el('div',nav);banner.id='wellnessBanner';banner.className='wellness-banner';banner.setAttribute('role','status');}
    banner.replaceChildren();el('span',banner,message);button(banner,'Dismiss',()=>banner.remove());
    if(state().notify&&canNotify())try{
      const notice=new Notification('StudyGOAT',{body:message,tag:'studygoat-wellness'});
      notice.onclick=()=>{window.focus();notice.close();};
    }catch(e){}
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
    if(clock){const left=s.phase==='paused'?s.remaining:Math.max(0,s.endsAt-now);
      clock.textContent=s.phase==='idle'?'Ready':Math.ceil(left/60000)+' min '+(Math.floor((left%60000)/1000)).toString().padStart(2,'0')+' sec';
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
    const label=el('label',reminder,'Daily study time');const input=el('input',label);input.type='time';input.value=s.daily||'';input.setAttribute('aria-label','Daily study reminder time');
    input.onchange=()=>{s.daily=input.value;const [h,m]=s.daily.split(':').map(Number),d=new Date();
      const passed=d.getHours()>h||d.getHours()===h&&d.getMinutes()>=m;
      s.reminderSeen=!s.onlyIfIdle&&passed?today():'';save();check();};
    button(reminder,'Clear daily time',()=>{s.daily='';input.value='';save();});
    const idleLabel=el('label',c,'Remind me only if I haven’t studied');idleLabel.className='toggle';
    const idle=el('input',idleLabel);idle.type='checkbox';idle.checked=!!s.onlyIfIdle;
    const delayLabel=el('label',reminder,'Minutes after study time');
    const delay=el('input',delayLabel);delay.type='number';delay.min='5';delay.max='60';
    delay.value=String(s.reminderDelay||15);delay.disabled=!idle.checked;
    idle.onchange=()=>{s.onlyIfIdle=idle.checked;delay.disabled=!idle.checked;if(s.onlyIfIdle)s.reminderSeen='';save();check();};
    delay.onchange=()=>{s.reminderDelay=Math.min(60,Math.max(5,Number(delay.value)||15));delay.value=String(s.reminderDelay);save();};
    const status=el('p',c);status.setAttribute('role','status');
    const notifications=button(c,s.notify?'Disable browser notifications':'Enable browser notifications',async()=>{
      if(s.notify){s.notify=false;save();notifications.textContent='Enable browser notifications';status.textContent='Browser notifications disabled.';return;}
      if(typeof Notification==='undefined'||!window.isSecureContext){status.textContent='Browser notifications need a supported secure page (HTTPS). In-page alerts still work.';return;}
      try{const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();s.notify=permission==='granted';save();if(s.notify)notifications.textContent='Disable browser notifications';status.textContent=s.notify?'Enabled while this page is open.':'Permission not granted; in-page reminders still work.';}
      catch(e){status.textContent='This browser could not enable notifications. In-page reminders still work.';}
    });
    button(c,'Download a daily calendar reminder',()=>{
      if(!s.daily){status.textContent='Choose a daily study time first.';return;}
      const [hour,minute]=s.daily.split(':').map(Number);const d=new Date();d.setHours(hour,minute,0,0);
      const date=d.getFullYear().toString()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
      const start=date+'T'+String(hour).padStart(2,'0')+String(minute).padStart(2,'0')+'00';
      const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyGOAT//Study Reminder//EN','BEGIN:VEVENT','UID:studygoat-daily-'+date+'@local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART:'+start,'DURATION:PT'+s.focus+'M','RRULE:FREQ=DAILY','SUMMARY:StudyGOAT daily review','DESCRIPTION:Open StudyGOAT and complete a short review.','BEGIN:VALARM','TRIGGER:-PT5M','ACTION:DISPLAY','DESCRIPTION:Time for a short StudyGOAT review','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
      const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),a=document.createElement('a');
      a.href=url;a.download='StudyGOAT Daily Reminder.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent='Calendar reminder downloaded. Import it into your calendar and confirm its notification settings there.';
    });
    el('p',c,'Browser reminders work while StudyGOAT is open. For reminders after closing StudyGOAT, import the calendar file into a calendar with alerts. Calendar reminders follow the schedule every day.').className='hint';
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
