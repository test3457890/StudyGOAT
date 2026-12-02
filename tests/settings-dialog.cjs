const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1100,height:800}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+path.resolve('StudyGOAT.html'));
  await page.waitForFunction(()=>window.progressTools);
  await page.evaluate(()=>{enterCourse('cs315');tutor();TUT.ctl=new AbortController()});
  await page.locator('#tin2').fill('Explain linked lists after I close Settings');
  const tutorHtml=await page.locator('#view').innerHTML();
  await page.getByRole('button',{name:'Settings'}).click();
  assert.equal(await page.locator('#settingsDialog').evaluate(d=>d.open),true);
  assert.equal(await page.evaluate(()=>screen),'tutor');
  assert.equal(await page.locator('#view').innerHTML(),tutorHtml);
  assert.equal(await page.locator('#tin2').inputValue(),'Explain linked lists after I close Settings');
  assert.equal(await page.evaluate(()=>TUT.ctl.signal.aborted),false);
  await page.getByRole('button',{name:'Close settings'}).click();
  assert.equal(await page.locator('#settingsDialog').evaluate(d=>d.open),false);
  assert.equal(await page.locator('#tin2').inputValue(),'Explain linked lists after I close Settings');
  await page.evaluate(()=>{TUT.ctl=null;startQuiz();window.quizBefore=quiz});
  await page.getByRole('button',{name:'Settings'}).click();
  assert.equal(await page.evaluate(()=>screen==='quiz'&&quiz===window.quizBefore),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#settingsDialog').evaluate(d=>d.open),false);
  assert.equal(await page.evaluate(()=>quiz===window.quizBefore),true);
  await page.evaluate(()=>examSetup());
  await page.getByRole('button',{name:'Start test'}).click();
  const exam=await page.evaluate(()=>{window.examBefore=EX;return{end:EX.end,hasTimer:!!EX.timer}});
  assert.equal(exam.hasTimer,true);
  await page.getByRole('button',{name:'Settings'}).click();
  assert.equal(await page.evaluate(()=>screen==='exam'&&EX===window.examBefore&&!!EX.timer),true);
  await page.keyboard.press('1');
  assert.equal(await page.evaluate(()=>Object.keys(EX.ans).length),0,'Settings keys do not answer the test');
  await page.waitForTimeout(150);
  await page.getByRole('button',{name:'Close settings'}).click();
  await page.waitForFunction(end=>EX.end>=end+100,exam.end);
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Settings'}).click();
  assert(await page.locator('#settingsDialog').evaluate(d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1}),'Settings fits a narrow screen');
  await page.keyboard.press('Escape');
  assert.deepEqual(errors,[]);
  console.log('Settings preserves tutor draft, quiz, and timed test');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
