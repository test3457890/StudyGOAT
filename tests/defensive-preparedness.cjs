const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

const ctx={
  BANK:{},
  GLOSS:{},
  TOPICS:{},
  LESSONS:{},
  COURSES:{},
  S:{course:'defprep'},
  CC:'cs315',
  window:{},
  screen:'menu',
  menu(){ctx.menuCalls=(ctx.menuCalls||0)+1;},
  BADGE:()=>'',
  mkLesson:x=>x,
  bankQ:id=>ctx.BANK[id][0]
};
vm.createContext(ctx);
vm.runInContext(
  fs.readFileSync(path.join(__dirname,'../courses/defensive-preparedness.js'),'utf8'),
  ctx
);

const ids=Object.keys(ctx.TOPICS);
assert.deepEqual(ids,['defprep1','defprep2','defprep3','defprep4']);
assert.equal(ctx.CC,'defprep');
assert.equal(ctx.menuCalls,1);
// Study that began before this file loaded stays on screen.
ctx.screen='practice';vm.runInContext('installDefensivePreparedness()',ctx);assert.equal(ctx.menuCalls,1);
assert.equal(ctx.COURSES.defprep.kind,'other');
assert.match(ctx.COURSES.defprep.prof,/no academic credit or official credential/i);
assert.match(ctx.COURSES.defprep.foot,/separate from official certifications/i);

const meta=ctx.window.DEFENSIVE_PREP;
assert.equal(meta.supplemental,true);
assert.equal(meta.credentialClaim,false);
assert.equal(meta.academicCreditClaim,false);
assert.equal(meta.units,4);
assert.equal(meta.questions,20);
assert.deepEqual(Array.from(meta.objectives),['cyber-hygiene','reporting','evidence-handling','continuity']);
assert.equal(meta.drills.length,4);

for(const id of ids){
  assert.equal(ctx.TOPICS[id].course,'defprep');
  assert.equal(ctx.BANK[id].length,5);
  assert.ok(ctx.GLOSS[id].length>=3);
  assert.ok(ctx.LESSONS[id][0].steps.length>=4);
  for(const q of ctx.BANK[id]){
    assert.equal(q.c.length,4);
    assert.equal(new Set(q.c).size,4);
    assert.match(q.why,/Original StudyGOAT supplemental practice/);
    assert.match(q.why,/not an official exam item or credential/i);
  }
}

for(const drill of meta.drills){
  assert.ok(drill.observedFacts.length>=2);
  assert.ok(drill.recommendedSteps.length>=3);
  assert.ok(drill.boundaries.length>=2);
}

const integrationSrc=fs.readFileSync(path.join(__dirname,'../courses/integration.js'),'utf8');
assert.ok(integrationSrc.includes("'defensive-preparedness.js'"),'integration.js must load defensive-preparedness.js');
assert.ok(integrationSrc.includes("typeof installDefensivePreparedness==='function'?installDefensivePreparedness:null"),'getPristine must embed the supplemental course');

console.log('DEFENSIVE PREP: 4 units, 20 original keyed questions, 4 scenario drills, and separation guards passed');
