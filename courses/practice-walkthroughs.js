/* Shared lesson and practice step presentation. Practice traces are ephemeral. */
function installPracticeWalkthroughs() {
  const traces = new WeakMap();

  function frame({index, total, viz, text, header = '', extra = '', controls = '', end = ''}) {
    return `<div class="row step-header"><span class="hint">Step ${index + 1} of ${total}</span>${header}</div>
      <div class="prog"><span style="width:${100 * (index + 1) / total}%"></span></div>
      <div class="step-visual">${viz ? '<div class="viz">' + viz + '</div>' : ''}</div>
      ${extra}${text === null ? '' : '<div class="stepbox">' + text + '</div>'}
      <div class="row step-controls">${controls}</div>${end}`;
  }

  function renderStepper(container, steps, {onDone, onClose, onStep, startIndex = 0, focusOnShow = true, label = 'Question walkthrough', stepHeadings = false} = {}) {
    let index = startIndex;
    container.classList.add('practice-walkthrough');
    container.setAttribute('role', 'region');
    container.setAttribute('aria-label', label);

    function draw(focus) {
      const last = index === steps.length - 1;
      const {viz, text} = steps[index];
      const title = stepHeadings ? steps[index].title : '';
      container.innerHTML = frame({
        index, total: steps.length, viz, text,
        header: title ? '<h3 class="step-title" tabindex="-1">' + esc(title) + '</h3>' : '',
        controls: '<button type="button" data-step="back">Back</button>' +
          '<button type="button" class="primary" data-step="next">Next</button>' +
          (last && onDone ? '<button type="button" data-step="retry">Try it yourself</button>' : '') +
          (onClose ? '<button type="button" data-step="close">Close walkthrough</button>' : '')
      });
      const back = container.querySelector('[data-step="back"]');
      const next = container.querySelector('[data-step="next"]');
      const retry = container.querySelector('[data-step="retry"]');
      const close = container.querySelector('[data-step="close"]');
      back.disabled = index === 0;
      next.disabled = last;
      back.onclick = () => move(-1);
      next.onclick = () => move(1);
      if (retry) retry.onclick = onDone;
      if (close) close.onclick = onClose;
      const box = container.querySelector('.stepbox');
      box?.setAttribute('aria-live', 'polite');
      if (box) window.studyUpgrades?.addReadAloud?.(container, () => [title, box.textContent].filter(Boolean).join('. '), 'Read this step', {groupLabel:'Walkthrough step playback'});
      if (focus) {
        const heading = container.querySelector('.step-title');
        (heading || (focus === 'back' && !back.disabled ? back : !next.disabled ? next : retry || back)).focus();
      }
    }

    function move(delta) {
      const target = index + delta;
      if (target < 0 || target >= steps.length) return;
      window.studyUpgrades?.stop();
      index = target;
      onStep?.(index);
      draw(delta < 0 ? 'back' : 'next');
    }

    container.onkeydown = event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        move(event.key === 'ArrowRight' ? 1 : -1);
      }
    };
    draw(focusOnShow ? 'next' : null);
  }

  function offer(parent, make, onDone, {actionRow = parent} = {}) {
    if (!parent) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.textContent = 'Walk me through it';
    trigger.className = 'walk-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    const panel = document.createElement('section');
    panel.hidden = true;
    const close = () => {
      window.studyUpgrades?.stop();
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus();
    };
    trigger.onclick = () => {
      if (!panel.hidden) return close();
      const steps = make();
      if (!steps?.length) return;
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      renderStepper(panel, steps, {onDone, onClose: close});
    };
    actionRow.append(trigger);
    parent.append(panel);
  }

  function attach(question, make, retry) {
    traces.set(question, {make, retry});
    return question;
  }

  function capture(question) {
    const trace = traces.get(question);
    return trace?.make(question);
  }

  function restore(question, steps) {
    if (question && Array.isArray(steps) && steps.length && !traces.has(question)) attach(question, () => steps);
  }

  function explanation({prompt, viz, answer, why, instructions = []}) {
    const start = prompt ? esc(stripH(prompt)) : 'Start with the information in the question.';
    const middle = instructions.length ? instructions.map(text => step('', esc(text))) :
      why ? [step('', typeof studyExplanationHTML==='function'?studyExplanationHTML(why):safeH(why))] : [];
    return [step(viz || '', start), ...middle, step('', 'Answer: ' + esc(stripH(answer)))];
  }

  function offerQuestion(parent, question, next) {
    const trace = traces.get(question);
    if (!trace) {
      offerExplanation(parent, question.why);
      return;
    }
    const retry = trace.retry && question.topic ? () => practice(question.topic, trace.retry) : next;
    offer(parent, () => trace.make(question), retry);
  }

  function offerExplanation(parent, why) {
    if (!parent || !why || parent.textContent.includes(stripH(why))) return;
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Review explanation';
    const explanation = document.createElement('p');
    explanation.innerHTML = studyExplanationHTML(why);
    details.append(summary, explanation);
    parent.append(details);
  }

  function readExplanation(parent, answer, why) {
    if (!parent) return;
    window.studyUpgrades?.addReadAloud(parent,
      () => [stripH(answer), why && stripH(why)].filter(Boolean).join('. '),
      'Read explanation', {groupLabel:'Explanation playback'});
  }

  function hashProbeFrom(table, key, method, action, options = {}) {
    const {s, h, h2, R} = probeSeq(key, table.length, method, options);
    const inspected = [];
    const frames = [{table: table.slice(), note: 'Start with the table in the question.'}];
    const input = key * (options.homeFactor ?? 1);
    const packed = input - h;
    frames.push({table: table.slice(), slot: h, label: 'home',
      note: `Pack ${input} cookies in bags of ${table.length}. After packing ${packed}, ${h} are left: the home slot.`});
    let marker = -1;
    let found = -1;
    for (const [i, slot] of s.entries()) {
      const value = table[slot];
      inspected.push(slot);
      const label = i ? `probe ${i}` : 'home';
      const note = value === null ? `Slot ${slot} is empty, so the probe stops.` :
        value === 'DEL' ? `Slot ${slot} has a deletion marker, so keep probing.` :
        value === key ? `Slot ${slot} contains ${key}.` : `Slot ${slot} holds ${value}, so keep probing.`;
      frames.push({table: table.slice(), slot, label, note});
      if (value === 'DEL' && marker < 0) marker = slot;
      if (value === key) { found = slot; break; }
      if (value === null) {
        if (action === 'insert') found = marker < 0 ? slot : marker;
        break;
      }
      if (i === 0 && method === 'double') {
        const formula = options.stepFactor === undefined ? `${R} − (${key} % ${R})` :
          `(${key} × ${options.stepFactor}) % ${table.length}`;
        frames.push({table: table.slice(), slot, label,
          note: `The collision triggers H2: ${formula} = ${h2}. Move ${h2} slots per retry.`});
      }
    }
    const result = table.slice();
    if (action === 'insert') {
      if (found < 0) found = marker;
      if (found >= 0) result[found] = key;
    }
    return {frames, result, found, inspected};
  }

  function hashPicture(table, slot, label) {
    return htViz(table, slot === undefined ? {} : {[slot]: 'taken'}) +
      (label ? `<div class="hint">Slot ${slot} (${label})</div>` : '');
  }

  function hashSteps(trace) {
    return trace.frames.map(({table, slot, label, note}) => step(hashPicture(table, slot, label), esc(note)));
  }

  function hashSequenceFrom(keys, size, method, options, remove, target) {
    let table = Array(size).fill(null);
    const steps = [];
    for (const key of keys) {
      if (method === 'chaining') {
        const slot = (key * options.homeFactor) % size;
        if (!steps.length) steps.push(step(hashPicture(table), 'Start with empty buckets.'));
        steps.push(step(hashPicture(table, slot, 'home'), `The remainder for key ${key} selects bucket ${slot}.`));
        table[slot] = table[slot] === null ? String(key) : table[slot] + ' → ' + key;
        steps.push(step(hashPicture(table, slot, 'append'), `Append ${key} to the list at bucket ${slot}.`));
      } else {
        const trace = hashProbeFrom(table, key, method, 'insert', options);
        steps.push(...hashSteps(trace));
        table = trace.result;
        if (trace.found >= 0) steps.push(step(hashPicture(table, trace.found, 'insert'), `Write ${key} in slot ${trace.found}.`));
      }
    }
    let search;
    if (remove !== undefined) {
      const slot = table.indexOf(remove);
      table[slot] = 'DEL';
      steps.push(step(hashPicture(table, slot, 'deleted'), `Mark slot ${slot} DEL so a search keeps going.`));
      search = hashProbeFrom(table, target, method, 'search', options);
      steps.push(...hashSteps(search));
    }
    return {steps, table, search};
  }

  function stackFrom(operations) {
    const stack = [], output = [], frames = [{stack: [], output: [], note: 'Start with an empty stack.'}];
    for (const operation of operations) {
      let note;
      if (operation === 'pop') {
        const value = stack.pop();
        output.push(value);
        note = `Pop ${value}, the item on top, and append it to the output.`;
      } else {
        const value = Number(operation.slice(5));
        stack.push(value);
        note = `Push ${value} onto the top.`;
      }
      frames.push({stack: stack.slice(), output: output.slice(), note});
    }
    return {frames, stack, output};
  }

  function traversalFrom(root, order) {
    const visited = [];
    function visit(node) {
      if (!node) return;
      if (order === 'pre') visited.push(node);
      visit(node.l);
      if (order === 'in') visited.push(node);
      visit(node.r);
      if (order === 'post') visited.push(node);
    }
    if (order === 'level' && root) {
      const queue = [root];
      for (const node of queue) {
        visited.push(node);
        if (node.l) queue.push(node.l);
        if (node.r) queue.push(node.r);
      }
    } else visit(root);
    return visited;
  }

  function heapFrom(values, remove = false) {
    const heap = remove ? values.slice() : [];
    const frames = [{heap: heap.slice(), note: remove ? 'Start with the given min-heap.' : 'Start with an empty min-heap.'}];
    const snapshot = (note, index) => frames.push({heap: heap.slice(), note, index});
    const swap = (from, to) => {
      const note = `Swap ${heap[from]} with ${heap[to]} so the smaller value is above.`;
      [heap[from], heap[to]] = [heap[to], heap[from]];
      snapshot(note, to);
    };
    if (remove) {
      if (!heap.length) return {frames, heap};
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        snapshot(`Move the last value, ${last}, into the root.`, 0);
        for (let index = 0; ;) {
          const left = index * 2 + 1, right = left + 1;
          if (left >= heap.length) break;
          const child = right < heap.length && heap[right] < heap[left] ? right : left;
          if (heap[index] <= heap[child]) break;
          swap(child, index);
          index = child;
        }
      }
    } else {
      for (const value of values) {
        let index = heap.push(value) - 1;
        snapshot(`Add ${value} at the end of the heap.`, index);
        while (index > 0) {
          const parent = Math.floor((index - 1) / 2);
          if (heap[parent] <= heap[index]) break;
          swap(index, parent);
          index = parent;
        }
      }
    }
    return {frames, heap};
  }

  function bstSuccessorFrom(node) {
    const path = [node.r];
    while (path.at(-1).l) path.push(path.at(-1).l);
    return path;
  }

  function loopFrom(start, continues, advance) {
    const visited = [];
    let value = start;
    while (continues(value)) {
      visited.push(value);
      value = advance(value);
    }
    return {visited, stop: value};
  }

  window.StudyWalk = {frame, renderStepper, offer, attach, capture, restore, explanation, offerQuestion, offerExplanation, readExplanation, hashProbeFrom, hashSteps, hashSequenceFrom,
    hashPicture, stackFrom, traversalFrom, heapFrom, bstSuccessorFrom, loopFrom};
}
installPracticeWalkthroughs();
