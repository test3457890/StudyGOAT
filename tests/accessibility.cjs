// Automated WCAG 2.1 A and AA rules on the main screens in every theme.
// This finds some problems only. It does not replace screen reader or keyboard checks by a person.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const screens={menu:()=>menu(),category:()=>openCourseCategory('certifications'),home:()=>enterCourse('cs315'),lesson:()=>{enterCourse('cs315');learn('tree',2)},
 question:()=>{enterCourse('technician');practice(CT()[0])},tutor:()=>{enterCourse('cs315');tutor()},search:()=>studyAI.searchScreen({query:'hash',course:''}),exam:()=>{enterCourse('cs315');examSetup()},
 play:()=>playHub(),resources:()=>{enterCourse('cise320');resources()},builder:()=>builder(),review:()=>testReview(true),settings:()=>settings()};
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const found=(await Promise.all(['dark','light','contrast'].map(async theme=>{
   const page=await browser.newPage({viewport:{width:1200,height:900}}),problems=[];
   await page.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);
   await page.waitForFunction(()=>window.libraryTools&&window.settingsCenter&&window.choiceSearch);
   await page.addScriptTag({path:require.resolve('axe-core')});
   await page.evaluate(t=>{setS('readingTheme',t);setS('calm',true)},theme);
   for(const [name,open] of Object.entries(screens)){
    await page.evaluate(open);await page.waitForTimeout(100);
    // A theme change fades its colors. Measure after the fade, or a slow computer reads the colors halfway.
    await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished.catch(()=>{}))));
    const {passes,violations}=await page.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa']}).then(r=>({passes:r.passes.length,violations:r.violations.map(v=>v.id+' x'+v.nodes.length+' '+v.nodes[0].html.slice(0,160))})));
    assert.ok(passes>5,theme+' '+name+' was checked');problems.push(...violations.map(v=>theme+' '+name+': '+v));
   }
   await page.close();return problems;
  }))).flat();
  assert.deepEqual(found,[]);
  console.log('Accessibility: '+Object.keys(screens).length+' screens in 3 themes passed the automated WCAG 2.1 A and AA rules');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
