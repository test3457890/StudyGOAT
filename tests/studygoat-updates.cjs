const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({headless:true,
    ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const website='https://test3457890.github.io/StudyGOAT/';
    let current;
    let latest;
    let servedVersion;
    await page.route('**/*',async route=>{
      const request=route.request();
      if(!request.url().startsWith(website))return route.abort();
      if(request.resourceType()==='fetch'){
        assert.equal(request.url(),website+'StudyGOAT.html');
        if(!latest)return route.abort();
        return route.fulfill({contentType:'text/html',body:'<span id="appVersion">'+latest+'</span><dialog id="releaseNotes"><section><ul><li>New quiz &amp; review</li></ul></section><section><ul><li>Old notes</li></ul></section></dialog>'});
      }
      const asset=new URL(request.url()).pathname.slice('/StudyGOAT/'.length);
      if(asset==='StudyGOAT.html'&&servedVersion){
        const html=fs.readFileSync(path.resolve(asset),'utf8');
        return route.fulfill({contentType:'text/html',body:html.replace(/(<span id="appVersion">)[^<]+/,(_,prefix)=>prefix+servedVersion)});
      }
      return route.fulfill({path:path.resolve(asset)});
    });
    await page.goto(website+'StudyGOAT.html');
    await page.getByRole('button',{name:/What’s new/}).click();
    current=await page.locator('#appVersion').innerText();
    const parts=current.split('.').map(Number);
    parts[3]+=1;
    latest=parts.map((part,i)=>String(part).padStart(i===1||i===2?2:1,'0')).join('.');
    const check=page.getByRole('button',{name:'Check for updates'});
    const refresh=page.getByRole('button',{name:'Refresh StudyGOAT'});
    const status=page.locator('#studyGoatUpdateStatus');
    await check.click();
    await status.getByText(latest+' is available',{exact:false}).waitFor();
    assert.ok(await refresh.isVisible());
    assert.match(await status.innerText(),/New quiz & review/);
    assert.ok(!(await status.innerText()).includes('Old notes'));
    const prompt=page.waitForEvent('dialog');
    const reload=page.reload();
    const dialog=await prompt;
    assert.ok(dialog.message().includes(current)&&dialog.message().includes(latest));
    assert.match(dialog.message(),/New quiz & review/);
    await dialog.dismiss();
    await reload;
    await page.getByRole('button',{name:/What’s new/}).click();
    assert.equal(await page.locator('#appVersion').innerText(),current);
    page.once('dialog',dialog=>dialog.dismiss());
    await refresh.click();
    assert.equal(await page.locator('#appVersion').innerText(),current);
    latest=current;
    await check.click();
    await status.getByText('You’re on the current published version.').waitFor();
    assert.equal(await refresh.isVisible(),false);

    latest=null;
    await check.click();
    await status.getByText('Could not check for updates.',{exact:false}).waitFor();
    assert.ok(await check.isEnabled());

    // A rollback or invalid metadata must never offer to install an older or unknown build.
    latest='2000.01.01.1';
    await check.click();
    await status.getByText('This copy is newer than the published version.').waitFor();
    assert.equal(await refresh.isVisible(),false);
    latest='invalid';
    await check.click();
    await status.getByText('Could not check for updates.',{exact:false}).waitFor();
    assert.equal(await refresh.isVisible(),false);

    // Record realistic study state, then accept a future release across a year boundary.
    await page.getByRole('button',{name:'Close update log'}).click();
    const saved=await page.evaluate(()=>{
      enterCourse('cs315');
      startQuiz(['sort']);
      S.xp=42;
      S.stats.sort={r:2,t:3};
      save();
      menu();
      return {
        progress:JSON.parse(localStorage.getItem('cs315trainer')),
        quiz:localStorage.getItem('studygoat-quiz-v1:cs315')
      };
    });
    assert.ok(saved.quiz);
    await page.getByRole('button',{name:/Resume quiz · CS 315/}).waitFor();
    await page.getByRole('button',{name:/What’s new/}).click();
    latest=`${Number(current.split('.')[0])+1}.01.01.1`;
    await check.click();
    await status.getByText(latest+' is available',{exact:false}).waitFor();
    servedVersion=latest;
    page.once('dialog',dialog=>dialog.accept());
    await refresh.click();
    await page.getByRole('button',{name:`What’s new · ${latest}`}).waitFor();
    await page.getByRole('button',{name:/Resume quiz · CS 315/}).waitFor();
    assert.equal(await page.locator('#xp').innerText(),'42');
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('cs315trainer'))),saved.progress);
    assert.equal(await page.evaluate(()=>localStorage.getItem('studygoat-quiz-v1:cs315')),saved.quiz);
    await page.getByRole('button',{name:`What’s new · ${latest}`}).click();
    await check.click();
    await status.getByText('You’re on the current published version.').waitFor();
    assert.equal(await refresh.isVisible(),false);

    // On the next launch, accepting the automatic prompt must complete the same upgrade.
    latest=`${Number(latest.split('.')[0])+1}.01.01.1`;
    const startupPrompt=page.waitForEvent('dialog');
    const startupReload=page.reload().catch(error=>{
      // The accepted startup prompt can interrupt the first navigation with its reload.
      if(!/ERR_ABORTED|interrupted by another navigation/i.test(error.message))throw error;
    });
    const startupDialog=await startupPrompt;
    assert.ok(startupDialog.message().includes(latest));
    servedVersion=latest;
    await startupDialog.accept();
    await startupReload;
    await page.getByRole('button',{name:`What’s new · ${latest}`}).waitFor();
    await page.getByRole('button',{name:/Resume quiz · CS 315/}).waitFor();
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('cs315trainer'))),saved.progress);
    assert.equal(await page.evaluate(()=>localStorage.getItem('studygoat-quiz-v1:cs315')),saved.quiz);

    const downloaded=await browser.newPage();
    await downloaded.route(website+'StudyGOAT.html',route=>route.fulfill({
      headers:{'access-control-allow-origin':'*'},contentType:'text/html',
      body:'<span id="appVersion">2099.01.01.1</span><dialog id="releaseNotes"><section><ul><li>New practice questions</li></ul></section></dialog>'
    }));
    await downloaded.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);
    await downloaded.getByRole('button',{name:/What’s new/}).click();
    await downloaded.getByRole('button',{name:'Check for updates'}).click();
    await downloaded.locator('#studyGoatUpdateStatus').getByText(/New practice questions/).waitFor({timeout:5000});
    assert.equal(await downloaded.locator('#reloadStudyGoat').isVisible(),false);
    await downloaded.close();

    const offline=await browser.newContext({offline:true,viewport:{width:390,height:844}});
    try{
      const file=await offline.newPage();
      await file.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);
      await file.getByRole('button',{name:/What’s new/}).click();
      await file.getByRole('button',{name:'Check for updates'}).click();
      await file.locator('#studyGoatUpdateStatus').getByText(/scripts\/open-studygoat/).waitFor();
      assert.match(await file.locator('#studyGoatUpdateStatus').innerText(),/scripts\/open-studygoat\.cmd/);
    }finally{await offline.close();}
    console.log('PASS: hosted newer and current builds, accepted and cancelled refresh, year rollover, preserved progress and quiz, older and invalid metadata, network failure, and offline launcher guidance.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
