const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const currentPoolDate = new Date('2026-12-15T19:00:00Z');

async function openTechnician(page) {
  await page.locator('#courseCategories button').filter({hasText: 'Certifications'}).click();
  await page.locator('#categoryCourses [data-library-course="technician"]').click();
}

async function checkNewPictureGuides(page) {
  const topics = {
    T2: 'Simplex and repeaters',
    T3: 'Multipath can strengthen or weaken a signal',
    T4: 'Station power and voltage drop',
    T6: 'Resistors, capacitors, and inductors',
    T7: 'Radio blocks and what they do',
    T8: 'Compare channel widths',
    T9: 'A beam concentrates the signal',
    T0: 'Electrical and battery hazards'
  };
  const block = page.locator('#radio-guide-walkthrough');
  const cramTopic = page.getByLabel('Choose a topic', {exact: true});
  const stepPicker = page.getByLabel('Jump to a step', {exact: true});
  await page.getByRole('button', {name: 'Back to Technician topics'}).click();
  await page.getByRole('button', {name: 'Ham Cram', exact: true}).click();
  for (const [topic, firstStep] of Object.entries(topics)) {
    await cramTopic.selectOption(topic);
    await page.getByRole('button', {name: 'Open '+topic+' picture guide'}).click();
    assert(await block.getByRole('heading', {name: firstStep, exact: true}).isVisible());
    assert.match(await block.innerText(), /Say it back/);
    assert.match(await block.innerText(), /Copy these notes/);
    assert(await page.getByRole('link', {name: /on YouTube$/}).isVisible());
    if (topic === 'T6') {
      await stepPicker.selectOption('3');
      const image = block.locator('figure img');
      assert(await image.evaluate(img => img.complete && img.naturalWidth > 0));
      assert.match(await block.locator('figure figcaption').innerText(), /Figure T-1/);
    } else {
      await block.getByRole('button', {name: 'Next', exact: true}).click();
    }
    const savedStep = await stepPicker.inputValue();
    await page.getByRole('button', {name: 'Practice 6 NCVEC questions'}).click();

    const seen = new Set();
    const groups = new Set();
    for (let i = 1; i <= 6; i++) {
      const status = await page.locator('#poolQuestion .card > p').first().innerText();
      assert(status.startsWith('Question '+i+' of 6'));
      const id = status.match(/T[0-9][A-Z][0-9]{2}/)[0];
      assert(id.startsWith(topic), id+' belongs to '+topic);
      assert(!seen.has(id), 'Duplicate official question '+id);
      seen.add(id);
      groups.add(id.slice(0, 3));
      if (i === 1) {
        const q = await page.evaluate(id => window.STUDYGOAT_CATALOG.technicianPool.questions.find(q => q.id === id), id);
        assert.equal(await page.locator('#poolQuestion h3').innerText(), q.q);
        const choice = page.locator('#poolQuestion .choices button').nth(q.answer);
        assert.equal(await choice.innerText(), 'ABCD'[q.answer]+'. '+q.choices[q.answer]);
        await choice.click();
        assert.equal(await page.locator('#poolFeedback').innerText(), '');
      } else {
        await page.getByRole('button', {name: "I don't know"}).click();
      }
      await page.getByRole('button', {name: 'Check answer'}).click();
      await page.getByRole('button', {name: 'Next question'}).click();
    }
    const officialGroups = await page.evaluate(topic => window.STUDYGOAT_CATALOG.technicianPool.groups
      .filter(group => group.startsWith(topic)), topic);
    assert.deepEqual([...groups].sort(), officialGroups, 'Drill covers every group for '+topic);
    assert.match(await page.locator('#poolQuestion').innerText(), /1 correct out of 6/);
    assert(await page.getByRole('button', {name: 'Review missed questions from this topic'}).isEnabled());
    await page.getByRole('button', {name: 'Back to picture guide'}).click();
    assert.equal(await stepPicker.inputValue(), savedStep, 'Returning restores '+topic+' step');
    await page.getByRole('button', {name: 'Ham Cram topics', exact: true}).click();
    assert.equal(await cramTopic.inputValue(), topic);
  }
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {}),
    args: ['--no-sandbox']
  });
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'studygoat-technician-'));
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.setFixedTime(currentPoolDate);
    await page.goto(pathToFileURL(path.resolve('StudyGOAT.html')).href);
    await page.waitForFunction(() => !!window.studyUpgrades);
    await openTechnician(page);
    await page.getByRole('button', {name: 'Study all 409 NCVEC questions'}).click();
    await page.locator('#poolQuery').fill('T6C02');
    await page.getByRole('button', {name: 'Start pool study'}).click();
    await page.getByRole('button', {name: "I don't know"}).click();
    const earlierProgress = await page.evaluate(() => S.technicianPool.answers);
    assert.equal(earlierProgress.T6C02.correct, false);
    await page.getByRole('button', {name: 'Back to Technician lessons'}).click();

    await page.getByRole('button', {name: 'Ham Cram', exact: true}).click();
    const topicPicker = page.getByLabel('Choose a topic', {exact: true});
    const videoUrls = new Set();
    for (const topic of ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T0']) {
      await topicPicker.selectOption(topic);
      const url = await page.getByRole('link', {name: /on YouTube/}).getAttribute('href');
      assert.match(url, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/);
      videoUrls.add(url);
    }
    assert.equal(videoUrls.size, 10);
    await topicPicker.selectOption('T6');
    await page.getByText('Reveal answer', {exact: true}).click();
    assert(await page.getByText(/A capacitor stores energy/).isVisible());
    await page.getByRole('button', {name: 'Start T6 drill'}).click();
    const groups = new Set();
    const seen = [];
    for (let i = 0; i < 4; i++) {
      const question = await page.locator('#poolQuestion').innerText();
      const id = question.match(/T6[A-D][0-9]{2}/)[0];
      groups.add(id.slice(0, 3));
      seen.push(id);
      await page.getByRole('button', {name: "I don't know"}).click();
      await page.getByRole('button', {name: 'Check answer'}).click();
      await page.getByRole('button', {name: 'Next question'}).click();
    }
    assert.equal(groups.size, 4);
    assert(seen.includes('T6C02'));
    assert.match(await page.locator('#poolQuestion').innerText(), /0 correct out of 4/);
    await page.getByRole('button', {name: 'Back to Ham Cram'}).click();
    assert.equal(await topicPicker.inputValue(), 'T6');
    await page.getByRole('button', {name: 'Back to Technician topics'}).click();
    const postCramProgress = await page.evaluate(() => S.technicianPool.answers);
    const block = page.locator('#radio-guide-walkthrough');
    await page.getByRole('button', {name: 'T1 FCC rules picture guide'}).click();
    assert.match(await block.innerText(), /Step 1 of 8/);
    assert.match(await block.innerText(), /47 CFR Part 97/);
    assert(await block.getByRole('button', {name: 'Back', exact: true}).isDisabled());
    await block.getByRole('button', {name: 'Next', exact: true}).press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Band and frequency pairs');
    await page.keyboard.press('ArrowRight');
    assert.match(await block.innerText(), /Step 3 of 8/);
    await page.getByLabel('Jump to a step', {exact: true}).selectOption('6');
    assert.match(await block.innerText(), /At least every 10 minutes/);

    await page.reload();
    await openTechnician(page);
    await page.getByRole('button', {name: 'T1 FCC rules picture guide'}).click();
    assert.match(await block.innerText(), /Step 7 of 8/);
    await page.getByRole('button', {name: 'Practice 6 NCVEC questions'}).click();
    assert.match(await page.locator('#poolQuestion').innerText(), /Question 1 of 6 · T1/);
    assert(await page.getByRole('button', {name: 'Check answer'}).isDisabled());
    await page.keyboard.press('A');
    assert.equal(await page.locator('#poolQuestion .choices button').first().getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#poolFeedback').innerText(), '');
    assert(await page.getByRole('button', {name: 'Next question'}).isDisabled());
    assert.deepEqual(await page.evaluate(() => S.technicianPool.answers), postCramProgress);

    const id = (await page.locator('#poolQuestion .card > p').first().innerText()).match(/T1[A-F][0-9]{2}/)[0];
    const wrong = await page.evaluate(id => (window.STUDYGOAT_CATALOG.technicianPool.questions
      .find(question => question.id === id).answer + 1) % 4, id);
    await page.locator('#poolQuestion .choices button').nth(wrong).click();
    await page.getByRole('button', {name: 'Check answer'}).click();
    assert.match(await page.locator('#poolFeedback').innerText(), /Incorrect..*Published NCVEC answer/);
    const scored = await page.evaluate(id => S.technicianPool.answers[id], id);
    assert.equal(scored.correct, false);
    await page.getByRole('button', {name: 'Next question'}).click();
    await page.getByRole('button', {name: 'Previous question'}).click();
    assert.match(await page.locator('#poolFeedback').innerText(), /Incorrect/);
    assert.deepEqual(await page.evaluate(id => S.technicianPool.answers[id], id), scored);
    await page.getByRole('button', {name: 'Next question'}).click();
    for (let i = 0; i < 5; i++) {
      await page.getByRole('button', {name: "I don't know"}).click();
      await page.getByRole('button', {name: 'Check answer'}).click();
      await page.getByRole('button', {name: 'Next question'}).click();
    }
    assert.match(await page.locator('#poolQuestion').innerText(), /0 correct out of 6/);
    await page.getByRole('button', {name: 'Review missed questions from this topic'}).click();
    assert.equal(await page.locator('#poolQuery').inputValue(), 'T1');
    assert(await page.locator('#poolMissed').isChecked());
    assert.match(await page.locator('#poolMatch').innerText(), /^6 questions/);
    assert.equal(await page.locator('#poolExam').isEnabled(), true);
    assert.deepEqual(await page.evaluate(() => S.technicianPool.answers.T6C02), postCramProgress.T6C02);

    await page.getByRole('button', {name: 'Back to Technician lessons'}).click();
    await page.getByRole('button', {name: 'T5 Electrical principles picture guide'}).click();
    await page.getByLabel('Jump to a step', {exact: true}).selectOption('1');
    await page.getByText('Find Resistance (R)', {exact: true}).click();
    assert.match(await block.innerText(), /90 V ÷ 3 A = 30 Ω/);
    await checkNewPictureGuides(page);
    await page.clock.setFixedTime(new Date('2031-01-01T12:00:00Z'));
    await page.getByRole('button', {name: 'Back to Technician topics'}).click();
    await page.getByRole('button', {name: 'T5 Electrical principles picture guide'}).click();
    assert(await page.getByRole('button', {name: 'Practice 6 NCVEC questions'}).isDisabled());

    await page.getByRole('button', {name: 'Ham Cram topics', exact: true}).click();
    await page.getByLabel('Choose a topic', {exact: true}).selectOption('T0');
    assert(await page.getByRole('button', {name: 'Start T0 drill'}).isDisabled());
    await page.getByRole('button', {name: 'Open T0 picture guide'}).click();
    assert(await page.getByRole('button', {name: 'Practice 6 NCVEC questions'}).isDisabled());

    const exportPath = path.join(dir, 'StudyGOAT.html');
    await fs.writeFile(exportPath, await page.evaluate(() => getPristine()), 'utf8');
    const offline = await browser.newContext({offline: true, viewport: {width: 320, height: 844}});
    const exported = await offline.newPage();
    exported.on('pageerror', error => errors.push(error.message));
    await exported.clock.setFixedTime(currentPoolDate);
    await exported.goto(pathToFileURL(exportPath).href);
    await openTechnician(exported);
    await exported.getByRole('button', {name: 'Ham Cram', exact: true}).click();
    await exported.getByLabel('Choose a topic', {exact: true}).selectOption('T9');
    await exported.getByRole('button', {name: 'Start T9 drill'}).click();
    assert.match(await exported.locator('#poolQuestion').innerText(), /Question 1 of 2 · T9/);
    await exported.getByRole('button', {name: 'Back to Ham Cram'}).click();
    await exported.getByRole('button', {name: 'Open T9 picture guide'}).click();
    await exported.getByLabel('Jump to a step', {exact: true}).selectOption('1');
    assert(await exported.getByRole('img', {name: /dipole with two broadside arrows/}).isVisible());
    await exported.getByRole('button', {name: 'Practice 6 NCVEC questions'}).click();
    assert.match(await exported.locator('#poolQuestion').innerText(), /Question 1 of 6 · T9/);
    await exported.getByRole('button', {name: 'Back to picture guide'}).click();
    await exported.getByRole('button', {name: 'Ham Cram topics', exact: true}).click();
    await exported.getByLabel('Choose a topic', {exact: true}).selectOption('T6');
    await exported.getByRole('button', {name: 'Open T6 picture guide'}).click();
    await exported.getByLabel('Jump to a step', {exact: true}).selectOption('3');
    assert(await exported.locator('#radio-guide-walkthrough figure img').evaluate(img => img.complete && img.naturalWidth > 0));
    await exported.getByRole('button', {name: 'Back to Technician topics'}).click();
    await exported.getByRole('button', {name: 'Auto-Play Cram (409 Q&A)'}).click();
    assert.match(await exported.locator('#autocram-qid').innerText(), /^T\d[A-F]\d\d \(1 of 409\)$/);
    assert.equal(await exported.locator('#autocram-repeats').inputValue(), '2');
    await exported.locator('#autocram-section').selectOption('T5');
    assert.match(await exported.locator('#autocram-qid').innerText(), /T5A01 \(1 of 50\)/);
    await exported.locator('#autocram-hide').check();
    assert.match(await exported.locator('#autocram-answer-label').innerText(), /Answer hidden/);
    await exported.locator('#autocram-answer-box').click();
    assert.match(await exported.locator('#autocram-answer-label').innerText(), /Correct answer/);
    await exported.getByRole('button', {name: 'Flag for review'}).click();
    await exported.locator('#autocram-section').selectOption('FLAGGED');
    assert.match(await exported.locator('#autocram-qid').innerText(), /T5A01 \(1 of 1\)/);
    await exported.getByRole('button', {name: 'Back to Technician topics'}).click();
    await exported.getByRole('button', {name: 'T5 Electrical principles picture guide'}).click();
    assert.match(await exported.locator('#radio-guide-walkthrough').innerText(), /Step 1 of 7/);
    await exported.getByLabel('Jump to a step', {exact: true}).selectOption('2');
    await exported.getByText('Find Power (P)', {exact: true}).click();
    assert.match(await exported.locator('#radio-guide-walkthrough').innerText(), /138 W/);
    await exported.getByRole('button', {name: 'Practice 6 NCVEC questions'}).click();
    assert.match(await exported.locator('#poolQuestion').innerText(), /Question 1 of 6 · T5/);
    await exported.getByRole('button', {name: "I don't know"}).click();
    await exported.getByRole('button', {name: 'Check answer'}).click();
    assert(await exported.locator('.poolExplanation').isVisible());
    assert(await exported.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    assert.deepEqual(errors, []);
    console.log('Technician visual guides, official drills, missed review, saved steps, validity dates and offline export passed');
  } finally {
    await browser.close();
    await fs.rm(dir, {recursive: true, force: true});
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
