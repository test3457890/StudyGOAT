/* Course creation without AI: a form, a plain text outline, or a JSON package.
   All three use the same validation, preview and duplicate checks. */
function installCourseAuthoring(){
  const make=(tag,parent,label)=>{const e=document.createElement(tag);if(label!==undefined)e.textContent=label;parent.appendChild(e);return e;};
  const lines=text=>String(text||'').split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  const MAX=2000000;
  const OUTLINE=`Course: DEMO 101 | Example course
Type: other
Tags: example, units

# Unit conversion
Source: Original author example

## Notes
- One kilometre equals 1,000 metres.

## Lesson: Convert kilometres to metres
- Multiply kilometres by 1,000.
- For 2 kilometres, multiply 2 by 1,000.
- The result is 2,000 metres.

## Flashcards
Kilometre :: 1,000 metres

## Questions
Q: How many metres equal 2 kilometres?
A: 2000
- 200
- 20
- 1002
Why: Multiply 2 by 1,000 because one kilometre has 1,000 metres.
`;
  // One readable format for people and AI. Every rejected line names its line number.
  function parseOutline(text){
    if(typeof text!=='string'||!text.trim())throw Error('Paste an outline or choose a text file first.');
    if(text.length>MAX)throw Error('Use an outline under 2 MB.');
    const course={code:'',name:'',kind:'other',tags:[]},topics=[];let topic=null,part='',lesson=null,question=null;
    const fail=(n,message)=>{throw Error('Line '+n+': '+message);};
    text.replace(/^\uFEFF/,'').split(/\r?\n/).forEach((raw,index)=>{
      const n=index+1,line=raw.trim();if(!line)return;let m;
      if((m=/^##\s*(.+)$/.exec(line))){
        if(!topic)fail(n,'Start a topic with "# Topic name" before this heading.');
        question=null;const title=m[1];
        if(/^notes$/i.test(title))part='notes';else if(/^flashcards$/i.test(title))part='gloss';else if(/^questions$/i.test(title))part='bank';
        else if((m=/^lesson:\s*(.+)$/i.exec(title))){part='lesson';lesson={t:m[1],steps:[]};topic.lessons.push(lesson);}
        else fail(n,'Use ## Notes, ## Lesson: name, ## Flashcards or ## Questions.');
        return;
      }
      if((m=/^#\s*(.+)$/.exec(line))){topic={name:m[1],lec:'',notes:[],lessons:[],gloss:[],bank:[]};topics.push(topic);part='';question=null;return;}
      if(!topic){
        if((m=/^course:\s*([^|]+)\|\s*(.+)$/i.exec(line))){course.code=m[1].trim();course.name=m[2];}
        else if((m=/^type:\s*(code|math|other)$/i.exec(line)))course.kind=m[1].toLowerCase();
        else if((m=/^tags:\s*(.*)$/i.exec(line)))course.tags=m[1].split(',').map(t=>t.trim()).filter(Boolean);
        else fail(n,'Before the first topic, use Course: CODE | Name, Type: code, math or other, and Tags.');
        return;
      }
      if((m=/^source:\s*(.+)$/i.exec(line))&&!part){topic.lec=m[1];return;}
      const item=/^[-*]\s+(.+)$/.exec(line)?.[1];
      if(part==='notes'){topic.notes.push(item||line);return;}
      if(part==='lesson'){lesson.steps.push({text:item||line});return;}
      if(part==='gloss'){const pair=line.split('::').map(t=>t.trim());if(pair.length!==2||!pair[0]||!pair[1])fail(n,'Write a flashcard as Term :: Definition.');topic.gloss.push(pair);return;}
      if(part==='bank'){
        if((m=/^q:\s*(.+)$/i.exec(line))){question={q:m[1],c:[],why:''};topic.bank.push(question);return;}
        if(!question)fail(n,'Start a question with Q:');
        if((m=/^a:\s*(.+)$/i.exec(line))){if(question.c.length)fail(n,'Put one A: line first, then the three wrong answers.');question.c.push(m[1]);return;}
        if((m=/^why:\s*(.+)$/i.exec(line))){question.why=m[1];return;}
        if(item){if(!question.c.length)fail(n,'Write the correct answer with A: before the wrong answers.');question.c.push(item);return;}
      }
      fail(n,'This line does not fit the outline format.');
    });
    return {schema:'studygoat-course-v1',course,topics};
  }
  // Plain messages that name the topic and question, before the strict shared validator runs.
  function problems(data){
    const out=[];
    if(!data||typeof data!=='object'||!Array.isArray(data.topics))return ['This is not a StudyGOAT course file. Use a template below.'];
    if(!data.course?.code?.trim?.()||!data.course?.name?.trim?.())out.push('Add a course code and a course name.');
    if(!data.topics.length)out.push('Add at least one topic.');
    data.topics.forEach((t,i)=>{
      const where='Topic '+(i+1)+(typeof t?.name==='string'&&t.name.trim()?' ('+t.name.trim().slice(0,60)+')':'');
      if(!buildText(t?.name))out.push(where+': add a name.');
      if(!buildText(t?.lec))out.push(where+': add a source or author note.');
      if(!buildTextList(t?.notes)||!t.notes.length)out.push(where+': add at least one note or lesson step.');
      if(!Array.isArray(t?.lessons)||!t.lessons.length||!t.lessons.every(buildLesson))out.push(where+': add a lesson with at least one step.');
      if(!Array.isArray(t?.bank)||!t.bank.length)out.push(where+': add at least one question.');
      else t.bank.forEach((q,n)=>{
        const at=where+', question '+(n+1)+': ';
        if(!buildText(q?.q))out.push(at+'add the question text.');
        else if(!buildTextList(q.c)||q.c.length!==4)out.push(at+'give one correct and three wrong answers.');
        else if(!buildChoices(q.c))out.push(at+'two answers are the same.');
        else if(!buildText(q.why))out.push(at+'add an explanation.');
        else if(!buildQuestion(q))out.push(at+'a "how many" question needs four number answers.');
      });
    });
    return out;
  }
  const same=text=>stripH(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function duplicates(pkg,target){
    const out=[],seen=new Map(),known=new Map();
    for(const [id,bank] of Object.entries(BANK))for(const q of bank||[])if(q?.q)known.set(same(q.q),id);
    for(const t of pkg.topics)for(const q of t.bank){
      const key=same(q.q);if(!key)continue;
      if(seen.has(key))out.push('"'+stripH(q.q).slice(0,90)+'" appears more than once in this course.');
      else if(known.has(key)){const topic=TOPICS[known.get(key)];out.push('"'+stripH(q.q).slice(0,90)+'" already exists in '+(COURSES[topic?.course]?.code||'another course')+'.');}
      seen.set(key,1);
    }
    if(!target&&Object.values(COURSES).some(c=>same(c.code)===same(pkg.course.code)&&same(c.name)===same(pkg.course.name)))out.push('A course with this code and name already exists. Importing makes a second one.');
    return out;
  }
  const myCourses=()=>Object.keys(CUSTOM.courses).filter(id=>COURSES[id]?.custom);
  function packageFrom(id){
    const c=CUSTOM.courses[id];
    return validateCoursePackage({schema:'studygoat-course-v1',course:{code:c.code,name:c.name,kind:['code','math','other'].includes(c.kind)?c.kind:'other',lang:c.lang,tags:c.tags||[]},
      topics:topicIds(id).map(t=>CUSTOM.topics[t]).map(t=>({...t,lec:t.lec||'Learner course'}))});
  }
  function saveFile(name,text,type){
    const url=URL.createObjectURL(new Blob([text],{type})),a=make('a',document.body);a.href=url;a.download=name;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  manualCourseCreator=function(){
    screen='builder';BLD.cid=null;LS=null;quiz=null;cur=null;activePrep=null;drawNav();
    view.innerHTML=`<div class="card author-form"><div class="row"><button id="manualBack">Back to Upload & build</button></div><h2>Create a course without AI</h2>
<p>Fill in the form, paste a text outline, or import a file. You will see a preview before anything is saved. Only use material you are allowed to use, and check every answer yourself.</p>
<label>Add to<select id="manualTarget"><option value="">A new course</option></select></label>
<details open><summary>Use the form</summary><div class="author-form"><div class="formrow"><label>Course code<input id="manualCode" maxlength="60"></label><label>Course name<input id="manualName" maxlength="160"></label><label>Type<select id="manualKind"><option value="other">General</option><option value="math">Math</option><option value="code">Coding</option></select></label></div>
<label>Search tags (comma-separated)<input id="manualTags" maxlength="600"></label><ul id="manualTopics"></ul>
<fieldset id="manualTopicFields"><legend>Topic</legend><label>Topic name<input id="manualTopic" maxlength="160"></label><label>Source or author note<input id="manualSource" maxlength="300"></label>
<label>Lesson / worked example (one step per line)<textarea id="manualSteps" rows="5"></textarea></label><label>Key notes (optional, one per line)<textarea id="manualNotes" rows="3"></textarea></label><label>Flashcards (optional, one per line: term :: definition)<textarea id="manualCards" rows="3"></textarea></label>
<div id="manualQuestions" class="author-form"></div><div class="row"><button id="manualMoreQuestions">Add another question</button><button id="manualNextTopic">Keep this topic and start another</button></div></fieldset>
<button id="manualPreview" class="primary">Preview manual course</button></div></details>
<details><summary>Paste or import a text outline</summary><div class="author-form"><p>A plain text file works well for writing many topics. Download the example to see the format.</p><div class="row"><button id="outlineTemplate">Download example outline</button></div><label>Text file (.txt or .md)<input id="outlineFile" type="file" accept=".txt,.md,text/plain,text/markdown"></label><label>Outline<textarea id="outlineText" rows="12" spellcheck="true"></textarea></label><button id="outlinePreview" class="primary">Preview outline</button></div></details>
<details><summary>Import or share a JSON package</summary><div class="author-form"><div class="row"><button id="manualTemplate">Download example JSON template</button></div><label>Import course JSON <input id="manualFile" type="file" accept=".json,application/json"></label><div id="manualExport"></div></div></details>
<p id="manualStatus" role="status"></p><ul id="manualProblems"></ul><div id="manualReview"></div></div>`;
    const get=id=>document.getElementById(id),status=get('manualStatus'),review=get('manualReview'),issues=get('manualProblems'),target=get('manualTarget');
    let kept=[],extra=0;
    get('manualBack').onclick=()=>builder();
    for(const id of myCourses())make('option',target,COURSES[id].code+' · '+COURSES[id].name).value=id;
    target.onchange=()=>{review.replaceChildren();const c=CUSTOM.courses[target.value];for(const id of ['manualCode','manualName','manualKind','manualTags'])get(id).disabled=!!c;if(c){get('manualCode').value=c.code;get('manualName').value=c.name;}};
    function question(){
      const n=extra++,suffix=n?'_'+n:'',box=make('fieldset',get('manualQuestions'));make('legend',box,'Question '+(n+1));
      const field=(id,label,tag,rows)=>{const e=make(tag,make('label',box,label));e.id=id+suffix;if(rows)e.rows=rows;return e;};
      field('manualQuestion','Practice question','textarea',2);field('manualCorrect','Correct answer','input');field('manualWrong','Wrong answers (3, one per line)','textarea',3);field('manualWhy','Explanation','textarea',3);
      return box;
    }
    function resetTopic(){for(const id of ['manualTopic','manualSource','manualSteps','manualNotes','manualCards'])get(id).value='';get('manualQuestions').replaceChildren();extra=0;question();}
    function readTopic(){
      const v=id=>get(id).value.trim(),steps=lines(v('manualSteps')),notes=lines(v('manualNotes')),name=v('manualTopic');
      const bank=[...get('manualQuestions').children].map(box=>{const [q,right,wrong,why]=box.querySelectorAll('input,textarea');return {q:q.value.trim(),c:[right.value.trim(),...lines(wrong.value)].filter(Boolean),why:why.value.trim()};}).filter((q,i)=>!i||q.q||q.c.length||q.why);
      const cards=lines(v('manualCards')).map((line,i)=>{const pair=line.split('::').map(t=>t.trim());if(pair.length!==2||!pair[0]||!pair[1])throw Error('Flashcard '+(i+1)+': write it as term :: definition.');return pair;});
      if(!name&&!steps.length&&!notes.length&&!cards.length&&!v('manualSource')&&bank.every(q=>!q.q&&!q.c.length&&!q.why))return null;
      return {name,lec:v('manualSource'),notes:notes.length?notes:steps,gloss:cards,lessons:[{t:name,steps:steps.map(text=>({text}))}],bank};
    }
    function drawKept(){
      const list=get('manualTopics');list.replaceChildren();
      kept.forEach((t,i)=>{const row=make('li',list,(t.name||'Untitled topic')+' · '+t.bank.length+' question'+(t.bank.length===1?'':'s')+' ');const b=make('button',row,'Remove');b.type='button';b.setAttribute('aria-label','Remove topic '+t.name);b.onclick=()=>{kept.splice(i,1);review.replaceChildren();drawKept();};});
    }
    function report(message,list=[]){status.textContent=message;issues.replaceChildren();for(const text of list.slice(0,30))make('li',issues,text);if(list.length>30)make('li',issues,(list.length-30)+' more.');}
    function prepare(data){
      review.replaceChildren();
      try{
        const id=target.value,own=CUSTOM.courses[id];
        if(own&&data?.course)data={...data,course:{code:own.code,name:own.name,kind:['code','math','other'].includes(own.kind)?own.kind:'other',tags:[]}};
        const wrong=problems(data);if(wrong.length){report('Fix these before importing:',wrong);return;}
        const pkg=validateCoursePackage(data);
        if(own){const names=new Set(topicIds(id).map(t=>buildTopicName(CUSTOM.topics[t].name))),clash=pkg.topics.filter(t=>names.has(buildTopicName(t.name)));if(clash.length){report('Rename these topics. The course already has them:',clash.map(t=>t.name));return;}}
        make('h3',review,pkg.course.code+' · '+pkg.course.name);
        if(pkg.course.tags.length)make('p',review,'Search tags: '+pkg.course.tags.join(', ')).className='hint';
        for(const t of pkg.topics){
          const box=make('details',review);make('summary',box,t.name+' · '+t.bank.length+' questions · '+t.lessons.length+' lessons · '+t.gloss.length+' flashcards');
          make('p',box,'Source: '+t.lec);
          for(const l of t.lessons){make('h4',box,l.t);const steps=make('ol',box);for(const s of l.steps)make('li',steps,stripH(s.text));}
          if(t.gloss.length){make('h4',box,'Flashcards');const cards=make('ul',box);for(const [a,b] of t.gloss)make('li',cards,a+': '+b);}
          make('h4',box,'Questions');
          for(const q of t.bank)make('p',box,q.q+' | Correct: '+q.c[0]+' | Alternatives: '+q.c.slice(1).join(' / ')+' | Explanation: '+q.why);
        }
        const twice=duplicates(pkg,own&&id);
        report('Valid structure. Review the content and answer keys before importing.'+(twice.length?' Possible duplicates:':''),twice);
        const apply=make('button',review,own?'Add to '+own.code:'Import as a new local course');apply.className='primary';
        apply.onclick=()=>{
          const cid=own?id:'u'+uidS(),next={...JSON.parse(JSON.stringify(CUSTOM)),ts:Date.now()};
          if(!own)next.courses[cid]={...pkg.course,prof:'Manually authored',color:'#77d8c0',badge:'📚',ts:Date.now()};
          for(const t of pkg.topics)next.topics['u'+uidS()]={...t,course:cid,auto:false,ts:Date.now()};
          try{localStorage.setItem('sg_custom',JSON.stringify(next));}
          catch{report('Could not save this course. Check browser storage.');return;}
          CUSTOM=next;safetyCopy.note(true);registerCustom();enterCourse(cid);
        };
      }catch(e){report(e?.detail||e?.message||'Invalid package. Check the template.');}
    }
    async function readFile(input,kind){
      const f=input.files[0];if(!f||f.size>MAX)throw Error('Choose a '+kind+' file under 2 MB.');return f.text();
    }
    get('manualMoreQuestions').onclick=()=>{if(extra>=50){report('Use the text outline for more than 50 questions in a topic.');return;}question().querySelector('textarea').focus();};
    get('manualNextTopic').onclick=()=>{
      try{const t=readTopic();if(!t){report('Fill in this topic first.');return;}
        const wrong=problems({course:{code:'x',name:'x'},topics:[t]});if(wrong.length){report('Fix this topic first:',wrong.map(w=>w.replace(/^Topic 1/,'This topic')));return;}
        kept.push(t);review.replaceChildren();drawKept();resetTopic();report('Topic kept. Add another, or preview the course.');get('manualTopic').focus();
      }catch(e){report(e.message);}
    };
    get('manualPreview').onclick=()=>{
      try{const t=readTopic();prepare({schema:'studygoat-course-v1',course:{code:get('manualCode').value.trim(),name:get('manualName').value.trim(),kind:get('manualKind').value,tags:get('manualTags').value.split(',').map(x=>x.trim()).filter(Boolean)},topics:[...kept,...(t?[t]:[])]});}
      catch(e){review.replaceChildren();report(e.message);}
    };
    get('manualTemplate').onclick=()=>saveFile('StudyGOAT-course-template.json',JSON.stringify(coursePackageTemplate(),null,2),'application/json');
    get('outlineTemplate').onclick=()=>saveFile('StudyGOAT-outline-example.txt',OUTLINE,'text/plain');
    get('manualFile').onchange=async()=>{review.replaceChildren();try{const text=await readFile(get('manualFile'),'JSON course');let data;try{data=JSON.parse(text);}catch{throw Error('This file is not valid JSON. Compare it with the example template.');}prepare(data);}catch(e){report(e.message);}};
    get('outlineFile').onchange=async()=>{review.replaceChildren();try{get('outlineText').value=await readFile(get('outlineFile'),'text');report('File loaded. Check the text, then select Preview outline.');}catch(e){report(e.message);}};
    get('outlinePreview').onclick=()=>{review.replaceChildren();try{prepare(parseOutline(get('outlineText').value));}catch(e){report(e.message);}};
    const shared=get('manualExport'),mine=myCourses();
    if(mine.length){
      const pick=make('select',make('label',shared,'Share one of my courses'));for(const id of mine)make('option',pick,COURSES[id].code+' · '+COURSES[id].name).value=id;
      const b=make('button',shared,'Download course JSON');b.type='button';b.onclick=()=>{try{saveFile('StudyGOAT-course.json',JSON.stringify({schema:'studygoat-course-v1',...packageFrom(pick.value)},null,2),'application/json');report('Saved. The file has course content only, no progress.');}catch(e){report('This course cannot be shared yet: '+(e?.detail||e?.message));}};
    }
    question();
  };
  window.courseAuthoring={parseOutline,problems,duplicates,packageFrom,outline:OUTLINE};
}
installCourseAuthoring();
