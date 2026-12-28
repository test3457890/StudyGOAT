/* Portable progress for one course. Shared history is never added twice. */
function installCourseTransfer(){
  const legacySchema='studygoat-course-progress-v1';
  const attemptSchema='studygoat-course-progress-v2';
  const schema='studygoat-course-progress-v3';
  const progressKey='cs315trainer';
  const recoveryKey='studygoat-course-transfer-recovery-v1';
  const courseName=id=>COURSES[id].code+' — '+COURSES[id].name;
  const scoreKey=({d,r,n})=>JSON.stringify([d,r,n]);
  const sameSnapshot=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const isRecord=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
  const validCounts=value=>isRecord(value)&&Number.isSafeInteger(value.r)&&
    Number.isSafeInteger(value.t)&&value.r>=0&&value.r<=value.t;
  const validScore=s=>isRecord(s)&&typeof s.d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.d)&&
    Number.isFinite(s.r)&&Number.isFinite(s.n)&&s.r>=0&&s.n>0&&s.r<=s.n;
  const topicIdsFor=course=>Object.keys(TOPICS).filter(id=>TOPICS[id].course===course).sort();
  const readingIdsFor=course=>new Set(
    (window.STUDYGOAT_CATALOG?.tracks.find(track=>track.id===course)?.readingPlan||[]).map(item=>item.id)
  );

  const validAttemptId=id=>/^(?:[0-9a-f]{32}|[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(id);
  function attemptTotals(attempts={}){
    const values=Object.values(attempts);
    return {r:values.reduce((sum,value)=>sum+value,0),t:values.length};
  }
  function uniqueAttempts(attempts){
    const byId=new Map();
    for(const [topic,history] of Object.entries(attempts)){
      for(const [id,outcome] of Object.entries(history))byId.set(id,{topic,outcome});
    }
    return byId;
  }
  function compareAttempts(local,incoming){
    const saved=uniqueAttempts(local.attempts);
    let newCount=0;
    for(const [id,entry] of uniqueAttempts(incoming.attempts)){
      const existing=saved.get(id);
      if(!existing)newCount++;
      else if(existing.topic!==entry.topic||existing.outcome!==entry.outcome){
        throw Error('This file contains an answer ID that conflicts with an answer already saved here. No progress was imported.');
      }
    }
    return newCount;
  }

  const missedId=(topic,id)=>typeof id==='string'&&id.startsWith(topic+'|')&&id.length<=1024;
  const entities={amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",nbsp:' '};
  const portableText=(value,max)=>String(value??'').replace(/<[^>]+>/g,'')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g,(_,key)=>entities[key]).replace(/\s+/g,' ').trim().slice(0,max);
  function missedQuestions(state,topics){
    const kept=new Map();
    for(const question of state.missed||[]){
      if(!topics.has(question.topic)||!missedId(question.topic,question.id)||kept.has(question.id))continue;
      const {id,topic}=question;
      const prompt=portableText(question.prompt,10000),answer=portableText(question.answer,6000);
      const choices=Array.isArray(question.choices)?question.choices.map(choice=>portableText(choice,6000)):[];
      if(prompt&&answer&&choices.length>=2&&choices.length<=12&&choices.includes(answer)){
        kept.set(id,{id,topic,prompt,answer,choices,why:portableText(question.why,10000),typeable:question.typeable===true,
          lastPick:typeof question.lastPick==='string'?question.lastPick.slice(0,1000):'',
          diagramMissing:Boolean(question.diagramMissing||question.viz||question.chart)});
      }
    }
    return [...kept.values()].sort((a,b)=>a.id.localeCompare(b.id));
  }

  function snapshot(course,state){
    const ids=topicIdsFor(course);
    const cards=cardsFor(ids).filter(card=>Number.isInteger(state.cards?.[card.id])&&
      state.cards[card.id]>0&&state.cards[card.id]<=5);
    const counts={},attempts={};
    for(const id of ids){
      const history=Object.entries(state.answerAttempts?.[id]||{})
        .filter(([key,outcome])=>validAttemptId(key)&&(outcome===0||outcome===1))
        .sort(([left],[right])=>left.localeCompare(right));
      if(history.length)attempts[id]=Object.fromEntries(history);
      const total=state.stats?.[id];
      if(!validCounts(total))continue;
      const logged=attemptTotals(attempts[id]);
      const baseline={r:total.r-logged.r,t:total.t-logged.t};
      if(validCounts(baseline)&&baseline.t)counts[id]=baseline;
    }
    return {
      schema,course,counts,attempts,missed:missedQuestions(state,new Set(ids)),
      lessons:ids.flatMap(id=>(LESSONS[id]||[]).flatMap((lesson,index)=>
        state.done?.[doneKey(id,index)]?[{topic:id,index,title:lesson.t}]:[])),
      cards:Object.fromEntries(cards.map(card=>[card.id,state.cards[card.id]]).sort(([a],[b])=>a.localeCompare(b))),
      reading:[...readingIdsFor(course)].filter(id=>state.readingPlans?.[course]?.[id]),
      scores:(Array.isArray(state.exams)?state.exams:[]).filter(score=>score?.c===course&&validScore(score))
        .map(({d,r,n})=>({d,r,n}))
    };
  }

  function validate(file){
    if(!isRecord(file)||![schema,attemptSchema,legacySchema].includes(file.schema)||typeof file.course!=='string'){
      throw Error('Choose a course progress JSON file exported from StudyGOAT.');
    }
    const {course,counts,lessons,cards,reading,scores}=file;
    if(!Object.hasOwn(COURSES,course)){
      throw Error('This course is missing here. Update StudyGOAT or open the matching custom class first.');
    }
    const ids=topicIdsFor(course),known=new Set(ids),knownCards=new Set(cardsFor(ids).map(card=>card.id));
    const knownReading=readingIdsFor(course);
    const attempts=file.schema===legacySchema?{}:file.attempts;
    const missed=file.schema===schema?file.missed:[];
    const missedKeys=new Set();
    const validText=(value,max)=>typeof value==='string'&&value.length<=max;
    const validMissed=Array.isArray(missed)&&missed.every(q=>{
      if(!known.has(q?.topic)||!missedId(q.topic,q.id)||missedKeys.has(q.id)||
         !q.prompt||!validText(q.prompt,10000)||!q.answer||!validText(q.answer,6000)||
         !validText(q.why,10000)||typeof q.typeable!=='boolean'||
         q.lastPick!==undefined&&!validText(q.lastPick,1000)||
         q.diagramMissing!==undefined&&typeof q.diagramMissing!=='boolean'||
         !Array.isArray(q.choices)||q.choices.length<2||q.choices.length>12||
         !q.choices.includes(q.answer)||!q.choices.every(choice=>validText(choice,6000)))return false;
      missedKeys.add(q.id);
      return true;
    });
    const seen=new Set();
    const validAttempts=isRecord(attempts)&&Object.entries(attempts).every(([topic,history])=>
      known.has(topic)&&isRecord(history)&&Object.entries(history).every(([id,outcome])=>{
        if(!validAttemptId(id)||(outcome!==0&&outcome!==1)||seen.has(id))return false;
        seen.add(id);
        return true;
      }));
    if(!validMissed||!validAttempts||!isRecord(counts)||!Object.entries(counts).every(([id,value])=>known.has(id)&&validCounts(value))||
      !Array.isArray(lessons)||!lessons.every(lesson=>known.has(lesson?.topic)&&
        Number.isInteger(lesson.index)&&lesson.index>=0&&typeof lesson.title==='string'&&
        LESSONS[lesson.topic]?.[lesson.index]?.t===lesson.title)||
      !isRecord(cards)||!Object.entries(cards).every(([id,value])=>knownCards.has(id)&&
        Number.isInteger(value)&&value>=1&&value<=5)||
      !Array.isArray(reading)||!reading.every(id=>knownReading.has(id))||
      !Array.isArray(scores)||scores.length>1000||!scores.every(validScore)){
      throw Error('Some data does not match this course. Use the same course version on both computers and export a fresh copy.');
    }
    return {schema,course,counts,attempts,missed:missed.map(({id,topic,prompt,answer,choices,why,typeable,lastPick='',diagramMissing=false})=>
      ({id,topic,prompt,answer,choices,why,typeable,lastPick,diagramMissing})),lessons,cards,reading,scores:scores.map(({d,r,n})=>({d,r,n}))};
  }

  function conflicts(local,incoming){
    return Object.entries(incoming.counts).flatMap(([id,fromFile])=>{
      const onDevice=local.counts[id];
      return onDevice?.t&&fromFile.t&&(onDevice.r!==fromFile.r||onDevice.t!==fromFile.t)?[{id,onDevice,fromFile}]:[];
    });
  }

  function combine(state,local,incoming,useFileCounts){
    const course=incoming.course;
    compareAttempts(local,incoming);
    const next={...state,stats:{...state.stats},answerAttempts:{...state.answerAttempts},
      done:{...state.done},cards:{...state.cards},readingPlans:{...state.readingPlans}};
    for(const id of new Set([...Object.keys(incoming.counts),...Object.keys(incoming.attempts)])){
      const fromFile=incoming.counts[id],onDevice=local.counts[id];
      const baseline=(fromFile?.t&&(!onDevice?.t||useFileCounts)?fromFile:onDevice)||{r:0,t:0};
      const attempts={...local.attempts[id],...incoming.attempts[id]};
      const logged=attemptTotals(attempts);
      const total={r:baseline.r+logged.r,t:baseline.t+logged.t};
      if(!validCounts(total))throw Error('The combined answer totals are too large.');
      if(total.t)next.stats[id]=total;
      if(logged.t)next.answerAttempts[id]=attempts;
    }
    for(const {topic,index} of incoming.lessons)next.done[doneKey(topic,index)]=1;
    for(const [id,level] of Object.entries(incoming.cards))next.cards[id]=Math.max(next.cards[id]||0,level);
    const checks={...next.readingPlans[course]};
    for(const id of incoming.reading)checks[id]=true;
    if(incoming.reading.length)next.readingPlans[course]=checks;
    next.exams=Array.isArray(state.exams)?state.exams.slice():[];
    const seen=new Set(local.scores.map(scoreKey));
    for(const score of incoming.scores){
      const key=scoreKey(score);
      if(seen.has(key))continue;
      next.exams.push({...score,c:course});
      seen.add(key);
    }
    const existingMisses=new Set((state.missed||[]).map(q=>q.id));
    next.missed=(state.missed||[]).concat(incoming.missed.filter(q=>!existingMisses.has(q.id)).map(q=>({
      id:q.id,topic:q.topic,prompt:esc(q.prompt),answer:esc(q.answer),choices:q.choices.map(esc),
      why:esc(q.why),viz:'',typeable:q.typeable,lastPick:q.lastPick,diagramMissing:q.diagramMissing
    })));
    return next;
  }

  function importSummary(before,incoming,after,useFile){
    const added=compareAttempts(before,incoming);
    return {
      added,alreadySaved:uniqueAttempts(incoming.attempts).size-added,
      older:conflicts(before,incoming).map(({id})=>({id,useFile,...after.counts[id]})),
      missed:after.missed.length-before.missed.length,
      lessons:after.lessons.length-before.lessons.length,
      cards:Object.entries(after.cards).filter(([id,level])=>level>(before.cards[id]||0)).length,
      reading:after.reading.length-before.reading.length,
      scores:after.scores.length-before.scores.length
    };
  }

  function revertCourse(state,before,after){
    const course=before.course;
    const next={...state,stats:{...state.stats},answerAttempts:{...state.answerAttempts},
      done:{...state.done},cards:{...state.cards},readingPlans:{...state.readingPlans}};
    for(const id of new Set([...Object.keys(after.counts),...Object.keys(after.attempts)])){
      const baseline=before.counts[id]||{r:0,t:0},logged=attemptTotals(before.attempts[id]);
      if(baseline.t||logged.t)next.stats[id]={r:baseline.r+logged.r,t:baseline.t+logged.t};
      else delete next.stats[id];
      if(logged.t)next.answerAttempts[id]=before.attempts[id];
      else delete next.answerAttempts[id];
    }
    const completed=new Set(before.lessons.map(({topic,index})=>doneKey(topic,index)));
    for(const {topic,index} of after.lessons){
      const key=doneKey(topic,index);
      if(!completed.has(key))delete next.done[key];
    }
    for(const id of Object.keys(after.cards)){
      if(Object.hasOwn(before.cards,id))next.cards[id]=before.cards[id];
      else delete next.cards[id];
    }
    const checks={...next.readingPlans[course]},beforeChecks=new Set(before.reading);
    for(const id of after.reading)if(!beforeChecks.has(id))delete checks[id];
    if(Object.keys(checks).length)next.readingPlans[course]=checks;
    else delete next.readingPlans[course];
    const beforeScores=new Set(before.scores.map(scoreKey));
    const addedScores=new Set(after.scores.map(scoreKey).filter(key=>!beforeScores.has(key)));
    next.exams=(state.exams||[]).filter(score=>score.c!==course||!addedScores.has(scoreKey(score)));
    const beforeMisses=new Set(before.missed.map(q=>q.id));
    const addedMisses=new Set(after.missed.filter(q=>!beforeMisses.has(q.id)).map(q=>q.id));
    next.missed=(state.missed||[]).filter(q=>!addedMisses.has(q.id));
    return next;
  }

  function readRecovery(){
    try{return JSON.parse(localStorage.getItem(recoveryKey)||'null');}catch(e){return null;}
  }

  function persistProgress(state){
    state.ts=Math.max(Date.now(),Number(state.ts||0)+1);
    localStorage.setItem(progressKey,JSON.stringify(state));
    S=state;
    queueCloud('progress');
    hud();
  }

  function latestProgress(){
    try{
      const saved=JSON.parse(localStorage.getItem(progressKey)||'null');
      return saved?.stats&&Number(saved.ts)>=Number(S.ts||0)?saved:S;
    }catch(e){return S;}
  }

  function download(file,name){
    const url=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;link.download='StudyGOAT-'+file.course+'-'+name+'.json';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  const style=document.createElement('style');
  style.textContent=
    '.transfer-dialog{width:min(660px,calc(100% - 24px));max-height:88dvh;overflow:auto;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:16px;padding:20px}'+
    '.transfer-dialog::backdrop{background:#030915c9}.transfer-dialog h3{margin:18px 0 6px}.transfer-dialog label{display:block;margin:6px 0}.transfer-dialog input[type=file]{max-width:100%}.transfer-dialog .transfer-results{margin:12px 0}.transfer-dialog select{width:100%}';
  document.head.appendChild(style);
  const dialog=document.createElement('dialog');
  dialog.className='transfer-dialog';
  dialog.setAttribute('aria-labelledby','transfer-title');
  dialog.addEventListener('click',closeOnBackdrop);
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.innerHTML='<div class="settings-head"><h2 id="transfer-title">Transfer course progress</h2><button type="button" id="transfer-close">Close</button></div>'+
    '<p>Export progress from one computer and preview it on the other. The import adds to the matching course and leaves its lessons, uploads, and app files in place.</p>'+
    '<h3>Export</h3><label>Course<select id="transfer-course" data-inline-search="Search export courses" data-search-noun="course"></select></label>'+
    '<label><input type="checkbox" id="transfer-include-misses" checked> Include saved mistakes as text</label>'+
    '<div class="row"><button type="button" id="transfer-download">Download course progress</button></div>'+
    '<h3>Import</h3><label>Course progress file <input id="transfer-file" type="file" accept=".json,application/json"></label>'+
    '<div id="transfer-preview" class="transfer-results" hidden></div>'+
    '<p id="transfer-status" role="status"></p><section id="transfer-summary" hidden></section>'+
    '<div class="row"><button type="button" id="transfer-undo" hidden>Undo last import</button>'+
    '<button type="button" id="transfer-recovery" hidden>Download pre-import copy</button></div>';
  document.body.appendChild(dialog);

  const element=id=>dialog.querySelector('#'+id);
  const select=element('transfer-course'),input=element('transfer-file');
  const preview=element('transfer-preview'),status=element('transfer-status'),recoveryButton=element('transfer-recovery');
  const summary=element('transfer-summary'),undoButton=element('transfer-undo');
  let selection=0;
  function append(parent,tag,text){
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    parent.appendChild(node);
    return node;
  }
  function renderSummary(){
    const log=readRecovery(),report=log?.summary;
    recoveryButton.hidden=!log;
    undoButton.hidden=!log?.after;
    summary.hidden=!report;
    summary.replaceChildren();
    if(!report||!Object.hasOwn(COURSES,log.before?.course))return;
    append(summary,'h3','Last import · '+courseName(log.before.course));
    append(summary,'p',report.added+' new answer '+(report.added===1?'attempt added':'attempts added')+' · '+report.alreadySaved+' already saved');
    append(summary,'p',report.lessons+' lessons added · '+report.cards+' flashcards updated · '+
      report.reading+' reading checks added · '+report.scores+' test scores added · '+(report.missed||0)+' mistakes added');
    if(report.older.length){
      const details=append(summary,'details');append(details,'summary','Older answer totals kept');
      const list=append(details,'ul');
      for(const {id,useFile,r,t} of report.older)if(Object.hasOwn(TOPICS,id)){
        append(list,'li',TOPICS[id].name+' · '+r+'/'+t+' from '+(useFile?'the imported file':'this computer'));
      }
    }
  }
  function renderPreview(incoming,local){
    preview.hidden=false;
    preview.replaceChildren();
    append(preview,'h3',courseName(incoming.course));
    const newAnswers=compareAttempts(local,incoming);
    const questions=uniqueAttempts(incoming.attempts).size+
      Object.values(incoming.counts).reduce((total,row)=>total+row.t,0);
    append(preview,'p',questions+' answers recorded · '+incoming.lessons.length+' lessons completed · '+
      Object.keys(incoming.cards).length+' flashcards · '+incoming.reading.length+' reading checks · '+incoming.scores.length+' practice-test scores · '+incoming.missed.length+' saved mistakes');
    append(preview,'p',newAnswers+' new answer '+(newAnswers===1?'attempt':'attempts')+' with unique IDs. Previously imported attempts are counted once.');
    const overlap=conflicts(local,incoming);
    let useFile=null;
    if(overlap.length){
      const choice=append(preview,'fieldset');
      append(choice,'legend','Answer counts differ for '+overlap.length+(overlap.length===1?' topic':' topics'));
      const keep=append(append(choice,'label'),'input');
      keep.type='radio';keep.name='transfer-counts';keep.checked=true;
      keep.parentElement.append(' Keep this computer’s counts for overlapping topics');
      useFile=append(append(choice,'label'),'input');
      useFile.type='radio';useFile.name='transfer-counts';
      useFile.parentElement.append(' Use the file’s counts for overlapping topics');
      append(choice,'p','These older totals do not have individual answer IDs. Choose one total per overlapping topic. Newer attempts are combined separately.');
      const details=append(choice,'details');append(details,'summary','Compare topic counts');
      const list=append(details,'ul');
      overlap.forEach(({id,onDevice,fromFile})=>append(list,'li',
        TOPICS[id].name+' · This computer '+onDevice.r+'/'+onDevice.t+' · File '+fromFile.r+'/'+fromFile.t));
    }
    append(preview,'p','Completed lessons and reading checks are combined. Flashcards keep the higher mastery level.').className='hint';
    const apply=append(preview,'button','Import this course');
    apply.type='button';
    apply.className='primary';
    apply.onclick=()=>{
      try{
        const active=latestProgress();
        const fresh=snapshot(incoming.course,active);
        if(!sameSnapshot(fresh,local)){
          renderPreview(incoming,fresh);
          status.textContent='Progress changed since the preview. Review the updated comparison before importing.';
          return;
        }
        const useIncoming=useFile?.checked===true;
        const next=combine(active,fresh,incoming,useIncoming);
        const after=snapshot(incoming.course,next);
        if(sameSnapshot(after,fresh)){
          status.textContent='This course already contains the progress from this file with the selected options.';
          preview.hidden=true;
          input.value='';
          return;
        }
        const previous=localStorage.getItem(recoveryKey);
        try{
          localStorage.setItem(recoveryKey,JSON.stringify({before:fresh,after,summary:importSummary(fresh,incoming,after,useIncoming)}));
          persistProgress(next);
        }catch(e){
          if(previous===null)localStorage.removeItem(recoveryKey);
          else localStorage.setItem(recoveryKey,previous);
          throw e;
        }
        preview.hidden=true;
        input.value='';
        renderSummary();
        status.textContent='Imported '+courseName(incoming.course)+'. A copy of this computer’s earlier progress is available below.';
      }catch(e){
        status.textContent='Could not save the import. The current progress was kept.';
      }
    };
  }
  input.onchange=async()=>{
    const request=++selection;
    preview.hidden=true;preview.replaceChildren();status.textContent='';
    const file=input.files?.[0];
    if(!file)return;
    try{
      if(file.size>5_000_000)throw Error('The course progress file must be under 5 MB.');
      const incoming=validate(JSON.parse(await file.text()));
      if(request!==selection)return;
      renderPreview(incoming,snapshot(incoming.course,latestProgress()));
    }catch(e){
      if(request===selection){
        preview.hidden=true;preview.replaceChildren();
        status.textContent=e instanceof SyntaxError?
          'This file could not be read as JSON. Export course progress from StudyGOAT and try again.':e.message;
      }
    }
  };
  element('transfer-download').onclick=()=>{
    try{
      const file=snapshot(select.value,latestProgress());
      if(!element('transfer-include-misses').checked)file.missed=[];
      download(file,'progress');status.textContent='Course progress file downloaded.';
    }
    catch(e){status.textContent='Could not export course progress from this browser.';}
  };
  recoveryButton.onclick=()=>{
    try{
      const log=readRecovery();
      if(log)download(validate(log.before||log),'before-import');
    }catch(e){status.textContent='Could not export the earlier progress.';}
  };
  undoButton.onclick=()=>{
    try{
      const log=readRecovery();
      if(!log?.after)return renderSummary();
      const before=validate(log.before),after=validate(log.after);
      const active=latestProgress();
      const live=snapshot(before.course,active);
      if(log.after.schema!==schema)before.missed=after.missed=live.missed;
      if(before.course!==after.course||!sameSnapshot(live,after)){
        status.textContent='This course has changed since the import. Undo would remove newer progress. You can still download the pre-import copy.';
        return;
      }
      persistProgress(revertCourse(active,before,after));
      // Retain the pre-import download while removing the one-use undo.
      localStorage.setItem(recoveryKey,JSON.stringify(before));
      selection++;input.value='';preview.hidden=true;
      renderSummary();
      status.textContent='Undid the last import for '+courseName(before.course)+'.';
    }catch(e){status.textContent='Could not undo the import. Check browser storage and try again.';}
  };
  element('transfer-close').onclick=()=>dialog.close();
  function open(){
    if(dialog.open)return;
    selection++;
    const courseSearch=dialog.querySelector('.choice-search-inline input');
    if(courseSearch){courseSearch.value='';courseSearch.dispatchEvent(new Event('input'));}
    input.value='';preview.hidden=true;preview.replaceChildren();status.textContent='';
    select.replaceChildren();
    Object.keys(COURSES).sort((a,b)=>courseName(a).localeCompare(courseName(b))).forEach(id=>{
      const option=append(select,'option',courseName(id));option.value=id;
    });
    if(COURSES[CC])select.value=CC;
    element('transfer-include-misses').checked=true;
    renderSummary();
    dialog.showModal();
  }
  window.courseTransfer={open};
}
installCourseTransfer();
