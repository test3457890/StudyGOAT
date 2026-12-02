const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, ...process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('file://' + path.resolve('StudyGOAT.html'));
    await page.waitForFunction(() => !!window.studyTour);
    assert.equal(await page.getByRole('button', { name: 'Take a tour' }).count(), 1);

    await page.getByRole('button', { name: 'Take a tour' }).click();
    for (const [step, selector] of [
      [0, '#courseCategories button:first-child'],
      [1, '#categoryCourses .course:first-child'],
      [2, '#nav [data-tour="learn"]'],
      [3, '#nav [data-tour="play"]'],
      [4, '#nav [data-tour="today"]'],
      [5, '#nav [data-tour="settings"]'],
      [6, '#settingsDialog [aria-label="Close settings"]'],
      [7, '.brand-home'],
    ]) {
      await page.waitForFunction(expected => window.studyTour.step === expected, step);
      await page.locator(selector + '.tour-target').waitFor();
      assert.equal(await page.locator(selector + '.tour-target').count(), 1, `Step ${step} highlights its target`);
      if(step===0)await page.screenshot({ path: '../studygoat-tour.png' });
      await page.locator(selector).click();
    }
    await page.waitForFunction(() => window.studyTour.step === -1);
    assert.equal(await page.locator('#courseCategories').count(), 1);

    await page.getByRole('button', { name: /Upload & build/ }).click();
    const groups = page.locator('.builder-group');
    assert.deepEqual(await groups.locator('summary').allInnerTexts(), ['Classes (3)', 'Certifications (5)', 'Driving prep (52)']);
    assert.equal(await groups.nth(0).getAttribute('open'), '');
    assert.equal(await groups.nth(1).getAttribute('open'), null);
    await page.screenshot({ path: '../studygoat-builder-grouped.png' });

    await page.evaluate(() => enterCourse('cs315'));
    assert.deepEqual(await page.locator('#nav .nav-group-label').allInnerTexts(), ['NAVIGATE', 'LEARN & CREATE', 'PRACTICE & REVIEW', 'PLAN & TOOLS']);
    assert.equal(await page.locator('#nav [role="group"][aria-label="Plan & tools"] [aria-label="Settings"]').count(), 1);
    await page.screenshot({ path: '../studygoat-nav-grouped.png' });
    await page.evaluate(() => window.studySuite.feedback());
    const mail = await page.evaluate(() => window.studySuite.feedbackMailto({ type: 'Bug', title: 'Example', detail: 'Details', course: 'cs315', at: '2026-11-28' }));
    assert(mail.startsWith('mailto:techtipsalwaysoutside@protonmail.com?'));
    assert(mail.includes('StudyGOAT%20Bug%3A%20Example'));
    await page.getByRole('textbox', { name: 'Feedback title' }).fill('Tour feedback test');
    await page.getByRole('textbox', { name: 'Feedback details' }).fill('This is a local browser test.');
    await page.getByRole('button', { name: 'Email feedback' }).click({ noWaitAfter: true });
    assert.equal(await page.evaluate(() => S.studyFeedback.at(-1).title), 'Tour feedback test');
    assert.equal(await page.getByRole('textbox', { name: 'Feedback email text' }).count(), 1);
    assert((await page.evaluate(() => getPristine())).includes('installNavigationTour'), 'Offline export includes the tour');
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await mobile.goto('file://' + path.resolve('StudyGOAT.html'));
    await mobile.waitForFunction(() => !!window.studyTour);
    await mobile.getByRole('button', { name: 'Take a tour' }).click();
    await mobile.locator('#courseCategories button:first-child.tour-target').click();
    await mobile.waitForFunction(() => window.studyTour.step === 1);
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, 'Mobile tour does not overflow');
    await mobile.close();
    assert.deepEqual(errors, []);
    console.log('PASS: guided tour, grouped navigation, builder categories and feedback email draft');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
