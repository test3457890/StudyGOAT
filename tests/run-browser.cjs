// Runs every browser suite, a few at a time, and reports all failures together.
// Usage: npm run test:browser [-- name ...]
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
// Longest suites first so the total time stays close to the slowest one.
const suites=['browser','study-workflows','technician-visuals','spacing','accessibility','unknown-controls','cs315-offline','navigation-tour','settings-dialog','explanation-safety',
 'gemini-model','course-builder','readability','study-ai','settings-center','course-downloads','document-reading','cs315-walkthroughs','studygoat-updates','flight-test'];
const unlisted=fs.readdirSync(__dirname).filter(file=>file.endsWith('.cjs')&&file!=='run-browser.cjs'&&
 fs.readFileSync(path.join(__dirname,file),'utf8').includes("require('playwright')")).map(file=>file.slice(0,-4)).filter(name=>!suites.includes(name));
if(unlisted.length){console.error('Add these browser suites to tests/run-browser.cjs: '+unlisted.join(', '));process.exit(1)}
const wanted=process.argv.slice(2).map(name=>path.basename(name,'.cjs'));
const unknown=wanted.filter(name=>!suites.includes(name));
if(unknown.length){console.error('Unknown suite: '+unknown.join(', '));process.exit(1)}
const queue=wanted.length?suites.filter(name=>wanted.includes(name)):[...suites],failed=[];
function run(name){
 return new Promise(resolve=>{
  const started=Date.now(),child=spawn(process.execPath,[path.join(__dirname,name+'.cjs')],{cwd:path.resolve(__dirname,'..')});
  let output='';
  child.stdout.on('data',data=>output+=data);child.stderr.on('data',data=>output+=data);
  child.on('error',error=>output+=error.stack);
  child.on('close',code=>{
   if(code!==0)failed.push(name);
   console.log(`\n== ${name}: ${code===0?'passed':'FAILED'} in ${Math.round((Date.now()-started)/1000)}s\n${output.trim()}`);
   resolve();
  });
 });
}
async function worker(){while(queue.length)await run(queue.shift())}
(async()=>{
 const total=queue.length,workers=Math.max(1,Math.min(4,os.cpus().length,total));
 await Promise.all(Array.from({length:workers},worker));
 console.log(failed.length?`\n${failed.length} of ${total} browser suites failed: ${failed.join(', ')}`:`\nAll ${total} browser suites passed`);
 process.exitCode=failed.length?1:0;
})();
