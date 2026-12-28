// Explanations keep their tables and drawings, and progress from another file
// cannot run code. Compares every built-in topic before and after cleaning.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const app=pathToFileURL(path.resolve('StudyGOAT.html')).href;

async function open(browser){
 const page=await browser.newPage();
 page.pageErrors=[];page.on('pageerror',e=>page.pageErrors.push(e.message));
 await page.goto(app);
 await page.waitForFunction(()=>window.libraryTools&&window.progressTools&&window.CISE320&&window.cs315Lab);
 return page;
}

async function checkBuiltInMarkup(browser){
 const page=await open(browser);
 const result=await page.evaluate(()=>{
  let fields=0;const changed=[];
  const shape=root=>[root.textContent,...[...root.querySelectorAll('*')].map(e=>e.localName+'.'+[...e.classList].join('.')+
   ['viewBox','d','x1','y1','x2','y2','cx','cy','fill','marker-end','href','src'].map(a=>e.getAttribute(a)||'').join(','))].join('\n');
  for(const [id,topic] of Object.entries(TOPICS)){
   CC=topic.course;
   for(let i=0;i<Math.max(40,(BANK[id]?.length||0)*2);i++){
    const q=topic.gens[i%topic.gens.length]();
    for(const html of [q.prompt,q.viz,q.answer,q.why,...(q.choices||[])]){
     fields++;const original=document.createElement('div');original.innerHTML=html||'';
     if(shape(original)!==shape(cleanStudyHTML(html))&&changed.length<5)changed.push(id+': '+String(html).slice(0,200));
    }
   }
  }
  return {fields,changed};
 });
 assert.ok(result.fields>50000);
 assert.deepEqual(result.changed,[],'Cleaning must not change built-in question content');

 const samples=await page.evaluate(()=>({
  tags:Array.from({length:300},()=>genTags().why).filter(why=>why.includes('arrived, but')).map(why=>{
   const box=document.createElement('div');box.innerHTML=studyExplanationHTML(why);return box.textContent}),
  queue:studyExplanationHTML('Final<table class="ar"><tr><td class="v">4</td></tr></table>'),
  drawing:studyExplanationHTML('<svg viewBox="0 0 9 9"><line x1="1" x2="2" stroke="red"></line></svg>'),
  transferred:studyExplanationHTML(esc('Rule.')+esc('<p class="hint">Q1 · Objective 1<br><a href="https://example.com/a?b=1&amp;c=2" target="_blank">Source</a></p>')),
  literal:(()=>{const box=document.createElement('div');box.innerHTML=studyExplanationHTML('Close &lt;p&gt; before &lt;/b&gt;.');return box.textContent})()
 }));
 assert.ok(samples.tags.length>10);
 for(const text of samples.tags)assert.match(text,/<\/\w+> arrived, but the top of the stack is (<\w+>|nothing)\./);
 assert.match(samples.queue,/<table class="ar">/);
 assert.match(samples.drawing,/<line x1="1"/);
 assert.match(samples.transferred,/<p class="hint">.*<a href="https:\/\/example\.com\/a\?b=1&amp;c=2"/);
 assert.equal(samples.literal,'Close <p> before </b>.');
 assert.deepEqual(page.pageErrors,[]);
 await page.close();
}

async function checkHostileProgress(browser,payload){
 const page=await open(browser);
 const result=await page.evaluate(async P=>{
  const wait=ms=>new Promise(done=>setTimeout(done,ms)),found=[];
  const hostile={xp:1,streak:P,best:P,dstreak:P,ts:1,course:'cs315',stats:{hash:{r:P,t:3},[P]:{r:P,t:P}},
   day:{d:P,n:P},cards:{[P]:P},lrn:{[P]:P},done:{[P]:P},bests:{cs315:{blitz:P,light:P}},
   missed:[{id:P,topic:'hash',prompt:P,viz:P,choices:[P,'b'],answer:P,why:P,lastPick:P},{id:'x',topic:P,prompt:P}],
   exams:[{d:P,r:P,n:P,c:'cs315',at:1,review:[{topic:P}]}],preps:[{id:P,name:P,course:'cs315',date:P},{id:'ok',name:P,course:'cs315',date:'2099-01-01',topics:['hash',P]}],
   reviews:[{id:P,name:P,course:'cs315',d:P,score:P,items:[{q:P,your:P,correct:P,why:P,fix:P,topic:'hash',practice:[{q:P,c:[P,'b','c','d'],why:P}]}]}],
   set:{goal:P,gModel:P,gModels:[P],ff:P,readSize:P,readingTheme:P,goatIcon:P,speechVoice:P,tutorMemory:P,aiRules:P,localModel:P,ttypes:[P]},readingPlans:{cs315:{[P]:P}},reviewCards:{[P]:P}};
  const custom={courses:{u1:{code:P,name:P,prof:P,color:P,badge:P,kind:P,lang:P,tags:[P]}},topics:{u2:{course:'u1',name:P,short:P,icon:P,lec:P,notes:[P],search:P,
   bank:[{q:P,c:[P,'b','c','d'],why:P}],gloss:[[P,P]],lessons:[{t:P,idea:[P],recipe:[P],oops:[P],eli:P,steps:[{text:P,code:P}]}]}},batches:{},extra:{}};
  settings();
  await backupUp({files:[new File([JSON.stringify({S:hostile,CUSTOM:custom})],'backup.json')]});
  if(!S.reviews?.length||S.missed.length!==1)found.push('Restore did not keep valid records');
  closeSettings();
  const screens={menu,home:()=>enterCourse('cs315'),missed:()=>reviewMistakes(),answer:()=>answerUnknown(),prep:()=>prepHome(),openPrep:()=>openPrep('ok'),
   reviews:()=>testReview(true),openReview:()=>trOpen(S.reviews[0].id),reviewQuiz:()=>trQuiz(S.reviews[0].id),test:()=>examSetup(),flash:()=>startFlash(['hash']),play:()=>playHub(),
   videos:()=>resources(),learn:()=>learnHome(),tutor:()=>tutor(),settings:()=>settings(),classes:()=>openCourseCategory('classes'),
   custom:()=>enterCourse('u1'),customLesson:()=>learn('u2',0),customPractice:()=>practice('u2'),customAnswer:()=>answerUnknown(),customVideos:()=>resources(),customTutor:()=>tutor(),customBuilder:()=>builder('u1')};
  for(const [name,show] of Object.entries(screens)){
   window.hostile=0;try{show()}catch(e){found.push(name+' failed: '+e.message)}
   await wait(25);
   if(window.hostile)found.push(name+' ran imported code');
   for(const e of document.querySelectorAll('[onclick]'))if(e.getAttribute('onclick').includes('window.hostile'))found.push(name+' put imported text in a handler');
   if(settingsDialog.open)closeSettings();
  }
  return [...new Set(found)];
 },payload);
 assert.deepEqual(result,[],payload);
 await page.close();
}

async function checkRealProgress(browser){
 const page=await open(browser);
 const result=await page.evaluate(()=>{
  enterCourse('cs315');
  for(const id of ['hash','queue','avl','heap'])recordMiss(genQ(id),'1 < 2');
  enterCourse('technician');recordMiss(genQ(CT()[0]),'none');
  Object.assign(S,{xp:40,streak:2,best:5,stats:{hash:{r:3,t:4}},bests:{cs315:{blitz:900,light:12}},cards:{'g|hash|0':3},lrn:{'g|hash|0':2},done:{hash_0:1},
   dstreak:2,lastGoal:'2026-12-27',day:{d:'2026-12-27',n:4},exams:[{d:'2026-12-02',r:8,n:10,c:'cs315'}],preps:[{id:'abc',name:'Quiz <1>',date:'2026-12-30',topics:['hash'],scores:[90],course:'cs315'}],
   reviews:[{id:'r1',name:'Test A&B',course:'cs315',d:'2026-12-07',score:'8/10',items:[{q:'a<b?',your:'x',correct:'y',why:'z',fix:'',topic:'hash',practice:[]}]}],
   cs315Lab:{drafts:{1:'#include <stdio.h>'}},set:{goal:20,ff:'lex',ttypes:['mc'],tutorMemory:'Use <short> examples'}});
  const before=JSON.parse(JSON.stringify(S)),after=normalizeProgress(S),box=document.createElement('div');
  const markup=html=>{box.innerHTML=html;box.querySelectorAll('[class=""]').forEach(e=>e.removeAttribute('class'));return box.textContent+box.querySelectorAll('*').length};
  const strip=p=>({...p,missed:p.missed.map(m=>({...m,prompt:markup(m.prompt),viz:markup(m.viz),why:markup(m.why),answer:markup(m.answer),choices:m.choices?.map(markup)}))});
  return {before:strip(before),after:strip(after),answers:after.missed.every(m=>!m.choices||m.choices.includes(m.answer)),
   rejected:[null,[],{},{stats:[]},{stats:null}].every(v=>{try{normalizeProgress(v);return false}catch{return true}})};
 });
 assert.deepEqual(result.after,result.before,'A normal backup must survive unchanged');
 assert.ok(result.answers,'Restored mistakes still have a selectable correct answer');
 assert.ok(result.rejected);
 assert.deepEqual(page.pageErrors,[]);
 await page.close();
}

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  await Promise.all([checkBuiltInMarkup(browser),checkRealProgress(browser),
   ...['<img src=x onerror="window.hostile=1">','"><img src=x onerror="window.hostile=1">',"');window.hostile=1;//",'<svg onload="window.hostile=1"><script>window.hostile=1</script></svg>'].map(p=>checkHostileProgress(browser,p))]);
  console.log('PASS: built-in explanation parity, literal tags, drawings, normal backup round trip and hostile backup isolation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
