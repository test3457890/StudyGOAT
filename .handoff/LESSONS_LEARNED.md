# StudyGOAT lessons learned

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
