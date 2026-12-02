/* Visible browser-save check and downloadable progress backup. */
function installProgressTools(){
  const make=(tag,parent,label)=>{const e=document.createElement(tag);if(label!==undefined)e.textContent=label;parent.appendChild(e);return e;};
  const button=(parent,label,fn)=>{const b=make('button',parent,label);b.type='button';b.onclick=fn;return b;};
  const testStorage=()=>{
    try{const key='studygoat-storage-check',value=String(Date.now());localStorage.setItem(key,value);
      const ok=localStorage.getItem(key)===value;localStorage.removeItem(key);return ok;}
    catch(e){return false;}
  };
  const lessonKey='studygoat-last-lesson-v1';
  const tutorKey=course=>'studygoat-tutor-v1:'+course;
  function readLocal(key){
    try{return JSON.parse(localStorage.getItem(key)||'null');}
    catch(e){return null;}
  }
  function writeLocal(key,data){
    try{localStorage.setItem(key,JSON.stringify(data));}
    catch(e){}
  }
  function rememberLesson(){
    if(!LS)return;
    const {id,li,i}=LS;
    window.studyWellness?.recordStudy?.();
    const previous=readLocal(lessonKey);
    if(previous?.id===id&&previous.li===li&&previous.i===i)return;
    writeLocal(lessonKey,{id,li,i});
  }
  function addResumeLesson(){
    const intro=view.querySelector('#courseCategories')?.previousElementSibling;
    if(!intro||intro.querySelector('.resume-lesson'))return;
    const last=readLocal(lessonKey);
    const topic=typeof last?.id==='string'&&Object.hasOwn(TOPICS,last.id)&&TOPICS[last.id];
    const lesson=topic&&Number.isInteger(last.li)&&LESSONS[last.id]?.[last.li];
    if(!lesson||!COURSES[topic.course]||!Number.isInteger(last.i)||last.i<0)return;
    const resume=button(intro,'Resume lesson: '+lesson.t,()=>{
      enterCourse(topic.course);
      learn(last.id,last.li);
      LS.i=Math.min(last.i,LS.steps.length-1);
      drawStep();
    });
    resume.className='primary resume-lesson';
  }
  function addResumeQuizzes(){
    const intro=view.querySelector('#courseCategories')?.previousElementSibling;
    if(!intro)return;
    for(const course of Object.keys(COURSES)){
      const checkpoint=savedQuiz(course);
      if(!checkpoint)continue;
      const resume=button(intro,'Resume quiz · '+COURSES[course].code+' · Q'+(checkpoint.i+1)+' of '+checkpoint.order.length,()=>{
        enterCourse(course);
        const current=savedQuiz(course);
        if(current)drawQuiz(current);
      });
      resume.className='primary resume-quiz';
    }
  }
  function loadTutor(course){
    const chat=readLocal(tutorKey(course));
    if(!Array.isArray(chat?.turns))return null;
    return {...chat,turns:chat.turns.slice(-14).filter(turn=>
      (turn?.role==='user'||turn?.role==='assistant')&&typeof turn.content==='string')};
  }
  function rememberTutor({course,topic,mode,deep,turns}){
    writeLocal(tutorKey(course),{topic,mode,deep,turns:turns.slice(-14).map(turn=>({
      role:turn.role,content:turn.content.slice(0,16000)
    }))});
  }
  const baseMenu=menu;
  menu=function(){baseMenu.apply(this,arguments);addResumeLesson();addResumeQuizzes();};
  if(screen==='menu'){addResumeLesson();addResumeQuizzes();}
  if(typeof cloudState!=='undefined'&&cloudState==='local'&&!testStorage())setCloud('blocked');
  const baseSettings=settings;
  settings=function(){
    baseSettings();const c=settingsCard();if(!c)return;
    const h=make('h3',c,'💾 Progress backup and restore');
    const text=make('p',c,'StudyGOAT saves results and settings as you study. Reopen the same app address in the same browser to resume unfinished quizzes or your last lesson, or reopen your latest tutor chat for the course. Use a progress backup before moving to another browser or device.');
    text.className='hint';
    const status=make('p',c);status.setAttribute('role','status');
    status.textContent=testStorage()?'Browser save check passed on this page.':'Browser saving is unavailable here. Keep a backup and use a regular browser window.';
    button(c,'Check browser saving',()=>{status.textContent=testStorage()?'Browser save check passed on this page.':'Browser saving is unavailable here. Keep a backup and use a regular browser window.';});
    button(c,'Download my progress (.json)',()=>{
      const payload={schema:'studygoat-progress-v1',created:new Date().toISOString(),progress:S};
      const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='StudyGOAT Progress Backup.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent='Backup downloaded. Keep it private: it contains your study results and notes.';
    });
    const label=make('label',c,'Choose a StudyGOAT backup JSON file to restore: ');
    const file=make('input',label);file.type='file';file.accept='.json,application/json';
    const restore=button(c,'Restore backup and replace current progress',async()=>{
      if(!file.files?.[0]){status.textContent='Choose a backup first.';return;}
      if(file.files[0].size>5_000_000){status.textContent='This backup is too large. Use a file under 5 MB.';return;}
      try{
        const data=JSON.parse(await file.files[0].text()),p=data?.progress;
        if(data?.schema!=='studygoat-progress-v1'||!p||typeof p!=='object'||Array.isArray(p)||!Number.isFinite(p.xp)||!p.stats||typeof p.stats!=='object'||Array.isArray(p.stats))throw Error('Invalid backup');
        if(!testStorage())throw Error('Saving unavailable');
        const original=S;S=p;save();
        try{const persisted=JSON.parse(localStorage.getItem('cs315trainer')||'null');
          if(!persisted||persisted.xp!==S.xp||!persisted.stats)throw Error('Could not verify restored progress');}
        catch(e){S=original;save();throw e;}
        applySet();hud();settings();
        const result=settingsContent.querySelector('#progressRestoreResult');if(result)result.textContent='Backup restored. Your previous browser progress was replaced.';
      }catch(e){status.textContent='Could not restore this backup. Your current progress was kept. Check the file and browser storage.';}
    });
    restore.className='primary';
    const result=make('p',c);result.id='progressRestoreResult';result.setAttribute('role','status');
    make('p',c,'The restore button replaces current progress. Export a backup of what you have before restoring another file. The backup stays on your device until you share it.').className='hint';
  };
  window.progressTools={testStorage,rememberLesson,loadTutor,rememberTutor};
}
installProgressTools();
