// Runs every browser suite, a few at a time, and reports all failures together.
// Usage: npm run test:browser [-- name ...]
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
// Longest suites first so the total time stays close to the slowest one.
const suites=['browser','study-workflows','technician-visuals','spacing','accessibility','unknown-controls','cs315-offline','navigation-tour','settings-dialog','explanation-safety',
 'gemini-model','course-builder','readability','study-ai','settings-center','course-downloads','document-reading','cs315-walkthroughs','studygoat-updates','flight-test','stability','random-study','defensive-preparedness-browser'];
const unlisted=fs.readdirSync(__dirname).filter(file=>file.endsWith('.cjs')&&file!=='run-browser.cjs'&&
 fs.readFileSync(path.join(__dirname,file),'utf8').includes("require('playwright')")).map(file=>file.slice(0,-4)).filter(name=>!suites.includes(name));
if(unlisted.length){console.error('Add these browser suites to tests/run-browser.cjs: '+unlisted.join(', '));process.exit(1)}
const wanted=process.argv.slice(2).map(name=>path.basename(name,'.cjs'));
const unknown=wanted.filter(name=>!suites.includes(name));
if(unknown.length){console.error('Unknown suite: '+unknown.join(', '));process.exit(1)}
// A stuck suite fails with its last calls instead of using up the whole CI job.
const limit=(Number(process.env.SUITE_SECONDS)||300)*1000;
const queue=wanted.length?suites.filter(name=>wanted.includes(name)):[...suites],failed=[];
function run(name){
 return new Promise(resolve=>{
  const started=Date.now(),child=spawn(process.execPath,[path.join(__dirname,name+'.cjs')],{cwd:path.resolve(__dirname,'..'),detached:process.platform!=='win32',env:{...process.env,DEBUG:'pw:api',DEBUG_COLORS:'0'}});
  let output='',warnings='',rest='',stuck=false;const calls=[];
  child.stdout.on('data',data=>output+=data);
  // Browser calls stay out of the report unless a suite gets stuck.
  child.stderr.on('data',data=>{const lines=(rest+data).split('\n');rest=lines.pop();for(const line of lines){if(/\bpw:api\b/.test(line)){calls.push(line.trim().slice(0,240));if(calls.length>25)calls.shift()}else if(line.trim())warnings+=line+'\n'}});
  child.on('error',error=>output+=error.stack);
  const timer=setTimeout(()=>{stuck=true;try{process.kill(process.platform==='win32'?child.pid:-child.pid,'SIGKILL')}catch{child.kill('SIGKILL')}},limit);
  child.on('close',code=>{
   clearTimeout(timer);if(code!==0)output+='\n'+warnings+rest;
   if(stuck)output+='\nStopped after '+limit/1000+' seconds without finishing. Last browser calls:\n'+calls.join('\n');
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
