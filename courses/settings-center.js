/* Groups every setting into named sections and adds setup, voice, accessibility,
   connection and troubleshooting controls. Existing settings keep their controls. */
function installSettingsCenter(){
  const make=(tag,parent,label)=>{const e=document.createElement(tag);if(label!==undefined)e.textContent=label;parent.appendChild(e);return e;};
  const button=(parent,label,fn)=>{const b=make('button',parent,label);b.type='button';b.onclick=fn;return b;};
  const check=(parent,label,value,change)=>{const l=make('label',make('div',parent));l.className='toggle';const i=make('input',l);i.type='checkbox';i.checked=!!value;l.append(' '+label);i.onchange=()=>change(i.checked);return i;};
  const choose=(parent,label,options,value,change)=>{const s=make('select',make('label',parent,label));for(const [v,t] of Object.entries(options))make('option',s,t).value=v;s.value=value;if(s.selectedIndex<0)s.selectedIndex=0;s.onchange=()=>change(s.value);return s;};
  const hint=(parent,text)=>{const p=make('p',parent,text);p.className='hint';return p;};

  const SECTIONS=[
    ['general','General',/^(Goat icon|Daily goal|Answer format)/],
    ['appearance','Appearance',/^Readability/],
    ['accessibility','Accessibility',null],
    ['language','Language',/^Tutor language/],
    ['voice','Voice and audio',/^(Voice and language|Feedback sounds)/],
    ['ai','AI providers',/^(AI$|AI rules|AI usage)/],
    ['local','Local AI models',/^Local AI/],
    ['memory','AI memory',/^AI memory/],
    ['privacy','Privacy and security',null],
    ['travel','Travel and performance',/^Travel Mode/],
    ['storage','Courses and storage',/^(Storage and course data|Organize courses)/],
    ['accounts','Accounts and synchronization',/^Move your progress/],
    ['backup','Backup and restore',/^(Saving|Progress backup)/],
    ['updates','Updates and recovery',null],
    ['advanced','Advanced settings',/^Reset/],
    ['help','Troubleshooting',null]
  ];
  const name=element=>element.textContent.replace(/^[^\p{L}]+/u,'').trim();
  function sectionFor(element){
    const title=element.matches('details,fieldset')?element.querySelector('summary,legend'):element;
    const text=title?name(title):'';
    return SECTIONS.find(([,,match])=>match?.test(text))?.[0];
  }

  /* ---------- section content ---------- */
  function accessibility(box){
    hint(box,'Font, text size, spacing and theme are under Appearance. These choices work with any of them.');
    const s=S.set;
    check(box,'Reduce motion and card flips',s.calm,v=>setS('calm',v));
    check(box,'Underline every link',s.underline,v=>setS('underline',v));
    check(box,'Thicker focus outline for keyboard use',s.strongFocus,v=>setS('strongFocus',v));
    check(box,'Larger buttons and choices',s.bigTargets,v=>setS('bigTargets',v));
    const keys=make('details',box);make('summary',keys,'Keyboard shortcuts');const list=make('ul',keys);
    for(const text of ['Tab moves forward and Shift + Tab moves back.','1 to 4 choose an answer. Enter continues.','Left and right arrows move through lesson steps.','Escape closes a window or ends the tour.','The first Tab on a page offers Skip to study content.'])make('li',list,text);
  }
  function language(box){
    choose(box,'Menus and settings',window.interfaceLanguage?.options||{en:'English'},S.set.uiLanguage||'en',v=>{setS('uiLanguage',v);window.interfaceLanguage?.apply();});
    hint(box,'Translations of menus and settings are a preview and have not been reviewed by a native speaker. Lessons, questions and answers always stay in their original wording.');
  }
  let voiceTest=null;
  function voice(box){
    const s=S.set;
    if(typeof speechSynthesis==='undefined'){hint(box,'This browser cannot read aloud.');return;}
    const row=make('div',box);row.className='formrow';
    choose(row,'Reading speed',{0.5:'0.5×',0.75:'0.75×',1:'1×',1.25:'1.25×',1.5:'1.5×',2:'2×'},String(s.speechRate||1),v=>setS('speechRate',Number(v)));
    const picker=make('select',make('label',row,'Voice'));picker.id='voicePicker';
    const status=make('p',box);status.setAttribute('role','status');status.className='hint';status.id='voiceStatus';
    const fill=()=>{
      const code=(S.set.speechLanguage||'en-US').split('-')[0],all=speechSynthesis.getVoices(),mine=all.filter(v=>v.lang?.toLowerCase().split(/[-_]/)[0]===code);
      const allowed=mine.filter(v=>v.localService||!offlineVoicesOnly());
      picker.replaceChildren();make('option',picker,'Automatic').value='';
      for(const v of allowed)make('option',picker,v.name+(v.localService?' (on this device)':' (needs internet)')).value=v.voiceURI;
      picker.value=allowed.some(v=>v.voiceURI===S.set.speechVoice)?S.set.speechVoice:'';
      const local=mine.filter(v=>v.localService).length;
      status.textContent=all.length?(local?local+' voice'+(local===1?'':'s')+' for this language report that they are installed on this device.':'No voice for this language reports that it is installed on this device. Add one in your system settings to read aloud offline.'):'This browser has not listed any voices yet.';
    };
    picker.onchange=()=>setS('speechVoice',picker.value);
    fill();speechSynthesis.addEventListener?.('voiceschanged',function late(){if(picker.isConnected)fill();else speechSynthesis.removeEventListener('voiceschanged',late);});
    check(box,'Use only voices installed on this device',s.localVoices,v=>{setS('localVoices',v);fill();});
    const buttons=make('div',box);buttons.className='row';
    button(buttons,'Play a sample',()=>{
      const v=pickVoice();if(offlineVoicesOnly()&&!v){status.textContent='No installed voice is available for this language.';return;}
      speechSynthesis.cancel();voiceTest=new SpeechSynthesisUtterance('This is your study voice.');voiceTest.lang=S.set.speechLanguage||'en-US';voiceTest.rate=Number(S.set.speechRate)||1;if(v)voiceTest.voice=v;
      voiceTest.onerror=()=>{status.textContent='The sample could not play.';};speechSynthesis.speak(voiceTest);
    });
    button(buttons,'Stop',()=>speechSynthesis.cancel());
    hint(box,'StudyGOAT uses the voices in your browser and system. It does not download voice packages. The device label comes from the browser, so test with the internet off before a trip.');
  }
  const online=[
    ['Lessons, quizzes, flashcards, games, search, notes and progress','never',()=>true],
    ['Local AI (Ollama on this computer)','never, after the model is downloaded',()=>true],
    ['Gemini tutor, AI Builder and Test Review reading','while you use them',()=>netAllowed('ai')&&!['off','local'].includes(S.set?.aiProv)],
    ['Run Python. A single-file copy also needs it to read PDF, Word or PowerPoint uploads','the first time in each session',()=>netAllowed('tools')],
    ['Update check when the hosted app or Windows launcher opens','a moment at startup',()=>netAllowed('updates')],
    ['Saving through a connected Claude account','after each change',()=>netAllowed('sync')],
    ['Video and source links','only when you open one',()=>!S.set?.travelMode]
  ];
  function travel(box){
    const s=S.set;
    hint(box,'Travel Mode turns off everything below at once. You can also choose single items.');
    for(const [kind,label] of [['updates','Do not check for updates automatically'],['sync','Pause background saving to a connected account'],['tools','Do not download the Python runner or document readers']])
      check(box,label,s['no_'+kind],v=>{setS('no_'+kind,v);if(kind==='sync'&&!v)queueCloud('progress');settings();}).disabled=!!s.travelMode;
    check(box,'Battery saver: fewer effects, and unload local AI after each answer',s.lite,v=>setS('lite',v));
    const details=make('details',box);details.id='internetUse';make('summary',details,'What needs the internet');const list=make('ul',details);
    for(const [what,when,on] of online)make('li',list,what+': '+when+(when.startsWith('never')?'':on()?'. Allowed now.':'. Off now.'));
  }
  function privacy(box){
    const list=make('ul',box);
    for(const text of ['Progress, notes, tutor chats, AI memory and custom courses stay in this browser unless you export them or use a connected account.',
      'Your Gemini key is stored in this browser without encryption and is left out of backups. Anyone who can use this browser profile can use it.',
      'With Gemini, each request sends your question, recent chat, matching course excerpts and the memory you turned on to Google.',
      'With local AI, requests go only to this computer. If it fails, StudyGOAT does not try a cloud service.',
      'AI can only suggest additions. It cannot change progress, scores or official answers.'])make('li',list,text);
    const status=document.createElement('p');status.setAttribute('role','status');const row=make('div',box);row.className='row';
    const chats=button(row,'Delete saved tutor chats',()=>{
      if(!chats.dataset.sure){chats.dataset.sure='1';chats.textContent='Tap again to delete all tutor chats';return;}
      TUT.ctl?.abort();for(const key of Object.keys(localStorage))if(key.startsWith('studygoat-tutor-v1:'))localStorage.removeItem(key);
      TUT={...TUT,turns:[],ctl:null,course:null};chats.remove();status.textContent='Tutor chats deleted from this browser.';if(screen==='tutor')tutor();
    });
    if(gKey())button(row,'Delete my Gemini key',()=>{setGKey('');pickProvider();settings();});
    box.append(status);
  }
  function accounts(box){
    hint(box,cloudState==='ok'?'A connected Claude account saves your progress in the background. Your Gemini key is never synced.':
      'This copy has no account and no automatic sync. To study on another device, use a progress backup, an encrypted backup in your own cloud drive or on a USB drive, or the progress code below.');
  }
  function updates(box){
    hint(box,'Installed version: '+(document.getElementById('appVersion')?.textContent||'unknown')+'. Updating replaces app files. It does not remove progress saved in this browser, but download a backup first.');
    const row=make('div',box);row.className='row';
    button(row,'See this version and update options',()=>{closeSettings();releaseNotes.showModal();});
    hint(box,'The Windows launcher keeps the previous app files so that a failed update can be undone. See the download guide in the project files for manual and USB updates.');
  }
  function advanced(box){
    const row=make('div',box);row.className='row';
    const reset=button(row,'Return settings to defaults',()=>{
      if(!reset.dataset.sure){reset.dataset.sure='1';reset.textContent='Tap again to reset settings. Progress and AI memory stay.';return;}
      TUT.ctl?.abort();S.set={setupDone:true};save();applySet();pickProvider();window.interfaceLanguage?.apply();hud();settings();
    });
    hint(box,'This keeps your progress, courses, AI memory and Gemini key. The reset below erases progress.');
  }
  function health(){
    const rows=[],add=(label,ok,detail)=>rows.push({label,ok,detail});
    try{localStorage.setItem('sg_check','1');localStorage.removeItem('sg_check');add('Browser saving',true,'Working');}catch(e){add('Browser saving',false,'Blocked. Use a regular window, and allow site data.');}
    add('Encrypted backups',!!globalThis.crypto?.subtle,globalThis.crypto?.subtle?'Available':'Not available from this address. Use a regular JSON backup.');
    add('Courses',Object.keys(COURSES).length>3,Object.keys(COURSES).length+' loaded, '+Object.keys(TOPICS).length+' topics');
    add('Read aloud',typeof speechSynthesis!=='undefined',typeof speechSynthesis==='undefined'?'Not supported':speechSynthesis.getVoices().length+' voices listed');
    add('AI',true,AI?'Using '+AI.prov:'Off. Studying does not need AI.');
    add('Internet',true,navigator.onLine?'The browser reports a connection':'Offline. Lessons and practice still work.');
    return rows;
  }
  function help(box){
    const list=make('ul',box);list.id='healthList';const show=()=>{list.replaceChildren();for(const r of health())make('li',list,(r.ok?'✓ ':'✗ ')+r.label+': '+r.detail);};show();
    const row=make('div',box);row.className='row';button(row,'Check again',show);
    button(row,'Copy this report',async event=>{
      const text='StudyGOAT '+(document.getElementById('appVersion')?.textContent||'')+'\n'+health().map(r=>(r.ok?'OK ':'PROBLEM ')+r.label+': '+r.detail).join('\n');
      try{await navigator.clipboard.writeText(text);event.target.textContent='Copied';}catch(e){const area=make('textarea',box);area.readOnly=true;area.value=text;area.setAttribute('aria-label','Report');area.select();}
    });
    hint(box,'The report has no answers, notes, chats or keys.');
  }
  function general(box){
    const row=make('div',box);row.className='row';button(row,'Run first-time setup',()=>{closeSettings();openSetup();});
    button(row,'Take the guided tour',()=>{closeSettings();window.studyTour?.start();});
  }
  const EXTRA={general,accessibility,language,voice,privacy,travel,accounts,updates,advanced,help};
  const FIRST=new Set(['travel']);

  const baseSettings=settings;
  settings=function(){
    baseSettings.apply(this,arguments);const card=settingsCard();if(!card)return;
    const head=card.querySelector('.settings-head'),jump=card.querySelector('#settingsSectionJump')?.closest('label');
    // Unwrap plain containers that hold several headings so each part can move.
    for(const box of [...card.children])if(box.tagName==='DIV'&&!box.id&&!box.className&&box.querySelectorAll(':scope>h3').length>1)box.replaceWith(...box.childNodes);
    const groups=new Map(SECTIONS.map(([id])=>[id,[]]));let current='general';
    for(const node of [...card.childNodes]){
      if(node===head||node===jump)continue;
      const element=node.nodeType===1?node:null,heading=element&&(element.matches('h3,details,fieldset,button')?element:element.querySelector(':scope>h3'));
      current=heading&&sectionFor(heading)||current;groups.get(current).push(node);
    }
    const nav=make('nav',card);nav.className='settings-sections';nav.setAttribute('aria-label','Settings sections');
    for(const [id,title] of SECTIONS){
      const section=make('section',card);section.id='settings-'+id;section.className='settings-group';
      const h=make('h2',section,title);h.id='settings-'+id+'-title';h.tabIndex=-1;section.setAttribute('aria-labelledby',h.id);
      const extra=document.createElement('div');extra.className='settings-extra';extra.hidden=!EXTRA[id];EXTRA[id]?.(extra);
      if(FIRST.has(id)&&extra.childNodes.length)section.append(...groups.get(id),extra);
      else section.append(...(id==='voice'||id==='general'?[...groups.get(id),extra]:[extra,...groups.get(id)]));
      button(nav,title,()=>{h.scrollIntoView({block:'start'});h.focus({preventScroll:true});});
    }
    (jump||head).after(nav);
    window.interfaceLanguage?.apply();
  };

  /* ---------- first-time setup ---------- */
  const dialog=make('dialog',document.body);dialog.id='setupDialog';dialog.setAttribute('aria-labelledby','setupTitle');
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.addEventListener('close',()=>{setS('setupDone',true);if(screen==='menu')menu();});
  let step=0;
  const STEPS=[
    ['Make it comfortable to read',box=>{
      choose(box,'Font',Object.fromEntries(Object.entries(READING_FONTS).map(([k,[n]])=>[k,n])),S.set.ff||'sys',v=>setS('ff',v));
      choose(box,'Theme',READING_THEMES,S.set.readingTheme||'dark',v=>setS('readingTheme',v));
      choose(box,'Text size',{17:'Standard',20:'Larger',24:'Large',30:'Very large'},String([17,20,24,30].find(n=>n>=readingSize(S.set))||30),v=>setS('readSize',+v));
      check(box,'Reduce motion',S.set.calm,v=>setS('calm',v));
    }],
    ['Choose how much help you want from AI',box=>{
      make('p',box,'Lessons, practice and search work without AI. You can change this later.');
      const row=make('div',box);row.setAttribute('role','radiogroup');row.setAttribute('aria-label','AI choice');
      const now=S.set.aiProv||'auto';
      for(const [value,label,about] of [['off','No AI','Nothing is sent anywhere.'],['local','Local AI','Runs on this computer. You install Ollama and a model yourself.'],['auto','Cloud AI','Uses Claude inside Claude, or Gemini with your own key. Questions are sent to that company.']]){
        const l=make('label',make('div',row));l.className='toggle';const i=make('input',l);i.type='radio';i.name='setupAI';i.value=value;i.checked=value===(now==='gemini'||now==='claude'?'auto':now);
        l.append(' '+label+'. '+about);i.onchange=()=>{setS('aiProv',value);pickProvider();};
      }
    }],
    ['Keep your progress safe',box=>{
      make('p',box,'Progress is saved in this browser on this device. Clearing browser data removes it.');
      make('p',box,'Download a backup from Settings, Backup and restore, before you change browsers or devices. For a trip, turn on Travel Mode in Settings, Travel and performance.');
      const goal=make('input',make('label',box,'Questions per day goal'));goal.type='number';goal.min='5';goal.max='100';goal.value=String(S.set.goal||15);goal.onchange=()=>setS('goal',Math.min(100,Math.max(5,Math.round(+goal.value)||15)));
    }]
  ];
  function drawSetup(){
    dialog.replaceChildren();const card=make('div',dialog);card.className='card';
    const count=make('p',card,'Step '+(step+1)+' of '+STEPS.length);count.className='hint';
    const h=make('h2',card,STEPS[step][0]);h.id='setupTitle';h.tabIndex=-1;
    const box=make('div',card);box.className='setup-step';STEPS[step][1](box);
    const row=make('div',card);row.className='row';
    if(step)button(row,'← Back',()=>{step--;drawSetup();});
    const next=button(row,step<STEPS.length-1?'Next →':'Finish',()=>{if(step<STEPS.length-1){step++;drawSetup();}else{dialog.close();window.studyTour?.start();}});next.className='primary';
    if(step<STEPS.length-1)button(row,'Skip setup',()=>dialog.close());
    window.interfaceLanguage?.apply();h.focus();
  }
  function openSetup(){S.set=S.set||{};step=0;drawSetup();if(!dialog.open)dialog.showModal();dialog.querySelector('h2').focus();}
  const baseMenu=menu;
  menu=function(){
    const result=baseMenu.apply(this,arguments),row=document.getElementById('openDeepSearch')?.parentElement;
    if(row&&!S.set?.setupDone&&!Object.keys(S.stats||{}).length&&!row.querySelector('#openSetup'))button(row,'⚙️ Set up StudyGOAT (optional)',openSetup).id='openSetup';
    return result;
  };
  window.settingsCenter={openSetup,health,sections:SECTIONS.map(([id,title])=>({id,title}))};
  if(screen==='menu')menu();
}
installSettingsCenter();
