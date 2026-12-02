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

    const tour = page.getByRole('complementary', { name: 'StudyGOAT tour' });
    const openTour = () => page.getByRole('button', { name: 'Take a tour' }).click();
    await openTour();
    await tour.getByRole('heading', { name: 'Choose what to study' }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Choose what to study');
    assert.equal(await page.getByRole('heading', { name: 'What are you studying?' }).count(), 0);
    await page.getByRole('button', { name: /^Classes 3 classes/ }).press('Enter');
    await tour.getByRole('heading', { name: 'Find your course' }).waitFor();
    await page.locator('#courseSearch').fill('CPSC 222');
    await page.getByRole('button', { name: /^Open CPSC 222/ }).click();
    await tour.getByRole('heading', { name: 'Find the lessons' }).waitFor();
    await page.locator('#nav [data-tour="learn"]').press('Space');
    await tour.getByRole('heading', { name: 'Open your first lesson' }).waitFor();
    await page.locator('.path button').first().press('Enter');
    await tour.getByRole('heading', { name: 'Your first lesson is ready' }).waitFor();
    const lesson = await page.evaluate(() => ({ id: LS.id, index: LS.li }));
    await tour.getByRole('button', { name: 'Start studying' }).click();
    assert.equal(await page.evaluate(() => window.studyTour.step), -1);
    assert.deepEqual(await page.evaluate(() => ({ id: LS.id, index: LS.li })), lesson);
    assert.equal(await page.locator('#lc').isVisible(), true);
    assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('#view .notes h2')), true);

    await page.getByRole('button', { name: 'Go to main menu' }).click();
    await openTour();
    await page.getByRole('button', { name: /^Certifications 5 study programs/ }).click();
    await tour.getByRole('heading', { name: 'Find your course' }).waitFor();
    await page.getByRole('button', { name: 'Back to categories' }).click();
    await tour.getByRole('heading', { name: 'Choose what to study' }).waitFor();
    await page.getByRole('button', { name: /^Certifications 5 study programs/ }).click();
    await page.getByRole('button', { name: /^Open FAA Part 107/ }).click();
    await tour.getByRole('heading', { name: 'Find the lessons' }).waitFor();
    assert.equal(await page.evaluate(() => CC), 'faa107');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => window.studyTour.step), -1);
    assert.equal(await page.locator('.tour-target').count(), 0);
    await page.getByRole('button', { name: 'Go to main menu' }).click();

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
    await mobile.getByRole('button', { name: /^Driving Tests All 50 states/ }).click();
    const mobileTour = mobile.getByRole('complementary', { name: 'StudyGOAT tour' });
    await mobileTour.getByRole('heading', { name: 'Find your driving course' }).waitFor();
    await mobile.getByRole('searchbox', { name: 'Search states' }).fill('WA');
    await mobile.getByRole('button', { name: 'Open Washington driving prep' }).click();
    await mobileTour.getByRole('heading', { name: 'Find the lessons' }).waitFor();
    await mobile.locator('#nav [data-tour="learn"]').click();
    await mobileTour.getByRole('heading', { name: 'Open your first lesson' }).waitFor();
    await mobile.locator('.path button').first().click();
    await mobileTour.getByRole('heading', { name: 'Your first lesson is ready' }).waitFor();
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, 'Mobile tour does not overflow');
    await mobile.close();
    assert.deepEqual(errors, []);
    console.log('PASS: guided tour, grouped navigation, builder categories and feedback email draft');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
