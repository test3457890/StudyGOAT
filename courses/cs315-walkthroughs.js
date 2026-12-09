/* Question-specific CS 315 walkthroughs. All diagrams are derived from the exercise inputs. */
function installCs315Walkthroughs() {
  const picture = rows => '<table class="ht" aria-label="Trace state"><tbody>' +
    rows.map(([label, ...values]) => '<tr><th scope="row" style="white-space:nowrap;text-align:left;font-size:.85em">' +
      esc(label) + '</th>' +
      values.map(value => '<td>' + esc(value ?? 'blank') + '</td>').join('') + '</tr>').join('') +
    '</tbody></table>';
  const display = values => values.length ? values : ['empty'];

  function trace(viz, start) {
    const steps = [step(viz, esc(start))];
    return {
      steps,
      add(picture, note) { steps.push(step(picture, esc(note))); },
      finish(answer, viz = steps.at(-1).viz) {
        const result = String(answer);
        steps.push(step(viz, 'Answer: ' + esc(result)));
        return {steps, answer: result};
      }
    };
  }

  function attach(question, family, data, retry) {
    return StudyWalk.attach(question, () => compute(family, data).steps, retry);
  }

  function hashHome({key, size, factor = 1, prefix = ''}) {
    const view = slot => picture([['Key',key], ['Buckets',size], ['Home',slot]]);
    const t = trace(view('pending'), 'Start with the key and table size.');
    const total = key * factor;
    if (factor !== 1) t.add(picture([['Key',key],['Multiplier',factor],['Product',total]]), 'Multiply the key before taking the remainder.');
    const slot = total % size;
    t.add(view(slot), `Pack ${total} cookies into bags of ${size}; the ${slot} left over give the home slot.`);
    return t.finish(prefix + slot);
  }

  function hashPositions({size, home, method, stride, count, untilRepeat = false, output = 'list'}) {
    const slots = [];
    const view = () => picture([['Size',size],['Home',home],['Trials',...display(slots)]]);
    const t = trace(view(), 'Start at probe zero, which always checks the home slot.');
    for (let i = 0; i < (untilRepeat ? size + 1 : count); i++) {
      const offset = method === 'quadratic' ? i * i : i * stride;
      const slot = (home + offset) % size;
      if (untilRepeat && slots.includes(slot)) {
        t.add(view(), `Slot ${slot} repeats, so the same probe cycle starts again.`);
        break;
      }
      slots.push(slot);
      t.add(view(), `Probe ${i}: add ${offset} to home, then wrap to slot ${slot}.`);
    }
    const answer = output === 'count' ? slots.length : output === 'last' ? slots.at(-1) :
      output === 'slot' ? 'Slot ' + slots.at(-1) : slots.join(', ');
    return t.finish(answer);
  }

  function hashTable({size, entries = {}, keys, method = 'linear', options = {}, action = 'insert', output, slice}) {
    let table = Array(size).fill(null);
    for (const [slot,value] of Object.entries(entries)) table[slot] = value;
    const t = trace(StudyWalk.hashPicture(table), 'Start with the table shown and the first key.');
    let last;
    for (const key of keys) {
      last = StudyWalk.hashProbeFrom(table,key,method,action,options);
      for (const frame of StudyWalk.hashSteps(last).slice(1)) t.steps.push(frame);
      table = last.result;
      if (action === 'insert' && last.found >= 0) {
        t.add(StudyWalk.hashPicture(table,last.found,'insert'), `Write ${key} into slot ${last.found}.`);
      }
    }
    let answer;
    if (output === 'indices') answer = last.inspected.join(', ');
    else if (output === 'slice') answer = table.slice(...slice).join(', ');
    else if (output === 'reserved') answer = `Check ${last.inspected.join(', ')}, then insert in ${last.found}`;
    else if (output === 'stop') answer = 'Search stops at slot ' + last.inspected.at(-1);
    else if (output === 'keep') answer = last.frames.some(frame=>frame.table[frame.slot]==='DEL') ? 'Keep probing' : 'Stop';
    else if (output === 'search') answer = last.found >= 0 ? 'FOUND at slot ' + last.found : 'NOT FOUND at slot ' + last.inspected.at(-1);
    else answer = (output === 'index' ? 'Index ' : output === 'number' ? '' : 'Slot ') + last.found;
    return t.finish(answer, StudyWalk.hashPicture(table));
  }

  function hashChain({keys, size, bucket}) {
    const result = StudyWalk.hashSequenceFrom(keys,size,'chaining',{homeFactor:1});
    const count = keys.filter(key => key % size === bucket).length;
    const t = trace(result.steps[0].viz,'Start with an empty list at each bucket.');
    t.steps.push(...result.steps.slice(1));
    return t.finish(count,StudyWalk.hashPicture(result.table,bucket,'count this bucket'));
  }

  function hashLoad({keys,size,deleted = 0}) {
    const rows = [['Live keys',keys],['Buckets',size]];
    if (deleted) rows.push(['Deleted markers',deleted]);
    const t = trace(picture(rows),'Start by counting live keys and all buckets.');
    t.add(picture([...rows,['Divide',keys+' ÷ '+size]]),'Divide the live key count by the number of buckets.');
    return t.finish(keys / size);
  }

  function hashParameters({key,size,homeFactor = 1,stepFactor,prime,style}) {
    const view = (h1,h2) => picture([['Key',key],['Table size',size],['Home',h1],['Step',h2]]);
    const t = trace(view('pending','pending'),'Start with the key and use the two given formulas separately.');
    const h1 = (key * homeFactor) % size;
    const h2 = stepFactor === undefined ? prime - key % prime : (key * stepFactor) % size;
    t.add(view(h1,'pending'),'The first formula gives the starting slot.');
    t.add(view(h1,h2),'The second formula gives the stride used after a collision.');
    return t.finish(style==='labels' ? `Home ${h1}, step ${h2}` : `h1 = ${h1}, h2 = ${h2}`);
  }

  const slotTree = (slots, i = 0) => slots[i] == null ? null :
    {k:slots[i], l:slotTree(slots,i*2+1), r:slotTree(slots,i*2+2)};
  function treeSlots(root, count) {
    const slots=Array(count).fill(null);
    function visit(node,i) {
      if(!node||i>=count)return;
      slots[i]=node.k;
      visit(node.l,2*i+1);
      visit(node.r,2*i+2);
    }
    visit(root,0);
    return slots;
  }

  function drawResult(t, values, labels, viz) {
    return t.finish(values.map((value,i)=>labels[i]+': '+(value??'blank')).join(', '),viz);
  }

  function treeDrawing({tree, traversal, checkBST, insertKey, deleteKey}, labels) {
    const root=slotTree(tree);
    const t=trace(treeSVG(root),'Start at the root of the given tree.');
    if (traversal) {
      const rules={pre:'Visit a parent before its children.',in:'Visit left, then parent, then right.',
        post:'Visit both children before their parent.',level:'Visit each level from left to right.'};
      const visited=[];
      for(const node of StudyWalk.traversalFrom(root,traversal)){
        visited.push(node.k);
        t.add(treeSVG(root,[node.k],{[node.k]:'visit'})+picture([['Output',...visited]]),rules[traversal]);
      }
      return drawResult(t,visited,labels);
    }
    if (checkBST) {
      function check(node, low, high) {
        if (!node) return null;
        const bounds=(low??'−∞')+' < '+node.k+' < '+(high??'∞');
        t.add(treeSVG(root,[node.k],{[node.k]:'check'})+picture([['Allowed',bounds]]),
          'The key must fit the bounds inherited from both ancestors.');
        if ((low!=null&&node.k<=low)||(high!=null&&node.k>=high)) return node.k;
        return check(node.l,low,node.k)??check(node.r,node.k,high);
      }
      const bad=check(root,null,null);
      return drawResult(t,[bad===null?1:0,bad],labels);
    }
    const key=insertKey??deleteKey;
    let current=root;
    while(current&&current.k!==key){
      const left=key<current.k;
      t.add(treeSVG(root,[current.k],{[current.k]:'compare'}),
        left?`${key} is smaller than ${current.k}, so follow the left link.`:
          `${key} is larger than ${current.k}, so follow the right link.`);
      current=left?current.l:current.r;
    }
    if(insertKey!==undefined) {
      t.add(treeSVG(root),'The empty link is where the new leaf goes.');
    }else if(current?.l&&current.r){
      for(const [i,node] of StudyWalk.bstSuccessorFrom(current).entries()){
        t.add(treeSVG(root,[node.k],{[node.k]:'candidate'}),i===0?
          'Go right once to enter the successor subtree.':'Go left to find a smaller successor candidate.');
      }
    }else{
      t.add(treeSVG(root,[key],{[key]:'remove'}),current?.l||current?.r?
        'Reconnect the parent to the only child.':'Clear the link to this leaf.');
    }
    const updated=insertKey===undefined?bstDel(root,key):bstIns(root,key);
    return drawResult(t,treeSlots(updated,labels.length),labels,treeSVG(updated));
  }

  function bstRootSuccessor({slots}) {
    const root=slotTree(slots);
    const t=trace(treeSVG(root,[root.k],{[root.k]:'remove'}),
      'The root has two children. Its inorder successor is the smallest key in its right subtree.');
    const path=StudyWalk.bstSuccessorFrom(root);
    path.forEach((node,i)=>t.add(treeSVG(root,[node.k],{[node.k]:'candidate'}),
      i===0?'Follow the right link to reach the subtree with larger keys.':
        'Follow the left link to find a smaller candidate in that subtree.'));
    const updated=bstDel(root,root.k);
    return t.finish(updated.k,treeSVG(updated,[updated.k],{[updated.k]:'new root'}));
  }

  function heapDrawing({heap,insertKey},labels) {
    const remove=insertKey===undefined;
    const {frames,heap:result}=StudyWalk.heapFrom(remove?heap:[...heap,insertKey],remove);
    const t=trace(treeSVG(arrTree(heap)),'Start with the given min-heap.');
    // An existing heap remains unchanged while its own values are appended into an empty heap.
    const relevant=remove?frames.slice(1):frames.slice(heap.length+1);
    for(const {heap:state,note,index} of relevant){
      const focused=index===undefined?{}:{[index]:'changed'};
      t.add(arrViz(state,{lab:focused})+treeSVG(arrTree(state)),note);
    }
    return drawResult(t,Array.from({length:labels.length},(_,i)=>result[i]??null),labels,treeSVG(arrTree(result)));
  }

  function mergeRuns(left,right,limit=Infinity) {
    const output=[];
    const view=(i,j)=>picture([['Left',...display(left.slice(i))],['Right',...display(right.slice(j))],['Output',...display(output)]]);
    const t=trace(view(0,0),'Start with two sorted runs and an empty output.');
    let i=0,j=0;
    while(output.length<limit&&(i<left.length||j<right.length)){
      const takeLeft=j>=right.length||(i<left.length&&left[i]<=right[j]);
      const value=takeLeft?left[i++]:right[j++];
      output.push(value);
      t.add(view(i,j),`Take ${value} from the ${takeLeft?'left':'right'} run, choosing the left on ties.`);
    }
    return {t,output,li:i,ri:j};
  }

  function sortDrawing({sortArgs:[kind,array,arg]},labels) {
    if(kind==='merge'){
      const {t,output}=mergeRuns(array,arg);
      t.add(t.steps.at(-1).viz,'Merging two runs takes one pass over their combined lengths.');
      return drawResult(t,output,labels);
    }
    const frames=kind==='bubble'?mkBubbleFrom(array,arg,false):
      kind==='insertion'?mkInsertionFrom(array,arg):mkQuickFrom(array,true);
    const result=kind==='bubble'?bubPasses(array,arg):kind==='insertion'?insPasses(array,arg):
      partition(array,0,array.length-1).a;
    const t=trace(arrViz(array),'Start with the given array.');
    t.steps.push(...frames.slice(1));
    return drawResult(t,result,labels,arrViz(result));
  }

  function linkedDrawing({listArgs:[mode,nodes,key,position]},labels) {
    const shown = values => llViz(values);
    const t=trace(shown(nodes),'Start with the links shown.');
    let out=nodes.slice();
    if(mode==='reverse'){
      const reversed=[];
      for(let i=0;i<nodes.length;i++){
        reversed.unshift(nodes[i]);
        t.add(picture([['Reversed',...display(reversed)],['Still linked forward',...display(nodes.slice(i+1))]]),
          `Save the next link before pointing ${nodes[i]} back.`);
      }
      out=reversed;
    }else if(mode==='delete'){
      t.add(shown(nodes), 'Save the successor before unlinking this node.');
      out.splice(position,1);
    }else if(mode==='circular'){
      t.add(picture([['Current',...nodes,nodes[0]],['New node points to',nodes[0]]]),
        'Point the new tail to the head before linking it in.');
      out=[...nodes,key,nodes[0]];
    }else{
      t.add(picture([['Current',...nodes],['New node points to',nodes[position]??'NULL']]),
        'Give the new node its successor before updating the old link.');
      out.splice(position,0,key);
    }
    return drawResult(t,out,labels,mode==='circular'?picture([['Circle',...out]]):shown(out));
  }

  function huffmanDrawing({weights},labels) {
    const queue=weights.map(([letter,k])=>({letter,k,l:null,r:null}));
    const view=()=>picture([['Available',...queue.map(n=>n.letter?`${n.letter}: ${n.k}`:n.k)]]);
    const t=trace(view(),'Start with one leaf for each letter.');
    while(queue.length>1){
      queue.sort((a,b)=>a.k-b.k);
      const [l,r]=queue.splice(0,2);
      const node={k:l.k+r.k,l,r};
      queue.push(node);
      t.add(view()+treeSVG(node),`Merge the two lightest nodes, ${l.k} and ${r.k}, with the lighter on the left.`);
    }
    return drawResult(t,treeSlots(queue[0],labels.length),labels,treeSVG(queue[0]));
  }

  function drawing(raw, labels) {
    if(raw.method){
      const {steps,table}=StudyWalk.hashSequenceFrom(raw.keys,raw.size,raw.method,{homeFactor:1,...raw});
      return drawResult({finish:(answer,viz)=>({answer,steps:[...steps,step(viz,'Answer: '+esc(answer))]})},
        table,labels,StudyWalk.hashPicture(table));
    }
    if(raw.sortArgs)return sortDrawing(raw,labels);
    if(raw.tree)return treeDrawing(raw,labels);
    if(raw.heap)return heapDrawing(raw,labels);
    if(raw.listArgs)return linkedDrawing(raw,labels);
    if(raw.weights)return huffmanDrawing(raw,labels);
    if(raw.graph)return graphTrace({graph:raw.graph,mode:raw.algorithm==='dijkstra'?'dij':raw.algorithm,labels});
  }

  function treeFacts({root, kind, target}) {
    const view=(keys=[],rows=[])=>treeSVG(root,keys)+picture(rows.length?rows:[['Track','waiting']]);
    const t=trace(view(),'Start with the given tree.');
    const queue=[[root,0]];
    let count=0,height=0,full=true;
    for(const [node,depth] of queue){
      const children=[node.l,node.r].filter(Boolean);
      queue.push(...children.map(child=>[child,depth+1]));
      height=Math.max(height,depth);
      if(kind==='depth'&&node.k===target){
        t.add(view([node.k],[['Depth',depth]]),'Count links from the root to the target.');
        return t.finish(depth);
      }
      if(kind==='leaves'||kind==='internal'){
        const included=kind==='leaves'?!children.length:!!children.length;
        if(included)count++;
        t.add(view([node.k],[['Children',children.length],['Count',count]]),kind==='leaves'?
          'A leaf has no children.':'An internal node has at least one child.');
      }else if(kind==='height'||kind==='depth'){
        t.add(view([node.k],[['Depth',depth]]),'Each child is one edge deeper than its parent.');
      }else{
        t.add(view([node.k],[['Children',children.length]]),'A full tree allows zero or two children at each node.');
        if(children.length===1){full=false;break;}
      }
    }
    return t.finish(kind==='height'?height:kind==='full'?full?'Yes':'No':count);
  }

  function treeFormula({kind,n}) {
    const t=trace(picture([['Given',n]]),'Start with the count or index shown.');
    const formulas={
      leaves:['Each extra internal node adds one leaf.', n+1, `${n} + 1`],
      nodes:['A full tree with n leaves has n minus one internal nodes.', 2*n-1, `${n} + (${n} - 1)`],
      parent:['Subtract one, divide by two, and round down.',Math.floor((n-1)/2),`floor((${n} - 1) / 2)`],
      children:['Double the parent index, then add one for left and two for right.',`${2*n+1}, ${2*n+2}`,`2 × ${n} + 1; 2 × ${n} + 2`]
    };
    const [note,answer,expression]=formulas[kind];
    t.add(picture([['Given',n],['Use',expression]]),note);
    return t.finish(answer,picture([['Result',answer]]));
  }

  function expressionOrder({root,separator=' '}) {
    const t=trace(treeSVG(root),'Start with the expression tree and an empty output.');
    const output=[];
    for(const node of StudyWalk.traversalFrom(root,'post')){
      output.push(node.k);
      t.add(treeSVG(root,[node.k],{[node.k]:'visit'})+picture([['Output',...output]]),
        !node.l&&!node.r?'Output this operand when you reach its leaf.':'Output the operator after both operands.');
    }
    return t.finish(output.join(separator));
  }

  function postfixValue({post}) {
    const tokens=post.split(' ');
    const t=trace(picture([['To read',...tokens],['Stack','empty']]),'Start with an empty stack and read left to right.');
    const stack=[];
    for(const [i,token] of tokens.entries()){
      let note;
      if(/^\d+$/.test(token)){
        stack.push(Number(token));
        note=`Push ${token} because it is an operand.`;
      }else{
        const right=stack.pop(),left=stack.pop();
        const value=token==='+'?left+right:token==='-'?left-right:token==='*'?left*right:left/right;
        stack.push(value);
        note=`Use ${left} ${token} ${right}; the first pop is the right operand.`;
      }
      t.add(picture([['To read',...display(tokens.slice(i+1))],['Stack bottom to top',...stack]]),note);
    }
    return t.finish(stack[0]);
  }

  function tagMatch({tokens}) {
    const stack=[];
    const view=i=>picture([['Next',tokens[i]??'end'],['Open tags',...display(stack)]]);
    const t=trace(view(0),'Start with an empty stack.');
    for(const [i,token] of tokens.entries()){
      if(!token.startsWith('</')){
        stack.push(token.slice(1,-1));
        t.add(view(i+1),`Push the opening tag ${token}.`);
      }else{
        const expected=stack.pop();
        if(expected!==token.slice(2,-1)){
          t.add(view(i),`${token} does not match the most recent opening tag.`);
          return t.finish('No');
        }
        t.add(view(i+1),`Pop ${expected} because it matches the closing tag.`);
      }
    }
    t.add(view(tokens.length),'At the end, a matched sequence leaves the stack empty.');
    return t.finish(stack.length?'No':'Yes');
  }

  function stackPermutation({input,target}) {
    const stack=[],out=[];
    let i=0;
    const view=()=>picture([['Input',...display(input.slice(i))],['Stack',...display(stack)],['Output',...display(out)]]);
    const t=trace(view(),'Start with the given input order and an empty stack.');
    for(const value of target){
      while(stack.at(-1)!==value&&i<input.length){
        stack.push(input[i++]);
        t.add(view(),'Push the next input to reach the requested value.');
      }
      if(stack.at(-1)!==value){
        t.add(view(),`The input is empty and ${value} is not on top.`);
        return t.finish('No');
      }
      out.push(stack.pop());
      t.add(view(),`Pop ${value} because it is the next requested value.`);
    }
    return t.finish('Yes');
  }

  function queueIndex({size,back}) {
    const view=(slot,label)=>arrViz(Array(size).fill(null),{lab:{[slot]:label}});
    const t=trace(view(back,'back'),'Start with the current back index.');
    const next=(back+1)%size;
    t.add(view(next,'next'),next===0?'The remainder wraps the index from the last slot to zero.':'Advance one slot because the end was not reached.');
    return t.finish(next);
  }

  function balanceFrom({root,target,mode}) {
    const t=trace(treeSVG(root),'Start with the given tree.');
    let result=0, valid=true;
    for(const node of StudyWalk.traversalFrom(root,'post')){
      const left=ht(node.l),right=ht(node.r);
      if(mode==='factor'&&node.k!==target)continue;
      t.add(treeSVG(root,[node.k],{[node.k]:'check'})+picture([['Left height',left],['Right height',right]]),
        'Subtract right height from left; a balanced node differs by at most one.');
      if(mode==='factor'){ result=left-right; break; }
      if(Math.abs(left-right)>1){valid=false;break;}
    }
    return t.finish(mode==='factor'?result:valid?'Yes':'No');
  }

  function avlCase({order}) {
    const root=build(order);
    const t=trace(treeSVG(root),'Start with the unbalanced tree after insertion.');
    const first=order[1]===root.l?.k?'L':'R';
    const child=first==='L'?root.l:root.r;
    const second=order[2]===child.l?.k?'L':'R';
    t.add(treeSVG(root,[root.k,child.k,order[2]],{[root.k]:'unbalanced',[child.k]:'child',[order[2]]:'new'}),
      first===second?'The heavy path is straight, so use one rotation.':'The heavy path bends, so rotate the child first.');
    const [small,middle,large]=order.slice().sort(cmp);
    return t.finish(FIX[first+second],treeSVG(build([middle,small,large])));
  }

  function avlSequence({keys}) {
    let root=null;
    const t=trace(treeSVG(root),'Start with an empty AVL tree.');
    for(const key of keys){
      const unbalanced=bstIns(clone(root),key);
      t.add(treeSVG(unbalanced,[key],{[key]:'inserted'}),`Insert ${key} using the ordinary BST rule.`);
      const events=[];
      root=avlIns(root,key,events);
      if(events.length){
        t.add(treeSVG(root,[root.k],{[root.k]:'root'}),'Rotate at the first unbalanced ancestor to restore the height rule.');
      }
    }
    return t.finish(root.k);
  }

  function btreeSplit({keys}) {
    const t=trace(picture([['Overflowing node',...keys]]),'Start with the sorted keys in the overflowing node.');
    const middle=Math.floor(keys.length/2);
    t.add(picture([['Left node',...keys.slice(0,middle)],['Separator',keys[middle]],['Right node',...keys.slice(middle+1)]]),
      'Promote the middle key and keep the smaller and larger keys in separate nodes.');
    return t.finish(keys[middle]);
  }

  function skipSearch({levels,target}) {
    let current=-Infinity;
    const view=level=>picture(levels.map((values,i)=>['S'+i,...values.map(v=>i===level&&v===current?`[${v}]`:v)]).reverse());
    const t=trace(view(2),'Start at the left edge of the highest level.');
    for(let level=levels.length-1;level>=1;level--){
      for(const value of levels[level]){
        if(value<=current||value>target)continue;
        current=value;
        t.add(view(level),`Move right to ${value} because it does not pass ${target}.`);
      }
      t.add(view(level),'Drop down when the next key would pass the target.');
    }
    return t.finish(current===-Infinity?'-∞':current);
  }

  function graphTrace({graph, mode, target, candidates, labels, origin='A'}) {
    const neighbors=new Map();
    for(const [a,b,weight] of graph.edges){
      if(!neighbors.has(a))neighbors.set(a,[]);
      if(!neighbors.has(b))neighbors.set(b,[]);
      neighbors.get(a).push([b,weight]);
      neighbors.get(b).push([a,weight]);
    }
    const vertices=[...neighbors.keys()].sort();
    for(const list of neighbors.values())list.sort(([a],[b])=>a.localeCompare(b));
    const visual={...graph, weighted:mode==='bfs'||mode==='dfs'?false:graph.weighted};
    const t=trace(graphSVG(visual),'Start with the graph shown.');
    if(mode==='bfs'||mode==='dfs'){
      const out=[],seen=new Set(),edges=[];
      function visit(vertex,waiting,from){
        seen.add(vertex);
        out.push(vertex);
        if(from)edges.push(from+vertex);
        t.add(graphSVG(visual,edges)+picture([['Visit',vertex],['Output',...out],['Next candidates',...display(waiting)]]),
          mode==='bfs'?'Use the queue to visit nearer layers first.':'Follow the first unvisited neighbor alphabetically before backing up.');
      }
      if(mode==='dfs'){
        function search(vertex,from){
          visit(vertex,neighbors.get(vertex).map(([v])=>v).filter(v=>!seen.has(v)),from);
          for(const [v] of neighbors.get(vertex))if(!seen.has(v))search(v,vertex);
        }
        search(origin,null);
      }else{
        const queue=[[origin,null]],enqueued=new Set([origin]);
        while(queue.length){
          const [vertex,from]=queue.shift();
          for(const [v] of neighbors.get(vertex))if(!enqueued.has(v)){enqueued.add(v);queue.push([v,vertex]);}
          visit(vertex,queue.map(([v])=>v),from);
        }
      }
      return labels?drawResult(t,out,labels):t.finish(out.join(', '));
    }
    if(mode==='dij'){
      const distances=Object.fromEntries(vertices.map(v=>[v,v===origin?0:Infinity]));
      const open=new Set(vertices);
      const view=(vertex)=>graphSVG(graph)+picture([['Vertex',...vertices],['Distance',...vertices.map(v=>distances[v]===Infinity?'∞':distances[v])],['Inspect',vertex]]);
      while(open.size){
        const u=[...open].sort((a,b)=>distances[a]-distances[b])[0];
        open.delete(u);
        t.add(view(u),'Finalize the unvisited vertex with the smallest distance so far.');
        for(const [v,w] of neighbors.get(u)){
          if(distances[u]+w<distances[v]){
            distances[v]=distances[u]+w;
            t.add(view(v),`Going through ${u} gives a shorter distance to ${v}.`);
          }
        }
      }
      return labels?drawResult(t,vertices.map(v=>distances[v]),labels):t.finish(distances[target]);
    }
    const components=new Map(vertices.map(v=>[v,v]));
    const chosen=[];
    for(const edge of graph.edges.slice().sort((a,b)=>a[2]-b[2])){
      const [u,v,w]=edge,a=components.get(u),b=components.get(v);
      const joins=a!==b;
      if(joins){
        chosen.push(edge);
        for(const vertex of vertices)if(components.get(vertex)===b)components.set(vertex,a);
      }
      t.add(graphSVG(graph,chosen.map(([x,y])=>x+y))+picture([['Edge',u+' to '+v],['Weight',w],['Decision',joins?'add':'skip']]),
        joins?'Add the lightest edge that joins two separate components.':'Skip this edge because it would close a cycle.');
      if(chosen.length===vertices.length-1)break;
    }
    const chosenNames=chosen.map(ename);
    return t.finish(mode==='mst'?chosen.reduce((sum,e)=>sum+e[2],0):candidates.find(edge=>!chosenNames.includes(edge)));
  }

  function recursion({n,kind}) {
    const settings={
      factorial:[1,1,1,(k,value)=>k*value],calls:[1,1,1,(_,value)=>value+1],
      evenSum:[1,1,2,(k,value)=>value+2*k],sum:[0,1,0,(k,value)=>value+k],
      powers:[0,1,1,(_,value)=>2*value],strideSum:[0,2,0,(k,value)=>value+k],
      before:[0,1,0],after:[0,1,0]
    };
    const [limit,stride,base,combine]=settings[kind];
    const calls=[],output=[];
    const view=(value='pending')=>picture([['Call stack',...display(calls)],['Output',...display(output)],['Return',value]]);
    const t=trace(view(),'Start before the first function call.');
    for(let k=n;k>limit;k-=stride){
      calls.push(k);
      if(kind==='before')output.push(k);
      t.add(view(),kind==='before'?`Print ${k} before making the smaller call.`:`Call with ${k} and wait for a smaller result.`);
    }
    calls.push(n-calls.length*stride);
    t.add(view(base),'The base case stops the calls.');
    calls.pop();
    let value=base;
    while(calls.length){
      const k=calls.pop();
      if(kind==='after')output.push(k);
      if(combine)value=combine(k,value);
      if(kind!=='before')t.add(view(value),kind==='after'?`Print ${k} after its smaller call returns.`:`Use the returned value to finish the call for ${k}.`);
    }
    return t.finish(combine?value:output.join(' '),view(combine?value:'done'));
  }

  function setTrace({A,B,pool,name}) {
    const out=[];
    const view=(value='pending')=>picture([['A',...A],['B',...B],['Inspect',value],['Kept',...display(out)]]);
    const t=trace(view(),'Start with the two sets and an empty result.');
    for(const v of pool){
      const a=A.includes(v),b=B.includes(v);
      if(!a&&!b)continue;
      const keep=name.includes('union')?a||b:name.includes('intersection')?a&&b:
        name==='A - B'?a&&!b:name==='B - A'?b&&!a:a!==b;
      if(keep)out.push(v);
      t.add(view(v),`${v} is in ${a&&b?'both sets':a?'A only':'B only'}, so ${keep?'keep':'skip'} it.`);
    }
    return t.finish(out.length?'{'+out.join(', ')+'}':'{ } (empty)');
  }

  function pointerTrace({kind,a,b,k}) {
    const view=(rows)=>picture(rows);
    const t=trace(view([['Start',kind===4?'list = NULL':a]]),'Start with the caller’s variables.');
    const cases=[
      [['ptr','&num'],['num after dereference',a+1],['num after addition',a+1+b]],
      [['p','&x'],['caller x after *p assignment',k]],
      [['local copy v',a],['local v after assignment',k],['caller x',a]],
      [['p initially','&a'],['p after reassignment','&b'],['caller a',a],['caller b',k]],
      [['local head','copy of list'],['local head after allocation','new node'],['caller list','NULL']]
    ];
    const rules=[
      'An address lets the pointer write to the original variable.',
      'Writing through p follows the address into the caller.',
      'Changing a copied parameter leaves the caller unchanged.',
      'A dereference writes to the variable currently pointed to.',
      'Changing the copied head pointer leaves the caller’s pointer unchanged.'
    ];
    const rows=cases[kind];
    for(let i=0;i<rows.length;i++)t.add(view(rows.slice(0,i+1)),i===0?rules[kind]:'Track which variable changes.');
    return t.finish([a+1+b,k,a,`${a} ${k}`,'Yes, still NULL'][kind]);
  }

  const growthOrder=['1','log n','n','n log n','n²','n³','2ⁿ','n!'];
  const bound=term=>'O('+term+')';
  function loopGrowth({code,index}) {
    const t=trace(codeViz(code),'Start with the given code and count its repeated work.');
    const count=[
      n=>Array.from({length:n},(_,i)=>i),
      n=>Array.from({length:n},(_,i)=>`i=${i}: ${n}`),
      n=>StudyWalk.loopFrom(1,x=>x<=n,x=>x*2).visited,
      n=>StudyWalk.loopFrom(n,x=>x>1,x=>Math.floor(x/3)).visited,
      n=>[`First loop: ${n}`,`Nested loops: ${n*n}`],
      ()=>Array.from({length:10},(_,i)=>i),
      n=>[`Outer: 10`,`Middle: ${n}`,`Inner: ${n}`],
      n=>[n],
      n=>StudyWalk.loopFrom(n,x=>x>0,x=>x-1).visited,
      n=>Array.from({length:n},(_,i)=>`i=${i}: ${StudyWalk.loopFrom(1,j=>j<n,j=>j*2).visited.join(', ')}`),
      n=>Array.from({length:Math.floor(n/2)},(_,i)=>i),
      n=>[`Outer: ${n}`,`Middle: ${n}`,`Inner: ${n}`],
      n=>Array.from({length:n},(_,i)=>`i=${i}: ${i}`),
      n=>StudyWalk.loopFrom(1,i=>i<n,i=>i*2).visited
    ][index];
    const growth=['n','n²','log n','log n','n²','1','n²','1','n','n log n','n','n³','n²','log n'][index];
    const notes=[
      'Increase i by one on each trip.','Each outer trip starts another full inner loop.',
      'Doubling reaches the limit with few trips.','Integer division by three removes a fixed fraction each trip.',
      'Consecutive loops add their work.','The upper bound stays at ten.',
      'The outer bounds differ by ten for any n.','The body sets n to zero, so the next condition fails.',
      'Subtracting one needs one trip per starting unit.','The outer loop repeats an inner loop that doubles.',
      'Halving the upper bound changes the count by a constant factor.',
      'Every combination of i, j and k runs one action.',
      'Each inner loop does i trips, so add the growing counts.',
      'Multiplying i by two doubles it each trip.'
    ];
    for(const n of [4,8]){
      t.add(picture([['Input n',n],['Trips or counts',...count(n)]]),notes[index]);
    }
    t.add(picture([['Growth term',growth]]),'Keep the largest growth term and drop constant factors.');
    return t.finish(bound(growth));
  }

  function simplifyGrowth({formula}) {
    const terms=formula.split(' + ');
    const ranks=terms.map(term=>{
      const simplified=term.replace(/^\d+(?:\.\d+)?\s*(?=n|log)/,'').replace(/\/\d+$/,'');
      return /^\d+(?:\.\d+)?$/.test(simplified)?0:growthOrder.indexOf(simplified);
    });
    const max=Math.max(...ranks);
    const t=trace(picture([['Terms',...terms]]),'Start by separating the terms.');
    t.add(picture([['Terms',...terms],['Growth',...ranks.map(i=>growthOrder[i])]]),'Compare growth rates and ignore constant multipliers.');
    return t.finish(bound(growthOrder[max]),picture([['Dominant term',terms[ranks.indexOf(max)]]]));
  }

  function logarithm({value}) {
    const t=trace(picture([['Target',value],['Start',1]]),'Start from one and count doublings.');
    let exponent=0;
    for(let power=1;power<value;){
      power*=2;
      exponent++;
      t.add(picture([['Target',value],['Power',power],['Doublings',exponent]]),'Double the current number and add one to the count.');
    }
    return t.finish(exponent);
  }

  function growthCompare({options,fast}) {
    const t=trace(picture([['Choices',...options]]),'Start with the choices shown.');
    const ordered=options.slice().sort((a,b)=>growthOrder.findIndex(x=>bound(x)===a)-growthOrder.findIndex(x=>bound(x)===b));
    t.add(picture([['Slowest growth to fastest growth',...ordered]]),'Less growth means less work for large inputs.');
    return t.finish(fast?ordered[0]:ordered.at(-1));
  }

  function sortFixed({kind,left,right,input,limit,passes=1}) {
    if(kind==='merge'||kind==='mergeRemaining'){
      const {t,output,li,ri}=mergeRuns(left,right,limit);
      const words={0:'Zero',1:'One',2:'Two',3:'Three',4:'Four'};
      return t.finish(kind==='merge'?output.join(', '):
        `${words[left.length-li]} on the left, ${words[right.length-ri].toLowerCase()} on the right`);
    }
    const frames=kind==='bubble'?mkBubbleFrom(input,passes,false):mkInsertionFrom(input,passes);
    const result=kind==='bubble'?bubPasses(input,passes):insPasses(input,passes);
    const t=trace(arrViz(input),'Start with the array shown.');
    t.steps.push(...frames.slice(1));
    return t.finish(arrStr(result),arrViz(result));
  }

  function heapFixed({heap,insertKey,action,index,value}) {
    const t=trace(arrViz(heap),'Start with the heap in array order.');
    if(action==='lastParent'){
      const last=Math.floor((heap.length-2)/2);
      t.add(arrViz(heap,{lab:{[last]:'parent'}}),'The last parent is the parent of the last occupied index.');
      return t.finish(last);
    }
    if(action==='decrease'){
      const arr=heap.slice();
      arr[index]=value;
      t.add(arrViz(arr,{lab:{[index]:'decreased'}}),'Replace the key at the index given.');
      while(index>0){
        const parent=Math.floor((index-1)/2);
        if(arr[parent]<=arr[index])break;
        [arr[index],arr[parent]]=[arr[parent],arr[index]];
        index=parent;
        t.add(arrViz(arr,{lab:{[index]:'moved up'}}),'Swap upward while the parent is larger.');
      }
      return t.finish(arrStr(arr));
    }
    if(action==='smallerChild'){
      const [parent,...children]=heap;
      const child=Math.min(...children);
      t.add(arrViz(heap,{lab:{[heap.indexOf(child)]:'smaller child'}}),'Compare the parent with the smaller child first.');
      return t.finish(`Swap ${parent} with ${child}`);
    }
    const remove=insertKey===undefined, sign=action==='max'?-1:1;
    const {frames,heap:out}=StudyWalk.heapFrom((remove?heap:[...heap,insertKey]).map(x=>x*sign),remove);
    for(const {heap:state,index:position,note} of frames.slice(remove?1:heap.length+1)){
      const visual=arrViz(state.map(x=>x*sign),{lab:position===undefined?{}:{[position]:'changed'}});
      t.add(visual,sign===1?note:'In a max-heap, move the largest child up when it exceeds its parent.');
    }
    return t.finish(arrStr(out.map(x=>x*sign)));
  }

  function btreeFixed({kind,keys=[],target,order,parents=[],format}) {
    const t=trace(picture([['Parent',...display(parents)],['Node',...display(keys)],['Given',target??order??'split']]),
      'Start with the keys and limits in the question.');
    if(kind==='capacity'){
      t.add(picture([['Maximum children',order],['Keys',order-1]]),'A key separates two adjacent child ranges.');
      return t.finish(order-1);
    }
    if(kind==='range'){
      const i=keys.filter(key=>key<target).length;
      t.add(picture([['Keys',...keys],['Target',target],['Chosen child',i]]),'Follow the child whose two separators surround the target.');
      return t.finish(format==='interval'?`Between ${keys[i-1]} and ${keys[i]}`:'Child '+i);
    }
    const sorted=[...keys,...(target===undefined?[]:[target])].sort((a,b)=>a-b);
    const middle=Math.floor((sorted.length-1)/2), promoted=sorted[middle];
    t.add(picture([['Sorted keys',...sorted],['Median',promoted]]),'Promote the middle key when the node overflows.');
    return t.finish(parents.length?arrStr([...parents,promoted].sort((a,b)=>a-b)):promoted);
  }

  function huffmanFixed({kind,weights,table,word,style}) {
    if(kind==='decode'){
      const t=trace(picture([['Bits',word],['Output','empty']]),'Start at the first bit with an empty output.');
      let pending='',out='';
      for(let i=0;i<word.length;i++){
        pending+=word[i];
        const letter=Object.keys(table).find(key=>table[key]===pending);
        if(letter)out+=letter;
        t.add(picture([['Prefix',pending],['Unread',word.slice(i+1)||'empty'],['Output',out||'empty']]),
          letter?`Output ${letter} when its complete code matches.`:'Read another bit while the prefix is incomplete.');
        if(letter)pending='';
      }
      return t.finish(style==='sentence'?'It decodes to '+out:out);
    }
    if(kind==='length'){
      const parts=[...word].map(letter=>[letter,table[letter].length]);
      const t=trace(picture([['Word',word],['Total','pending']]),'Start before encoding the first symbol.');
      let total=0;
      for(const [letter,n] of parts){
        total+=n;
        t.add(picture([['Symbol',letter],['Bits',n],['Total',total]]),'Add the length of this symbol’s code.');
      }
      return t.finish(total);
    }
    if(kind==='weighted'){
      const t=trace(picture([['Frequency',...weights.map(([n])=>n)],['Code length',...weights.map(([,n])=>n)]]),
        'Start with each frequency and code length.');
      let total=0;
      for(const [count,length] of weights){
        total+=count*length;
        t.add(picture([['Frequency',count],['Code length',length],['Running total',total]]),
          'Multiply frequency by code length, then add the contribution.');
      }
      return t.finish(total);
    }
    const nodes=weights.slice().sort((a,b)=>a-b);
    const t=trace(picture([['Weights',...nodes]]),'Start with the remaining node weights.');
    let cost=0;
    while(nodes.length>1){
      const [a,b]=nodes.splice(0,2), total=a+b;
      nodes.push(total);
      nodes.sort((l,r)=>l-r);
      t.add(picture([['Merge',a,b],['New node',total],['Remaining',...nodes]]),'Merge the two lightest nodes and return their parent to the pool.');
      if(kind==='pair')return t.finish(`${a} and ${b}`);
      if(kind==='weights')return t.finish(nodes.join(' and '));
      if(kind==='first')return t.finish(total);
      cost+=total;
    }
    return t.finish(cost);
  }

  function hashRule({kind,input,answer}) {
    const t=trace(picture([['Given',...input]]),'Start with the conditions in the question.');
    const rules={
      linear:[['Next','h + 1'],['Wrap','% size']],
      tombstone:[['Deleted','keep probing'],['Never used','stop']],
      chaining:[['Before','10 → 17 → 24 → NULL'],['After','10 → 24 → NULL']],
      empty:[['DEL','continue'],['Different live key','continue'],['Never used','stop']],
      zero:[['Offset for i = 0',0],['Offset for i = 1',0],['Offset for i = 2',0]],
      collision:[['Key 1 home',(1*3)%10],['Key 11 home',(11*3)%10]],
      perfect:[['Keys',1,4,6],['key % 10',1,4,6]],
      probes:[['Checks',1,2,3,4,5],['Last check','place the key']]
    };
    const notes={
      linear:'Linear probing tries the next slot, then wraps at the end.',
      tombstone:'A deletion marker preserves the search path.',
      chaining:'Reconnect the previous key directly to the successor.',
      empty:'A never-used slot ends this unsuccessful search.',
      zero:'Every offset stays zero when the stride is zero.',
      collision:'Equal remainders put both keys at the same home.',
      perfect:'A perfect hash gives these keys separate slots.',
      probes:'Count the successful final check as well as the four collisions.'
    };
    t.add(picture(rules[kind]),notes[kind]);
    return t.finish(answer);
  }

  function structureProgram({stack=[],queue=[],ops,format}) {
    stack=stack.slice();
    queue=queue.slice();
    const output=[];
    const view=()=>picture([['Stack (top at right)',...display(stack)],['Queue (front at left)',...display(queue)],['Output',...display(output)]]);
    const t=trace(view(),'Start with the given stack and queue.');
    for(const [op,value] of ops){
      let note;
      switch(op){
        case 'push':stack.push(value);note=`Push ${value} onto the top.`;break;
        case 'enqueue':queue.push(value);note=`Enqueue ${value} at the back.`;break;
        case 'pop': {
          const n=stack.pop();
          if(value)output.push(n);
          note=`Pop ${n}, the most recently added item still on the stack.`;
          break;
        }
        case 'dequeue': {
          const n=queue.shift();
          if(value)output.push(n);
          note=`Remove ${n}, the oldest item still in the queue.`;
          break;
        }
        case 'peek':output.push(stack.at(-1));note='Read the top without removing it.';break;
        case 'front':output.push(queue[0]);note='Read the front without removing it.';break;
        case 'stackToQueue':queue.push(stack.pop());note='Move the stack top to the queue’s back.';break;
        case 'queueToStack':stack.push(queue.shift());note='Move the queue front to the stack’s top.';break;
      }
      t.add(view(),note);
    }
    const answer=format==='stack'?stack.join(', '):format==='comma'?output.join(', '):output.join(' ');
    return t.finish(answer);
  }

  function fixedLoop({start,limit,stride,mode,output='count',tight,code}) {
    const view=values=>picture([[(tight?'Sample start':'Start'),start],[(tight?'Sample limit':'Limit'),limit],['Trips',...display(values)]]);
    const t=trace(code?codeViz(code.split('\n')):view([]),'Start by checking the loop condition and update.');
    const compare=mode==='halve'||mode==='subtract'?value=>value>limit:value=>value<limit;
    const advance=mode==='halve'?value=>Math.floor(value/2):mode==='double'?value=>2*value:
      mode==='subtract'?value=>value-stride:value=>value+stride;
    const visited=[];
    if(mode==='doOnce'){
      visited.push(start);
      t.add(view(visited),'A do-while body runs once before the first test.');
    }else if(mode==='triangle'){
      for(let i=0;i<limit;i++){
        visited.push(i);
        t.add(view(visited),`Outer trip ${i} runs the inner action ${i} times.`);
      }
    }else{
      const results=StudyWalk.loopFrom(start,compare,advance);
      for(const value of results.visited){
        visited.push(value);
        t.add(view(visited),mode==='halve'?'Integer division discards the fractional part.':
          mode==='double'?'Double the variable before the next test.':
          mode==='subtract'?'Subtract a fixed amount before testing again.':'Add the fixed stride before testing again.');
      }
      t.add(view(visited),`The condition fails when the variable reaches ${results.stop}.`);
    }
    const count=mode==='triangle'?visited.reduce((a,b)=>a+b,0):visited.length;
    if(tight)t.add(picture([['Work growth',tight]]),'Ignore constant setup and count how the repeated work grows.');
    return t.finish(tight?`Θ(${tight})`:output==='values'?visited.join(', '):count);
  }

  function primNext({edges,included,format}) {
    const tree=new Set(included);
    const t=trace(picture([['Already in tree',...included],['Edges',...edges.map(([a,b,w])=>`${a}–${b} (${w})`)]]),
      'Start with the vertices already in the tree.');
    const options=edges.filter(([a,b])=>tree.has(a)!==tree.has(b)).sort((a,b)=>a[2]-b[2]);
    t.add(picture([['Crossing edges',...options.map(([a,b,w])=>`${a}–${b} (${w})`)]]),
      'Compare only the edges with one endpoint inside the tree.');
    const [[u,v,w]]=options;
    return t.finish(format==='words'?`${u} to ${v} (${w})`:`${u}–${v}`);
  }

  function relax({from,to,fromDistance,toDistance,weight,format}) {
    const view=(distance)=>picture([['Vertex',from,to],['Distance',fromDistance,distance],['Edge cost',weight]]);
    const t=trace(view(toDistance),'Start with the known distances and this edge’s weight.');
    const candidate=fromDistance+weight,better=candidate<toDistance;
    t.add(picture([['Current',toDistance],['Candidate',candidate]]),'Add the incoming distance and edge cost, then compare.');
    return t.finish(format==='predecessor'?`Distance ${candidate}, predecessor ${from}`:
      better?candidate:'Neither V’s distance nor its predecessor',view(Math.min(candidate,toDistance)));
  }

  const families = {hashHome, hashPositions, hashTable, hashChain, hashLoad, hashParameters,
    treeFacts, treeFormula, bstRootSuccessor, expressionOrder, postfixValue, tagMatch, stackPermutation, queueIndex,
    balanceFrom, avlCase, avlSequence, btreeSplit, skipSearch, graphTrace, recursion, setTrace, pointerTrace, loopGrowth, simplifyGrowth, logarithm, growthCompare, sortFixed, heapFixed, btreeFixed, huffmanFixed, hashRule, structureProgram, fixedLoop, primNext, relax};
  function compute(family, data) { return families[family](data); }
  const fixedQuestions=new Map();
  const fixedKey=(prompt,answer,code)=>JSON.stringify([stripH(prompt),stripH(answer),String(code||'').trim()]);
  function registerFixed(prompt,answer,code,spec) { fixedQuestions.set(fixedKey(prompt,answer,code),spec); }
  function attachFixed(question,code) {
    const spec=fixedQuestions.get(fixedKey(question.prompt,question.answer,code));
    return spec ? attach(question,...spec) : question;
  }
  window.CS315Walk = {picture, trace, attach, compute, drawing, registerFixed, attachFixed};
}
installCs315Walkthroughs();
