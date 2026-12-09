const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../courses/algorithm-generators.js'),'utf8'),ctx);
const gen=ctx.window.STUDYGOAT_ALGORITHMS;
for(let seed=1;seed<=200;seed++){
  const a=gen.tree(seed,'inorder'),b=gen.tree(seed,'preorder'),c=gen.tree(seed,'postorder');
  assert.equal(a.answer,[...a.values].sort((x,y)=>x-y).join(','));
  function traverse(n,mode,out=[]){if(!n)return out;if(mode==='pre')out.push(n.value);traverse(n.left,mode,out);if(mode==='in')out.push(n.value);traverse(n.right,mode,out);if(mode==='post')out.push(n.value);return out;}
  assert.equal(b.answer,traverse(b.root,'pre').join(','));
  assert.equal(c.answer,traverse(c.root,'post').join(','));
  for(const mode of ['bfs','dfs']){
    const q=gen.graph(seed,mode),seen=new Set(['A']),out=[];
    if(mode==='bfs'){let frontier=['A'];while(frontier.length){const v=frontier.shift();out.push(v);for(const x of [...q.adj[v]].sort())if(!seen.has(x)){seen.add(x);frontier.push(x);}}}
    else{function visit(v){out.push(v);for(const x of [...q.adj[v]].sort())if(!seen.has(x)){seen.add(x);visit(x);}}visit('A');}
    assert.equal(q.answer,out.join(','));
    assert.equal(out.length,6);
  }
  const insertion=gen.insertion(seed),start=[...insertion.initial];
  assert.equal(new Set(start).size,5);
  insertion.stages.forEach((step,i)=>{
    assert.equal(step.from.join(','),start.join(','));
    const expected=[...start.slice(0,i+2)].sort((x,y)=>x-y).concat(start.slice(i+2));
    assert.equal(step.correct.join(','),expected.join(','));
    assert.equal(step.options.length,2);
    assert.equal(new Set(step.options.map(x=>x.join(','))).size,2);
    assert.ok(step.options.every(x=>x.join(',')!==step.correct.join(',')));
    start.splice(0,start.length,...expected);
  });
}
console.log('200 seeded tree, graph and sorting variants verified independently');

const app=fs.readFileSync(path.join(__dirname,'../StudyGOAT.html'),'utf8');
const source=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)+start.length));
vm.runInContext(source('function probeSeq(', 'function hashProbeRule(')+
  source('const step=(viz', '\nfunction ')+
  source('const rng=', '/* --- sorting --- */')+
  source('function partition(', 'function genIns(')+
  source('function mkInsertion(first)', 'function mkBigOCode()')+
  '\nconst shuffle=a=>a;const arrViz=(a,options)=>({values:a.slice(),options});',ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../courses/practice-walkthroughs.js'),'utf8'),ctx);
const walk=ctx.window.StudyWalk;
const check=(actual,expected)=>assert.deepEqual(JSON.parse(JSON.stringify(actual)),expected);
const start=[7,30,6,4,18,29];
check(vm.runInContext('mkQuickFrom([7,30,6,4,18,29],true).at(-1).viz.values',ctx),[7,6,4,18,29,30]);
check(vm.runInContext('mkInsertionFrom([7,30,6,4,18,29],3).at(-1).viz.values',ctx),
  start.slice(0,4).sort((a,b)=>a-b).concat(start.slice(4)));
const bubble=start.slice();
for(let i=1;i<bubble.length;i++)if(bubble[i-1]>bubble[i])[bubble[i-1],bubble[i]]=[bubble[i],bubble[i-1]];
check(vm.runInContext('mkBubbleFrom([7,30,6,4,18,29],1,false).at(-1).viz.values',ctx),bubble);
const quadratic=[null,71,86,10,null,40,null];
assert.equal(walk.hashProbeFrom(quadratic,38,'quadratic','insert').found,4);
check(quadratic,[null,71,86,10,null,40,null]);
const linear=[null,null,null,23,43,13,null,null,null,null];
assert.equal(walk.hashProbeFrom(linear,33,'linear','insert').found,6);
const deleted=[null,null,null,'DEL',43,13,33,null,null,null];
check(walk.hashProbeFrom(deleted,33,'linear','search').inspected,[3,4,5,6]);
deleted[3]=null;
assert.equal(walk.hashProbeFrom(deleted,33,'linear','search').found,-1);
const occupied=walk.hashProbeFrom(linear,33,'double','insert',{stepFactor:3}).frames;
assert.match(occupied[2].note,/holds 23/);
assert.match(occupied[3].note,/triggers H2/);
assert.ok(walk.hashProbeFrom(Array(10).fill(null),33,'double','insert',{stepFactor:3}).frames.every(frame=>!frame.note.includes('H2')));
const stack=walk.stackFrom(['push 7','push 9','pop','push 6','pop']);
check(stack.output,[9,6]);
check(stack.stack,[7]);
const tree={k:5,l:{k:2},r:{k:8,l:{k:6}}};
for(const [order,expected] of Object.entries({pre:[5,2,8,6],in:[2,5,6,8],post:[2,6,8,5],level:[5,2,8,6]})){
  check(walk.traversalFrom(tree,order).map(node=>node.k),expected);
}
check(walk.bstSuccessorFrom(tree).map(node=>node.k),[8,6]);
check(walk.heapFrom([6,10,8,19,13,11,3]).heap,[3,10,6,19,13,11,8]);
check(walk.heapFrom([2,4,7,9,6,10,12],true).heap,[4,6,7,9,12,10]);
check(walk.loopFrom(1,x=>x<=10,x=>x+2),{visited:[1,3,5,7,9],stop:11});
check(walk.loopFrom(1,x=>x<=10,x=>x*2),{visited:[1,2,4,8],stop:16});
console.log('Exact-input practice walkthroughs verified');
