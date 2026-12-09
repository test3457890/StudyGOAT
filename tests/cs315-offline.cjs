const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const quizKey = 'studygoat.cs315.offline.quiz.v1';
const legacyKey = 'studygoat-quiz-v1:cs315';

function hashSlot({key, method, table}) {
  const size = table.length;
  const second = size === 7 ? 5 : 7;
  const home = key % size;
  let marker = -1;
  for (let i = 0; i < size; i++) {
    const hop = method === 'linear' ? i : method === 'quadratic' ? i * i : i * (second - key % second);
    const position = (home + hop) % size;
    if (table[position] === key) return position;
    if (table[position] === null) return marker === -1 ? position : marker;
    if (table[position] === 'DEL' && marker === -1) marker = position;
  }
  return marker;
}

(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'studygoat-offline-'));
  const url = pathToFileURL(path.resolve(__dirname, '../StudyGOAT.html')).href;
  const remote = [];
  let context;
  let page;
  const button = name => page.getByRole('button', {name, exact: true});
  const stored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), quizKey);
  const progress = () => page.locator('.cs315-offline .step-header').innerText();

  async function coldOpen() {
    if (context) await context.close();
    context = await chromium.launchPersistentContext(profile, {
      headless: true, offline: true, acceptDownloads: true, viewport: {width: 390, height: 844},
      ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {}), args: ['--no-sandbox']
    });
    await context.route(/^https?:/, route => {
      remote.push(route.request().url());
      return route.abort();
    });
    page = context.pages()[0];
    await page.goto(url);
    await page.waitForFunction(() => Boolean(window.cs315Lab));
  }

  async function openOffline() {
    await page.evaluate(() => enterCourse('cs315'));
    await page.getByRole('button', {name: /CPSC 315 exam practice/}).click();
    await button('Offline hash tables and quicksort').click();
  }

  async function importRecord(json) {
    await page.getByLabel('Import exercise JSON').setInputFiles({
      name: 'exercise.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(json))
    });
  }

  async function lastStep() {
    await button('Next').waitFor();
    for (let i = 0; i < 30 && await button('Next').isEnabled(); i++) await button('Next').click();
    assert(await button('Next').isDisabled(), 'Walkthrough finishes within the template input limits');
    return page.locator('.cs315-offline .stepbox').innerText();
  }

  try {
    await coldOpen();
    await page.evaluate(() => {
      enterCourse('cs315');
      startQuiz(['hash'], null);
      if (cur._typed) {
        document.getElementById('tin').value = cur.answer;
        answerTyped();
      } else {
        answer(cur.choices.indexOf(cur.answer));
      }
    });
    const legacy = await page.evaluate(key => localStorage.getItem(key), legacyKey);
    assert.equal(JSON.parse(legacy).res.length, 1);

    await openOffline();
    await button('Start six questions').click();
    const initial = await stored();
    assert.deepEqual(initial.entries.map(entry => entry.question.template), ['hash', 'quicksort', 'hash', 'quicksort', 'hash', 'quicksort']);
    for (const {question} of initial.entries) {
      assert.deepEqual(Object.keys(question).sort(), ['generatorVersion', 'inputs', 'template']);
      assert.equal(question.generatorVersion, 1);
    }
    await page.getByLabel('Your answer').fill('123');
    await button("I don't know").click();
    await button('Next').click();
    const originalFrame = await page.locator('.cs315-offline .stepbox').innerText();
    const originalVisual = await page.locator('.cs315-offline .step-visual').innerHTML();
    const saved = await stored();
    assert.equal(saved.entries[0].walkthrough, 1);
    assert.equal(saved.entries[0].attempt, '?');

    await coldOpen();
    await openOffline();
    await button('Resume offline quiz').click();
    assert.deepEqual(await stored(), saved);
    assert.match(await progress(), /Step 2 of/);
    assert.equal(await page.locator('.cs315-offline .stepbox').innerText(), originalFrame);
    assert.equal(await page.locator('.cs315-offline .step-visual').innerHTML(), originalVisual);
    assert.match(await lastStep(), new RegExp('Answer: ' + hashSlot(initial.entries[0].question.inputs) + '\\.'));
    await button('Back').click();
    assert(await button('Next').isEnabled());
    await button('Close walkthrough').click();
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Walk me through it');
    for (const width of [320, 390, 1366]) {
      await page.setViewportSize({width, height: 844});
      const data = await page.locator('.cs315-offline').evaluate(card => {
        const bounds = [...card.querySelectorAll('button')].filter(button => button.getClientRects().length)
          .map(button => button.getBoundingClientRect());
        return {fits: document.documentElement.scrollWidth <= innerWidth + 1,
          overlap: bounds.some((a, i) => bounds.slice(i + 1).some(b =>
            a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom))};
      });
      assert.deepEqual(data, {fits: true, overlap: false}, 'Offline feedback fits at ' + width + 'px');
    }

    await button('Next question').click();
    await page.getByLabel('Your answer').fill('2');
    await coldOpen();
    await openOffline();
    await button('Resume offline quiz').click();
    assert.equal(await page.getByLabel('Your answer').inputValue(), '2');
    for (const {question} of initial.entries.slice(1)) {
      const values = question.inputs.values;
      const correct = values ? values.slice(0, -1).filter(value => value <= values.at(-1)).length : hashSlot(question.inputs);
      await page.getByLabel('Your answer').fill(String(correct));
      await button('Check answer').click();
      await page.getByText('Correct. Answer: ' + correct + '.', {exact: true}).waitFor();
      await page.getByRole('button', {name: /^(Next question|See score)$/}).click();
    }
    await page.getByText('Score: 5 / 6', {exact: true}).waitFor();

    await button('Back to offline practice').click();
    await button('Exercise editor').click();
    const quicksort = {generatorVersion: 1, template: 'quicksort', inputs: {values: [10, 7, 8, 9, 1, 5]}};
    await importRecord(quicksort);
    await page.getByText(/Exercise imported/).waitFor();
    await button('Save exercise locally').click();
    const download = page.waitForEvent('download');
    await button('Export exercise JSON').click();
    assert.deepEqual(JSON.parse(fs.readFileSync(await (await download).path(), 'utf8')), quicksort);
    await importRecord({...quicksort, generatorVersion: 999});
    await page.getByText(/Could not import/).waitFor();
    assert.equal(await page.getByLabel(/^Array/).inputValue(), '10, 7, 8, 9, 1, 5');

    await coldOpen();
    await openOffline();
    await button('Exercise editor').click();
    assert.equal(await page.getByLabel(/^Array/).inputValue(), '10, 7, 8, 9, 1, 5');
    await button('Preview walkthrough').click();
    assert.equal(await lastStep(), 'Answer: 1.');
    assert.deepEqual(await page.locator('.step-visual .ar .v').allTextContents(), ['1', '5', '8', '9', '10', '7']);
    await button('Practice this exercise').click();
    await page.getByLabel('Your answer').fill('1');
    await button('Check answer').click();
    await button('Walk me through it').click();
    await button('Next').click();
    const quicksortFrame = await page.locator('.cs315-offline .stepbox').innerText();
    await coldOpen();
    await openOffline();
    await button('Resume offline quiz').click();
    assert.match(await progress(), /Step 2 of/);
    assert.equal(await page.locator('.cs315-offline .stepbox').innerText(), quicksortFrame);
    assert.equal(await lastStep(), 'Answer: 1.');
    await button('See score').click();
    await page.getByText('Score: 1 / 1', {exact: true}).waitFor();

    assert.equal(await page.evaluate(key => localStorage.getItem(key), legacyKey), legacy);
    await page.evaluate(() => startQuiz(['hash'], null));
    assert.match(await page.locator('#fb').innerText(), /Correct/);
    assert.deepEqual(remote, [], 'Offline flows issue no HTTP requests');
    console.log('PASS: cold offline resume, versioned inputs, exact walkthroughs, original quiz, editor import/export, grading and responsive controls.');
  } finally {
    if (context) await context.close();
    fs.rmSync(profile, {recursive: true, force: true});
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
