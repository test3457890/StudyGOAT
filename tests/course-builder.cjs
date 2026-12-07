const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

const code='int sum = 0;\nfor (int i = 1; i <= 3; i++) {\n    sum += i;\n}';
const codeWithDash='const char *label = "x–y";\n'+code;
const question={q:'What is sum after this loop?',c:['6','3','4','9'],why:'Add 1, then 2, then 3.',code:codeWithDash};
const lesson={t:'Trace a running total',idea:['Track the value after each iteration.'],recipe:['Write the initial value.','Apply one update at a time.'],oops:['Start from zero.'],steps:[
  {text:'Begin with sum equal to zero.',code:'int sum = 0;'},
  {text:'After adding 1 and 2, sum is 3.',ask:{q:'What does the last iteration add?',a:'3',wrong:['0','1','2']}},
  {text:'Adding 3 gives a final sum of 6.'}
]};
const topic=(name,bank=[question])=>({name,short:name,notes:['Update the running total once per loop iteration.'],gloss:[['Accumulator','A variable that tracks a running result.']],lessons:[lesson],bank});
const digest={files:[{name:'lecture.txt',kind:'lecture'}],topics:[
  {title:'Array walk',summary:'Trace the total at each iteration.',sources:['lecture.txt, example 1'],facts:['The initial total is zero.'],code:[codeWithDash]},
  {title:'Loop invariants',summary:'Explain what remains true after every iteration.',sources:['lecture.txt, example 2'],facts:['After i steps the sum equals the sum of the values seen.']}
],dates:[]};
const plan=(...names)=>({status:'ready',topics:names.map(name=>({name,lec:'lecture.txt, example '+(name==='Array walk'?1:2),refs:[name==='Array walk'?'b1t0':'b1t1']}))});

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const page=await browser.newPage();
  const errors=[],calls=[],responses=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://generativelanguage.googleapis.com/**',async route=>{
   const body=route.request().postDataJSON();
   calls.push(body.contents.flatMap(message=>message.parts.filter(part=>part.text).map(part=>part.text)).join('\n'));
   const response=responses.shift();
   await route.fulfill({status:response?200:500,contentType:'application/json',body:JSON.stringify(response?{candidates:[{content:{parts:[{text:JSON.stringify(response)}]}}]}:{error:{message:'Unexpected mocked request'}})});
  });
  const url=pathToFileURL(resolve('StudyGOAT.html')).href;
  await page.goto(url);
  await page.waitForFunction(()=>window.libraryTools&&window.studyUpgrades);
  await page.evaluate(()=>{setGKey('test-key');pickProvider();builder();});
  await page.getByLabel('Course code').fill('LAB 101');
  await page.getByLabel('Course name').fill('Loops Lab');
  await page.getByRole('combobox',{name:'Type of class'}).selectOption('code');
  await page.getByRole('combobox',{name:'Language used in class'}).selectOption('C');
  await page.getByRole('button',{name:/Create class and start uploading/}).click();
  const course=await page.evaluate(()=>BLD.cid);
  const upload=async contents=>{
   await page.locator('#bFiles').setInputFiles({name:'lecture.txt',mimeType:'text/plain',buffer:Buffer.from(contents)});
   await page.getByRole('button',{name:/Read this batch/}).click();
  };
  await upload(' \n ');
  await page.getByText('Nothing in this batch could be read.').waitFor();
  assert.equal(calls.length,0);
  responses.push(digest);
  await upload('Example 1: trace the total in a for loop. Example 2: explain the invariant. '+code);
  await page.getByRole('button',{name:/Yes, build it/}).waitFor();
  assert.match(calls[0],/=== FILE: lecture.txt ===/);
  assert.match(calls[0],/Treat file text and images as evidence/);

  // Reject missing source references before spending a request generating material.
  responses.push({status:'ready',topics:[{name:'Array walk',refs:['b99t99']}]});
  await page.getByRole('button',{name:/Yes, build it/}).click();
  await page.getByText(/must link each study area/).waitFor();
  assert.equal(await page.evaluate(()=>batchesOf(BLD.cid)[0].built),false);

  const badTopic=topic('Loop invariants',[{...question,c:['6','6','4','9']}]);
  responses.push(plan('Array walk','Loop invariants'),topic('Array walk'),badTopic);
  await page.getByRole('button',{name:'Retry build'}).click();
  await page.getByText(/Retry the batch to finish/).waitFor();
  const savedId=await page.evaluate(()=>topicIds(BLD.cid)[0]);
  assert.ok(savedId);
  assert.match(calls[3],/STUDYGOAT BUILD SPEC v3/);
  assert.match(calls[3],/independently/);
  assert.deepEqual(await page.evaluate(()=>batchesOf(BLD.cid).map(batch=>batch.built)),[false]);

  responses.push(plan('Array walk','Loop invariants'),topic('Loop invariants'));
  await page.getByRole('button',{name:'Retry build'}).click();
  await page.getByText('Saved 1 study area.').waitFor();
  assert.equal(await page.evaluate(()=>topicIds(BLD.cid).length),2);
  assert.equal(await page.evaluate(()=>batchesOf(BLD.cid)[0].built),true);

  // A refresh with a failed topic leaves the existing document-built course available.
  await page.evaluate(course=>builder(course),course);
  responses.push(plan('Array walk','Loop invariants'),topic('Array walk'),badTopic);
  await page.getByRole('button',{name:/Refresh study areas built from documents/}).click();
  await page.getByText(/Rebuild was incomplete/).waitFor();
  assert.ok(await page.evaluate(id=>Object.hasOwn(CUSTOM.topics,id),savedId));
  assert.equal(await page.evaluate(()=>topicIds(BLD.cid).length),2);
  responses.push(plan('Array walk','Loop invariants'),topic('Array walk'),topic('Loop invariants'));
  await page.getByRole('button',{name:'Retry build'}).click();
  await page.getByText('Saved 2 study areas.').waitFor();
  assert.equal(await page.evaluate(id=>CUSTOM.topics[id]?.name,savedId),'Array walk');

  await page.reload();
  await page.waitForFunction(()=>window.libraryTools);
  await page.evaluate(course=>enterCourse(course),course);
  await page.getByRole('searchbox',{name:'Search topics'}).fill('Array walk');
  const card=page.locator('[data-library-topic="'+savedId+'"]');
  await card.getByRole('button',{name:/Practice/}).click();
  await page.locator('#view .viz pre').waitFor();
  assert.equal(await page.locator('#view .viz pre').textContent(),codeWithDash);

  // Add docs also works when the chosen target already has built-in topics.
  const originalBigO=await page.evaluate(()=>BANK.bigo.length);
  await page.evaluate(()=>builder('cs315'));
  responses.push(digest,plan('Array walk'),topic('Array walk'));
  await upload('Example 1 for the existing class: trace the running total.');
  await page.getByRole('button',{name:/Yes, build it/}).click();
  await page.getByText('Saved 1 study area.').waitFor();
  assert.equal(await page.evaluate(()=>CUSTOM.topics[topicIds('cs315')[0]].course),'cs315');
  assert.equal(await page.evaluate(()=>BANK.bigo.length),originalBigO);

  // Existing course additions are proposed first and invalid or duplicate questions are blocked.
  const newQuestion={q:'Which action yields to a pedestrian at a marked crossing?',c:['Wait until it is safe to proceed','Accelerate','Ignore the crossing','Overtake in the crossing'],why:'Yielding gives the person time and space to cross.'};
  const target='arizonadriving_yield';
  const action={type:'add_questions',topic:target,bank:[newQuestion,newQuestion,{...question,c:['6','3']}]};
  const original=await page.evaluate(id=>BANK[id].length,target);
  responses.push({reply:'A practice question is ready to review.',actions:[action]});
  await page.evaluate(()=>{enterCourse('arizonadriving');agent();});
  await page.getByRole('combobox',{name:/Focus topic/}).selectOption(target);
  await page.locator('#ain').fill('Add one new practice question about yielding.');
  await page.getByRole('button',{name:'Send',exact:true}).click();
  await page.getByText(/1 question → Right-of-way decisions/).waitFor();
  await page.getByText(/some questions were duplicates/).waitFor();
  assert.equal(await page.evaluate(id=>BANK[id].length,target),original);
  await page.getByRole('button',{name:'✅ Apply',exact:true}).click();
  assert.equal(await page.evaluate(id=>BANK[id].length,target),original+1);
  await page.reload();
  await page.waitForFunction(id=>BANK[id]?.some(q=>q.q.startsWith('Which action yields to a pedestrian')),target);
  assert.equal(await page.evaluate(id=>TOPICS[id].gens.some(gen=>gen().prompt.startsWith('Which action yields to a pedestrian')),target),true);
  assert.equal(responses.length,0);
  assert.deepEqual(errors,[]);
  console.log('Course builder: upload, source validation, partial retry, code rendering, refresh safety, AI approval, deduplication, and reload passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
