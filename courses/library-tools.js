/* Local course organization, browser storage, and course-scoped removal. */
function installLibraryTools(){
  const key='studygoat-library-v1';
  const progressKey='cs315trainer',customKey='sg_custom';
  const lessonKey='studygoat-last-lesson-v1',recoveryKey='studygoat-course-transfer-recovery-v1';
  const categories={classes:'Classes',certifications:'Certifications',government:'Government training prep',driving:'Driving Tests'};
  const fromStorage=(name,fallback)=>{
    try{return JSON.parse(localStorage.getItem(name)||'null')??fallback;}catch(e){return fallback;}
  };
  let prefs=fromStorage(key,{})||{};
  // Older versions placed government and shared driving entries in Certifications
  // in the organizer. Preserve intentional ordering/visibility in the correct group.
  if(prefs&&typeof prefs==='object'){
    for(const field of ['order','hidden']){
      const list=Array.isArray(prefs.certifications?.[field])?prefs.certifications[field]:[];
      for(const group of ['government','driving']){
        const moved=list.filter(id=>Object.hasOwn(COURSES,id)&&registryGroup(id)===group);
        if(!moved.length)continue;
        const target=prefs[group]||{};
        prefs[group]={...target,[field]:[...new Set([...(Array.isArray(target[field])?target[field]:[]),...moved])]};
        prefs.certifications={...prefs.certifications,[field]:prefs.certifications[field].filter(id=>!moved.includes(id))};
      }
    }
  }

  function preference(group){
    const value=prefs[group];
    return {order:Array.isArray(value?.order)?value.order:[],
      hidden:Array.isArray(value?.hidden)?value.hidden:[],list:value?.list===true};
  }
  function update(group,patch){
    const next={...prefs,[group]:{...preference(group),...patch}};
    localStorage.setItem(key,JSON.stringify(next));
    prefs=next;
  }
  function ordered(group,ids,showHidden=false){
    const {order,hidden}=preference(group);
    return [...new Set([...order.filter(id=>ids.includes(id)),...ids])].filter(id=>showHidden||!hidden.includes(id));
  }
  function courseIds(group){
    return Object.keys(COURSES).filter(id=>registryGroup(id)===group);
  }
  const hidden=(group,id)=>preference(group).hidden.includes(id);
  const courseLabel=id=>COURSES[id].code+' · '+COURSES[id].name;
  const topicsFor=course=>Object.keys(TOPICS).filter(id=>TOPICS[id].course===course);
  const filtered=(obj,test)=>Object.fromEntries(Object.entries(obj||{}).filter(([id,value])=>test(id,value)));
  const omit=(obj,slice)=>filtered(obj,id=>!Object.hasOwn(slice,id));
  const arrayPart=(list,test)=>(Array.isArray(list)?list:[]).filter(test);
  const bytes=value=>new TextEncoder().encode(typeof value==='string'?value:JSON.stringify(value??null)).length;
  const size=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';

  function courseRecords(course,state){
    const topics=new Set(topicsFor(course));
    const onCourse=row=>row?.course===course||row?.c===course;
    const byTopic=row=>topics.has(row?.topic);
    const card=([kind,topic])=>{
      if(kind==='g'||kind==='b'||kind==='r'||kind==='m')return topics.has(topic);
      return false;
    };
    const slice={};
    for(const name of ['stats','answerAttempts']){
      slice[name]=filtered(state[name],id=>topics.has(id));
    }
    slice.done=filtered(state.done,id=>topics.has(id.split(':')[0]));
    for(const name of ['cards','recall','reviewCards']){
      slice[name]=filtered(state[name],id=>card(id.split('|')));
    }
    for(const name of ['readingPlans','bests','reviewPace']){
      slice[name]=filtered(state[name],id=>id===course);
    }
    for(const name of ['questionFlags','studyReview','diagnoses']){
      slice[name]=filtered(state[name],(_,row)=>byTopic(row)||onCourse(row));
    }
    for(const name of ['exams','reviews','preps','suiteGameResults','studyFeedback']){
      slice[name]=arrayPart(state[name],row=>onCourse(row)||(name==='preps'&&course==='cs315'&&!row?.course));
    }
    slice.missed=arrayPart(state.missed,byTopic);
    return slice;
  }
  function courseLocalKeys(course){
    const keys=[quizStorageKey(course),practiceTestKey(course),'studygoat-tutor-v1:'+course];
    const lesson=fromStorage(lessonKey,null),recovery=fromStorage(recoveryKey,null);
    if(lesson&&TOPICS[lesson.id]?.course===course)keys.push(lessonKey);
    if((recovery?.before||recovery)?.course===course)keys.push(recoveryKey);
    return keys;
  }
  const courseModules={cs315:'cs315Lab',technician:'technicianPool'};
  function supplementalProgress(course,state){
    const module=courseModules[course];
    return {module,data:module?state[module]:undefined,
      examSession:state.examBlueprint?.session?.course===course?state.examBlueprint.session:null,
      examAttempts:arrayPart(state.examBlueprint?.attempts,row=>row?.course===course),
      audio:state.audioPlaylist?.course===course?state.audioPlaylist:null,
      game:state.studyGameSession?.course===course?state.studyGameSession:null};
  }
  function uploads(course){
    const topics=new Set(topicsFor(course));
    return {courses:filtered(CUSTOM.courses,id=>id===course),
      topics:filtered(CUSTOM.topics,(_,entry)=>entry?.course===course),
      batches:filtered(CUSTOM.batches,(_,entry)=>entry?.course===course),
      extra:filtered(CUSTOM.extra,id=>topics.has(id))};
  }
  function savedBytes(course,state){
    const {module,...supplemental}=supplementalProgress(course,state);
    const objects=[courseRecords(course,state),uploads(course),supplemental];
    let total=0;
    for(const values of objects){
      for(const value of Object.values(values)){
        if(value&&Object.keys(value).length)total+=bytes(value);
      }
    }
    for(const name of courseLocalKeys(course)){
      const value=localStorage.getItem(name);
      if(value!==null)total+=bytes(name)+bytes(value);
    }
    return total;
  }
  function studyContentBytes(course){
    if(COURSES[course].custom)return 0;
    const track=window.STUDYGOAT_CATALOG?.tracks.find(item=>item.id===course);
    if(track)return bytes(track);
    return topicsFor(course).reduce((sum,id)=>{
      const base=BASEC[id];
      return sum+bytes({notes:base?.notes||TOPICS[id].notes,bank:base?.bank||BANK[id],
        glossary:base?.gloss||GLOSS[id],lessons:base?.lessons||LESSONS[id]});
    },0);
  }
  function localTotal(){
    let total=0;
    for(let i=0;i<localStorage.length;i++){
      const name=localStorage.key(i);
      if(name&&/^(?:cs315trainer$|studygoat-|sg_)/.test(name)){
        const value=localStorage.getItem(name);
        if(value!==null)total+=bytes(name)+bytes(value);
      }
    }
    return total;
  }
  function patchProgress(course,state){
    const slice=courseRecords(course,state),extra=supplementalProgress(course,state),next={...state};
    for(const [name,entries] of Object.entries(slice)){
      if(!state[name]||!Object.keys(entries).length)continue;
      next[name]=Array.isArray(entries)?state[name].filter(row=>!entries.includes(row)):omit(state[name],entries);
    }
    if(extra.module)delete next[extra.module];
    if(extra.audio)delete next.audioPlaylist;
    if(extra.game)delete next.studyGameSession;
    if(state.examBlueprint&&(extra.examSession||extra.examAttempts.length)){
      const attempts=state.examBlueprint.attempts||[];
      const remaining=attempts.filter(row=>row?.course!==course);
      const session=extra.examSession?null:state.examBlueprint.session;
      next.examBlueprint={...state.examBlueprint,attempts:remaining,session:
        Number.isInteger(session?.attemptIndex)?{...session,attemptIndex:remaining.indexOf(attempts[session.attemptIndex])}:session};
    }
    return next;
  }

  function clearCourse(course,removeClass){
    if(!Object.hasOwn(COURSES,course)||removeClass&&!COURSES[course].custom)throw Error('This course cannot be deleted.');
    if(BLD.busy&&BLD.cid===course)throw Error('Finish building the class before removing it.');
    const current=fromStorage(progressKey,S);
    const state=Number(current?.ts)>=Number(S.ts||0)?current:S;
    const next=patchProgress(course,state);
    next.ts=Math.max(Date.now(),Number(state.ts||0)+1);
    const source=removeClass?uploads(course):null;
    const data=source?{...CUSTOM}:null;
    const deletionKeys=[];
    if(source){
      const prefixes={courses:'cc',topics:'ct',batches:'cb',extra:'cx'};
      for(const [name,entries] of Object.entries(source)){
        data[name]=omit(CUSTOM[name],entries);
        for(const id of Object.keys(entries))deletionKeys.push(prefixes[name]+'-'+id);
      }
      if(next.course===course)next.course='cs315';
    }
    const writes=new Map([[progressKey,JSON.stringify(next)],...courseLocalKeys(course).map(name=>[name,null])]);
    if(data)writes.set(customKey,JSON.stringify(data));
    const previous=new Map([...writes.keys()].map(name=>[name,localStorage.getItem(name)]));
    const put=(name,value)=>value===null?localStorage.removeItem(name):localStorage.setItem(name,value);
    const changed=[];
    try{
      for(const [name,value] of writes){
        put(name,value);
        changed.push(name);
      }
    }catch(e){
      for(const name of changed.reverse())put(name,previous.get(name));
      throw e;
    }
    S=next;
    if(TUT.course===course){TUT.ctl?.abort();TUT.course=null;TUT.turns=[];}
    queueCloud('progress');
    if(data){
      CUSTOM=data;
      for(const id of Object.keys(source.topics)){
        for(const map of [TOPICS,LESSONS,BANK,GLOSS,CODE,VIDS,SRCH])delete map[id];
      }
      delete COURSES[course];
      for(const id of deletionKeys)queueCloud(id);
      if(CC===course){CC='cs315';activePrep=null;menu();}
      if(BLD.cid===course)BLD.cid=null;
    }
    if(!removeClass&&CC===course&&screen!=='menu')home();
    hud();
  }

  const add=(parent,tag,text)=>{
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    parent.append(el);
    return el;
  };
  const button=(parent,text,fn)=>{
    const el=add(parent,'button',text);el.type='button';el.onclick=fn;
    return el;
  };
  const style=add(document.head,'style');
  style.textContent='.library-dialog{width:min(700px,calc(100% - 24px));max-height:88dvh;overflow:auto;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:20px}.library-dialog::backdrop{background:#030915c9}.library-dialog .row{margin:8px 0}.library-group{display:grid;gap:10px;margin:16px 0}.library-item{padding:10px;border:1px solid var(--line);border-radius:10px;overflow-wrap:anywhere}.library-list{grid-template-columns:minmax(0,1fr)!important}#view>.library-topic-tools{margin:18px 0}.library-storage{display:grid;gap:8px}.library-storage summary{cursor:pointer}.library-storage li{overflow-wrap:anywhere}.library-dialog select{max-width:100%}';
  const dialog=add(document.body,'dialog');
  style.textContent+='.library-topic-tools .row{align-items:flex-end;margin-top:0}.library-topic-tools label{flex:1 1 220px;max-width:540px;min-width:0}.library-topic-status{margin:0}.library-topic-status:not(:empty){margin-top:8px}';
  dialog.className='library-dialog';
  dialog.setAttribute('aria-labelledby','libraryTitle');
  dialog.addEventListener('click',closeOnBackdrop);
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.addEventListener('close',()=>{
    const button=document.getElementById('manageCourseCategory')||document.getElementById('manageDrivingCourses');
    if(document.activeElement===document.body)button?.focus();
  });
  let group='classes',refresh=null;
  const title=add(dialog,'h2','Organize study list');title.id='libraryTitle';
  const controls=add(dialog,'div');controls.className='row';
  const categorySelect=add(add(controls,'label','Category '),'select');
  for(const [id,label] of Object.entries(categories))add(categorySelect,'option',label).value=id;
  const layout=add(add(controls,'label','Layout '),'select');
  add(layout,'option','Grid').value='grid';add(layout,'option','List').value='list';
  button(controls,'Close',()=>dialog.close());
  const status=add(dialog,'p');status.setAttribute('role','status');
  const items=add(dialog,'div');items.className='library-group';
  let itemSearch;

  function render(){
    const courseGroup=Object.hasOwn(categories,group);
    categorySelect.parentElement.hidden=!courseGroup;
    layout.parentElement.hidden=group==='driving';
    categorySelect.value=group;
    layout.value=preference(group).list?'list':'grid';
    title.textContent=courseGroup?'Organize '+categories[group]:'Organize topics';
    items.replaceChildren();
    const ids=ordered(group,courseGroup?courseIds(group):topicsFor(group.slice(7)),true);
    ids.forEach((id,index)=>{
      const name=courseGroup?courseLabel(id):TOPICS[id].name;
      const row=add(items,'div');row.className='library-item';row.dataset.itemId=id;
      add(row,'strong',name);
      if(courseGroup&&hidden(group,id))add(row,'span',' · Hidden from your list');
      const buttons=add(row,'div');buttons.className='row';
      function move(delta){
        const order=ids.slice();
        [order[index],order[index+delta]]=[order[index+delta],order[index]];
        if(change({order},name+' moved '+(delta<0?'earlier.':'later.'))){
          items.querySelector('[data-library-move="'+id+'-'+(delta<0?'up':'down')+'"]')?.focus();
        }
      }
      for(const [delta,label] of [[-1,'earlier'],[1,'later']]){
        const step=button(buttons,'Move '+label,()=>move(delta));
        step.setAttribute('aria-label','Move '+name+' '+label);
        step.dataset.libraryMove=id+'-'+(delta<0?'up':'down');
        step.disabled=index+delta<0||index+delta>=ids.length;
      }
      if(!courseGroup)return;
      const isHidden=hidden(group,id);
      const visibility=button(buttons,isHidden?'Show course':'Hide course',()=>{
        const current=preference(group).hidden;
        change({hidden:isHidden?current.filter(value=>value!==id):[...current,id]},name+(isHidden?' shown.':' hidden.'));
      });
      visibility.setAttribute('aria-label',(isHidden?'Show ':'Hide ')+name);
      const removeClass=COURSES[id].custom===true;
      const remove=button(buttons,removeClass?'Delete custom class':'Clear saved progress',()=>{
        const message=removeClass?'Delete '+name+', its uploaded material and its saved progress?':
          'Clear saved progress for '+name+'? The included course will still be available.';
        if(!window.confirm(message+(DB?' This will also update your connected account.':'')))return;
        try{
          clearCourse(id,removeClass);
          refresh?.();render();
          status.textContent=name+(removeClass?' deleted.':' progress cleared.');
        }catch(e){status.textContent=BLD.busy&&BLD.cid===id?e.message:'Browser storage could not save this change.';}
      });
      remove.setAttribute('aria-label',(removeClass?'Delete ':'Clear saved progress for ')+name);
    });
    if(!ids.length)add(items,'p','No courses or topics here yet.');
    if(!itemSearch)itemSearch=window.choiceSearch?.addListSearch(items,'.library-item',{
      label:'Search this list',noun:'item',
      fields:row=>[row.querySelector('strong').textContent,row.dataset.itemId,...courseSearchFields(row.dataset.itemId)]
    });
    itemSearch?.refresh();
  }
  function change(patch,message){
    try{update(group,patch);refresh?.();render();status.textContent=message;return true;}
    catch(e){status.textContent='Browser storage could not save this change.';return false;}
  }
  categorySelect.onchange=()=>{group=categorySelect.value;status.textContent='';if(itemSearch)itemSearch.input.value='';render();};
  layout.onchange=()=>change({list:layout.value==='list'},'Layout saved.');
  function open(id,onChange){
    if(dialog.open)return;
    group=id;refresh=onChange;status.textContent='';if(itemSearch)itemSearch.input.value='';render();dialog.showModal();
  }

  function decorateTopics(){
    const cards=[...view.querySelectorAll('[data-library-topic]')];
    const grid=cards[0]?.parentElement;
    if(!grid)return;
    const groupId='topics:'+CC;
    const byId=new Map(cards.map(card=>[card.dataset.libraryTopic,card]));
    const terms=new Map([...byId.keys()].map(id=>{
      const topic=TOPICS[id];
      const fields=[topic.name,topic.short||'',topic.lec||'',id,...(LESSONS[id]||[]).map(lesson=>stripH(lesson.t))];
      return [id,fields];
    }));
    const toolbar=document.createElement('div');toolbar.className='library-topic-tools';
    const controls=add(toolbar,'div');controls.className='row';
    const search=add(add(controls,'label','Search topics'),'input');
    search.type='search';search.autocomplete='off';
    search.placeholder='Topic, lesson, or objective code';
    const status=add(toolbar,'p');status.className='hint library-topic-status';
    status.setAttribute('role','status');
    function filterTopics(){
      const query=search.value.trim();
      const ids=ordered(groupId,[...byId.keys()]).filter(id=>searchMatches(query,...terms.get(id)));
      grid.classList.toggle('library-list',preference(groupId).list);
      grid.replaceChildren(...ids.map(id=>byId.get(id)));
      status.textContent=!query?'':ids.length?ids.length+(ids.length===1?' topic found.':' topics found.'):'No topics match your search.';
    }
    search.addEventListener('input',filterTopics);
    button(controls,'Organize topics',()=>open(groupId,filterTopics));
    grid.before(toolbar);
    filterTopics();
  }
  const previousHome=home;
  home=function(){previousHome();decorateTopics();};

  const previousSettings=settings;
  settings=function(){
    previousSettings();
    const card=settingsCard();
    if(!card)return;
    const details=add(card,'details');details.className='library-storage';
    add(details,'summary','Storage and course data');
    const report=add(details,'div');
    details.addEventListener('toggle',()=>{
      if(!details.open)return;
      report.replaceChildren();
      try{
        add(report,'p','Standalone app: about '+size(bytes(getPristine()))+'.');
        add(report,'p','StudyGOAT browser data: about '+size(localTotal())+'.');
        add(report,'p','Sizes are estimates. Included content is bundled with the app; clearing saved progress reduces browser data.');
        const rows=add(report,'ul'),state=fromStorage(progressKey,S);
        const courses=Object.keys(COURSES).map(id=>({id,saved:savedBytes(id,state),included:studyContentBytes(id)}));
        courses.sort((a,b)=>b.saved-a.saved||courseLabel(a.id).localeCompare(courseLabel(b.id)));
        for(const {id,saved,included} of courses){
          add(rows,'li',courseLabel(id)+' — '+size(saved)+' saved here'+(included?' · about '+size(included)+' included content':''));
        }
        window.choiceSearch?.addListSearch(rows,'li',{label:'Search course storage',noun:'course',minimum:5,
          fields:item=>[item.textContent]});
      }catch(e){add(report,'p','Browser storage could not be measured here.');}
    });
    button(card,'Organize courses',()=>open('classes',()=>{if(screen==='menu')menu();}));
    const jump=add(document.createElement('div'),'label','Jump to setting');
    const select=add(jump,'select');
    select.setAttribute('aria-label','Jump to setting'); select.id='settingsSectionJump';
    const top=add(select,'option','Choose a section');top.value='';
    const headings=[...card.querySelectorAll('h3'),card.querySelector('.goat-picker'),details].filter(Boolean);
    headings.forEach((heading,i)=>{
      const option=add(select,'option','Go to '+(heading.querySelector('legend,summary')?.textContent||heading.textContent));
      option.value=String(i);
    });
    select.onchange=()=>{
      const target=select.value!==''?headings[Number(select.value)]:null;
      if(target?.tagName==='DETAILS')target.open=true;
      target?.scrollIntoView({block:'start'});select.value='';
    };
    card.querySelector('.settings-head')?.after(jump);

  };
  window.libraryTools={open,ordered,hidden,clearCourse,
    hiddenCourse:id=>Object.keys(categories).some(group=>hidden(group,id)),list:group=>preference(group).list};
  if(screen==='menu'&&view.querySelector('#courseCategories'))menu();
}
installLibraryTools();
