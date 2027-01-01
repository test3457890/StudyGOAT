// Course creation without AI, and smaller standalone copies.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const ready=page=>page.waitForFunction(()=>window.courseDownloads&&window.courseAuthoring&&window.libraryTools);
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'studygoat-dl-'));
 try{
  const page=await browser.newPage({acceptDownloads:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);await ready(page);

  // Outline rules
  const outline=await page.evaluate(()=>{
   const A=courseAuthoring,fail=t=>{try{A.parseOutline(t);return ''}catch(e){return e.message}};
   const good=A.parseOutline('\uFEFF'+A.outline.replace(/\n/g,'\r\n'));
   return {good,valid:validateCoursePackage(good).topics.length,problems:A.problems(good),
    bad:[fail(''),fail('hello'),fail('# T\n## Extras'),fail('# T\n## Flashcards\nno separator'),fail('# T\n## Questions\n- 1'),fail('# T\n## Questions\nQ: a\n- wrong'),fail('# T\nloose text')],
    issues:A.problems({course:{code:'A',name:'B'},topics:[{name:'T',lec:'me',notes:['n'],lessons:[{t:'l',steps:[{text:'s'}]}],bank:[{q:'Q',c:['1','2'],why:'w'},{q:'Q2',c:['1','1','2','3'],why:'w'},{q:'Q3',c:['1','2','3','4'],why:''},{q:'How many?',c:['1','2','3','many'],why:'w'}]}]}),
    junk:[null,[],{},{topics:'x'},{topics:[null]},{course:3,topics:[{bank:[null]}]}].map(v=>{try{return A.problems(v).length>0}catch(e){return e.message}})};
  });
  assert.equal(outline.valid,1);assert.deepEqual(outline.problems,[]);assert.deepEqual(outline.good.topics[0].bank[0].c,['2000','200','20','1002']);
  outline.bad.forEach((m,i)=>assert.match(m,i?/^Line \d+: /:/Paste/));assert.equal(outline.issues.length,4,outline.issues.join('\n'));assert.deepEqual(outline.junk,Array(6).fill(true));

  // Form with two topics, two questions and flashcards
  await page.evaluate(()=>manualCourseCreator());
  const fill=async v=>{for(const [k,t] of Object.entries(v))await page.locator('#'+k).fill(t)};
  await fill({manualCode:'SYN 200',manualName:'Two topic course',manualTags:'synthetic'});
  await page.getByRole('button',{name:'Preview manual course'}).click();
  assert.match(await page.locator('#manualProblems').innerText(),/at least one topic/);
  await fill({manualTopic:'Adding',manualSource:'Synthetic',manualSteps:'Add the ones.',manualCards:'Sum :: The result of adding',manualQuestion:'What is 1 + 1?',manualCorrect:'2',manualWrong:'1\n3',manualWhy:'One and one make two.'});
  await page.getByRole('button',{name:/Keep this topic/}).click();
  assert.match(await page.locator('#manualProblems').innerText(),/question 1: give one correct and three wrong/);
  await fill({manualWrong:'1\n3\n4'});
  await page.getByRole('button',{name:'Add another question'}).click();
  await fill({manualQuestion_1:'What is 2 + 2 <img src=x onerror=window.pwned=1>?',manualCorrect_1:'4',manualWrong_1:'2\n3\n5',manualWhy_1:'Add two pairs.'});
  await page.getByRole('button',{name:/Keep this topic/}).click();
  assert.match(await page.locator('#manualTopics').innerText(),/Adding · 2 questions/);
  await fill({manualTopic:'Doubling',manualSource:'Synthetic',manualSteps:'Add a number to itself.',manualQuestion:'What is 1 + 1?',manualCorrect:'2',manualWrong:'1\n3\n4',manualWhy:'Double one.'});
  await page.getByRole('button',{name:'Preview manual course'}).click();
  assert.match(await page.locator('#manualStatus').innerText(),/Valid structure.*duplicates/);assert.match(await page.locator('#manualProblems').innerText(),/more than once/);
  await page.getByRole('button',{name:'Import as a new local course'}).click();
  const made=await page.evaluate(()=>{const id=CC;practice(CT()[0]);return {id,topics:CT().map(t=>[TOPICS[t].name,BANK[t].length,GLOSS[t].length]),pwned:window.pwned,handlers:document.querySelectorAll('#view [onerror]').length}});
  assert.deepEqual(made.topics,[['Adding',2,1],['Doubling',1,0]]);assert.equal(made.pwned,undefined);assert.equal(made.handlers,0);

  // Add an outline topic to that course, refuse a repeated topic, and share it
  await page.evaluate(()=>manualCourseCreator());await page.locator('#manualTarget').selectOption(made.id);
  await page.getByText('Paste or import a text outline').click();
  await page.locator('#outlineText').fill(await page.evaluate(()=>courseAuthoring.outline));
  await page.getByRole('button',{name:'Preview outline'}).click();await page.getByRole('button',{name:'Add to SYN 200'}).click();
  assert.deepEqual(await page.evaluate(()=>[CC,CT().length]),[made.id,3]);
  await page.evaluate(()=>manualCourseCreator());await page.locator('#manualTarget').selectOption(made.id);
  await page.getByText('Paste or import a text outline').click();await page.locator('#outlineText').fill(await page.evaluate(()=>courseAuthoring.outline));
  await page.getByRole('button',{name:'Preview outline'}).click();assert.match(await page.locator('#manualStatus').innerText(),/already has them/);
  await page.locator('#manualTarget').selectOption('');await page.getByText('Import or share a JSON package').click();
  await page.locator('#manualFile').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"topics":[')});
  await page.waitForFunction(()=>/not valid JSON/.test(document.getElementById('manualStatus').textContent));
  const [shared]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download course JSON'}).click()]);
  const json=JSON.parse(fs.readFileSync(await shared.path(),'utf8'));assert.equal(json.topics.length,3);assert.ok(!JSON.stringify(json).includes('"stats"'));

  // Chooser: sizes, partial groups, and a real saved file
  await page.evaluate(()=>settings());await page.locator('#openDownloadChooser').click();
  const chooser=page.locator('#downloadChooser');const mb=async()=>Number(/about ([\d.]+) MB/.exec(await page.locator('#downloadSize').innerText())[1]);
  const small=await mb();await chooser.getByText(/^Certifications: 0 of/).click();
  await chooser.getByRole('checkbox',{name:/CompTIA|Security\+|SY0/}).first().check();
  await chooser.getByText(/^Driving Tests: 0 of/).click();await chooser.getByRole('checkbox',{name:/Arizona/}).check();
  const chosen=await page.evaluate(()=>[...document.querySelectorAll('#downloadChooser li input:checked')].map(i=>i.value));assert.equal(chosen.length,2);
  const estimate=await mb();assert.ok(estimate>small);
  const [saved]=await Promise.all([page.waitForEvent('download'),chooser.getByRole('button',{name:'Download this copy'}).click()]);
  const file=path.join(dir,'StudyGOAT-selected.html');await saved.saveAs(file);
  const actual=fs.statSync(file).size/1e6;assert.ok(Math.abs(actual-estimate)<.15,'Estimate '+estimate+' and file '+actual);
  assert.ok(!fs.readFileSync(file,'utf8').includes('Two topic course'),'The copy holds no custom course');

  // The smaller copy works, and progress for courses it lacks survives a round trip
  const progress=await page.evaluate(()=>{
   const topics=['technician','faa107','capcadet'].map(c=>Object.keys(TOPICS).find(t=>TOPICS[t].course===c));
   S.xp=50;S.stats=S.stats||{};for(const t of topics)S.stats[t]={r:3,t:4};
   enterCourse('technician');technicianPoolOpen();S.technicianPool.answers.T1A01={choice:0,correct:false,checked:'2026-12-01T00:00:00.000Z'};
   enterCourse('faa107');practice(CT()[0]);const wrong=[...document.querySelectorAll('.choices button')][0];wrong?.click();
   save();return {topics,saved:JSON.parse(localStorage.cs315trainer)};
  });
  const copy=await (await browser.newContext()).newPage(),external=[];copy.on('pageerror',e=>errors.push('copy: '+e.message));
  copy.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))external.push(r.url())});
  await copy.addInitScript(p=>{if(!localStorage.cs315trainer)localStorage.cs315trainer=JSON.stringify(p)},progress.saved);
  await copy.goto(pathToFileURL(file).href);await ready(copy);
  const inside=await copy.evaluate(async topics=>{
   const out={tracks:STUDYGOAT_CATALOG.tracks.map(t=>t.id),note:document.getElementById('partialCopy')?.textContent,total:STUDYGOAT_CATALOG.partial.total};
   for(const id of Object.keys(COURSES)){enterCourse(id);learnHome();if(CT().length){practice(CT()[0]);if(!cur)throw Error('No question in '+id)}}
   for(const open of [()=>openCourseCategory('certifications'),()=>openCourseCategory('government'),()=>drivingDirectory('US-AZ'),()=>drivingDirectory('US-AL'),()=>studyAI.searchScreen({query:'license',course:''}),()=>{enterCourse('cs315');reviewMistakes()},()=>settings(),()=>menu()])open();
   drivingDirectory('US-AL');out.alabama=document.getElementById('drivingAvailability').textContent;menu();
   S.xp+=1;save();const now=JSON.parse(localStorage.cs315trainer);out.kept=topics.every(t=>now.stats[t]?.t>=4);out.pool=now.technicianPool?.answers?.T1A01?.choice;out.missed=(now.missed||[]).length;
   out.again=courseDownloads.build([out.tracks[0]]).html.length<getPristine().length;return out;
  },progress.topics);
  assert.deepEqual(inside.tracks.sort(),[...chosen,'drivingfoundations'].sort());assert.match(inside.note,new RegExp('3 of '+inside.total));assert.match(inside.alabama,/not included in this smaller copy/);
  assert.ok(inside.kept,'Progress for missing courses is kept');assert.equal(inside.pool,0);assert.equal(inside.missed,(progress.saved.missed||[]).length);assert.ok(inside.again);
  // The full copy is unchanged by the chooser
  assert.equal(await page.evaluate(()=>{const c=/STUDYGOAT_CATALOG = (.*);<\/script>/.exec(getPristine())[1];return JSON.stringify(JSON.parse(c))===JSON.stringify(STUDYGOAT_CATALOG)}),true);
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  console.log('Course creation and selective downloads: outline, form, duplicates, sharing, size estimate, smaller copy and kept progress passed');
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
