const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  try{
    const page=await browser.newPage({acceptDownloads:true});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.studyWellness&&window.progressTools&&window.examBuilder&&window.STUDYGOAT_ALGORITHMS);
    await page.evaluate(()=>{enterCourse('cs315');S.suiteGames={played:7,correct:6};save();});
    await page.reload();
    await page.waitForFunction(()=>window.studyWellness&&window.progressTools);
    assert.equal(await page.evaluate(()=>S.suiteGames.played),7);
    await page.evaluate(()=>settings());
    assert.match(await page.locator('#settingsDialog').innerText(),/Browser save check passed/);
    const [download]=await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button',{name:'Download my progress (.json)'}).click()
    ]);
    const backup=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
    assert.equal(backup.schema,'studygoat-progress-v1');
    assert.equal(backup.progress.suiteGames.played,7);
    await page.evaluate(()=>{S.suiteGames.played=9;save();});
    await page.locator('#settingsDialog input[type="file"]').last().setInputFiles({name:'StudyGOAT Progress Backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
    await page.getByRole('button',{name:'Restore backup and replace current progress'}).click();
    await page.waitForFunction(()=>document.querySelector('#progressRestoreResult')?.textContent.includes('Backup restored'),null,{timeout:10000});
    assert.equal(await page.evaluate(()=>S.suiteGames.played),7);
    await page.getByRole('button',{name:'Close settings'}).click();
    await page.evaluate(()=>window.studySuite.startPlaylist(CT()));
    await page.getByRole('combobox',{name:'Recall pause'}).selectOption('5');
    await page.reload();
    assert.equal(await page.evaluate(()=>S.audioPlaylist.pauseSeconds),5);
    await page.evaluate(()=>window.studyWellness.open());
    await page.getByRole('button',{name:'Start focus'}).click();
    await page.evaluate(()=>{S.wellness.endsAt=Date.now()-1;window.studyWellness.check();});
    assert.equal(await page.evaluate(()=>S.wellness.phase),'break');
    await page.evaluate(()=>window.studySuite.startTraversal('tree'));
    assert.equal(await page.locator('svg[role="img"]').count(),1);
    assert.ok((await page.locator('svg[role="img"]').getAttribute('aria-label')).includes('Root'));
    const answers=await page.evaluate(()=>[
      window.examBuilder.grade({type:'typed',answer:'2i+1',accept:['2*i+1']},'2*i+1'),
      window.examBuilder.grade({type:'multi',correct:[0,2]},[0,2]),
      window.examBuilder.grade({type:'multi',correct:[0,2]},[0])
    ]);
    assert.deepEqual(answers,[true,true,false]);
    await page.evaluate(()=>enterCourse('cise320'));
    assert.equal(await page.evaluate(()=>CT().length),11);
    assert.equal(await page.evaluate(()=>CT().reduce((n,id)=>n+BANK[id].length,0)),44);
    await page.reload();
    await page.waitForFunction(()=>window.CISE320);
    assert.equal(await page.evaluate(()=>CC),'cise320');
    await page.evaluate(()=>learn('cise320ch1',0));
    assert.match(await page.locator('#view').innerText(),/Ethics, authorization and scope/);
    assert.equal(await page.evaluate(()=>getPristine().includes('function installCise320')),true);
    assert.deepEqual(errors,[]);
    console.log('Browser: progress restore, breaks, SVG, CISE 320 course and exam grading passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
