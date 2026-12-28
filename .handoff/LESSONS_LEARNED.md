# StudyGOAT lessons learned

## Flight-test regressions

An allowed font family in the dropdown is not proof the font is available offline. Bundle licensed font files and load them from the exported HTML in a network-disabled profile. Never re-escape source reference markup into visible tags: use the dedicated explanation boundary and reconstruct only known elements and HTTPS links. One course registry must be used for categories, search and organizer. Explicit AI policy must be checked before every actual request, including retry/recovery. Verify disabled cloud behavior with request counting rather than a UI label.

Record a reproducible state, the cause, the fix and the verification for changes future agents may revisit.

## Button spacing after quiz feedback

In CS 315 Exam practice, open **Mixed five questions** and choose **I don’t know**. **Walk me through it** and **Next question** touched after grading and after closing the walkthrough. The launcher and advance button had a zero-pixel gap. The hidden walkthrough panel still sat between them in the DOM and prevented the adjacent-button CSS from matching.

### What worked

- Put the launcher and advance button in the shared wrapping `.row` so `--control-gap` controls their spacing. Render the walkthrough panel immediately below the row. Check both actions before and after opening the panel and confirm that closing it restores focus to the launcher.
- Use the real entry point and check the rendered state after answering, opening, closing, and moving forward. The spacing test measures button rectangles and checks groups at 320, 390, 768, and 1366 pixels. It includes the affected CS 315 flow at the largest built-in text size.
- Treat a zero gap as a spacing failure even when the button rectangles do not intersect. Include visible disabled controls in the audit because learners still see them during feedback.

### What did not work

- Adjacent-sibling margins missed the buttons as soon as the walkthrough inserted a hidden element. Testing the unanswered question alone missed the feedback state.
- A raw rectangle sweep included descendants of closed disclosures. Excluding non-rendered disclosure content exposed the actual collision without hiding visible buttons.

### Regression checks

For control changes, run `node tests/spacing.cjs` and `npm run test:browser`. Add the actual state to the spacing audit when the bug depends on user interaction. Record browser and viewport coverage in the handoff. The Chromium audit covers its enumerated states. Menus or overlays outside those states and other browser engines require separate verification.

## Saved-state compatibility and review navigation

- Upgrade using an unfinished session from the previous release. Test snapshots created before review history, draft answers, walkthrough traces, or pending-question state existed. Verify the session resumes on the same item with the saved answers, score, and progress.
- Test malformed and partially saved `localStorage` records. Isolate the damaged session and preserve the learner’s other progress and backup data.
- Click the visible Previous button through the normal learner interface in a shared quiz and in course-specific flows. In the Technician pool, the handler worked but the button could not call it. Verify Previous is disabled on the first item, enabled once an earlier item exists, and preserves sensible focus and keyboard navigation.
- Go back from an unanswered typed question, an unanswered multiple-choice question, and an “I don’t know” result. On return, keep the same draft, prompt, choices, feedback, and explanation. Keep later unanswered items and answers hidden. Gate Next until the activity is answered, checked, or explicitly skipped.
- Verify that replay leaves XP, streaks, accuracy, answer attempts, missed-question history, recall scheduling, pool answers, and exam scores unchanged.
- Exercise the first, middle, and final items after leaving the activity, refreshing, reopening the app, and restoring a backup. When a backup excludes an in-progress session by design, verify that the app handles its absence safely and restores the data the backup includes.
- Apply the same replay checks across ordinary Practice, Mixed Quiz, Flashcards, Learn, Recall Sprint, Audio Recall, games, CS 315 labs, the Technician pool, and Build Exam.

## Timers, speech, and visual walkthroughs

- Review earlier items in Blitz, Lightning, and other timed activities that pause for review. Verify the clock holds its remaining value throughout review and resumes from that value on return. Check that exams reveal answers only at the point their rules allow.
- Test correct, incorrect, and “I don’t know” feedback with feedback sounds enabled and disabled. Verify read-aloud for revealed answers and explanations. Stop playback when leaving the item, closing a walkthrough, opening another question, or navigating away. Repeated clicks must avoid overlapping speech and duplicate review chimes.
- Test with no speech voices available and with speech synthesis unavailable. Text feedback and explanations must still work.
- Restore the visual walkthrough for the exact saved question. Verify it uses that question’s inputs and has no stale references to another question. When the trace is unavailable, show a text explanation that states the rule and connects it to the answer. Reproduce the reported question on desktop and at phone width.

## Release verification

- Group updates under one heading per calendar date in the app and GitHub changelog. Keep earlier entries under their original dates and check both views before publishing.
- Record the exact browser and version, viewport, study surface, saved-state condition, and expected result for each regression. Include the states exercised alongside aggregate test results so a future reviewer can reproduce them.
- Verify checks against the exact release candidate. If `main` advances, update the branch and rerun checks on the resulting commit. After merging, confirm GitHub Pages serves the merged version and repeat the original bug steps on the live site.

## Technician picture-guide drills

- Treat the selected option as a draft until Check answer. Test the visible choice, keyboard selection, the empty feedback area before checking, and the saved grade after checking. Replay an answered question and compare the saved record to verify that it was graded once.
- Use wrapping rows for the guide launchers and both sets of drill actions. Check the open formula, selected answer, revealed feedback and next question at 320, 390, 768 and 1366 pixels with the largest built-in text size.
- Open the standalone export with network access blocked. Its scripts are embedded by the export adapter, so a new source file must be included explicitly.
- For the expanded topic set, enter through the public Ham Cram picker and finish each fixed drill. Check that all six questions are distinct and the deck includes every official group in that subelement. At phone width, open the official schematic and its text description at enlarged text size.

## 2026-12-28 trust boundaries and test chains

- Put new markup used by built-in explanations through `cleanStudyHTML`. If `explanation-safety` reports a change, extend the allowlist instead of bypassing it.
- Every path that replaces `S` with outside data must call `normalizeProgress`. Preserve nested records: `S.bests` is stored per course.
- List each new Playwright suite in `tests/run-browser.cjs`. The runner stops if one is missing.
