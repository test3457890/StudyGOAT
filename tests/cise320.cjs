const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const ctx={BANK:{},GLOSS:{},TOPICS:{},LESSONS:{},COURSES:{},S:{course:'cise320'},CC:'cs315',window:{},VIDS:{},SRCH:{},REFS:{},screen:'menu',menu(){ctx.menuCalls=(ctx.menuCalls||0)+1;},BADGE:()=>'',mkLesson:x=>x,bankQ:id=>ctx.BANK[id][0]};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../courses/cise320.js'),'utf8'),ctx);
const ids=Object.keys(ctx.TOPICS);
assert.equal(ids.length,11);
assert.deepEqual(ids,Array.from({length:11},(_,i)=>'cise320ch'+(i+1)));
assert.equal(ctx.CC,'cise320');
assert.equal(ctx.menuCalls,1);
// Study that began before this file loaded stays on screen.
ctx.screen='practice';vm.runInContext('installCise320()',ctx);assert.equal(ctx.menuCalls,1);
assert.equal(ctx.window.CISE320.questions,44);
for(const id of ids){
  assert.equal(ctx.TOPICS[id].course,'cise320');
  assert.equal(ctx.BANK[id].length,4);
  assert.ok(ctx.GLOSS[id].length>=2);
  assert.ok(ctx.LESSONS[id][0].steps.length>=3);
  assert.equal(ctx.LESSONS[id].length,2);
  assert.ok(!ctx.LESSONS[id][0].t.startsWith('Lab:'),'The original lesson keeps index 0');
  const lab=ctx.LESSONS[id][1],task=lab.steps[2].ask;
  assert.match(lab.t,/^Lab: /);
  assert.match(lab.oops[0],/written authorization/);
  assert.ok(lab.steps[1].code.length>40);
  assert.equal(new Set([task.a,...task.wrong]).size,4);
  // Fictional evidence uses documentation or private addresses only.
  for(const ip of lab.steps[1].code.match(/\b\d+\.\d+\.\d+\.\d+\b/g)||[])assert.match(ip,/^(192\.0\.2\.|10\.)/);
  for(const [title,url] of [...ctx.VIDS[id],...ctx.REFS[id]]){
    assert.ok(title.length>5);
    assert.ok(['www.professormesser.com','csrc.nist.gov','attack.mitre.org','www.first.org','owasp.org','cheatsheetseries.owasp.org'].includes(new URL(url).hostname));
    assert.equal(new URL(url).protocol,'https:');
  }
  assert.ok(ctx.VIDS[id].length>0&&ctx.REFS[id].length>0);
  for(const q of ctx.BANK[id]){
    assert.equal(q.c.length,4);
    assert.equal(new Set(q.c).size,4);
    assert.ok(q.why.includes('Original StudyGOAT practice'));
  }
}
console.log('CISE 320: 11 chapters, 44 original keyed questions, 11 labs, chapter resources, lessons and progress selection passed');
