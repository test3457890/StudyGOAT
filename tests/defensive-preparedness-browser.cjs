// The non-credit supplemental course must be reachable, grade practice, and work in an offline export.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const ids=['defprep1','defprep2','defprep3','defprep4'];
const ready=p=>p.waitForFunction(()=>window.DEFENSIVE_PREP&&window.libraryTools);
async function openSupplement(page){
 await page.evaluate(()=>menu());
 await page.locator('#courseCategories button').filter({hasText:'Classes'}).click();
 await page.locator('#courseSearch').fill('DEF PREP');
 const card=page.locator('#categoryCourses [data-library-course="defprep"]');
 assert.equal(await card.count(),1);
 assert.match(await card.innerText(),/Supplemental/);
 await card.press('Enter');
 assert.equal(await page.evaluate(()=>CC),'defprep');
 assert.match(await page.locator('#sub').innerText(),/no academic credit or official credential/i);
 assert.match(await page.locator('.footer').innerText(),/separate from official certifications/i);
 assert.deepEqual(await page.evaluate(()=>CT()),ids);
}
async function grade(page,id){
 await page.evaluate(()=>home());
 await page.locator('[data-library-topic="'+id+'"]').getByRole('button',{name:/Practice/}).press('Enter');
 const q=await page.evaluate(()=>({index:cur.choices.indexOf(cur.answer),before:S.stats[cur.topic]?.t||0}));
 assert.ok(q.index>=0);
 await page.locator('#qc .choices button[data-i="'+q.index+'"]').click();
 assert.match(await page.locator('#fb').innerText(),/Correct/);
 assert.equal(await page.evaluate(id=>S.stats[id].t,id),q.before+1);
 return q.before+1;
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'studygoat-defprep-'));
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);await ready(page);
  await openSupplement(page);
  const meta=await page.evaluate(()=>({units:DEFENSIVE_PREP.units,questions:DEFENSIVE_PREP.questions,category:registryGroup('defprep'),catalog:STUDYGOAT_CATALOG.tracks.some(t=>t.id==='defprep'),credential:DEFENSIVE_PREP.credentialClaim,credit:DEFENSIVE_PREP.academicCreditClaim}));
  assert.deepEqual(meta,{units:4,questions:20,category:'classes',catalog:false,credential:false,credit:false});
  for(const id of ids){
   await page.evaluate(()=>learnHome());
   await page.locator('.pathrow[data-topic-id="'+id+'"] button').first().press('Enter');
   const walk=page.locator('#lc');
   assert.match(await walk.innerText(),/Step 1 of 4/);
   await walk.getByRole('button',{name:'Next →'}).press('Enter');
   await walk.getByRole('button',{name:'Next →'}).press('Enter');
   assert.match(await walk.innerText(),/Scenario drill/);
   await walk.getByRole('button',{name:'Next →'}).press('Enter');
   assert.match(await walk.innerText(),/Boundaries:/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  }
  const count=await grade(page,'defprep1');
  await page.reload();await ready(page);
  assert.equal(await page.evaluate(()=>S.stats.defprep1.t),count);
  assert.equal(await page.evaluate(()=>S.course),'defprep');
  const full=path.join(tmp,'StudyGOAT.html');
  fs.writeFileSync(full,await page.evaluate(()=>getPristine()));
  const ctx=await browser.newContext({offline:true,viewport:{width:390,height:844}});
  const copy=await ctx.newPage();
  copy.on('pageerror',e=>errors.push('offline: '+e.message));
  await copy.goto(pathToFileURL(full).href);await ready(copy);
  await openSupplement(copy);
  assert.equal(await copy.evaluate(()=>S.stats.defprep1?.t||0),0,'Export must not include learner progress');
  await grade(copy,'defprep4');
  await ctx.close();
  assert.deepEqual(errors,[]);
  console.log('Defensive supplement directory, four fictional drills, grading, saved progress, and offline export passed');
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
