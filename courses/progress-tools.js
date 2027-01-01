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
  function resumeLesson(course){
    const last=readLocal(lessonKey);
    const topic=typeof last?.id==='string'&&Object.hasOwn(TOPICS,last.id)&&TOPICS[last.id];
    if(!topic||topic.course!==course||!LESSONS[last.id]?.[last.li]||!Number.isInteger(last.i)||last.i<0)return false;
    if(CC!==course)enterCourse(course);
    learn(last.id,last.li);
    LS.i=Math.min(last.i,LS.steps.length-1);
    drawStep();
    return true;
  }
  function nextLesson(course){
    if(CC!==course)enterCourse(course);
    const last=readLocal(lessonKey);
    if(last&&TOPICS[last.id]?.course===course&&!S.done?.[doneKey(last.id,last.li)]&&resumeLesson(course))return;
    for(const id of CT()){
      const index=(LESSONS[id]||[]).findIndex((_,i)=>!S.done?.[doneKey(id,i)]);
      if(index>=0){learn(id,index);return;}
    }
    learnHome();
  }
  function addResumeButtons(){
    const intro=view.querySelector('#courseCategories')?.previousElementSibling;
    if(!intro)return;
    const actions=document.createElement('div');
    actions.className='row course-resume-actions';
    const last=readLocal(lessonKey);
    const course=typeof last?.id==='string'&&Object.hasOwn(TOPICS,last.id)&&TOPICS[last.id].course;
    const lesson=course&&COURSES[course]&&Number.isInteger(last.li)&&LESSONS[last.id]?.[last.li];
    if(lesson&&!window.libraryTools?.hiddenCourse(course)&&Number.isInteger(last.i)&&last.i>=0){
      button(actions,'Resume lesson: '+stripH(lesson.t),()=>resumeLesson(course)).className='primary resume-lesson';
    }
    for(const id of Object.keys(COURSES)){
      if(window.libraryTools?.hiddenCourse(id))continue;
      const checkpoint=savedQuiz(id);
      if(checkpoint){
        const resume=button(actions,'Resume quiz · '+COURSES[id].code+' · Q'+(checkpoint.i+1)+' of '+checkpoint.order.length,()=>{
          if(CC!==id)enterCourse(id);
          const current=savedQuiz(id);
          if(current)drawQuiz(current);
        });
        resume.className='primary resume-quiz';
      }
      practiceTestResumeButton(actions,id);
    }
    if(actions.childElementCount)intro.append(actions);
  }
  function loadTutor(course){
    const chat=readLocal(tutorKey(course));
    if(!Array.isArray(chat?.turns))return null;
    return {...chat,turns:chat.turns.slice(-14).filter(turn=>
      (turn?.role==='user'||turn?.role==='assistant')&&typeof turn.content==='string')};
  }
  function rememberTutor({course,topic,mode,deep,turns}){
    writeLocal(tutorKey(course),{topic,mode,deep,turns:turns.slice(-14).map(turn=>({
      role:turn.role,content:turn.content.slice(0,16000),...(turn.sources?.length?{sources:turn.sources}:{})
    }))});
  }
  const baseMenu=menu;
  menu=function(){baseMenu.apply(this,arguments);addResumeButtons();};
  if(screen==='menu'){addResumeButtons();}
  if(typeof cloudState!=='undefined'&&cloudState==='local'&&!testStorage())setCloud('blocked');
  const encryptedSchema='studygoat-encrypted-progress-v1',maxPlain=5_000_000;
  const encode64=bytes=>{let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text)};
  const decode64=text=>Uint8Array.from(atob(text),ch=>ch.charCodeAt(0));
  const aad=()=>new TextEncoder().encode(encryptedSchema);
  async function backupKey(password,salt){
    if(!globalThis.crypto?.subtle)throw Error('Encrypted backups require a secure browser context.');
    if(typeof password!=='string'||password.length<12||password.length>512)throw Error('Use a passphrase of 12 to 512 characters.');
    const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function encryptBackup(data,password){
    const plain=new TextEncoder().encode(JSON.stringify(data));
    if(plain.length>maxPlain)throw Error('Progress exceeds the encrypted backup size limit.');
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await backupKey(password,salt);
    const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad()},key,plain);
    return {schema:encryptedSchema,salt:encode64(salt),iv:encode64(iv),ciphertext:encode64(new Uint8Array(ciphertext))};
  }
  async function decryptBackup(data,password){
    if(data?.schema!==encryptedSchema||typeof data.salt!=='string'||typeof data.iv!=='string'||typeof data.ciphertext!=='string'||data.salt.length!==24||data.iv.length!==16||data.ciphertext.length>6_666_700)throw Error('Invalid encrypted backup.');
    const salt=decode64(data.salt),iv=decode64(data.iv),ciphertext=decode64(data.ciphertext);
    if(salt.length!==16||iv.length!==12||ciphertext.length<16||ciphertext.length>maxPlain+16)throw Error('Invalid encrypted backup.');
    const key=await backupKey(password,salt),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad()},key,ciphertext);
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
  }
  function downloadPayload(payload,filename){
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})),a=document.createElement('a');
    a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  const baseSettings=settings;
  settings=function(){
    baseSettings();const c=settingsCard();if(!c)return;
    const h=make('h3',c,'💾 Progress backup and restore');
    const text=make('p',c,'StudyGOAT saves results and settings as you study. Reopen the same app address in the same browser to resume unfinished quizzes, practice tests, or your last lesson, or reopen your latest tutor chat for the course. Use a progress backup before moving to another browser or device.');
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
    const privacy=make('div',c);
    make('p',privacy,'Optional encrypted backup: save the encrypted file in a personal cloud-drive folder or on a USB drive. StudyGOAT does not upload it or create a shared account. Only you should know the passphrase. This transfers progress, not active browser sessions or custom course files. Use Download full backup separately for custom material.').className='hint';
    const pass=make('input',make('label',privacy,'Backup passphrase (optional for ordinary JSON)'));
    pass.type='password';pass.autocomplete='new-password';pass.maxLength=512;pass.placeholder='At least 12 characters';pass.id='progressBackupPassphrase';
    const encryptButton=button(privacy,'Download encrypted progress',async()=>{
      encryptButton.disabled=true;status.textContent='Encrypting on this device…';
      try{
        const payload=await encryptBackup({schema:'studygoat-progress-v1',created:new Date().toISOString(),progress:S},pass.value);
        downloadPayload(payload,'StudyGOAT Encrypted Progress.json');
        status.textContent='Encrypted backup downloaded. Keep the passphrase separately; it cannot be recovered.';
      }catch(e){status.textContent=e.message||'Encryption failed; no backup was exported.'}
      finally{pass.value='';encryptButton.disabled=false}
    });
    const label=make('label',c,'Choose a StudyGOAT backup JSON file to restore: ');
    const file=make('input',label);file.type='file';file.accept='.json,application/json';file.id='progressRestoreFile';
    const restore=button(c,'Restore backup and replace current progress',async()=>{
      if(!file.files?.[0]){status.textContent='Choose a backup first.';return;}
      if(file.files[0].size>7_000_000){status.textContent='This backup is too large. Use an encrypted file under 7 MB or a progress JSON under 5 MB.';return;}
      restore.disabled=true;
      try{
        let data=JSON.parse(await file.files[0].text());
        if(data?.schema===encryptedSchema)data=await decryptBackup(data,pass.value);
        else if(file.files[0].size>maxPlain)throw Error('Progress backup exceeds 5 MB');
        const p=data?.progress;
        if(data?.schema!=='studygoat-progress-v1'||!p||typeof p!=='object'||Array.isArray(p)||!Number.isFinite(p.xp)||!p.stats||typeof p.stats!=='object'||Array.isArray(p.stats))throw Error('Invalid backup');
        if(!testStorage())throw Error('Saving unavailable');
        const original=S,serialized=JSON.stringify({...normalizeProgress(p),ts:Date.now()}),previous=localStorage.getItem('cs315trainer');
        try{
          // Store then verify the entire value before changing in-memory progress.
          localStorage.setItem('cs315trainer',serialized);
          if(localStorage.getItem('cs315trainer')!==serialized)throw Error('Could not verify restored progress');
          S=JSON.parse(serialized);applySet();pickProvider();hud();
        }catch(e){
          S=original;
          if(previous===null)localStorage.removeItem('cs315trainer');else localStorage.setItem('cs315trainer',previous);
          applySet();pickProvider();hud();throw e;
        }
        settings();
        const result=settingsContent.querySelector('#progressRestoreResult');if(result)result.textContent='Backup restored. Your previous browser progress was replaced.';
      }catch(e){status.textContent='Could not restore this backup. Check the file, passphrase and browser storage. No replacement was completed.';}finally{pass.value='';restore.disabled=false}
    });
    restore.className='primary';
    const result=make('p',c);result.id='progressRestoreResult';result.setAttribute('role','status');
    make('p',c,'The restore button replaces current progress. Export a backup of what you have before restoring another file. The backup stays on your device until you share it.').className='hint';
  };
  window.progressTools={testStorage,rememberLesson,nextLesson,loadTutor,rememberTutor,encryptBackup,decryptBackup};
}
installProgressTools();
