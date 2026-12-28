// Settings sections, first-time setup, accessibility, voices, connection rules and menu languages.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const app=pathToFileURL(path.resolve('StudyGOAT.html')).href;
const ready=page=>page.waitForFunction(()=>window.libraryTools&&window.settingsCenter&&window.choiceSearch);

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:900}});
  const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))requests.push(r.url())});
  await page.addInitScript(()=>{
   const voices=[{name:'Web voice',voiceURI:'web',lang:'en-US',localService:false},{name:'Home voice',voiceURI:'home',lang:'en-GB',localService:true}];
   window.spoken=[];
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voices,speak:u=>spoken.push(u.voice?.voiceURI??'default'),cancel(){},pause(){},resume(){},addEventListener(){},removeEventListener(){}}});
   window.SpeechSynthesisUtterance=function(text){this.text=text};
  });
  await page.goto(app);await ready(page);

  // First-time setup is optional and remembered
  await page.getByRole('button',{name:/Set up StudyGOAT/}).click();
  const setup=page.locator('#setupDialog');
  await setup.getByRole('combobox',{name:'Font',exact:true}).selectOption('lex');
  await setup.getByRole('button',{name:'Next →'}).click();
  await setup.getByRole('radio',{name:/^No AI/}).check();
  await setup.getByRole('button',{name:'← Back'}).click();
  assert.equal(await setup.getByRole('combobox',{name:'Font',exact:true}).inputValue(),'lex');
  await setup.getByRole('button',{name:'Skip setup'}).click();
  await page.waitForFunction(()=>S.set.setupDone);
  assert.deepEqual(await page.evaluate(()=>[S.set.ff,S.set.aiProv,S.set.setupDone,AI]),['lex','off',true,null]);
  assert.equal(await page.locator('#openSetup').count(),0);
  await page.reload();await ready(page);
  assert.equal(await page.locator('#openSetup').count(),0,'Setup is not offered again');

  // Every earlier control is still there, in a named section
  const kept=await page.evaluate(()=>{
   enterCourse('cs315');settings();const card=settingsCard();
   const ids=['sFf','sGoal','expBox','impBox','gKey','gemModel','gemManual','gemDiag','hardwareTier','localAIStatus','myRules','bkMsg','progressBackupPassphrase','progressRestoreFile','progressRestoreResult','memoryText','aiDailyLimit','settingsSectionJump','goat-icon-classic'];
   return {missing:ids.filter(id=>!card.querySelector('#'+id)),
    loose:[...card.children].filter(e=>!e.matches('.settings-head,.settings-sections,.settings-group,label')).map(e=>e.outerHTML.slice(0,80)),
    titles:[...card.querySelectorAll('.settings-group>h2')].map(h=>h.textContent),empty:[...card.querySelectorAll('.settings-group')].filter(s=>!s.querySelector('button,input,select,a,li')).map(s=>s.id),
    where:Object.fromEntries(['sFf','gKey','hardwareTier','memoryText','progressRestoreFile','impBox'].map(id=>[id,card.querySelector('#'+id).closest('section').id.slice(9)])),
    rules:!!card.querySelector('.rules'),reset:[...card.querySelectorAll('button')].some(b=>/Reset all progress/.test(b.textContent)),duplicates:[...card.querySelectorAll('[id]')].map(e=>e.id).filter((id,i,all)=>all.indexOf(id)!==i)};
  });
  assert.deepEqual(kept.missing.filter(id=>id!=='goat-icon-classic'),[]);assert.deepEqual(kept.loose,[]);assert.deepEqual(kept.empty,[]);assert.deepEqual(kept.duplicates,[]);
  assert.equal(kept.titles.length,16);assert.ok(kept.rules&&kept.reset);
  assert.deepEqual(kept.where,{sFf:'appearance',gKey:'ai',hardwareTier:'local',memoryText:'memory',progressRestoreFile:'backup',impBox:'accounts'});
  await page.getByRole('navigation',{name:'Settings sections'}).getByRole('button',{name:'Travel and performance'}).click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'settings-travel-title');

  // Connections
  const net=await page.evaluate(async()=>{
   const code=async()=>{try{await loadScript('https://example.invalid/x.js');return 'sent'}catch(e){return e.message}},out={};
   setS('no_tools',true);out.tools=await code();out.others=['updates','sync','ai'].map(netAllowed);setS('no_tools',false);
   setTravelMode(true);out.travel=['updates','sync','tools','ai'].map(netAllowed);out.disabled=document.querySelectorAll('#settings-travel .settings-extra input:disabled').length;
   out.travelVoice=pickVoice()?.voiceURI;setTravelMode(false);setS('speechVoice','web');out.normalVoice=pickVoice()?.voiceURI;setS('localVoices',true);out.localOnly=pickVoice()?.voiceURI;
   settings();out.list=[...document.querySelectorAll('#voicePicker option')].map(o=>o.textContent);
   S.set.speechLanguage='fr-FR';out.none=pickVoice();[...document.querySelectorAll('#settings-voice button')].find(b=>b.textContent==='Play a sample').click();out.spoken=spoken.length;
   S.set.speechLanguage='en-US';S.set.localVoices=false;return out;
  });
  assert.match(net.tools,/off in Settings/);assert.deepEqual(net.others,[true,true,true]);assert.deepEqual(net.travel,[false,false,false,false]);
  assert.equal(net.disabled,3);assert.deepEqual([net.travelVoice,net.normalVoice,net.localOnly],['home','web','home']);
  assert.deepEqual(net.list,['Automatic','Home voice (on this device)']);assert.equal(net.none,null);assert.equal(net.spoken,0,'No online fallback for a missing offline voice');

  // Accessibility: text contrast in each theme, skip link, and options that change the page
  const contrast=await page.evaluate(()=>{
   const rgb=c=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=c;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data].slice(0,3)};
   const lum=c=>{const [r,g,b]=rgb(c).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
   const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)},out={};
   for(const theme of ['dark','light','contrast']){setS('readingTheme',theme);const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();
    out[theme]=Math.min(...['--text','--muted'].flatMap(t=>['--bg','--panel'].map(b=>ratio(v(t),v(b)))))}
   setS('readingTheme','dark');return out;
  });
  assert.ok(contrast.dark>=4.5&&contrast.light>=4.5&&contrast.contrast>=7,JSON.stringify(contrast));
  await page.evaluate(()=>{for(const k of ['calm','underline','strongFocus','bigTargets','lite'])setS(k,true);setS('paraSpace','most');closeSettings();openCourseCategory('classes')});
  const look=await page.evaluate(()=>({button:document.querySelector('#view button').getBoundingClientRect().height,duration:getComputedStyle(document.querySelector('.card.course')).transitionDuration,nested:document.querySelectorAll('[role=button] button').length}));
  assert.ok(look.button>=48);assert.ok(parseFloat(look.duration)<.001);assert.equal(look.nested,0,'Course cards hold no nested buttons');
  await page.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});
  await page.locator('.skip-link').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'view');

  // Menu languages leave study content alone and can be undone
  const words=await page.evaluate(async()=>{
   const out={},wait=()=>new Promise(done=>setTimeout(done,30));for(const k of ['calm','underline','strongFocus','bigTargets','lite','paraSpace'])delete S.set[k];applySet();
   enterCourse('cs315');const english=nav.textContent;
   out.rows=[...interfaceLanguage.strings].filter(([,r])=>r.length!==4||r.some(x=>!x)).map(([k])=>k);
   out.nav={};for(const lang of ['es','fr','de','pt']){setS('uiLanguage',lang);interfaceLanguage.apply();out.nav[lang]=nav.textContent}
   setS('uiLanguage','es');practice('bigo');await wait();out.practiceNav=nav.textContent;out.question=document.querySelector('#qc').innerHTML;
   const asked=cur.prompt;out.match=out.question.includes(asked.slice(0,20));out.foreign=document.querySelectorAll('#view [lang=es]').length;
   settings();await wait();out.settings=[...document.querySelectorAll('.settings-group>h2')].map(h=>h.textContent);out.lang=document.querySelector('.settings-group>h2').lang;closeSettings();
   home();setS('uiLanguage','en');interfaceLanguage.apply();out.back=nav.textContent===english;out.left=document.querySelectorAll('[lang=es]').length;return out;
  });
  assert.deepEqual(words.rows,[]);for(const [lang,text] of Object.entries({es:'Aprender',fr:'Apprendre',de:'Lernen',pt:'Aprender'}))assert.match(words.nav[lang],new RegExp(text));
  assert.match(words.practiceNav,/Temas/);assert.ok(words.match);assert.equal(words.foreign,0,'Questions stay in their source language');
  assert.ok(words.settings.includes('Copia de seguridad y restauración'));assert.equal(words.lang,'es');assert.ok(words.back);assert.equal(words.left,0);

  // Resetting settings keeps progress and memory
  const reset=await page.evaluate(()=>{S.xp=77;S.aiMemory={on:true,items:[{id:'mabcd12',kind:'fact',text:'keep me',on:true,ts:1}]};save();settings();
   const b=[...document.querySelectorAll('#settings-advanced button')].find(b=>/defaults/.test(b.textContent));b.click();const unchanged=S.set.ff;b.click();return [unchanged,S.xp,studyAI.memory().items.length,S.set.ff??null]});
  assert.deepEqual(reset,['lex',77,1,null]);

  // Standalone copy and phone width with the largest text
  const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'studygoat-set-')),'StudyGOAT.html');fs.writeFileSync(file,await page.evaluate(()=>getPristine()));
  const copy=await browser.newPage();copy.on('pageerror',e=>errors.push('standalone: '+e.message));await copy.goto(pathToFileURL(file).href);await copy.waitForFunction(()=>window.settingsCenter);
  assert.equal(await copy.evaluate(()=>{settings();return document.querySelectorAll('.settings-group').length}),16);fs.rmSync(path.dirname(file),{recursive:true});
  await page.setViewportSize({width:320,height:700});await page.evaluate(()=>{setS('readSize',34);setS('bigTargets',true);settingsCenter.openSetup()});
  assert.ok(await page.evaluate(()=>{const d=document.getElementById('setupDialog');return d.scrollWidth<=d.clientWidth+1}),'Setup fits a phone with large text');
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
  console.log('Settings center: sections, setup, connections, voices, contrast, options, menu languages, reset and standalone copy passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
