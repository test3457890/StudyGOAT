const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { writeFile, unlink } = require('node:fs/promises');
const { randomUUID } = require('node:crypto');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  });
  const exportPath = path.join(tmpdir(), 'studygoat-font-check-'+randomUUID()+'.html');
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 760 } });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);
    await page.waitForFunction(() => window.studyUpgrades && window.choiceSearch);

    const appearance = () => page.evaluate(() => ({
      color: getComputedStyle(document.body).color,
      background: getComputedStyle(document.body).backgroundImage,
      text: getComputedStyle(document.body).fontSize,
      button: getComputedStyle(document.querySelector('#nav button:not(.brand-home)')).fontSize
    }));
    assert.deepEqual(await appearance(), {
      color: 'rgb(238, 245, 255)',
      background: 'radial-gradient(circle at 50% 0%, rgb(32, 55, 90), rgb(16, 24, 39) 60%)',
      text: '17px',
      button: '15px'
    });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    const settings = page.getByRole('dialog',{name:'Settings'});
    await page.getByRole('button',{name:'Settings'}).click();
    await settings.getByRole('combobox',{name:'Font',exact:true}).selectOption('od');
    await settings.getByRole('combobox',{name:'Theme',exact:true}).selectOption('light');
    await settings.getByRole('combobox',{name:'Line spacing',exact:true}).selectOption('most');
    await settings.getByRole('combobox',{name:'Word spacing',exact:true}).selectOption('more');
    await settings.getByRole('combobox',{name:'Letter spacing',exact:true}).selectOption('most');
    const size = settings.getByRole('slider',{name:'Text size'});
    await size.press('End');
    await settings.getByRole('checkbox',{name:/extra lesson formats/}).check();
    assert.equal(await settings.locator('.reading-preview p').evaluate(el=>getComputedStyle(el).fontSize),'34px');
    const settingsOverflow=await settings.evaluate(el=>[...el.querySelectorAll('*')].filter(node=>{
      const right=el.getBoundingClientRect().right;
      return node.getBoundingClientRect().right>right+1&&getComputedStyle(node).position!=='absolute';
    }).map(node=>node.tagName+'.'+node.className));
    assert.deepEqual(settingsOverflow,[],'Settings fits a narrow screen with large text');
    assert.deepEqual(await page.evaluate(async () => {
      const style = getComputedStyle(document.body);
      const fonts = await document.fonts.load('700 34px OpenDyslexic','Branch');
      return [style.fontFamily.split(',')[0],style.letterSpacing,style.wordSpacing,style.lineHeight,fonts[0]?.status];
    }), ['OpenDyslexic','1.36px','2.38px','62.9px','loaded']);
    await settings.getByRole('button',{name:'Close settings'}).press('Enter');
    assert(await fits(),'Home fits a narrow screen with large text');
    assert.equal((await appearance()).button,'30px');
    assert.equal((await appearance()).color,'rgb(24, 38, 56)');
    await page.reload();
    await page.waitForFunction(()=>window.studyUpgrades);
    assert.equal((await appearance()).text,'34px');
    assert.equal(await page.locator('html').getAttribute('data-reading-theme'),'light');

    await page.evaluate(()=>{enterCourse('cs315');learn('tree',2);});
    const formats=page.locator('#traversalFormats');
    await formats.locator(':scope > summary').press('Enter');
    assert.match(await formats.locator('figcaption').innerText(),/left child is 3/);
    await formats.locator('details summary').press('Enter');
    assert.match(await formats.locator('details').innerText(),/3, 8, 10/);
    await formats.getByRole('button',{name:'Read worked example'}).waitFor();
    assert(await fits(),'Lesson fits a narrow screen with large text');

    await page.getByRole('button',{name:'Settings'}).click();
    await settings.getByRole('combobox',{name:'Theme',exact:true}).selectOption('contrast');
    await settings.getByRole('checkbox',{name:/extra lesson formats/}).uncheck();
    await settings.getByRole('button',{name:'Close settings'}).press('Enter');
    assert.equal(await formats.count(),0);
    assert.equal((await appearance()).color,'rgb(255, 255, 255)');
    await page.evaluate(()=>{setS('ans','mc');practice('bigo');});
    const prompt=page.getByRole('heading',{level:3}).filter({visible:true});
    const question=page.locator('#quizPrompt');
    const options=page.locator('#qc .choices[role="group"]');
    assert.equal(await prompt.count(),1);
    assert.match(await options.ariaSnapshot(),/button/);
    await options.getByRole('button').first().press('Enter');
    const next=page.getByRole('button',{name:'Next →',exact:true});
    assert(await next.evaluate(el=>el===document.activeElement),'Answering moves focus to Next');
    assert.match(await page.locator('#quizAnnouncement').innerText(),/Correct|answer/i);
    const session=await page.context().newCDPSession(page);
    const tree=await session.send('Accessibility.getFullAXTree');
    assert(tree.nodes.some(node=>node.role?.value==='status'&&node.properties?.some(p=>p.name==='live'&&p.value.value==='polite')));
    await next.press('Enter');
    assert(await question.evaluate(el=>el===document.activeElement),'Next focuses the new question');
    assert(await fits(),'Quiz fits a narrow screen with large text');

    await page.setViewportSize({width:1500,height:950});
    await page.evaluate(()=>{setS('readSize',20);setS('ff','od');home();});
    const navigationFont=()=>page.locator('#nav button').first().evaluate(button=>getComputedStyle(button).fontFamily);
    assert.match(await navigationFont(),/^system-ui/,'OpenDyslexic keeps the navigation compact');
    assert.match(await page.locator('#ttl').evaluate(title=>getComputedStyle(title).fontFamily),/^system-ui/);
    assert.match(await page.locator('.stats').evaluate(stats=>getComputedStyle(stats).fontFamily),/^system-ui/);
    const quickLinks=page.locator('.quickrow');
    assert.match(await quickLinks.evaluate(links=>getComputedStyle(links).fontFamily),/^OpenDyslexic/);
    assert.equal(await quickLinks.evaluate(links=>getComputedStyle(links).gridTemplateColumns.split(' ').length),3);
    await page.evaluate(()=>setS('ff','lex'));
    assert.match(await navigationFont(),/^Lexend/,'Other font choices still apply to navigation');
    await page.evaluate(()=>{setS('ff','od');learn('tree',2);});
    assert.match(await page.locator('#view').evaluate(view=>getComputedStyle(view).fontFamily),/^OpenDyslexic/);
    await page.setViewportSize({width:320,height:760});
    assert(await fits(),'The page fits a narrow screen with OpenDyslexic');

    await writeFile(exportPath, await page.evaluate(()=>getPristine()));
    const offline = await browser.newPage({ offline:true });
    await offline.goto(pathToFileURL(exportPath).href);
    await offline.waitForFunction(()=>window.studyUpgrades);
    assert(await offline.evaluate(async()=> {
      setS('ff','od');
      const fonts=await document.fonts.load('400 17px OpenDyslexic','Tree');
      return fonts[0]?.status==='loaded';
    }), 'The downloadable app embeds the font for offline use');
    assert(await offline.evaluate(async()=> {
      for(const [key,family] of [['atk','Atkinson Hyperlegible'],['lex','Lexend']]){
        setS('ff',key);
        const fonts=await document.fonts.load('400 17px "'+family+'"','StudyGOAT');
        if(!fonts.some(font=>font.status==='loaded'))return false;
      }
      return true;
    }), 'Atkinson and Lexend are genuinely bundled in the offline export');
    assert.deepEqual(errors,[]);
    console.log('Readability: original appearance, independent preferences, narrow layout, keyboard, accessibility tree, lesson formats and offline font passed');
  } finally {
    await browser.close();
    await unlink(exportPath).catch(error=>{if(error.code!=='ENOENT')throw error;});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
