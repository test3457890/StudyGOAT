// Seeded random study sessions. Each seed replays the same clicks, keys, answers and course changes.
// Usage: npm run test:browser -- random-study
// Longer local run: RANDOM_SEEDS=1-60 RANDOM_STEPS=1500 node tests/random-study.cjs
const playwright=require('playwright'),path=require('node:path');
const engine=process.env.BROWSER_ENGINE||'chromium';
const [first,last]=(process.env.RANDOM_SEEDS||'1-8').split('-').map(Number);
const steps=Number(process.env.RANDOM_STEPS)||260,app='file://'+path.resolve(process.env.STUDYGOAT_FILE||'StudyGOAT.html');
const sizes=[{width:1280,height:800},{width:390,height:844},{width:820,height:1180},{width:320,height:640}];

// Runs before the app: repeatable randomness, no real dialogs, speech or downloads.
function prepare({seed,travel}){
 let state=seed>>>0;const next=()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
 const key='random-study-part',part=Number(sessionStorage.getItem(key)||0);sessionStorage.setItem(key,part+1);state=(seed*7919+part*104729)>>>0;
 Math.random=next;window.__next=next;window.__log=[];
 window.alert=text=>{window.__log.push('alert '+text)};window.confirm=text=>{const yes=next()<.7;window.__log.push('confirm '+(yes?'yes ':'no ')+text);return yes};window.prompt=()=>null;window.print=()=>{};
 window.open=url=>{window.__log.push('open '+url);return null};
 const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download||/^(?:blob|https?|mailto):/.test(this.href)){window.__log.push('download '+this.download);return}return click.call(this)};
 addEventListener('click',event=>{const link=event.target.closest?.('a[href]');if(link&&!link.getAttribute('href').startsWith('#'))event.preventDefault()},true);
 if(!part){const old=JSON.parse(localStorage.getItem('cs315trainer')||'null')||{xp:0,streak:0,best:0,stats:{}};old.set={...old.set,travelMode:travel,aiProv:'off'};localStorage.setItem('cs315trainer',JSON.stringify(old))}
 addEventListener('error',event=>{(window.__errors??=[]).push(event.error?.stack||event.message)});
 addEventListener('unhandledrejection',event=>{(window.__errors??=[]).push('Unhandled: '+(event.reason?.stack||event.reason))});
}

// One batch of random actions inside the page. Returns what looked wrong.
async function explore({count,seed,travel,focus}){
 const next=window.__next,pickOne=list=>list[Math.floor(next()*list.length)],issues=[],trail=window.__trail??=[];
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const shown=element=>{if(!element.checkVisibility?.({visibilityProperty:true}))return false;const box=element.getBoundingClientRect();return box.width>0&&box.height>0};
 const label=element=>(element.tagName.toLowerCase()+(element.id?'#'+element.id:'')+' '+(element.getAttribute('aria-label')||element.textContent||element.placeholder||'').replace(/\s+/g,' ').trim().slice(0,60));
 const textOf=root=>{const copy=root.cloneNode(true);copy.querySelectorAll('pre,code,script,style,textarea,.cbox,option').forEach(node=>node.remove());return copy.textContent};
 const report=(kind,detail)=>issues.push({kind,detail:String(detail).slice(0,500),seed,at:trail.length,screen,course:CC,trail:trail.slice(-8)});
 for(let i=0;i<count;i++){
  const dialogs=[...document.querySelectorAll('dialog[open]')],root=dialogs.at(-1)||document;
  let items=[...root.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not([type=file]):not(:disabled),textarea:not(:disabled):not([readonly]),summary,[onclick],a[href]')].filter(shown);
  const inView=items.filter(element=>element.closest('#view')),roll=next();
  if(!dialogs.length&&inView.length&&roll<.86)items=inView;
  // Travel seeds keep Travel Mode on, so any request they make is a real one.
  if(travel)items=items.filter(element=>!/travel|default|online|provider|Reset all/i.test(label(element)+(element.closest('label')?.textContent||'')+(element.closest('section')?.id||'')));
  const start=performance.now(),before=screen;let clicked=null;
  if(roll>.93){
   const key=pickOne(['1','2','3','4','a','b','Enter','ArrowRight','ArrowLeft','Escape',' ','t','f','h','p']),target=document.activeElement||document.body;
   trail.push('key '+key);target.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
  }else if(items.length){
   // Most screens repeat rows of similar buttons, so sample unusual controls more often.
   const element=pickOne(items);trail.push(label(element));
   try{
    if(element.tagName==='SELECT'){element.selectedIndex=Math.floor(next()*element.options.length);element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}))}
    else if(element.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button])')){element.focus();element.value=element.type==='number'?String(Math.floor(next()*200)-20):element.type==='time'?'09:30':pickOne(['','7','O(n log n)','<b>x</b>','a "quote" & more','42, 7, 9','zzzz','éxito 日本','tree','T5A05']);element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}))}
    else{element.focus?.({preventScroll:true});if(focus&&document.activeElement===element)clicked=label(element);element.click();if(next()<.12&&element.isConnected&&!element.disabled)element.click()}
   }catch(error){report('threw',error.stack)}
  }
  const spent=performance.now()-start;if(spent>1500)report('slow',Math.round(spent)+' ms');
  if(next()<.08)await wait(210);else await wait(0);
  if(clicked&&screen===before&&!document.querySelector('dialog[open]')&&document.activeElement===document.body)report('focus-lost',before+' '+clicked);
  for(const error of (window.__errors||[]).splice(0))report('error',error);
  const text=textOf(view);
  if(!text.trim())report('blank','The study area is empty');
  if(!nav.querySelector('button'))report('no-nav','No navigation buttons');
  const junk=/(?:^|[^\w-])(?:undefined|NaN|\[object \w+\]|Infinity%?)(?=$|[^\w-])/.exec(text)||/<\/?(?:b|i|br|code|sub|sup|p|div|span|svg)\b[^>]*>|&(?:amp|lt|gt|quot|nbsp|#39);/i.exec(text);
  if(junk&&!text.includes('<b>x</b>')&&!text.includes('HTML tags properly matched'))report('junk-text',text.slice(Math.max(0,junk.index-120),junk.index+80));
  if(!Number.isFinite(S.xp)||Object.values(S.stats||{}).some(row=>!Number.isFinite(row?.r)||!Number.isFinite(row?.t)||row.r>row.t))report('bad-progress',JSON.stringify({xp:S.xp,stats:S.stats}).slice(0,300));
  if((S.missed||[]).some(miss=>Array.isArray(miss.choices)&&miss.choices.length&&!miss.choices.includes(miss.answer)))report('bad-mistake','A saved mistake has no matching answer');
  if(root!==document&&!root.isConnected&&root.open)report('lost-dialog','Dialog removed while open');
  const wide=document.documentElement.scrollWidth-document.documentElement.clientWidth;if(wide>1)report('overflow',wide+'px past the screen edge at '+innerWidth+'px');
  if(document.querySelectorAll('#view [id]').length){const seen=new Set();for(const node of view.querySelectorAll('[id]')){if(seen.has(node.id)){report('duplicate-id',node.id);break}seen.add(node.id)}}
 }
 return {issues,trail:trail.length,recent:trail.slice(-60),heap:performance.memory?.usedJSHeapSize||0,nodes:document.querySelectorAll('*').length,dialogs:document.querySelectorAll('dialog').length,storage:JSON.stringify(localStorage).length};
}

async function session(browser,seed){
 const travel=seed%2===0,context=await browser.newContext({viewport:sizes[seed%sizes.length],hasTouch:seed%4===1});
 const issues=[],requests=[];await context.addInitScript(prepare,{seed,travel});
 await context.route(/^https?:/,route=>{const url=route.request().url();
  // The learner's own Ollama server on this computer is allowed in Travel Mode.
  if(!/^http:\/\/127\.0\.0\.1:11434\//.test(url))requests.push(url);return route.abort()});
 const page=await context.newPage();page.on('dialog',dialog=>dialog.accept().catch(()=>{}));
 page.on('console',message=>{if(message.type()==='error'&&!/net::ERR_FAILED|Failed to load resource|Not allowed to launch 'mailto:|Cross-Origin Request Blocked.*CORS request did not succeed|Notification prompting can only be done from a user gesture/.test(message.text()))issues.push({kind:'console',detail:message.text().slice(0,300),seed})});
 const ready=()=>page.waitForFunction(()=>typeof window.courseDownloads==='object'&&typeof installTutorVideoLinks==='function');
 await page.goto(app);await ready();
 const courses=await page.evaluate(()=>Object.keys(COURSES));let stats=null,done=0,batch=0;
 while(done<steps){
  const count=Math.min(65,steps-done);
  // Start each part in a different course so every course is reached across seeds.
  const course=courses[(seed*13+batch*7)%courses.length];
  try{
   if(batch%2===0)await page.evaluate(id=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(Object.hasOwn(COURSES,id))enterCourse(id)},course);
   stats=await page.evaluate(explore,{count,seed,travel,focus:!!process.env.RANDOM_FOCUS});issues.push(...stats.issues);
  }catch(error){if(!/context was destroyed|navigat/i.test(error.message))throw error;await page.waitForLoadState();await ready()}
  done+=count;batch++;
  if(batch%3===0){
   const before=await page.evaluate(()=>{save();return {xp:S.xp,stats:JSON.stringify(S.stats),missed:(S.missed||[]).length}});
   const saved=await page.evaluate(()=>localStorage.getItem('cs315trainer')?.length);
   // Chromium sometimes drops localStorage for a file:// page, even a page without this app.
   // The app keeps a second copy, written within half a second, so give it that long.
   await page.waitForTimeout(600);await page.reload();await ready();
   // The app may be putting back a record the browser dropped.
   await page.evaluate(()=>typeof safetyCopy==='object'?safetyCopy.ready:0);
   const after=await page.evaluate(()=>({xp:S.xp,stats:JSON.stringify(S.stats),missed:(S.missed||[]).length}));
   if(JSON.stringify(before)!==JSON.stringify(after))issues.push({kind:'lost-on-reload',detail:JSON.stringify({before,after}).slice(0,400),seed,saved,now:await page.evaluate(()=>[Object.keys(localStorage),localStorage.getItem('cs315trainer')?.length,sessionStorage.length]),trail:stats?.recent});
  }
 }
 if(travel&&await page.evaluate(()=>S.set?.travelMode!==true))issues.push({kind:'travel-mode-changed',detail:'Travel Mode turned itself off',seed});
 if(travel&&requests.length)issues.push({kind:'request-in-travel-mode',detail:[...new Set(requests)].join(' ').slice(0,300),seed});
 await context.close();return {seed,issues,requests:[...new Set(requests)],stats};
}

(async()=>{
 const browser=await playwright[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:engine==='chromium'?['--no-sandbox']:[]});
 const seeds=Array.from({length:last-first+1},(_,i)=>first+i),results=[];
 await Promise.all(Array.from({length:Number(process.env.RANDOM_WORKERS)||2},async()=>{while(seeds.length)results.push(await session(browser,seeds.shift()))}));
 await browser.close();
 const groups=new Map();for(const issue of results.flatMap(row=>row.issues)){const key=issue.kind+' '+issue.detail.replace(/\d+/g,'#').slice(0,110);if(!groups.has(key))groups.set(key,{...issue,times:0});groups.get(key).times++}
 if(process.env.RANDOM_VERBOSE)for(const row of results)console.log(JSON.stringify({seed:row.seed,requests:row.requests,...row.stats,recent:undefined,issues:row.issues.length}));
 if(groups.size){console.error(groups.size+' kinds of problem:\n'+[...groups.values()].map(issue=>JSON.stringify(issue,null,1)).join('\n'));process.exit(1)}
 console.log(`Random study in ${engine}: ${results.length} seeds, ${results.length*steps} actions, reloads, four screen sizes and Travel Mode passed`);
})().catch(error=>{console.error(error);process.exit(1)});
