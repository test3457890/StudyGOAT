/* CPSC 315 cumulative practice, local progress, and C drafting. */
'use strict';
function installCs315ExamLab() {
  // Rows can end with extra options, a review topic ID, and question code.
  const rows = [
    ['Big O','Direct access to array element a[2] is…','O(1)','O(n)','Indexing is constant time.'],
    ['Big O','A single loop from 0 to n-1 is…','O(n)','O(1)','The loop visits n items.',undefined,undefined,
`for (int i = 0; i < n; i++) {
    work(); // Constant-time work
}`],
    ['Big O','Three nested loops, each running n times, are…','O(n³)','O(n²)','Multiply n × n × n.',undefined,undefined,
`for (int i = 0; i < n; i++) {
    for (int j = 0; j < n; j++) {
        for (int k = 0; k < n; k++) {
            work(); // Constant-time work
        }
    }
}`],
    ['Big O','Which grows more slowly for large n?','O(log n)','O(n)','A logarithm grows more slowly than n.'],
    ['Sorting','Is bubble sort the fastest asymptotic sorting algorithm?','No','Yes','Its worst case is O(n²); merge sort is O(n log n).'],
    ['Linked lists','The tail points back to the head in a…','circular list','stack','That is a circular linked list.'],
    ['Big O','A do-while loop that decrements n until it reaches zero runs in…','O(n)','O(n²)','It decrements n once per iteration.',undefined,undefined,
`do {
    n--;
} while (n > 0);`],
    ['Big O','An index doubled each iteration runs in…','O(log n)','O(n)','It doubles about log₂ n times.',undefined,undefined,
`for (int i = 1; i < n; i *= 2) {
    work(); // Constant-time work
}`],
    ['Stacks and queues','A deque supports removal from…','both ends','front only','A deque is a double ended queue.'],
    ['Recursion','Must recursion have a terminating base case?','Yes','No','The base case stops the recursion.'],
    ['Trees','Can a binary tree be stored in an array?','Yes','No','Array indices can represent children.'],
    ['Trees','The first inserted key in an empty BST becomes the…','root','leaf','The first node is the root.'],
    ['Trees','A parent-child hierarchy of nodes is a…','tree','hash table','Trees represent hierarchical relationships.'],
    ['Trees','With root A, left B, right C, inorder is…','B A C','A B C','Inorder visits left, root, right.'],
    ['Trees','Can a key larger than 10 be in the left subtree of BST root 10?','No','Yes','All left subtree keys must be smaller than 10.'],
    ['Huffman','A leaf reached by edges 0, 0, 0 has code…','000','001','Concatenate labels from root to leaf.'],
    ['Sets','A={1,2}, B={2,3}. Their intersection is…','{2}','{1,2,3}','Intersection keeps common values.'],
    ['Sets','A set contains…','distinct elements','duplicates as separate members','Repeated values do not create new elements.'],
    ['Huffman','Huffman coding is used for…','data compression','finding a minimum spanning tree','Shorter codes are assigned to frequent symbols.'],
    ['Graphs','A spanning tree with 8 vertices has…','7 edges','8 edges','A spanning tree has V-1 edges.'],
    ['Graphs','A weighted cycle has edges 4,2,5,6,3. MST weight?','14','15','Discard the largest edge 6; sum the other four.'],
    ['Graphs','Shortest paths from a source with nonnegative edge weights:','Dijkstra','Prim','Dijkstra solves shortest paths; Prim solves MST.'],
    ['Graphs','A connected undirected graph has a path between…','every pair of vertices','only adjacent vertices','Connectivity requires a path between every pair.'],
    ['AVL trees','At every AVL node subtree heights differ by at most…','1','2','AVL balance factor is -1, 0, or 1.'],
    ['AVL trees','Worst case AVL insertion time is…','O(log n)','O(n)','AVL height is logarithmic.'],
    ['AVL trees','An AVL tree must also satisfy BST ordering.','True','False','AVL trees are balanced BSTs.'],
    ['Skip lists','A skip list typically promotes levels…','randomly','alphabetically','Level promotion is probabilistic.'],
    ['B-trees','Can a B-tree node have multiple keys?','Yes','No','B-tree nodes can contain multiple ordered keys.'],
    ['B-trees','Maximum children of order 100 B-tree under the quiz convention:','100','99','Order m denotes maximum m children in this course.'],
    ['Big O','An n loop around a doubling loop is…','O(n log n)','O(n²)','Multiply n by log n.',undefined,undefined,
`for (int i = 0; i < n; i++) {
    for (int j = 1; j < n; j *= 2) {
        work(); // Constant-time work
    }
}`],
    ['Stacks and queues','push(U), push(F), pop() returns…','F','U','Stacks are last in, first out.'],
    ['Hash tables','Linear probing checks after index h…','(h+1)%size','h again','Check the next slot modulo table size.'],
    ['Heaps','Left child at zero-based heap index i is…','2*i+1','2*i+2','Left and right child indices are 2i+1 and 2i+2.'],
    ['Sorting','Merge sort worst case is…','O(n log n)','O(n²)','Each of log n levels merges n elements.']
  ];
  // Append new rows so saved question IDs still refer to the same questions.
  rows.push(
    ['Graph traversal','Which structure stores the frontier in BFS?','Queue','Stack','Process vertices in the order they were discovered.',[],'graph'],
    ['Graph traversal','Which traversal goes down a branch before backtracking?','DFS','BFS','DFS uses a stack or the call stack to go deep.',[],'graph'],
    ['Minimum spanning trees','Prim’s tree contains A and B. Edges to new vertices are B–C (4) and A–D (6). Which edge is added next?','B–C','A–D','Of the edges that leave the existing tree, take the one with lowest weight.',[],'graph'],
    ['Minimum spanning trees','Kruskal has connected A–B and B–C. What should it do with A–C?','Skip it','Add it','A and C are already connected. Adding the edge would create a cycle.',[],'graph'],
    ['Shortest paths','Dijkstra has tentative distances B = 5, C = 2, and D = 6. Which unfinished vertex is finalized next?','C','B','Finalize the unfinished vertex with the smallest distance from the start.',[],'graph'],
    ['Shortest paths','The best distance to A is 3. An edge A → B costs 2. B currently has distance 9. What is its new distance?','5','9','Relaxing the edge gives 3 + 2 = 5, which is better than 9.',[],'graph'],
    ...(window.cs315FinalReview?.labRows||[]),
    ['Hash tables','Size 7 with linear probing. Insert 6, 13, 20 in that order. Where does 20 land?','Slot 1','Slot 0','All three start at 6. For 20, slot 6 holds 6, slot 0 holds 13, and slot 1 is the first empty slot.',['Slot 2','Slot 6'],'hash'],
    ['Hash tables','Size 7 with linear probing. Slots 6, 0, and 1 hold 6, 13, and 20. After deleting 6, which slots are checked to find 20?','6, 0, 1','6 only','Slot 6 becomes DEL, so the search continues through slot 0 before finding 20 in slot 1.',['0, 1','6, 1'],'hash'],
    ['Hash tables','Size 7 with linear probing. Slot 6 is DEL, slot 0 holds 13, and slot 1 is never used. How do you insert 20 without allowing duplicates?','Check 6, 0, 1, then insert in 6','Check 6, then immediately insert there','Remember the first tombstone. Seeing a never-used slot proves the key is absent, so use the remembered tombstone.',['Check 6, 0, 1, then insert in 1','Insert at 0'],'hash'],
    ['Hash tables','Quadratic probing uses (h + i²) % 7 with home slot 6. Write the slots checked for i = 0, 1, 2.','6, 0, 3','6, 0, 4','Always start each calculation at home 6. The remainders of 6, 7, and 10 modulo 7 are 6, 0, and 3.',['6, 1, 4','6, 0, 1'],'hash'],
    ['Hash tables','Size 7 uses double hashing with H(k) = k % 7 and H2(k) = 5 − (k % 5). Which slot is probe i = 2 for key 13?','Slot 3','Slot 1','Home is 6 and step size is 2. Compute (6 + 2 × 2) % 7 = 3.',['Slot 2','Slot 4'],'hash'],
    ['Hash tables','Bucket 3 uses separate chaining and holds 10 → 17 → 24 → NULL. What remains after deleting 17?','10 → 24 → NULL','10 → DEL → 24 → NULL','Unlink the middle node by pointing 10 to 24. Tombstones are for open addressing.',['17 → 24 → NULL','24 → NULL'],'hash'],
    ['Hash tables','An open-addressed search probes DEL, then an occupied slot with a different key, then a never-used slot. Where does it stop?','At the never-used slot','At DEL','A never-used slot ends this unsuccessful search early. Tombstones and nonmatching keys keep it going.',['At the occupied slot','Only after probing every slot'],'hash']
  );
  const firstHashPaperRow=rows.length;
  rows.push(
    ["Hash tables","Size 7, key 25. What is the home slot?","4","3","7 fits into 25 three times. The remainder is 4.",["5","0"],"hash","int size = 7;\nint key = 25;\nint slot = key % size;","Write 25 as a multiple of 7 plus a remainder."],
    ["Hash tables","Size 7, key 14. What is the home slot?","0","2","14 is exactly divisible by 7, so the remainder is 0.",["6","7"],"hash","int slot = 14 % 7;","A whole-number division can leave no remainder."],
    ["Hash tables","Size 10, key 47. What is the home slot?","7","4","The largest multiple of 10 below 47 is 40. The difference is 7.",["0","9"],"hash","int slot = 47 % 10;","Use the remainder, not the quotient."],
    ["Hash tables","Size 10, linear probing. Insert 23 into an empty table. Which slot takes it?","Slot 3","Slot 2","23 % 10 is 3. Slot 3 is empty, so the first probe places 23.",["Slot 4","Slot 0"],"hash","int h = 23 % 10;\nint i = 0;\nint slot = (h + i) % 10;","Start with i = 0."],
    ["Hash tables","Size 10, linear probing. Slot 3 holds 23. Insert 43. Which slots do you try?","3, 4","4 only","43 starts at slot 3. It collides with 23, then goes in empty slot 4.",["3, 5","4, 3"],"hash",null,"43 and 23 have the same remainder."],
    ["Hash tables","Size 10, linear probing. Insert 23, 43, 13, 33 in that order. What is in slots 3 through 6?","23, 43, 13, 33","33, 13, 43, 23","All four keys start at slot 3. Each one takes the first vacant slot after the keys already inserted.",["23, 13, 43, 33","23, 33, 43, 13"],"hash","int keys[] = {23, 43, 13, 33};\nint size = 10;\n// For each key, try (key % size + i) % size.","Make a table and write one key at a time."],
    ["Hash tables","Size 7, quadratic probing. Home is 2. Which slots do probes i = 0, 1, 2 check?","2, 3, 6","2, 3, 0","Use offsets 0, 1, and 4 from the same home slot. Their sums with 2 are 2, 3, and 6.",["2, 3, 4","2, 4, 6"],"hash","int h = 2;\nint slot = (h + i * i) % 7;","Recalculate from the home slot every time."],
    ["Hash tables","Size 7, quadratic probing. Insert 6, 13, 20 into an empty table. Where does 20 land?","Slot 3","Slot 1","20 checks slot 6, then slot 0. Both are occupied. At i = 2, (6 + 4) % 7 is the empty slot 3.",["Slot 0","Slot 4"],"hash","int h = 20 % 7;\nint slot = (h + i * i) % 7;","For i = 2, add 4 to home 6."],
    ["Hash tables","Size 11, double hashing. What are h1 and h2 for key 29?","h1 = 7, h2 = 6","h1 = 7, h2 = 1","29 % 11 is 7. The remainder of 29 divided by 7 is 1, so h2 is 7 minus 1.",["h1 = 3, h2 = 6","h1 = 6, h2 = 7"],"hash","int key = 29;\nint h1 = key % 11;\nint h2 = 7 - (key % 7);","Compute the two remainders separately."],
    ["Hash tables","Size 11, double hashing. Slot 7 holds 18 and slot 2 holds 24. Insert 29. What is its first empty slot?","Slot 8","Slot 2","h1 is 7 and h2 is 6. Probe 0 checks 7, probe 1 checks 2, and probe 2 checks 8.",["Slot 7","Slot 9"],"hash","int h1 = 29 % 11;\nint h2 = 7 - (29 % 7);\nint slot = (h1 + i * h2) % 11;","The step size stays 6 for every probe of 29."],
    ["Hash tables","Size 10, linear probing. Slots 3 and 4 hold 23 and 43. Search for 43. What happens?","FOUND at slot 4","NOT FOUND at slot 3","Slot 3 holds a different key, so the search continues to slot 4 and finds 43.",["FOUND at slot 3","NOT FOUND at slot 4"],"hash",null,"Start at 43 % 10 and compare each key."],
    ["Hash tables","Size 10, linear probing. Slots 3 and 4 hold 23 and 43. Slot 5 has never been used. Search for 13. Where does it stop?","NOT FOUND at slot 5","NOT FOUND at slot 3","Neither occupied slot matches. A never-used slot at 5 ends the search.",["FOUND at slot 4","NOT FOUND after checking all 10 slots"],"hash","if (state[slot] == EMPTY) {\n    return NOT_FOUND;\n}","A different key does not end the search."],
    ["Hash tables","Size 10, linear probing. Slot 3 holds 23 and slot 4 holds 43. Why does setting slot 3 to EMPTY after deleting 23 break search for 43?","Search stops at slot 3","Search skips slot 4 when it sees 43","43 hashes to 3. An EMPTY marker there stops the probe before it reaches the actual key.",["43 now hashes to slot 4","43 is erased when 23 is erased"],"hash",null,"Start the search for 43 at its original home slot."],
    ["Hash tables","After deleting 23, slot 3 is marked DELETED. Slot 4 still holds 43. What should search for 43 do at slot 3?","Keep probing","Stop and report NOT FOUND","A DELETED slot is a tombstone. It preserves the search path, so the next probe can find 43.",["Treat 23 as present","Restart from slot 0"],"hash","if (state[slot] == DELETED) {\n    continue;\n}","DELETED is different from a never-used slot."],
    ["Hash tables","A table has 10 slots. Four hold live keys, two are marked DELETED, and the rest are empty. What is the load factor for live keys?","0.4","0.6","Divide the 4 live keys by the 10 total slots. The tombstones may lengthen probes but do not count as live keys.",["0.2","2.5"],"hash","double load = (double) live_keys / size;","Count live keys, then divide by total capacity."]
  );
  const hashPaperIds=Array.from({length:rows.length-firstHashPaperRow},(_,i)=>firstHashPaperRow+i);
  const bounds=['O(1)','O(log n)','O(n)','O(n log n)','O(n²)','O(n³)'];
  for(const row of rows){
    if(row[0]==='Big O'&&!row[5])row[5]=bounds.filter(value=>value!==row[2]&&value!==row[3]).slice(0,2);
  }
  const finalTopics=[
    'Big O','Linked lists','Stacks and queues','Recursion','Sorting','Hash tables','Trees','BST','Heaps',
    'Huffman','Graph traversal','Minimum spanning trees','Shortest paths','A*','AVL trees','Skip lists',
    'B-trees','B+ trees','P vs. NP'
  ];
  const topicRows=new Map();
  rows.forEach(([label],id)=>{
    if(!topicRows.has(label))topicRows.set(label,[]);
    topicRows.get(label).push(id);
  });
  const finalRows=new Map(finalTopics.filter(label=>topicRows.has(label)).map(label=>[label,topicRows.get(label)]));
  const finalIds=[...finalRows.values()].flat();
  let currentSlot='session';
  const snippets = [
    ['sum','Sum an array','Write int sum(int a[], int n) using one pass. Test an empty array and negative values.','One loop over n entries: O(n).','int sum(int a[], int n) {\n    int total=0;\n    for(int i=0;i<n;i++) total+=a[i];\n    return total;\n}'],
    ['search','Search a linked list','Write a function returning 1 when target is in a singly linked list, otherwise 0. Test empty, first, last, and missing.','Follow next until a match or NULL: O(n) worst case.','int contains(const Node *p, int target) {\n    while(p!=NULL) {\n        if(p->value==target) return 1;\n        p=p->next;\n    }\n    return 0;\n}'],
    ['factorial','Recursive factorial','Write factorial for n >= 0 with a base case. Test n=0,1,4; int can overflow.','A base case stops recursion.','int factorial(int n) {\n    if(n<=1) return 1;\n    return n*factorial(n-1);\n}'],
    ['bst','Search a BST','Write a function that returns the matching node or NULL. Test empty, root, leaf, and absent key.','Compare one branch per node: O(height).','const Node *find(const Node *p, int key) {\n    while(p && p->key!=key)\n        p=key<p->key?p->left:p->right;\n    return p;\n}']
  ];
  function state() {
    if(!S.cs315Lab || typeof S.cs315Lab!=='object') S.cs315Lab={answers:{},drafts:{},attempts:[],session:null};
    return S.cs315Lab;
  }
  function element(tag, parent, value) { const e=document.createElement(tag);if(value!==undefined)e.textContent=value;parent.appendChild(e);return e; }
  function button(parent, label, action) {const b=element('button',parent,label);b.onclick=action;return b;}
  function questionCode(parent, code) {
    if(!code)return;
    const pre=element('pre',parent);
    pre.className='code';
    element('code',pre,code);
  }
  function shell() {screen='cs315lab';LS=null;quiz=null;cur=null;activePrep=null;drawNav();view.replaceChildren();}
  function homeLab() {
    shell();const p=state(),card=element('div',view);card.className='card';
    element('h2',card,'CPSC 315 · Fall 2026 exam practice');
    element('p',card,'Practice based on your past quiz formats. Cumulative review includes every final-review area. These are original study prompts.');
    element('p',card,Object.keys(p.answers).length+' distinct questions tried · '+p.attempts.length+' completed sessions. Answers and code drafts save in this browser and are included in Settings → Show my progress code.');
    const actions=element('div',card);actions.className='row cs315-practice-actions';
    button(actions,'Final Cram',cramHome);
    button(actions,'Cumulative final review (25)',()=>start('exam'));
    button(actions,'Mixed five questions',()=>start('quiz'));
    button(actions,'Write C code',codingHome);
    button(actions,'Draw it',drawIt);
    const resumeHash=p.hashSession&&!p.hashSession.finished;
    button(actions,resumeHash?'Resume hash table questions':'Hash table questions',
      ()=>resumeHash?resume('hashSession'):begin('hash',hashPaperIds));
    button(actions,'Completed attempts',attemptHistory);
    if(p.session&&!p.session.finished)button(actions,'Resume saved questions',()=>resume('session'));
    const topics=element('div',card);topics.className='cs315-practice-topics';
    const label=element('label',topics,'Focus on a topic');
    const select=element('select',label);
    select.setAttribute('data-inline-search','Search practice topics');
    element('option',select,'Choose a topic').value='';
    for(const topic of topicRows.keys())element('option',select,topic).value=topic;
    button(topics,'Practice this topic',()=>{if(select.value)start('quiz',select.value);});
    element('p',card,'Rule → worked example → explain the answer. Use C coding practice to write functions in the style of your allowed cheat sheet.');
  }
  function shuffled(list) {
    const items=list.slice();
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  function resume(slot){
    currentSlot=slot;drawQuestion();
  }
  function begin(mode,ids){
    currentSlot={cram:'cramSession',hash:'hashSession'}[mode]||'session';
    const p=state();
    recoverReview(p,p[currentSlot]);
    const options=Object.fromEntries(ids.map(id=>[
      id,shuffled(Array.from({length:2+(rows[id][5]?.length||0)},(_,index)=>index))
    ]));
    p[currentSlot]={mode,ids,options,index:0,selected:{},finished:false};save();drawQuestion();
  }
  function start(mode,topic) {
    const pool=shuffled(topic?topicRows.get(topic):rows.map((_,id)=>id));
    if(mode==='exam'){
      const required=finalTopics.map(label=>pool.find(id=>rows[id][0]===label)).filter(id=>id!==undefined);
      const included=new Set(required);
      const extras=pool.filter(id=>!included.has(id)&&(finalTopics.includes(rows[id][0])||rows[id][0]==='Graphs'));
      begin(mode,shuffled(required.concat(extras.slice(0,25-required.length))));
    }else{
      if(topic){
        const answers=state().answers;
        pool.sort((a,b)=>(answers[a]?.at??0)-(answers[b]?.at??0));
      }
      begin(mode,pool.slice(0,5));
    }
  }
  function need(id){
    const answer=state().answers[id];
    return !answer?1:answer.correct?2:0;
  }
  function oldestFirst(ids){
    const answers=state().answers;
    return shuffled(ids).sort((a,b)=>need(a)-need(b)||(answers[a]?.at||0)-(answers[b]?.at||0));
  }
  function cramRound(){
    // Give each area one place in the queue before taking more questions from it.
    const best=[...finalRows.values()].map(ids=>oldestFirst(ids)[0]);
    begin('cram',oldestFirst(best).slice(0,12));
  }
  function cramHome(){
    shell();
    const p=state(),card=element('div',view);card.className='card';
    button(card,'Back to exam practice',homeLab).className='cs315-practice-back';
    element('h2',card,'CS 315 Final Cram');
    element('p',card,'Stick to your final-review list. Get an explanation after every answer, then revisit what you missed.');
    element('p',card,'Your course review lists one 8 × 10 inch sheet of notes, with both sides available for the final.');
    const missed=finalIds.filter(id=>need(id)===0);
    const practiced=[...finalRows.values()].filter(ids=>ids.some(id=>need(id)!==1)).length;
    element('p',card,practiced+' of '+finalRows.size+' review areas practiced · '+missed.length+' questions to retry');
    const actions=element('div',card);actions.className='row cs315-practice-actions';
    button(actions,'Completed attempts',attemptHistory);
    if(p.cramSession&&!p.cramSession.finished){
      button(actions,'Resume Final Cram',()=>resume('cramSession'));
    }else{
      button(actions,'Start focused round (12)',cramRound);
      if(missed.length)button(actions,'Practice missed questions ('+missed.length+')',()=>begin('cram',oldestFirst(missed).slice(0,12)));
      const topics=element('div',card);topics.className='cs315-practice-topics';
      const label=element('label',topics,'Focus on one final topic');
      const select=element('select',label);
      select.setAttribute('data-inline-search','Search Final Cram topics');
      for(const topic of new Set([...finalRows.keys(),...topicRows.keys()]))element('option',select,topic).value=topic;
      select.value=finalRows.keys().next().value;
      button(topics,'Start topic round',()=>{
        const ids=topicRows.get(select.value);
        if(ids)begin('cram',oldestFirst(ids).slice(0,5));
      });
    }
    const detail=element('details',card);detail.className='cs315-practice-progress';element('summary',detail,'Final-review progress');
    const list=element('ul',detail);
    for(const [topic,ids] of finalRows){
      const tried=ids.filter(id=>need(id)!==1),wrong=tried.filter(id=>need(id)===0).length;
      const status=!tried.length?'Not practiced':wrong?wrong+' to retry':tried.length+' correct on the latest attempt';
      element('li',list,topic+' · '+status);
    }
  }
  function optionText(row,option){
    return option<2?row[2+option]:row[5][option-2];
  }
  function drawQuestion() {
    const s=state()[currentSlot];if(!s||s.finished){(currentSlot==='cramSession'?cramHome:homeLab)();return;}if(s.index>=s.ids.length){finish();return;}
    shell();const card=element('div',view);card.className='card';
    if(s.mode==='cram')button(card,'Back to Final Cram',cramHome);
    else button(card,'Back to practice',homeLab);
    const id=s.ids[s.index],r=rows[id],choice=s.selected[id];
    element('p',card,'Question '+(s.index+1)+' / '+s.ids.length+' · '+r[0]);
    const prompt=r[1];
    element('h2',card,prompt);
    questionCode(card,r[7]);
    if(r[8]&&s.mode!=='exam'){
      const hint=element('details',card);
      element('summary',hint,'Show hint');
      element('p',hint,r[8]);
    }
    const order=s.options[id];
    const options=order.map(option=>optionText(r,option));
    options.forEach((text,i)=>{const b=button(card,text,()=>choose(i));b.disabled=choice!==undefined;});
    const unknown=button(card,"🤷 I don't know",()=>choose(-1));unknown.disabled=choice!==undefined;
    window.studyUpgrades?.addReadAloud?.(card,()=>[prompt,...options.map((text,i)=>'Option '+(i+1)+': '+text)].join('. '),'Read question');
    const correct=choice!==undefined&&order[choice]===0;
    const feedback=choice===undefined?'':s.mode==='exam'?(choice<0?"I don't know recorded as incorrect. Review the explanation at the end.":'Answer recorded. Review the explanations at the end.'):(correct?'Correct. ':choice<0?"I don't know. Answer: ":'Review: ')+r[2]+'. '+r[4];
    const status=element('p',card,feedback);status.setAttribute('role','status');
    if(correct&&s.mode!=='exam')status.className='answer-correct';
    if(feedback&&s.mode!=='exam'){
      window.studyUpgrades?.addReadAloud?.(card,()=>feedback,'Read explanation',{groupLabel:'Explanation playback'});
    }
    const next=button(card,s.index===s.ids.length-1?'See results':'Next question',()=>{s.index++;save();drawQuestion();});next.disabled=choice===undefined;
  }
  function choose(i) {
    const p=state(),s=p[currentSlot],id=s.ids[s.index];if(s.selected[id]!==undefined)return;
    if(i< -1||i>=s.options[id].length)return;
    s.selected[id]=i;
    const correct=i>=0&&s.options[id][i]===0;
    p.answers[id]={correct,attempts:(p.answers[id]?.attempts||0)+1,at:Date.now()};
    if(!correct){
      const row=rows[id];
      const topics={'Big O':'bigo','Sorting':'sort','Linked lists':'ll','Recursion':'recur','Trees':'tree',
        'Huffman':'huffman','Sets':'sets','Graphs':'graph','AVL trees':'avl','Skip lists':'skip',
        'B-trees':'btree','Stacks and queues':'stack','Hash tables':'hash','Heaps':'heap'};
      markQuestionForReview(row[6]||topics[row[0]],'cs315lab|'+id,row[1],row[2],row[4]);
    }
    save();drawQuestion();
    if(correct&&s.mode!=='exam')window.playCorrectChime?.();
  }
  function finish() {
    const p=state(),s=p[currentSlot],review=reviewAnswers(s);
    const attempt={at:Date.now(),mode:s.mode,score:review.filter(q=>q.answer===0).length,total:review.length,review};
    s.finished=true;
    p.attempts.push(attempt);
    save();
    drawResults(attempt);
  }
  function reviewAnswers(session) {
    return session.ids.map(id=>{
      const options=session.options[id];
      const selected=session.selected[id];
      return {id,options:[...options],answer:selected===-1?-1:options[selected]??null};
    });
  }
  function recoverReview(p,session) {
    if(!session?.finished||session.mode==='hash')return;
    // Quiz and exam share a slot, so only the last completion in that slot can match.
    const attempt=p.attempts.slice().reverse().find(a=>a.mode!=='hash'&&(a.mode==='cram')===(session.mode==='cram'));
    if(!attempt||attempt.review||attempt.mode!==session.mode||attempt.total!==session.ids.length)return;
    const review=reviewAnswers(session);
    if(attempt.score===review.filter(q=>q.answer===0).length)attempt.review=review;
  }
  function attemptHistory() {
    const p=state();
    recoverReview(p,p.session);
    recoverReview(p,p.cramSession);
    shell();
    const card=element('div',view);card.className='card';
    element('h2',card,'Completed attempts');
    button(card,'Back to practice',homeLab);
    if(!p.attempts.length)element('p',card,'Complete a quiz, exam, or Final Cram round to see it here.');
    const modes={exam:'Cumulative final review',quiz:'Practice quiz',cram:'Final Cram',hash:'Hash table questions'};
    const list=element('ul',card);
    for(const attempt of p.attempts.slice().reverse()){
      const item=element('li',list);
      const date=new Date(attempt.at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
      const label=modes[attempt.mode]+' · '+date+' · '+attempt.score+' / '+attempt.total;
      if(attempt.review)button(item,label,()=>drawResults(attempt,true));
      else element('span',item,label+' · Score only');
      if(attempt.review)item.setAttribute('data-review-topics',attempt.review.map(q=>rows[q.id]?.[0]).join(' '));
    }
    window.choiceSearch?.addListSearch(list,'li',{label:'Search completed attempts',noun:'attempt',minimum:5,
      fields:item=>[item.textContent,item.getAttribute('data-review-topics')||'']});
  }
  function drawResults(attempt,fromHistory=false) {
    shell();
    const card=element('div',view);card.className='card';
    element('h2',card,attempt.score+' / '+attempt.total);
    if(fromHistory)button(card,'Back to completed attempts',attemptHistory);
    else if(attempt.mode==='cram'){
      const missed=attempt.review.filter(q=>q.answer!==0).map(q=>q.id);
      const topics=[...new Set(missed.map(id=>rows[id][0]))];
      element('p',card,topics.length?'Review '+topics.join(', ')+'.':'You got every question in this round right.');
      if(missed.length)button(card,'Retry this round’s misses ('+missed.length+')',()=>begin('cram',shuffled(missed)));
      button(card,'Back to Final Cram',cramHome);
    }else button(card,'Back to practice',homeLab);
    if(!fromHistory)button(card,'Completed attempts',attemptHistory);
    attempt.review.forEach(({id,options,answer})=>{
      const r=rows[id],d=element('details',card),correct=answer===0;
      if(!correct)d.open=true;
      const summary=element('summary',d,(correct?'Correct: ':'Review: ')+r[0]+' · '+r[1]);
      if(correct)summary.className='answer-correct';
      questionCode(d,r[7]);
      const choices=element('ol',d);
      options.forEach(option=>element('li',choices,optionText(r,option)));
      const yours=answer===null?'Skipped':answer===-1?"I don't know":optionText(r,answer);
      const answers='Your answer: '+yours+'. Correct: '+r[2]+'.';
      element('p',d,answers);
      element('p',d,r[4]);
      window.studyUpgrades?.addReadAloud?.(d,()=>[r[1],answers,r[4]].join(' '),'Read review',{groupLabel:'Question review playback'});
    });
  }

  const drawExercises=[
    {name:'Hash tables: Linear probing',method:'linear',size:10,keys:[23,43,13,33]},
    {name:'Hash tables: Quadratic probing',method:'quadratic',size:7,keys:[6,13,20]},
    {name:'Hash tables: Double hashing',method:'double',size:7,keys:[6,13,20,48]},
    {name:'Linked lists: Insert a node',prompt:'Start with HEAD → 12 → 30 → NULL. Insert 21 after 12.',
      order:[12,21,30],steps:['Set 21.next to 30 so the tail stays connected.','Set 12.next to 21. HEAD still points to 12. The last node points to NULL.']},
    {name:'Linked lists: Delete a node',prompt:'Start with HEAD → 12 → 21 → 30 → NULL. Delete 21.',
      order:[12,30],steps:['Set 12.next to 30 so the link skips 21.','Remove 21. HEAD still points to 12 and 30.next is NULL.']}
  ];

  function drawingSetup(exercise){
    const {method,size,keys}=exercise;
    if(!method)return {
      title:exercise.name,prompt:exercise.prompt,answers:exercise.order,steps:exercise.steps,linked:true
    };
    const answers=Array(size).fill(null);
    const steps=keys.map(key=>{
      const {s,h,h2}=probeSeq(key,size,method);
      const trace=[];
      for(const slot of s){
        if(answers[slot]===null){
          answers[slot]=key;trace.push(`slot ${slot} was empty, place ${key}`);break;
        }
        trace.push(`slot ${slot} held ${answers[slot]}`);
      }
      return `${key} · Home ${h}${method==='double'?', step '+h2:''}: ${trace.join(' → ')}.`;
    });
    return {title:exercise.name,answers,steps,keys,
      prompt:`Size ${size}. H(key) = key % ${size}. ${hashProbeRule(method,size)}. Insert in order: ${keys.join(', ')}.`};
  }

  function drawIt(){
    shell();
    const card=element('div',view);card.className='card cs315-draw';
    button(card,'Back to practice',homeLab);
    element('h2',card,'Draw it');
    const picker=element('select',element('label',card,'Exercise'));
    drawExercises.forEach((exercise,index)=>{element('option',picker,exercise.name).value=String(index);});
    const area=element('div',card);
    const worksheet=element('section',view);worksheet.className='cs315-worksheet';
    picker.onchange=()=>renderDrawing(drawingSetup(drawExercises[Number(picker.value)]),area,worksheet);
    picker.onchange();
  }

  function renderDrawing(exercise,area,worksheet){
    area.replaceChildren();worksheet.replaceChildren();
    element('p',area,exercise.prompt);
    element('p',area,exercise.linked?'Fill in the node values in arrow order.':
      'Type keys into the boxes, or tap a key and then a box. Leave unused boxes blank.');
    let selected=null;
    const keys=element('div',area);keys.className='row';
    if(exercise.keys){
      keys.setAttribute('role','group');keys.setAttribute('aria-label','Keys to place');
      const buttons=exercise.keys.map(key=>{
        const keyButton=button(keys,String(key),()=>{
          selected=selected===key?null:key;
          buttons.forEach((item,i)=>item.setAttribute('aria-pressed',String(exercise.keys[i]===selected)));
        });
        keyButton.setAttribute('aria-pressed','false');
        return keyButton;
      });
    }
    const grid=element('div',area);grid.className='cs315-draw-grid';
    if(exercise.linked)element('span',grid,'HEAD →');
    const fields=exercise.answers.map((_,index)=>{
      const cell=element('div',grid);cell.className='cs315-draw-cell';
      const label=element('label',cell,exercise.linked?'Node '+(index+1):'['+index+']');
      const field=element('input',label);field.inputMode='numeric';field.autocomplete='off';
      const verdict=element('span',cell);verdict.id='cs315-draw-verdict-'+index;
      field.setAttribute('aria-describedby',verdict.id);
      if(exercise.linked)element('span',grid,'→');
      return {field,verdict};
    });
    if(exercise.linked)element('span',grid,'NULL');
    const actions=element('div',area);actions.className='row';
    button(actions,'Check',()=>{
      let correct=0;
      fields.forEach(({field,verdict},index)=>{
        const raw=field.value.trim(),expected=exercise.answers[index];
        const ok=expected===null?raw==='':/^\d+$/.test(raw)&&Number(raw)===expected;
        field.setAttribute('aria-invalid',String(!ok));
        verdict.textContent=ok?'Correct':'Check';
        verdict.className=ok?'good':'bad';
        if(ok)correct++;
      });
      result.textContent=correct+' / '+fields.length+' boxes correct.';
      result.className=correct===fields.length?'answer-correct':'';
      solution.hidden=false;
      if(correct===fields.length&&!wasCorrect)window.playCorrectChime?.();
      wasCorrect=correct===fields.length;
    });
    button(actions,'Print worksheet',()=>window.print());
    const result=element('p',area);result.setAttribute('role','status');
    const solution=element('div',area);solution.hidden=true;
    element('h3',solution,'Worked answer');
    const order=element('ol',solution);
    exercise.steps.forEach(text=>element('li',order,text));
    let wasCorrect=false;
    fields.forEach(({field,verdict})=>{
      field.oninput=()=>{
        field.removeAttribute('aria-invalid');verdict.textContent='';
        result.textContent='';result.className='';wasCorrect=false;
      };
      field.onclick=()=>{
        if(selected!==null){field.value=String(selected);field.oninput();}
      };
    });

    element('h2',worksheet,exercise.title);
    element('p',worksheet,exercise.prompt);
    element('p',worksheet,exercise.linked?'Write the node values and draw the arrows, including HEAD and NULL.':'Fill the boxes and write the probe sequence for each key.');
    const blanks=element('div',worksheet);blanks.className='cs315-worksheet-grid';
    blanks.style.setProperty('--worksheet-columns',String(exercise.answers.length));
    exercise.answers.forEach((_,index)=>{
      const box=element('div',blanks);
      if(!exercise.linked)element('span',box,'['+index+']');
      element('div',box).className='cs315-worksheet-box';
    });
    element('div',worksheet).className='cs315-worksheet-work';
  }
  function codingHome() {
    shell();const card=element('div',view);card.className='card';button(card,'Back to practice',homeLab);
    element('h2',card,'Write C code');
    element('p',card,'Read the rule, write a small C function, then compare with the reference and check edge cases. Drafts save as you type. This page does not compile or grade C.');
    const select=element('select',card);select.setAttribute('aria-label','Coding exercise');
    snippets.forEach(x=>{element('option',select,x[1]).value=x[0];});select.value=snippets[0][0];
    const area=element('div',card);select.onchange=()=>renderCode(select.value,area);renderCode(select.value,area);
  }
  function renderCode(id,area) {
    const x=snippets.find(a=>a[0]===id);if(!x)return;
    window.studyUpgrades?.stop();
    area.replaceChildren();
    element('h3',area,x[1]);element('p',area,x[3]);element('p',area,x[2]);
    window.studyUpgrades?.addReadAloud?.(area,()=>[x[1],x[3],x[2]].join(' '),'Read coding prompt');
    const label=element('label',area,'Your C code');const input=element('textarea',label);
    input.style.cssText='display:block;width:100%;min-height:210px;font-family:monospace';
    input.value=state().drafts[id]||'';input.oninput=()=>{state().drafts[id]=input.value;save();};
    const detail=element('details',area);element('summary',detail,'Show reference solution (self review)');
    const pre=element('pre',detail);pre.style.cssText='white-space:pre-wrap;overflow:auto';element('code',pre,x[4]);
    element('p',detail,'Reference assumes the Node struct has the named fields. Check the listed edge cases yourself.');
  }
  window.cs315Lab={home:homeLab};
  const originalNav=drawNav;
  drawNav=function(){originalNav();if(CC==='cs315'&&screen!=='menu')button(nav,'🧪 CPSC 315 exam practice',homeLab);};
  if(CC==='cs315')drawNav();
}
installCs315ExamLab();
