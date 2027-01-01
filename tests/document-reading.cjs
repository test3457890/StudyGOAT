// Real PDF, Word and PowerPoint files are read by the bundled readers with no network.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'studygoat-doc-'));
 try{
  const page=await browser.newPage(),outside=[];page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))outside.push(r.url())});
  await page.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);await page.waitForFunction(()=>window.settingsCenter);
  for(const [file,integrity] of Object.entries(await page.evaluate(()=>Object.fromEntries(Object.values(READERS).map(r=>[r.file,r.integrity])))))
   assert.equal('sha512-'+crypto.createHash('sha512').update(fs.readFileSync('assets/vendor/'+file)).digest('base64'),integrity,file);
  const out=await page.evaluate(async()=>{
   setTravelMode(true);
   const objects=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>'];
   const text='BT /F1 18 Tf 20 100 Td (Goats study offline) Tj ET';objects.push('<</Length '+text.length+'>>\nstream\n'+text+'\nendstream','<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');
   let pdf='%PDF-1.4\n';const at=objects.map((o,i)=>{const n=pdf.length;pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n';return n});const x=pdf.length;
   pdf+='xref\n0 6\n0000000000 65535 f \n'+at.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer<</Size 6/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF';
   const result={pdf:await readFileText(new File([pdf],'a.pdf')),image:(await pdfPagesToImages(new File([pdf],'a.pdf'),1))[0].size};
   await loadReader('zip');const zip=async files=>{const z=new JSZip();for(const [n,t] of Object.entries(files))z.file(n,t);return z.generateAsync({type:'blob',compression:'DEFLATE'})};
   result.docx=await readFileText(new File([await zip({'word/document.xml':'<w:p><w:t>Cells &amp; tissue</w:t></w:p>'})],'a.docx'));
   result.pptx=await readFileText(new File([await zip({'ppt/slides/slide2.xml':'<a:t>Two</a:t></a:p>','ppt/slides/slide1.xml':'<a:t>One</a:t></a:p>'})],'a.pptx'));
   const fail=async f=>{try{await readFileText(f);return ''}catch(e){return e.message}};
   const bomb=await zip({'word/document.xml':'0'.repeat(70e6)});result.packed=bomb.size;result.bomb=await fail(new File([bomb],'b.docx'));
   result.empty=await fail(new File([await zip({'other.xml':'x'})],'c.docx'));result.broken=await fail(new File(['junk'],'d.docx'));return result;
  });
  assert.match(out.pdf,/Goats study offline/);assert.ok(out.image>500);assert.equal(out.docx,'Cells & tissue');assert.match(out.pptx,/Slide 1 ---\nOne[\s\S]*Slide 2 ---\nTwo/);
  assert.ok(out.packed<1e6);assert.match(out.bomb,/more than 60 MB/);assert.match(out.empty,/missing its text/);assert.ok(out.broken);assert.deepEqual(outside,[]);
  // A single-file copy asks for the hashed online file, refuses a changed one, and stays quiet in Travel Mode
  const file=path.join(dir,'StudyGOAT.html');fs.writeFileSync(file,await page.evaluate(()=>getPristine()));
  const copy=await browser.newPage();let body='window.JSZip={changed:true}';const asked=[];
  await copy.route(/^https:/,r=>{asked.push(r.request().url());return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body})});
  await copy.goto(pathToFileURL(file).href);await copy.waitForFunction(()=>window.settingsCenter);
  const attempt=()=>copy.evaluate(async()=>{try{await loadReader('zip');return typeof JSZip.loadAsync}catch(e){return e.message}});
  await copy.evaluate(()=>setTravelMode(true));assert.match(await attempt(),/off in Settings/);assert.equal(asked.length,0);
  await copy.evaluate(()=>setTravelMode(false));assert.match(await attempt(),/^load https/);assert.equal(asked.length,1);assert.equal(await copy.evaluate(()=>window.JSZip),undefined);
  body=fs.readFileSync('assets/vendor/jszip.min.js','utf8');assert.equal(await attempt(),'function');
  // Python runs apart from the page. A stand-in runtime checks isolation, errors and the time limit.
  const context=await browser.newContext();
  await context.route(/^https:/,r=>r.fulfill({contentType:'text/javascript',body:`self.loadPyodide=async()=>{let out;return {setStdout:o=>out=o,setStderr(){},loadPackagesFromImports:async()=>{},toPy:()=>({destroy(){}}),runPythonAsync:async code=>out.batched(String((0,eval)(code)))}}`}));
  const python=await context.newPage();await python.clock.install();await python.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);await python.waitForFunction(()=>window.settingsCenter);
  const run=code=>python.evaluate(async code=>{const box=document.createElement('pre');await runPy(code,box);return box.textContent},code);
  assert.equal(await run('typeof localStorage+" "+typeof document'),'undefined undefined','Example code cannot reach saved progress or keys');
  assert.match(await run('missing.name'),/missing is not defined/);
  await python.evaluate(()=>{window.pyBox=document.createElement('pre');window.loop=runPy('for(;;){}',pyBox)});
  await python.waitForFunction(()=>pyBox.textContent==='Running…');await python.clock.fastForward(31000);await python.evaluate(()=>loop);
  assert.equal(await python.evaluate(()=>pyBox.textContent),'Stopped after 30 seconds.');assert.equal(await run('1+1'),'2');
  await python.evaluate(()=>setTravelMode(true));await python.reload();await python.waitForFunction(()=>window.settingsCenter);assert.match(await run('1'),/off in Settings/);
  console.log('Document reading: bundled readers offline, size limits, hash check, isolated Python and Travel Mode passed');
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
