/* Local CS 315 practice. A saved question contains a version and inputs only. */
(function () {
  'use strict';

  const quizKey = 'studygoat.cs315.offline.quiz.v1';
  const editorKey = 'studygoat.cs315.offline.editor.v1';
  const generatorVersion = 1;
  const methods = ['linear', 'quadratic', 'double'];
  const number = value => Number.isInteger(value) && Math.abs(value) <= 999;
  const labels = {hash: 'Hash table insertion', quicksort: 'Quicksort partition'};

  function questionRecord(record) {
    if (record?.generatorVersion !== 1) throw new Error('This exercise needs a supported generator version.');
    const {template, inputs} = record;
    if (template === 'hash' && Array.isArray(inputs?.table) && [7, 11].includes(inputs.table.length) &&
        inputs.table.every(value => value === null || value === 'DEL' || number(value) && value >= 0) &&
        number(inputs.key) && inputs.key >= 0 && methods.includes(inputs.method)) {
      return {generatorVersion: 1, template, inputs: {table: [...inputs.table], key: inputs.key, method: inputs.method}};
    }
    if (template === 'quicksort' && Array.isArray(inputs?.values) && inputs.values.length >= 2 &&
        inputs.values.length <= 10 && inputs.values.every(number)) {
      return {generatorVersion: 1, template, inputs: {values: [...inputs.values]}};
    }
    throw new Error('Check the template inputs and their allowed ranges.');
  }

  // Preserve these conventions for version 1. Dispatch a new contract explicitly if they change.
  function buildQuestion(record) {
    const {template, inputs} = questionRecord(record);
    if (template === 'hash') {
      const {table, key, method} = inputs;
      const trace = StudyWalk.hashProbeFrom(table, key, method, 'insert');
      const rule = hashProbeRule(method, table.length);
      const prompt = 'H(key) = key % ' + table.length + '. ' + rule +
        '. Which slot contains ' + key + ' after insertion? Enter -1 if probing finds no slot.';
      const result = trace.found < 0 ? 'No slot is reachable for this key.' : 'The key is in slot ' + trace.found + '.';
      return {prompt, visual: StudyWalk.hashPicture(table), answer: trace.found,
        steps: [...StudyWalk.hashSteps(trace), step(StudyWalk.hashPicture(trace.result), result + ' Answer: ' + trace.found + '.')]};
    }
    const {values} = inputs;
    const result = partition(values, 0, values.length - 1);
    return {prompt: 'Partition using the last value as pivot. Values less than or equal to it go left. What is its final zero-based index?',
      visual: arrViz(values), answer: result.pi,
      steps: [...mkQuickFrom(values, true), step(arrViz(result.a, {sorted: [result.pi]}), 'Answer: ' + result.pi + '.')]};
  }

  function starter(template, method = 'linear', key = 17) {
    if (template === 'quicksort') return {generatorVersion, template, inputs: {values: [10, 7, 8, 9, 1, 5]}};
    const table = Array(7).fill(null);
    const [home, collision] = probeSeq(key, table.length, method).s;
    table[home] = key + table.length;
    table[collision] = 'DEL';
    return {generatorVersion, template, inputs: {table, key, method}};
  }

  function makeQuiz() {
    const records = [];
    for (const method of methods) {
      records.push(starter('hash', method, 1 + Math.floor(Math.random() * 90)),
        {generatorVersion, template: 'quicksort', inputs: {values: Array.from({length: 6}, () => Math.floor(Math.random() * 41) - 15)}});
    }
    return records;
  }

  function parseQuiz(data) {
    if (data?.schema !== 1 || !Array.isArray(data.entries) || ![1, 6].includes(data.entries.length) ||
        !Number.isInteger(data.index) || data.index < 0 || data.index > data.entries.length) {
      throw new Error('The saved quiz format is unavailable.');
    }
    const entries = data.entries.map((entry, index) => {
      const question = questionRecord(entry?.question);
      const {draft, attempt, walkthrough} = entry;
      if (typeof draft !== 'string' || draft.length > 12 ||
          (attempt !== null && attempt !== '?' && (typeof attempt !== 'string' || !/^-?\d{1,11}$/.test(attempt))) ||
          index < data.index && attempt === null ||
          (walkthrough !== null && (!Number.isInteger(walkthrough) || walkthrough < 0 || attempt === null))) {
        throw new Error('The saved quiz answers are unavailable.');
      }
      return {question, draft, attempt, walkthrough};
    });
    return {schema: 1, index: data.index, entries};
  }

  function load(key, parse) {
    try {
      const value = localStorage.getItem(key);
      return {data: value === null ? null : parse(JSON.parse(value)), unavailable: false};
    } catch (error) {
      return {data: null, unavailable: true};
    }
  }

  function add(parent, tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    parent.append(element);
    return element;
  }

  function action(parent, label, run) {
    const button = add(parent, 'button', label);
    button.type = 'button';
    button.onclick = run;
    return button;
  }

  function field(parent, label, tag = 'input') {
    const row = add(parent, 'label', label, 'offline-field');
    return add(row, tag);
  }

  function readInteger(text) {
    const value = text.trim();
    if (!/^-?\d{1,11}$/.test(value)) throw new Error('Enter a whole number.');
    return Number(value);
  }

  function grade(entry, question) {
    return entry.attempt !== null && entry.attempt !== '?' && Number(entry.attempt) === question.answer;
  }

  function open(root, shell, back) {
    const stored = load(quizKey, parseQuiz);
    const savedEditor = load(editorKey, questionRecord);
    let saved = stored.data;
    let edited = savedEditor.data;
    let canSave = true;
    let notice;

    function persist(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        canSave = false;
        if (notice) notice.textContent = 'Browser storage is unavailable. Changes here may be lost when you close the app.';
        return false;
      }
    }

    function page(title, returnLabel, goBack) {
      shell();
      const card = add(root, 'section', null, 'card cs315-offline');
      action(card, returnLabel, goBack);
      const heading = add(card, 'h2', title);
      heading.tabIndex = -1;
      heading.focus();
      notice = add(card, 'p', canSave ? '' : 'Browser storage is unavailable. Changes here may be lost when you close the app.', 'hint');
      notice.setAttribute('role', 'status');
      return card;
    }

    function start(records) {
      if ((stored.unavailable || saved && saved.index < saved.entries.length) &&
          !window.confirm('Replace the saved offline quiz?')) return;
      stored.unavailable = false;
      saved = {schema: 1, index: 0, entries: records.map(question => ({question, draft: '', attempt: null, walkthrough: null}))};
      persist(quizKey, saved);
      quiz();
    }

    function home() {
      const card = page('Offline CS 315 practice', 'Back to exam practice', back);
      add(card, 'p', 'Practice hash table probing and quicksort partitioning. Your quiz and editor save in this browser. Download and extract StudyGOAT to use this feature offline.');
      if (stored.unavailable && canSave) notice.textContent = 'This device has an unreadable or newer offline quiz. Starting a new quiz asks before replacing it.';
      const actions = add(card, 'div', null, 'row');
      if (saved) action(actions, saved.index < saved.entries.length ? 'Resume offline quiz' : 'Review offline score', quiz);
      action(actions, 'Start six questions', () => start(makeQuiz()));
      action(actions, 'Exercise editor', editor);
    }

    function quiz(focusWalkthrough = false) {
      if (saved.index === saved.entries.length) {
        const score = saved.entries.filter(entry => grade(entry, buildQuestion(entry.question))).length;
        const card = page('Offline quiz complete', 'Back to offline practice', home);
        add(card, 'p', 'Score: ' + score + ' / ' + saved.entries.length);
        return;
      }
      const entry = saved.entries[saved.index];
      const question = buildQuestion(entry.question);
      const answered = entry.attempt !== null;
      const card = page(labels[entry.question.template], 'Back to offline practice', home);
      add(card, 'p', 'Question ' + (saved.index + 1) + ' of ' + saved.entries.length, 'hint');
      add(card, 'p', question.prompt);
      add(card, 'div', null, 'viz').innerHTML = question.visual;

      const form = add(card, 'form');
      const input = field(form, 'Your answer');
      input.inputMode = 'numeric';
      input.maxLength = 12;
      input.value = entry.draft;
      input.disabled = answered;
      input.oninput = () => {
        entry.draft = input.value;
        persist(quizKey, saved);
      };
      const actions = add(form, 'div', null, 'row');
      const feedback = add(card, 'p');
      feedback.setAttribute('role', 'status');
      if (!answered) {
        add(actions, 'button', 'Check answer').type = 'submit';
        form.onsubmit = event => {
          event.preventDefault();
          try {
            readInteger(input.value);
          } catch (error) {
            feedback.textContent = error.message;
            return;
          }
          submit(input.value.trim(), false);
        };
        action(actions, "I don't know", () => submit('?', true));
        return;
      }
      form.onsubmit = event => event.preventDefault();
      feedback.textContent = (entry.attempt === '?' ? 'Skipped.' : grade(entry, question) ? 'Correct.' : 'Try the walkthrough.') +
        ' Answer: ' + question.answer + '.';
      const next = add(card, 'div', null, 'row');
      const launch = action(next, 'Walk me through it', () => {
        entry.walkthrough = 0;
        persist(quizKey, saved);
        showWalkthrough(true);
      });
      launch.setAttribute('aria-expanded', 'false');
      action(next, saved.index === saved.entries.length - 1 ? 'See score' : 'Next question', () => {
        saved.index++;
        persist(quizKey, saved);
        quiz();
      });
      const panel = add(card, 'section');
      panel.hidden = true;
      if (entry.walkthrough !== null) showWalkthrough(focusWalkthrough === true);

      function submit(attempt, explain) {
        entry.attempt = attempt;
        entry.walkthrough = explain ? 0 : null;
        persist(quizKey, saved);
        quiz(explain);
      }

      function showWalkthrough(focusOnShow) {
        panel.hidden = false;
        launch.disabled = true;
        launch.setAttribute('aria-expanded', 'true');
        StudyWalk.renderStepper(panel, question.steps, {
          startIndex: Math.min(entry.walkthrough, question.steps.length - 1),
          focusOnShow,
          onStep(index) {
            entry.walkthrough = index;
            persist(quizKey, saved);
          },
          onClose() {
            entry.walkthrough = null;
            persist(quizKey, saved);
            panel.hidden = true;
            launch.disabled = false;
            launch.setAttribute('aria-expanded', 'false');
            launch.focus();
          }
        });
      }
    }

    function editor() {
      const card = page('Offline exercise editor', 'Back to offline practice', home);
      add(card, 'p', 'Edit the inputs. StudyGOAT computes the answer and walkthrough. A JSON export contains only the exercise.');
      if (savedEditor.unavailable && !edited && canSave) notice.textContent = 'The saved exercise was unavailable. You can import a supported JSON exercise.';
      const select = field(card, 'Template', 'select');
      for (const template of Object.keys(labels)) add(select, 'option', labels[template]).value = template;
      const fields = add(card, 'div');
      const choices = add(card, 'div', null, 'row');
      const preview = add(card, 'section');
      const file = field(card, 'Import exercise JSON');
      file.type = 'file';
      file.accept = '.json,application/json';
      let readInputs;
      fill(edited || starter('hash'));
      select.onchange = () => fill(starter(select.value));

      function fill(record) {
        const {template, inputs} = record;
        select.value = template;
        fields.replaceChildren();
        preview.replaceChildren();
        if (template === 'hash') {
          const slots = field(fields, 'Slots in index order (7 or 11; use empty or DEL)');
          slots.value = inputs.table.map(value => value ?? 'empty').join(', ');
          slots.maxLength = 88;
          const key = field(fields, 'Key (0–999)');
          key.value = inputs.key;
          key.maxLength = 3;
          key.inputMode = 'numeric';
          const method = field(fields, 'Probing method', 'select');
          for (const name of methods) add(method, 'option', name).value = name;
          method.value = inputs.method;
          readInputs = () => ({table: slots.value.split(',').map(value => {
            const token = value.trim().toUpperCase();
            return token === 'EMPTY' ? null : token === 'DEL' ? 'DEL' : readInteger(token);
          }), key: readInteger(key.value), method: method.value});
        } else {
          const values = field(fields, 'Array (2–10 whole numbers between −999 and 999)');
          values.value = inputs.values.join(', ');
          values.maxLength = 68;
          readInputs = () => ({values: values.value.split(',').map(readInteger)});
        }
      }

      function fromForm(run) {
        try {
          run(questionRecord({generatorVersion, template: select.value, inputs: readInputs()}));
        } catch (error) {
          notice.textContent = error.message;
        }
      }

      action(choices, 'Save exercise locally', () => fromForm(record => {
        edited = record;
        if (persist(editorKey, record)) notice.textContent = 'Exercise saved in this browser.';
      }));
      action(choices, 'Preview walkthrough', () => fromForm(record => {
        const question = buildQuestion(record);
        notice.textContent = 'Preview for the current inputs.';
        StudyWalk.renderStepper(preview, question.steps);
      }));
      action(choices, 'Practice this exercise', () => fromForm(record => start([record])));
      action(choices, 'Export exercise JSON', () => fromForm(record => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], {type: 'application/json'}));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'studygoat-cs315-exercise.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }));
      file.onchange = async () => {
        const selected = file.files[0];
        if (!selected) return;
        try {
          if (selected.size > 16384) throw new Error('Choose an exercise JSON file smaller than 16 KB.');
          const record = questionRecord(JSON.parse(await selected.text()));
          if (!file.isConnected || file.files[0] !== selected) return;
          fill(record);
          notice.textContent = 'Exercise imported. Save locally to keep it on this device.';
        } catch (error) {
          if (file.isConnected && file.files[0] === selected) notice.textContent = 'Could not import the exercise. ' + error.message;
        } finally {
          if (file.files[0] === selected) file.value = '';
        }
      };
    }

    home();
  }

  window.CS315Offline = {open};
})();
