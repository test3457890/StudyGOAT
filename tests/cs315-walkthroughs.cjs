const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const names = [
  'genTerms','genFullBT','genExprTree','genPostfix','genTags','genPerm','genQueueMod',
  'genAVLCase','genAVLSeq','genBF','genHB','genBTree','genSkip','genGraph','genSets',
  'genPtr','genFact','genS','genRecTrace','genLoopBigO','genSimplify','genLog','genGrowth'
];

const priorNames = [
  'genLLInsert','genLLDelete','genHashDeletion','genHash','genHeapBuild','genHeapPop','genHeapValid',
  'genDel','genIns','genBub','genPart','genLines','genPrintLoop','genStackOps','genCircQ',
  'genChain','genCompares','genTrav','genStackCode','genHashFunctions'
];

// The references here run outside the page. They use the generated inputs, not the answer key.
function reference(family,d) {
  const range=(n,start=0)=>Array.from({length:n},(_,i)=>i+start);
  const sum=values=>values.reduce((total,n)=>total+n,0);
  const sequence=(node,steps)=>{
    if(!node)return [];
    return steps.flatMap(s=>s==='key'?[node.k]:sequence(node[s],steps));
  };
  const treeRecords=(node,trail=[])=>node?[
    [node,trail],
    ...treeRecords(node.l,[...trail,'L']),
    ...treeRecords(node.r,[...trail,'R'])
  ]:[];
  const children=node=>[node.l,node.r].filter(Boolean).length;
  const edgeDepth=node=>treeRecords(node).reduce((n,[,route])=>Math.max(n,route.length+1),0);
  const rotations={
    LL:'Right rotation',RR:'Left rotation',
    LR:'Left rotation on the child, then right rotation',
    RL:'Right rotation on the child, then left rotation'
  };
  const growth=['O(1)','O(log n)','O(n)','O(n log n)','O(n²)','O(n³)','O(2ⁿ)','O(n!)'];
  switch(family) {
    case 'treeFacts': {
      const records=treeRecords(d.root);
      if(d.kind==='depth')return records.find(([node])=>node.k===d.target)[1].length;
      if(d.kind==='height')return Math.max(...records.map(([,trail])=>trail.length));
      if(d.kind==='full')return records.some(([node])=>children(node)===1)?'No':'Yes';
      return records.filter(([node])=>(children(node)===0)===(d.kind==='leaves')).length;
    }
    case 'treeFormula':
      if(d.kind==='leaves')return 1+range(d.n).reduce(n=>n+1,0);
      if(d.kind==='nodes')return d.n+(d.n-1);
      if(d.kind==='parent')return range(d.n).find(i=>[2*i+1,2*i+2].includes(d.n));
      return `${d.n+d.n+1}, ${d.n+d.n+2}`;
    case 'expressionOrder':return sequence(d.root,['l','r','key']).join(' ');
    case 'postfixValue': {
      const tokens=d.post.split(' ');
      const ops={'+':(l,r)=>l+r,'-':(l,r)=>l-r,'*':(l,r)=>l*r,'/':(l,r)=>l/r};
      function read(){
        const token=tokens.pop();
        if(!ops[token])return Number(token);
        const right=read(),left=read();
        return ops[token](left,right);
      }
      return read();
    }
    case 'tagMatch': {
      const names=d.tokens.slice();
      for(let i=1;i<names.length;){
        if(names[i]==='</'+names[i-1].slice(1)&&!names[i-1].startsWith('</')){
          names.splice(i-1,2);i=Math.max(1,i-1);
        }else i++;
      }
      return names.length?'No':'Yes';
    }
    case 'stackPermutation': {
      function find(i,stack,n){
        if(n===d.target.length)return true;
        if(stack.at(-1)===d.target[n]&&find(i,stack.slice(0,-1),n+1))return true;
        return i<d.input.length&&find(i+1,[...stack,d.input[i]],n);
      }
      return find(0,[],0)?'Yes':'No';
    }
    case 'queueIndex':return d.back+1===d.size?0:d.back+1;
    case 'balanceFrom':
      if(d.mode==='factor'){
        const node=treeRecords(d.root).find(([n])=>n.k===d.target)[0];
        return edgeDepth(node.l)-edgeDepth(node.r);
      }
      return treeRecords(d.root).every(([node])=>Math.abs(edgeDepth(node.l)-edgeDepth(node.r))<=1)?'Yes':'No';
    case 'avlCase': {
      const [a,b,c]=d.order;
      const less=(l,r)=>typeof l==='number'?l<r:l.localeCompare(r)<0;
      return rotations[(less(b,a)?'L':'R')+(less(c,b)?'L':'R')];
    }
    case 'avlSequence': {
      // Rebalance from a plain BST insertion path. Choose pivots from the
      // deepest unbalanced subtree, using its child's heavier subtree.
      let root=null;
      function insert(node,value){
        if(!node)return {k:value,l:null,r:null};
        if(value<node.k)node.l=insert(node.l,value);else node.r=insert(node.r,value);
        return node;
      }
      const height=n=>n?1+Math.max(height(n.l),height(n.r)):0;
      const skew=n=>height(n.l)-height(n.r);
      function reparent(node,down,up){
        const pivot=node[down];
        node[down]=pivot[up];
        pivot[up]=node;
        return pivot;
      }
      for(const key of d.keys){
        root=insert(root,key);
        const deepest=treeRecords(root).filter(([n])=>Math.abs(skew(n))>1).sort((a,b)=>b[1].length-a[1].length)[0];
        if(!deepest)continue;
        const [node,route]=deepest;
        const down=skew(node)>0?'l':'r',up=down==='l'?'r':'l';
        if((skew(node[down])>0)!==(down==='l'))node[down]=reparent(node[down],up,down);
        const fix=reparent(node,down,up);
        if(!route.length)root=fix;
        else{
          const parent=route.slice(0,-1).reduce((n,dir)=>n[dir.toLowerCase()],root);
          parent[route.at(-1).toLowerCase()]=fix;
        }
      }
      return root.k;
    }
    case 'btreeSplit': {
      const remaining=d.keys.slice();
      while(remaining.length>1){remaining.shift();remaining.pop();}
      return remaining[0];
    }
    case 'skipSearch':return Math.max(...d.levels[1].filter(k=>k<=d.target),-Infinity)===-Infinity?
      '-∞':Math.max(...d.levels[1].filter(k=>k<=d.target));
    case 'graphTrace':return graphAnswer(d);
    case 'recursion': {
      switch(d.kind) {
        case 'factorial':return range(d.n,1).reduce((x,v)=>x*v,1);
        case 'calls':return range(d.n,1).length;
        case 'evenSum':return sum(range(d.n,1).map(n=>n*2));
        case 'sum':return sum(range(d.n,1));
        case 'powers':return 2**d.n;
        case 'strideSum':return sum(range(d.n,1).filter(v=>v%2===d.n%2));
        case 'before':return range(d.n,1).reverse().join(' ');
        case 'after':return range(d.n,1).join(' ');
      }
      break;
    }
    case 'setTrace': {
      const left=new Set(d.A),right=new Set(d.B);
      const solutions={
        'A ∪ B (union)':new Set([...left,...right]),
        'A ∩ B (intersection)':new Set([...left].filter(k=>right.has(k))),
        'A - B':new Set([...left].filter(k=>!right.has(k))),
        'B - A':new Set([...right].filter(k=>!left.has(k))),
        'A Δ B (symmetric difference)':new Set([...left,...right].filter(k=>left.has(k)!==right.has(k)))
      };
      const sorted=d.pool.filter(k=>solutions[d.name].has(k));
      return sorted.length?`{${sorted.join(', ')}}`:'{ } (empty)';
    }
    case 'pointerTrace': {
      const memory={a:d.a,b:d.b,x:d.a,num:d.a,list:null};
      if(d.kind===0){ const pointer='num'; memory[pointer]++; memory.num+=d.b; return memory.num; }
      if(d.kind===1){ const pointer='x'; memory[pointer]=d.k; return memory.x; }
      if(d.kind===2){ const copy={x:memory.x}; copy.x=d.k; return memory.x; }
      if(d.kind===3){ let pointer='a'; pointer='b'; memory[pointer]=d.k;return `${memory.a} ${memory.b}`; }
      return memory.list===null?'Yes, still NULL':'No';
    }
    case 'loopGrowth': {
      const counts=[
        n=>n,n=>n*n,n=>Math.floor(Math.log2(n))+1,n=>Math.floor(Math.log(n)/Math.log(3)),
        n=>n+n*n,()=>10,n=>10*n*n,()=>1,n=>n,n=>n*Math.ceil(Math.log2(n)),
        n=>Math.floor(n/2),n=>n**3,n=>n*(n-1)/2,n=>Math.ceil(Math.log2(n))
      ];
      const count=counts[d.index],rate=count(2**18)/count(2**17);
      if(rate===1)return growth[0];
      if(rate<1.3)return growth[1];
      if(rate===2)return growth[2];
      if(rate<2.3)return growth[3];
      return rate<4.1?growth[4]:growth[5];
    }
    case 'simplifyGrowth': {
      const formula=d.formula;
      if(formula.includes('!'))return growth[7];
      if(formula.includes('ⁿ'))return growth[6];
      if(formula.includes('³'))return growth[5];
      if(formula.includes('²'))return growth[4];
      if(formula.includes('n log'))return growth[3];
      if(formula.includes('log'))return growth[1];
      return formula.includes('n')?growth[2]:growth[0];
    }
    case 'logarithm':return Math.log2(d.value);
    case 'growthCompare': {
      const weights=Object.fromEntries(growth.map((g,i)=>[g,i]));
      return d.options.reduce((a,b)=>(d.fast?weights[a]<weights[b]:weights[a]>weights[b])?a:b);
    }
  }
  throw new Error('Missing reference for '+family);
}

function graphAnswer(d) {
  const {edges}=d.graph;
  const vertices=[...new Set(edges.flatMap(([a,b])=>[a,b]))].sort();
  const adjacent=v=>vertices.filter(u=>edges.some(([a,b])=>a===v&&b===u||b===v&&a===u));
  const origin='A';
  if(d.mode==='dfs'){
    const seen=new Set(),pending=[origin];
    while(pending.length){
      const v=pending.pop();
      if(seen.has(v))continue;
      seen.add(v);
      pending.push(...adjacent(v).reverse());
    }
    return [...seen].join(', ');
  }
  if(d.mode==='bfs'){
    const seen=new Set([origin]);
    let layer=[origin];
    while(layer.length){
      layer=[...new Set(layer.flatMap(adjacent))].filter(v=>!seen.has(v));
      layer.forEach(v=>seen.add(v));
    }
    return [...seen].join(', ');
  }
  if(d.mode==='dij'){
    let distances=Object.fromEntries(vertices.map(v=>[v,v===origin?0:Infinity]));
    for(const _ of vertices){
      const next={...distances};
      for(const [a,b,w] of edges){
        next[a]=Math.min(next[a],distances[b]+w);
        next[b]=Math.min(next[b],distances[a]+w);
      }
      distances=next;
    }
    return distances[d.target];
  }
  let best=null;
  for(let mask=0;mask<2**edges.length;mask++){
    const selected=edges.filter((_,i)=>mask&(1<<i));
    if(selected.length!==vertices.length-1)continue;
    const reachable=new Set([origin]);
    for(const _ of vertices)for(const [a,b] of selected)if(reachable.has(a)||reachable.has(b)){reachable.add(a);reachable.add(b);}
    if(reachable.size!==vertices.length)continue;
    const cost=selected.reduce((n,e)=>n+e[2],0);
    if(!best||cost<best.cost)best={cost,selected};
  }
  if(d.mode==='mst')return best.cost;
  const picked=best.selected.map(([a,b,w])=>`${a}-${b} (${w})`);
  return d.candidates.find(edge=>!picked.includes(edge));
}

function hashLabReference({keys,homeFactor,method}){
  const size=10;
  const slots=Array(size).fill(null);
  const checks=[];
  const probe=(key,i)=>{
    const home=(key*homeFactor)%size;
    const offset=method==='double'?i*(key*3%size):method==='quadratic'?i*i:i;
    return (home+offset)%size;
  };
  for(const key of keys){
    if(method==='chaining'){
      const home=probe(key,0);
      slots[home]=slots[home]===null?String(key):slots[home]+' → '+key;
      checks.push(home);
      continue;
    }
    const open=Array.from({length:size},(_,i)=>probe(key,i)).find(i=>slots[i]===null);
    assert.notEqual(open,undefined,'valid generated exercise');
    slots[open]=key;
    checks.push(open);
  }
  if(method==='deletion'){
    slots[checks[1]]='DEL';
    let probes=1;
    while(slots[probe(keys[2],probes-1)]!==keys[2])probes++;
    return {slots,checks:[checks[2],probes]};
  }
  return {slots,checks};
}

(async()=>{
  const browser=await chromium.launch({headless:true,
    ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto('file://'+path.resolve('StudyGOAT.html'));
    await page.waitForFunction(()=>window.cs315Lab&&window.cs315FinalReview&&window.CS315Walk);
    const fixtures=await page.evaluate(names=>{
      const runs=[];
      // Keep generators reproducible without changing the application RNG.
      let seed=0x0315;
      const random=Math.random;
      Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32;};
      const attach=CS315Walk.attach;
      let record;
      CS315Walk.attach=function(q,family,data,retry){record={family,data};return attach(q,family,data,retry);};
      try{
        for(const name of names){
          const modes=name==='genGraph'?['bfs','dfs','dij','mst','notin']:[undefined];
          for(const mode of modes)for(let i=0;i<240;i++){
            record=null;
            const question=window[name](mode);
            if(!record)throw Error(name+' used its text fallback');
            const {steps,answer}=CS315Walk.compute(record.family,record.data);
            if(!steps.every(s=>s.viz)||steps.length<2||/^Answer:/.test(steps[0].text)||
              stripH(steps.at(-1).text)!=='Answer: '+String(answer))throw Error(name+' has an invalid step');
            runs.push({...record,name,answer,key:question.answer});
          }
        }
        return runs;
      }finally{CS315Walk.attach=attach;Math.random=random;}
    },names);
    assert.equal(fixtures.length,(names.length+4)*240);
    for(const q of fixtures){
      const expected=String(reference(q.family,q.data));
      assert.equal(q.answer,expected,q.name+' trace');
      assert.equal(q.key,expected,q.name+' answer key');
    }

    const priorCount=await page.evaluate(names=>{
      let seed=315;
      const random=Math.random,original=StudyWalk.attach;
      let make;
      Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32;};
      StudyWalk.attach=(q,build,retry)=>{make=build;return original(q,build,retry);};
      let count=0;
      try{
        for(const name of names)for(let i=0;i<240;i++){
          make=null;
          const q=window[name]();
          if(!make)throw Error(name+' used a text fallback');
          const steps=make(q);
          const last=stripH(steps.at(-1).text);
          if(steps.length<2||steps.some(s=>!s.viz)||/^Answer:/.test(steps[0].text)||
            !(last==='Answer: '+q.answer||last.startsWith('Answer: '+q.answer+' · ')))throw Error(name+' invalid baseline trace');
          count++;
        }
        return count;
      }finally{StudyWalk.attach=original;Math.random=random;}
    },priorNames);
    assert.equal(priorCount,priorNames.length*240);

    // Read the lab's real banks in a fresh closure without exposing them in production.
    const source=fs.readFileSync('courses/cs315-exam-lab.js','utf8');
    const anchor='  window.cs315Lab={home:homeLab,cheatSheet:cheatSheetPage};';
    assert.ok(source.includes(anchor));
    const makeAnchor='    const make=(keys,homeFactor)=>{';
    assert.ok(source.includes(makeAnchor));
    await page.addScriptTag({content:source
      .replace(anchor,'  window.walkTestLab={rows,drawExercises,drawingSetup,drawPosition,labRowTrace,hashPracticeProblem};')
      .replace(makeAnchor,makeAnchor+' window.hashWalkTestInput={keys,homeFactor,method};')});
    const fixed=await page.evaluate(()=>{
      const {rows,drawExercises,drawingSetup,drawPosition,labRowTrace}=walkTestLab;
      const items=[];
      function collect(id,walk,answer){
        if(!walk)return;
        if(walk.steps.some(s=>!s.viz)||walk.steps.length<2||/^Answer:/.test(walk.steps[0].text)||
          stripH(walk.steps.at(-1).text)!=='Answer: '+walk.answer)throw Error(id+' invalid steps');
        items.push([id,walk.answer,answer]);
      }
      rows.forEach((row,i)=>collect('rows:'+i,labRowTrace(i),row[2]));
      drawExercises.forEach((exercise,i)=>{
        const q=drawingSetup(exercise);
        collect('drawExercises:'+i,q.walk(),q.answers.map((v,n)=>drawPosition(q,n)+': '+(v??'blank')).join(', '));
      });
      return items;
    });
    assert.equal(fixed.length,140);
    for(const [id,answer,expected] of fixed)assert.equal(answer,expected,id);

    const labHash=await page.evaluate(()=>{
      let seed=73;
      const oldRandom=Math.random;
      Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32;};
      try{
        return ['linear','quadratic','double','chaining','deletion','mixed'].flatMap(mode=>Array.from({length:240},()=>{
          const q=walkTestLab.hashPracticeProblem(mode,false);
          const steps=q.walk();
          if(steps.some(s=>!s.viz)||steps.length<2)throw Error(mode+' has a missing visual');
          return {input:window.hashWalkTestInput,answer:q.fields.map(f=>f.answer),table:q.table};
        }));
      }finally{Math.random=oldRandom;}
    });
    assert.equal(labHash.length,1440);
    for(const q of labHash){
      const expected=hashLabReference(q.input);
      assert.deepEqual(q.answer,expected.checks,q.input.method+' hash fields');
      assert.deepEqual(q.table,expected.slots,q.input.method+' hash table');
    }

    await page.evaluate(()=>{enterCourse('cs315');practice('graph',()=>genGraph('dij'));});
    await page.locator('#unknownBtn').click();
    await page.getByRole('button',{name:'Walk me through it'}).click();
    const walker=page.getByRole('region',{name:'Question walkthrough'});
    const next=walker.getByRole('button',{name:'Next',exact:true});
    await page.keyboard.press('ArrowRight');
    assert.match(await walker.innerText(),/Step 2 of/);
    await page.keyboard.press('ArrowLeft');
    assert.match(await walker.innerText(),/Step 1 of/);
    assert.ok(await walker.getByRole('img').isVisible());
    assert.ok((await next.boundingBox()).height>=44);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    while(await next.isEnabled())await next.click();
    assert.equal(await walker.locator('.stepbox').textContent(),'Answer: '+await page.evaluate(()=>cur.answer));
    assert.deepEqual(errors,[]);
    console.log(`PASS: ${fixtures.length} generated traces (${names.length} generators, 240 per mode), ${priorCount} existing traces, ${fixed.length} fixed lab entries, ${labHash.length} generated hash lab cases, and phone-width controls`);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
