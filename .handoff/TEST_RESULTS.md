# Latest verified tests

## 2027-01-02 updater reliability follow-up

- Windows Edge: `node tests/studygoat-updates.cjs` passed simulated future releases through both manual and startup approval, declined refresh, year rollover, exact progress and unfinished-quiz preservation, current/older/invalid versions, network failure and offline guidance.
- Windows PowerShell: `tests/update-studygoat.ps1` passed a same-build newer revision when both REST comparison and commit-description calls fail, download confirmation/retry, locked-file rollback and private-backup preservation. `tests/update-studygoat-live-archive.ps1 -Revision 0fc0610075a7b67638fa29261b3d41df2abd0cbe` fetched a real immutable main ZIP, installed 48 allowlisted paths, verified hashes and preservation, then repeated the install without changes.
- The release-version check accepted the historical December 28-to-30 release and documentation-only handoff, rejected an unchanged-build runtime change and a lower build. `npm test` and `npm run catalog:check` passed locally. GitHub CI must verify the precise follow-up head before merging.

## 2026-12-30 application-wide stabilization

- Release review on January 2: [Verify study programs](https://github.com/test3457890/StudyGOAT/actions/runs/52825211033) and [CodeQL](https://github.com/test3457890/StudyGOAT/actions/runs/52825206738) passed on exact PR head `39182a32fe6bbddcaba7474824c8c08bb53901fd`. Independently passed locally on Windows Edge: `npm run catalog:check`, `npm test`, `node tests/studygoat-updates.cjs`, and all 34 `node tests/stability.cjs` checks. The merge commit has the identical application tree.
- [Pages deployment](https://github.com/test3457890/StudyGOAT/actions/runs/53311731070) passed at merge commit `7dd8ecfb685a95735c23823f174e617a3d21e616`. The hosted HTML served `2026.12.30.1`. A separate Edge context opened and reloaded the candidate with prior-version saved data and network requests blocked or served from the candidate tree. The original installed Edge app then completed Check for updates → Refresh StudyGOAT → current published version. Local comparisons of progress (excluding save timestamp), unfinished quiz records and last lesson matched before and after. No private learner records were placed in the repository.

Linux cloud container, Playwright 1.58.2 with Chromium 159: `npm run test:pool`, `npm run catalog:check`, `npm test` and all 22 browser suites passed. Firefox 146 and Playwright's WebKit each passed all 34 `stability` checks and seeded random study. Check GitHub Actions for the exact head and the Windows updater.

- 466 topics, 2,295 bank questions, flashcards, lessons, the Technician pool and the CS 315 exam rows are identical to main.
- `stability` has 34 checks. It also passed on a full exported copy. `random-study` passed on a full and a two-course copy.
- Seeded random study: about 56,000 actions on the final code found no page errors, lost progress or unexpected requests.
- No page scrolls sideways at 320, 360 and 390 pixels. No text is below WCAG AA contrast on the scanned pages in 3 themes.
- Mocked or simulated: speech, local AI replies, screen sizes and touch.

## 2026-12-28 modernization stack, PR #120

Commit `e9c5e49`, Linux cloud container, Playwright 1.58.2 with Chromium: `npm ci` (0 vulnerabilities), `npm test`, `npm run catalog:check`, `npm run test:pool`, the update checker tests and all 20 browser suites passed. Check GitHub Actions for the exact head of each pull request.

- Compared with `main` in a browser: 2,295 bank questions, 466 topics and 95 courses keep the same IDs, choices and answers. `courses/catalog.json` is unchanged.
- `accessibility` found no automated WCAG A or AA failures on 13 screens in 3 themes.
- Python isolation was also run once with the real Pyodide 0.26.2 files. The suite uses a stand-in.
- The `browser` suite stalls in GitHub Actions since at least December 9 came from a real bug. A missed Part 107 Figure 59 question copied a 2.8 MB image into saved progress, and each save rewrote it. With one saved copy, 409 answers took 8.8 s before the fix and 0.34 s after it. `flight-test` covers it. `tests/run-browser.cjs` stops any stuck suite after 5 minutes and prints its last calls.

## 2026-12-28 stabilization follow-up, PR #116

Linux cloud container, Playwright 1.58.2 with the preinstalled Chromium: `npm test`, `npm run catalog:check`, `npm run test:pool` and all 15 browser suites passed on the working tree committed with this entry. Check the PR for GitHub Actions on the exact head, including the Windows updater job.

- `study-workflows` failed at line 483 because the search label changed on purpose. The test now checks the new label for a coding and a non-coding course.
- `flight-test` failed next because it wrote to `S.set` in a new profile. The old `&&` chain hid this. `tests/run-browser.cjs` now runs every suite and lists all failures.
- `explanation-safety` compares more than 50,000 built-in markup fields before and after cleaning and restores hostile backups. Removing the cleaning step makes it fail.

Not tested: live Gemini, live Ollama, phones, tablets, Safari, Firefox, installed offline voices and screen readers.

## 2026-12-28 flight-test draft, PR #116

Head `1e39e1f9bd7ce9c36ad0da921e52240bf681fe41` [run 52287290104](https://github.com/test3457890/StudyGOAT/actions/runs/52287290104): Windows updater, pool, catalog, unit suite, original browser test and Technician visuals passed. The study-workflows browser test failed because the new settings jump option duplicated the visible Storage and course data summary. The follow-up gives navigation options a distinct Go to prefix, an explicit accessible label, and opens the target disclosure; added direct regression. Re-run the complete workflow on follow-up head before release.

## 2026-12-27 flight-test draft

Local Linux: `npm test`, `npm run catalog:check`, `npm run test:pool` passed on the changed working tree (recheck exact head). Web Crypto round trip, independent randomized salt/IV, incorrect passphrase, and modified ciphertext rejection passed in Node. Browser executable missing from installed wrapper; Playwright Chromium download blocked in this workspace. New flight regressions and existing suites are wired into CI; do not report browser, Windows, live AI or hardware success until verified.

## 2026-12-27 portfolio updater release review

Exact head `17f724f7ac78fbb54cdf1bdc176d06a5d6a12dcb` passed [application and Windows updater checks](https://github.com/test3457890/StudyGOAT/actions/runs/52157997655) and [shared updater fixtures](https://github.com/test3457890/StudyGOAT/actions/runs/52157997658). New live archive and limit tests remain pending at this checkpoint. No production signing key or end-user machine used.

## 2026-12-27 portfolio updater draft

Shared Python checker tests passed on Linux using generated fixture keys; Windows PowerShell changes have fixture assertions but cannot be executed in this Linux workspace. Verify exact draft head in GitHub Actions before use.

## 2026-12-27 Windows startup checks

The preview regression covers newer and older releases, cancellation, offline startup and downloaded HTML checks. Run npm test on LF files for the ACS fingerprint.

Windows PowerShell passed `tests/update-studygoat.ps1` and Edge passed `node tests/studygoat-updates.cjs` on the startup prompt working tree based on `6b3ae63`. A separate portable copy installed revision `6b3ae63` from GitHub and opened in Edge. The current shortcut opened the installed app without prompting.


## All ten Technician picture guides

- The full Edge 159.0.4402.55 browser suite passed on Windows. The Technician regression completed all eight new six-question drills through the visible Ham Cram entry point, checked unique official IDs and every group in each topic, and restored the previous guide step after each drill.
- The spacing audit passed 5,024 measurements across 62 states at 320, 390, 768 and 1366 pixels. It covers the Ham Cram actions, a signal-flow guide and the schematic description at the largest text size. The standalone HTML rendered the original NCVEC schematic and graded a new topic drill with networking blocked.
- Unit, catalog and Windows updater checks passed. Poppler 26.09.0 matched all 409 prompts, choices and answer keys to the revised NCVEC PDF.

## Technician Ham Cram

JavaScript syntax checks passed for the two edited course scripts and the extended Technician browser test. A local Node harness rendered all ten topics and exercised selection from all 35 groups, including priority for a saved miss. The workspace Chromium wrapper lacks its browser executable. Check GitHub Actions for the browser suite.

## Technician picture guides

- Edge 159.0.4402.55 on Windows passed the browser suite and the 59-state control-spacing audit at 320, 390, 768 and 1366 pixels. Guide formula disclosures, selected answers, graded feedback and navigation were checked at the largest built-in text size. The standalone HTML opened in an offline browser context and rendered lessons, formulas, official questions and explanations.
- `npm test`, `npm run catalog:check` and the Windows updater fixture passed. `python -X utf8 tools/verify-technician-pool.py` with Poppler 26.09.0 matched all 409 prompts, answer keys and option lists to the revised PDF, including the four errata.

## CS 315 offline prototype

- The Windows Edge test passed with a cold, persistent browser profile and HTTP blocked. It verified old quiz resume, exact versioned inputs, hash and quicksort replay, a draft answer after reopening, grading, JSON import and export, and responsive feedback at 320, 390 and 1366 pixels.
- The catalog build, catalog consistency check, unit suite and Windows updater fixture passed. The independent radio PDF comparison requires Poppler's `pdftotext`, which is unavailable on this Windows test host. The Linux workflow provisions it.

## Windows launcher revision lookup

- Windows PowerShell passed the Git reference parser and the installer rollback and preservation fixtures.
- The fixed launcher downloaded and installed `ef0811c` from GitHub in a disposable older Windows copy, kept the test backup and rollback files, and reported up to date on a second check.
- Verified the new update control on the hosted page. [PR #100's final checks](https://github.com/test3457890/StudyGOAT/actions/runs/48359601682) passed the pool, catalog, unit, Chromium and Windows installer suites.

## Windows updater draft

- Windows PowerShell passed the installer regression for path validation, nested runtime dependencies, preserving unrelated local files and rollback when a file is locked.
- A disposable Windows copy successfully updated from the official GitHub archive and detected the installed revision on a second check. It kept the test backup file and the same app path. An isolated Windows browser profile resumed the same answered quiz after updating and retained its score.
- All local unit and browser scripts and catalog validation passed. The new browser check covers newer and current hosted versions, cancelled refresh, network failure and offline launcher guidance. The inherited spacing check now uses a known quicksort trace for the Mixed Quiz walkthrough, which passed three consecutive local runs.

## CS 315 mixed practice control spacing

- The expanded audit reproduced a zero-pixel gap before the fix. After the fix, the spacing checks passed across 54 screen states at 320, 390, 768 and 1366 pixels, including enlarged quiz feedback and the open and closed walkthrough panel. Full test results are linked from the [layout draft](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Afix%2Fcontrol-spacing).

- The pre-integration layout head `4edf6e3` passed all eight unit and content scripts, all nine Chromium scripts and catalog validation. The [layout PR check](https://github.com/test3457890/StudyGOAT/actions/runs/48229144528) passed. Check [PR #97](https://github.com/test3457890/StudyGOAT/pull/97) for the combined head.

## Training provider access follow-up

- Catalog generation and consistency, all eight unit and content scripts, and a Chromium smoke check for the provider links and coverage limits passed. Compared all 92 track IDs and complete lesson and question objects with the published commit. The Technician pool files match.
- See [the provider-access draft](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Adocs%2Fverify-training-provider-access) for the full browser rerun and GitHub Actions.

## Training Expansion source review, draft PR #94

- Source-review checkpoint `54a1277` passed the catalog build, generated documentation check, all eight unit and content scripts, and all nine Chromium scripts. A direct comparison with the published catalog confirmed that course IDs, lessons, original questions and the separate Technician pool are unchanged.
- The public Wiki provider notes and supply-chain page were verified after the Wiki push. See [draft PR #94](https://github.com/test3457890/StudyGOAT/pull/94) for the unit and browser reruns after syncing the walkthrough changes from main.

## Build 2026.12.08.4, combined training expansion

- Catalog build, generated documentation validation, all eight unit/content scripts and the independent 409-question PDF comparison passed. The draft contains 92 catalog tracks with 691 lessons and 1,812 original questions.
- Verified that all 62 earlier tracks and their source records match the prior draft. The NCVEC pool is unchanged.
- Resolved 26 of the initial 32 direct source links with HTTP 200. Six provider pages blocked automated requests. Provider portals or issuer/program pages provide alternate reference links, and the FEMA retirement notices are directly reachable.
- Merged main's mixed-quiz navigation update, reran the unit and catalog checks, and verified the interactive Previous and Next controls on a new FEMA module. The check confirmed that both scored answers and feedback are restored without double grading or extra XP.
- See [draft PR #92](https://github.com/test3457890/StudyGOAT/pull/92) for the checked head, Chromium result and current GitHub Actions.

## Build 2026.12.08.4, application commit `578c6850c3448c4400697f5441651a29d47c872e`

- The local catalog build, repeat build, generated documentation check, eight unit and content scripts, and independent 409-question pool/PDF comparison passed. Comparing catalog objects confirms all 61 published tracks and the original pool match `main`.
- The primary Chromium script passed directory entry, lesson navigation, all three Cisco Predict-mode cases, question grading, the 18-question practice test, reload persistence and offline export. The study workflow script passed. The guided tour exposed an old hard-coded certification tally, which was corrected and rerun successfully using the source count.
- [Draft PR #92](https://github.com/test3457890/StudyGOAT/pull/92) shows the GitHub Actions results for the current head. Manual screen-reader and additional browser checks remain open.

## Build 2026.12.08.3, application commit `ea12bd0b387f932b1ec138de22358cf4ce3661bf`

- Local catalog build, documentation check, unit/content scripts and the independent 409-item PDF comparison passed. Existing 57 course track objects, the NCVEC pool and all 73 earlier draft questions were compared directly with their previous revisions.
- All nine local Chromium scripts passed. The primary script covered all five Network+ interactive cases, selected new supplemental cases, weighted exam allocation, grading and timeout, along with existing UI regressions.
- The [PR run](https://github.com/test3457890/StudyGOAT/actions/runs/48215859780), [push run](https://github.com/test3457890/StudyGOAT/actions/runs/48215853813) and [release PR](https://github.com/test3457890/StudyGOAT/pull/90) record completed CI and deployment status as available.

## Application commit `1f3be0a45bb5b27d3528c6aa3dc46d7bd9541970`

- Passed locally on the final code tree: catalog build, repeat-build hashes for the generated app catalog/README/Network+ matrix, generated documentation consistency, and all eight `npm test` scripts.
- Passed a negative test: changing the generated README count caused `npm run catalog:check` to fail. Restored and rechecked the README.
- Passed `npm run test:pool` on Windows with a checksum-verified portable Poppler and UTF-8 enabled. All 409 prompts, choices and keys match the source PDF.
- Verified that the updated public Wiki shows the draft labels and points to the intended course catalog.
- Passed all nine local Chromium scripts via the installed Chromium executable. They exercised all four new courses from the directory, keyboard lesson progression, source links, grading, reload persistence, existing course regressions, mobile layout and the accessibility tree.
- Passed a source comparison with main for all 57 existing tracks and the complete NCVEC pool.
- GitHub Actions for application-equivalent checkpoint `6b437fb0aba6115137ccae7838174f14618c3a75`: [pull-request verification](https://github.com/test3457890/StudyGOAT/actions/runs/48201816305) and [push verification](https://github.com/test3457890/StudyGOAT/actions/runs/48201809345). The pull-request job passed the pool, catalog documentation and unit steps before the browser step.
- Manual screen reader and cross-browser testing remain open.

## Initial draft `d66d57042560e826d5cb9a524f3d8f6562db5b14`

- Local `npm test` passed.
- GitHub Actions passed [push](https://github.com/test3457890/StudyGOAT/actions/runs/48189835657) and [PR](https://github.com/test3457890/StudyGOAT/actions/runs/48189828538) verification, covering the pool, unit suite and Chromium browser suite.

## Practice walkthrough prototype

- `npm test` and `npm run catalog:check` passed. The generator tests compare example outputs for sorting, hash probing, heaps, traversal, BST successor selection, stacks and loop counters.
- Chromium checked the first and final step in 240 generated practice questions. The unknown-control suite checked feedback, arrow keys, mobile width, touch target height, independent retry and grading.
- The primary browser suite passed, including standalone HTML export. The hash workflow test now checks the progression and final slots. Its main-branch baseline passed before the updated assertion was verified.
- Three app screenshots show hash probing, partition and a stack trace. A separate technical review and cross-browser testing remain open.

## PR #93 after the main sync

- Verified the merge of `2ff8a3c` and main at `4967439`. `npm test`, `npm run catalog:check`, and all nine scripts in `npm run test:browser` passed locally.
- At 390 CSS pixels, keyboard navigation returned to step 1 and previewed the next frame for all three exercises. The double-hash example placed key 12 in slot 8, the quicksort pivot reached its independently calculated index, and the stack printed all three expected values in order.
- The combined standalone export test verifies the updated course directory and Cisco entry alongside the offline stepper.

## CS 315 walkthrough expansion

- `npm test` and `npm run catalog:check` passed. The nine existing Chromium scripts and the new CS 315 walkthrough script passed.
- The new test validates 6,480 generated cases against independent answers across 23 newly covered generators and five graph variants. It checks start and final frames for 4,800 cases from the 20 prior generators, and checks visual frames and keyed answers for 140 fixed exam lab exercises.
- The keyboard and diagram controls passed at 390 CSS pixels. Screenshots in `docs/screenshots/cs315-coverage/` show AVL, B-tree, and Dijkstra walkthroughs.
- The dedicated hash lab also passed 1,440 questions against an independent slot simulator, with 240 cases for each mode including Mixed.
