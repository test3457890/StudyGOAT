const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const page=await browser.newPage();
  const calls=[];
  await page.route('https://generativelanguage.googleapis.com/**',async route=>{
   const url=route.request().url();calls.push(url);
   const body=url.includes('/models?pageSize=')?{models:[
    {name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']},
    {name:'models/gemini-3.8-flash',supportedGenerationMethods:['generateContent']}
   ]}:{candidates:[{content:{parts:[{text:'OK'}]}}]};
   await route.fulfill({status:url.includes('/gemini-2.5-flash:')?404:200,contentType:'application/json',body:JSON.stringify(body)});
  });
  await page.goto('file://'+path.resolve('StudyGOAT.html'));
  await page.evaluate(()=>{setGKey('test-key');settings();S.set.gModel='gemini-2.5-flash'});
  await page.getByRole('button',{name:'Save & test key'}).click();
  await page.waitForFunction(()=>document.getElementById('gMsg')?.textContent.includes('Gemini answered'));
  assert.equal(await page.evaluate(()=>S.set.gModel),'gemini-3.8-flash');
  assert.match(await page.locator('#gMsg').innerText(),/key and model work/);
  assert.equal(calls.filter(x=>x.includes('/gemini-2.5-flash:')).length,1);
  assert.equal(calls.filter(x=>x.includes('/gemini-3.8-flash:')).length,1);
  assert.equal(await page.evaluate(()=>gemCall('Another question',{},false)),'OK');
  assert.equal(calls.filter(x=>x.includes('/gemini-3.8-flash:')).length,2);
  await page.close();

  const unavailable=await browser.newPage();
  await unavailable.route('https://generativelanguage.googleapis.com/**',async route=>{
   const list=route.request().url().includes('/models?pageSize=');
   await route.fulfill({status:list?200:404,contentType:'application/json',body:JSON.stringify(list?{models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']},{name:'models/gemini-3.8-flash',supportedGenerationMethods:['generateContent']}]}:{error:{message:'Model unavailable'}})});
  });
  await unavailable.goto('file://'+path.resolve('StudyGOAT.html'));
  const result=await unavailable.evaluate(async()=>{setGKey('test-key');S.set={gModel:'gemini-2.5-flash'};try{await gemCall('Question',{},false);return'succeeded'}catch(e){return e.code}});
  assert.equal(result,'gem_model');
  assert.equal(await unavailable.evaluate(()=>S.set.gModel),'gemini-2.5-flash');
  await unavailable.close();

  const overloaded=await browser.newPage();
  const attempts=[];
  await overloaded.route('https://generativelanguage.googleapis.com/**',async route=>{
   const url=route.request().url();attempts.push(url);
   if(url.includes('/models?pageSize='))return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({models:['gemini-2.5-flash','gemini-3.8-flash','gemini-3.5-flash'].map(name=>({name:'models/'+name,supportedGenerationMethods:['generateContent']}))})});
   const status=url.includes('/gemini-2.5-flash:')?404:url.includes('/gemini-3.8-flash:')?503:200;
   await route.fulfill({status,contentType:'application/json',body:JSON.stringify(status===200?{candidates:[{content:{parts:[{text:'OK'}]}}]}:{error:{message:'Unavailable'}})});
  });
  await overloaded.goto('file://'+path.resolve('StudyGOAT.html'));
  await overloaded.evaluate(()=>{setGKey('test-key');S.set=S.set||{};S.set.gModel='gemini-2.5-flash';settings()});
  await overloaded.getByRole('button',{name:'Save & test key'}).click();
  await overloaded.waitForFunction(()=>document.getElementById('gMsg')?.textContent.includes('Gemini answered'));
  assert.equal(await overloaded.evaluate(()=>S.set.gModel),'gemini-3.5-flash');
  assert.equal(attempts.filter(x=>x.includes('/gemini-3.8-flash:')).length,2);
  assert.equal(attempts.filter(x=>x.includes('/gemini-3.5-flash:')).length,1);
  await overloaded.close();

  const limited=await browser.newPage();
  await limited.route('https://generativelanguage.googleapis.com/**',route=>route.fulfill({status:429,contentType:'application/json',body:JSON.stringify({error:{message:'Quota reached for test-key'}})}));
  await limited.goto('file://'+path.resolve('StudyGOAT.html'));
  await limited.evaluate(()=>{setGKey('test-key');settings()});
  await limited.getByRole('button',{name:'Save & test key'}).click();
  await limited.waitForFunction(()=>document.getElementById('gMsg')?.textContent.includes('HTTP 429'));
  assert.match(await limited.locator('#gMsg').innerText(),/usage limit/i);
  const diagnostics=await limited.evaluate(()=>gemDiagText());
  assert.match(diagnostics,/"status": 429/);
  assert.doesNotMatch(diagnostics,/test-key|Quota reached/);
  await limited.close();
  console.log('Gemini model recovery and failure behavior passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
