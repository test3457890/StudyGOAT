/* Question-specific CS 315 walkthroughs. All diagrams are derived from the exercise inputs. */
function installCs315Walkthroughs() {
  const picture = rows => '<table class="ht" aria-label="Trace state"><tbody>' +
    rows.map(([label, ...values]) => '<tr><th scope="row">' + esc(label) + '</th>' +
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

  function mergeRuns(left,right) {
    const output=[];
    const view=(i,j)=>picture([['Left',...display(left.slice(i))],['Right',...display(right.slice(j))],['Output',...display(output)]]);
    const t=trace(view(0,0),'Start with two sorted runs and an empty output.');
    let i=0,j=0;
    while(i<left.length||j<right.length){
      const takeLeft=j>=right.length||(i<left.length&&left[i]<=right[j]);
      const value=takeLeft?left[i++]:right[j++];
      output.push(value);
      t.add(view(i,j),`Take ${value} from the ${takeLeft?'left':'right'} run, choosing the left on ties.`);
    }
    return {t,output};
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
  }

  const families = {hashHome, hashPositions, hashTable, hashChain, hashLoad, hashParameters};
  function compute(family, data) { return families[family](data); }
  window.CS315Walk = {picture, trace, attach, compute, drawing};
}
installCs315Walkthroughs();
