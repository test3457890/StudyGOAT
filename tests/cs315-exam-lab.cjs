const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const assert=require('node:assert/strict');
class El {
  constructor(tag='div'){this.tag=tag;this.children=[];this.value='';this.style={};this.disabled=false;}
  appendChild(c){this.children.push(c);return c;}
  replaceChildren(){this.children=[];}
  setAttribute(){}
  querySelector(tag){return new El(tag);}
  set textContent(x){this.text=x;}
  get textContent(){return this.text||'';}
}
const view=new El(),nav=new El(),store={};let saved=0;
const ctx={document:{createElement:tag=>new El(tag)},view,nav,window:{},console,
  save(){saved++;store.value=JSON.stringify(ctx.S.cs315Lab);},
  drawNav(){nav.replaceChildren();},
  CC:'cs315',screen:'home',LS:null,quiz:null,cur:null,activePrep:null,
  S:{},TOPICS:{},BANK:{},GLOSS:{},LESSONS:{},marked:[],
  baseOf(id){return {bank:ctx.BANK[id],lessons:ctx.LESSONS[id],gens:ctx.TOPICS[id].gens};},
  applyExtras(){},pick:items=>items[0],esc:String,
  Q:(prompt,viz,answer,wrong,why)=>({prompt,viz,answer,wrong,why}),
  step:(viz,text,ask)=>({viz,text,ask}),
  treeSVG:()=>'<svg></svg>',
  allNodes:root=>{const visit=n=>n?[n,...visit(n.l),...visit(n.r)]:[];return visit(root);},
  askQ:(q,a,c)=>({q,a,c}),
  markQuestionForReview(topic,id){ctx.marked.push({topic,id});}
};
for(const id of ['sort','avl','btree','recur','bigo','ll','queue','stack','hash','tree','heap','graph','skip']){
  ctx.TOPICS[id]={course:'cs315',gens:[]};
  ctx.BANK[id]=[];ctx.LESSONS[id]=[];
}
vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(__dirname,'../courses/cs315-final-review.js'),'utf8'),ctx);
for(const topic of ['huffman','astar','bplus','pvsnp']){
  assert.equal(ctx.TOPICS[topic].course,'cs315');
  assert.equal(ctx.LESSONS[topic].length,2);
  assert.ok(ctx.BANK[topic].length>=9);
  assert.ok(ctx.GLOSS[topic].length>=4);
  for(const row of ctx.BANK[topic])assert.equal(new Set(row.c).size,4);
  for(const lesson of ctx.LESSONS[topic]){
    assert.ok(lesson.make().some(frame=>frame.ask));
    assert.match(lesson.gen().sourceId,new RegExp('^'+topic+'-final-'));
  }
}
const reviewBank=Object.values(ctx.BANK).flat();
const newQuestions=reviewBank.filter(row=>row.id.includes('-final-practice-'));
assert.equal(newQuestions.length,42);
const appliedQuestions=reviewBank.filter(row=>row.id.includes('-applied-practice-'));
assert.equal(appliedQuestions.length,77);
assert.ok(appliedQuestions.every(row=>new Set(row.c).size===4&&row.why));
const appliedPrompts=new Set(appliedQuestions.map(row=>row.q));
const appliedRows=ctx.window.cs315FinalReview.labRows.slice(-appliedQuestions.length);
assert.ok(appliedRows.every(row=>appliedPrompts.has(row[1])));
const appliedLabels=new Map();
for(const row of appliedRows)appliedLabels.set(row[0],(appliedLabels.get(row[0])||0)+1);
assert.equal(appliedLabels.size,21);
assert.ok([...appliedLabels.values()].every(count=>count>=3));
assert.equal(appliedRows.filter(row=>row[7]).length,5);
assert.equal(new Set(reviewBank.map(row=>row.id)).size,reviewBank.length);
for(const row of newQuestions)assert.equal(new Set(row.c).size,4);
for(const [topic,title] of [
  ['graph','Trace Prim and Kruskal on the same graph'],
  ['graph','Update Dijkstra distances and recover the path'],
  ['avl','Trace AVL double rotations']
]){
  const lesson=ctx.LESSONS[topic].find(entry=>entry.t===title);
  assert.ok(lesson.make().filter(frame=>frame.ask).length>=2);
  assert.match(lesson.gen().sourceId,/-final-practice-/);
}
vm.runInContext(readFileSync(path.join(__dirname,'../courses/cs315-exam-lab.js'),'utf8'),ctx);
assert.equal(typeof ctx.window.cs315Lab.home,'function');
ctx.window.cs315Lab.home();
assert.ok(nav.children.some(x=>x.textContent.includes('exam practice')));
function find(node,text){
  if(node.textContent===text)return node;
  for(const child of node.children){const found=find(child,text);if(found)return found;}
}
find(view,'Cumulative final review (25)').onclick();
assert.equal(ctx.S.cs315Lab.session.ids.length,25);
find(view,"🤷 I don't know").onclick();
assert.equal(Object.keys(ctx.S.cs315Lab.session.selected).length,1);
assert.ok(saved>=2);
const snapshot=JSON.parse(store.value);
ctx.S.cs315Lab=snapshot;
ctx.window.cs315Lab.home();
find(view,'Resume saved questions').onclick();
assert.equal(ctx.S.cs315Lab.session.index,0);
assert.ok(view.children[0].children.some(x=>x.textContent==='Next question'));
const labels=new Set();
for(let i=0;i<25;i++){
  const round=view.children[0],session=ctx.S.cs315Lab.session;
  labels.add(round.children.find(node=>node.textContent.startsWith('Question ')).textContent.split(' · ').at(-1));
  if(session.selected[session.ids[session.index]]===undefined)round.children.find(node=>node.textContent.includes("I don't know")).onclick();
  view.children[0].children.find(node=>['Next question','See results'].includes(node.textContent)).onclick();
}
for(const label of ['Big O','Linked lists','Stacks and queues','Recursion','Sorting','Hash tables','Trees','BST',
  'Heaps','Huffman','Graph traversal','Minimum spanning trees','Shortest paths','A*','AVL trees','Skip lists','B-trees',
  'B+ trees','P vs. NP'])assert.ok(labels.has(label),label+' is required in the cumulative final');
assert.ok(ctx.marked.some(record=>record.topic==='pvsnp'));
ctx.window.cs315Lab.home();
find(view,'Write C code').onclick();
const select=view.children[0].children.find(x=>x.tag==='select');
const area=view.children[0].children.at(-1);
assert.ok(area.children.some(x=>x.tag==='label'),JSON.stringify(view.children[0].children.map(x=>[x.tag,x.textContent,x.children.map(y=>y.tag)])));
const textarea=area.children.find(x=>x.tag==='label').children[0];
textarea.value='int sum() {return 0;}';textarea.oninput();
assert.equal(ctx.S.cs315Lab.drafts.sum,textarea.value);
select.value='search';select.onchange();
assert.ok(area.children.some(x=>x.textContent.includes('Follow next')));
ctx.window.cs315Lab.home();
find(view,'Cumulative final review (25)').onclick();
const cumulative=ctx.S.cs315Lab.session;
ctx.window.cs315Lab.home();
find(view,'Final Cram').onclick();
find(view,'Start focused round (12)').onclick();
const cram=ctx.S.cs315Lab.cramSession;
assert.equal(cram.ids.length,12);
assert.equal(ctx.S.cs315Lab.session,cumulative);
view.children[0].children.find(x=>x.textContent.includes("I don't know")).onclick();
assert.ok(view.children[0].children.some(x=>x.textContent.startsWith("I don't know. Answer:")));
const missed=cram.ids[0];
view.children[0].children.find(x=>x.textContent==='Back to Final Cram').onclick();
find(view,'Resume Final Cram').onclick();
assert.equal(cram.index,0);
for(let i=0;i<12;i++){
  const current=view.children[0],id=cram.ids[cram.index];
  const label=current.children.find(node=>node.textContent.startsWith('Question ')).textContent.split(' · ').at(-1);
  assert.notEqual(label,'Sets');
  if(cram.selected[id]===undefined){
    current.children.filter(x=>x.tag==='button')[1+cram.options[id].indexOf(0)].onclick();
  }
  view.children[0].children.find(node=>['Next question','See results'].includes(node.textContent)).onclick();
}
assert.ok(cram.finished);
assert.equal(ctx.S.cs315Lab.attempts.at(-1).score,11);
view.children[0].children.find(x=>x.textContent.startsWith('Retry this round')).onclick();
assert.deepEqual(Array.from(ctx.S.cs315Lab.cramSession.ids),[missed]);
assert.equal(ctx.S.cs315Lab.session,cumulative);

function startBigO(){
  ctx.window.cs315Lab.home();
  const topics=view.children[0].children.find(node=>node.className==='cs315-practice-topics');
  topics.children[0].children[0].value='Big O';
  find(view,'Practice this topic').onclick();
  return Array.from(ctx.S.cs315Lab.session.ids);
}
ctx.S.cs315Lab.answers={};
const firstBigO=startBigO();
for(const id of firstBigO)ctx.S.cs315Lab.answers[id]={at:Date.now(),correct:false};
const nextBigO=startBigO();
assert.equal(nextBigO.length,5);
assert.ok(nextBigO.every(id=>!firstBigO.includes(id)));
console.log('CPSC 315 final cram, quiz, resume, navigation, and draft checks passed');
