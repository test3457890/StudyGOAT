# Development sessions

## 2027-01-02 — Future updater verification

Verified remote and local main at `0fc0610075a7b67638fa29261b3d41df2abd0cbe` before starting the authorized updater follow-up. The existing Windows launcher could abort before confirmation if a same-build revision's optional REST commit description was rate-limited. Made that description optional and tested the complete same-build installation with REST unavailable. Added accepted future manual and automatic refresh regressions, including a saved quiz and progress, and a build-number check in the required verification job. Local targeted checks and an immutable live archive test passed. Application runtime and learner-data format are unchanged. Next action: verify the follow-up PR's exact head, merge and confirm main and Pages.

## 2027-01-02 — Released December 30 stabilization and verified installed app update

Owner authorized publication after an independent review. [PR #123](https://github.com/test3457890/StudyGOAT/pull/123) passed eight checks on `39182a32fe6bbddcaba7474824c8c08bb53901fd` and merged at `7dd8ecfb685a95735c23823f174e617a3d21e616`. Verified the Pages deployment and actual in-app upgrade from `2026.12.28.1` to `2026.12.30.1` in the existing Windows Edge profile. Verified pre-update recovery files and independently compared saved progress, unfinished quiz and last-lesson records before and after. Local catalog, unit, updater UI and 34 stabilization tests passed. Other drafts were left alone. Remaining device, accessibility and provider coverage is in [tasks](TASKS.md).

## 2026-12-30 application-wide stabilization

Compared every change with unmodified main `e71d55e`. Read the app and its modules, ran seeded random study, damaged-data, contrast, narrow-screen, long-session and storage tests, and fixed what they found. Left open pull requests #112, #113 and #121 alone. Next action: check the exact head of the draft, then owner review.

## 2026-12-28 modernization stack

Continued from the stabilization draft. Built four follow-up pull requests on top of #116 and pushed each one. After owner approval, all five were merged in order. The code scan flagged how the Python worker received its download address in #120, and that was fixed before merging. No force-push, paid service or key was used. Next action: the owner's device tests and decisions in [tasks](TASKS.md).

## 2026-12-27 flight test

Read main, AGENTS.md and shared handoff; prior PR #115 merged. Started a separate modernization draft instead of modifying open unrelated PRs. App code, local modules, licensed fonts, tests, changelog and authoring/roadmap documentation changed. No original course bank files or private learner data changed. Next action: push draft and verify exact-head GitHub Actions. User has not explicitly authorized production release in this session.

## 2026-12-27 portfolio updater release review

User authorized merging tested updater changes into main. PR #115 code head `17f724f7ac78fbb54cdf1bdc176d06a5d6a12dcb` passed full app, Windows updater and shared fixtures. Added a compressed oversized archive member regression and a live, commit-pinned GitHub archive test using only synthetic local data; updated Windows workflow. Verify the new checkpoint in Actions before merge, then check main. Existing launcher delivery remains unsigned and manual bootstrap refresh is still required.

## 2026-12-27 portfolio updater draft

Read-only baseline: main `f140d3f` (PR #114), prior CI passed. New draft scope: portable updater, regression fixture, portfolio checker and tests, and handoff. Local shared Python tests passed, no Windows runtime. Next action: review exact draft CI then test a disposable Windows ZIP and interrupted launcher upgrade. No merge/release.

## 2026-12-27 Windows startup checks

Added version and release highlights to desktop, manual and hosted prompts. Verified GitHub metadata and local Edge checks.

Branch `codex/startup-update-prompt` from `6b3ae63` adds a Windows shortcut installer, desktop confirmation and regression tests. Verified the portable update and Edge launch locally. Next step is review of the draft PR and CI results.


## Technician Ham Cram

Developed on `feature/technician-ham-cram` from `19390b724`. Updated the Technician visual module, integration adapter, browser regression, and course wiki. Verify the draft workflow before release review.

## 2026-12-08 — Recovered draft and started shared handoff

- Branch `feature/network-government-courses-status` at `d66d57042560e826d5cb9a524f3d8f6562db5b14`, draft PR #90. The previous Work snapshot and this draft match on all 24 changed files.
- Verified baseline figures, unit checks and Actions results. Created agent entry points and the six shared files in `707c2322b7853276963b0104ab3acc45c252aaf3`.

## 2026-12-08 — Reviewed the new courses and checked their source-derived docs

- `4bd35110697ca59d592b335371673c7d4e0e7af4` covers the four banks, source verification, Network+ matrix, catalog generator, documentation validation and unit tests. Counts rose by five original Network+ items. Course, lesson and separate pool counts are unchanged.
- Officially verified N10-009 V9, the CDSE CUI course launch and DoD Cyber Awareness Challenge 2026. Documented the move from FedVTE to CISA Learning and the unconfirmed current supply-chain course listing.
- During keyboard navigation testing, the Government training prep button opened Classes. `1f3be0a45bb5b27d3528c6aa3dc46d7bd9541970` corrects the route and adds coverage starting at the visible directory, through a worked lesson, source link and saved practice.
- Updated the separately hosted Wiki at `e140da051a7f2267a14220b7dca1daeda78930e1`. Verified the remote Wiki ref and rendered preview pages. Catalog counts on the Wiki link to the source to prevent drift.
- Next action: finish the Chromium and GitHub Actions checks and update PR #90 with the new verified scope.

## 2026-12-08 — Verified final application tree locally

- Latest application commit `1f3be0a45bb5b27d3528c6aa3dc46d7bd9541970` passed all nine Chromium scripts, the catalog build and consistency check, all eight unit/content scripts and the PDF pool comparison. The four new directory and keyboard lesson scenarios passed.
- Confirmed the 57 existing track objects and the separate NCVEC pool match main. Clarified branch-specific counts and the public Wiki preview workflow in documentation.
- Next action: check the current draft PR head in GitHub Actions and review the mapped lessons and public source links.

## 2026-12-08 — Saved future course intake

- Added `NEXT_BUILD_NOTES.md` and linked it from project state and tasks. It records federal and DoD training, technical cybersecurity credentials, FEMA courses, SANS Cyber Academy, and the seven priorities. The catalog and application code are unchanged.
- Verified that the live GitHub Pages app serves build `2026.12.08.2` with 57 catalog tracks. The four new tracks are in the draft.
- Next action for this backlog: verify the Cisco Junior Cybersecurity Analyst Career Path and check for overlap with Network+.

## 2026-12-08 — Expanded and prepared build 2026.12.08.3 for release

- Started at draft head `bf5753d6e5eae826b802a0c71807cb34f7ee0d3c` with explicit authorization to publish. Expanded Network+ to five interactive cases, 30 guided lessons and 80 bank questions. Added four lessons and eight questions to each supplemental track.
- The catalog build, documentation validation, unit checks and 409-item PDF comparison passed locally. Verified preservation of all 57 prior course tracks, the NCVEC pool, and the 73 earlier questions in the draft.
- Files changed include the app and catalog, generated study status and course pages, source and release notes, and the browser and content tests. Next action: complete Chromium and Actions verification, merge the authorized PR, and verify the deployed Pages bundle before moving to Cisco intake.

## 2026-12-08 — Started build 2026.12.08.4 with Cisco analyst prep

- Created branch `feature/cisco-cybersecurity-path` from published merge `2b6b03547667c5bf26e5ee7b30b0356aa5a8bcc4`. Verified Cisco’s public six-course outline and checked transfer of Network+ concepts before developing the new material.
- Added 12 lessons, three interactive cases and 36 original questions. Build, source-derived docs, unit scripts and the 409-item independent PDF comparison passed. No production release was requested for this build.
- Next action: verify Chromium and draft Actions. For the next segment, verify the AttackIQ syllabus and assess overlap with Cisco and Security+.

## 2026-12-08 — Opened Cisco draft and verified its study paths

- [Draft PR #92](https://github.com/test3457890/StudyGOAT/pull/92) contains application commit `578c6850c3448c4400697f5441651a29d47c872e`. The first Chromium scripts verified the new course entry, keyboard cases, practice, progress and standalone export. Corrected the guided tour's stale hard-coded certification tally and verified the tour.
- Recorded the AttackIQ public overview and v19 badge, and added links distinguishing Qualys Foundation from product-focused VMDR training.
- Next action: inspect the draft's current head checks, then confirm the AttackIQ Academy enrollment route and syllabus. Keep the live build at `2026.12.08.3` until a new release is explicitly authorized.

## 2026-12-08 — Added the remaining modules to draft PR #92

- Continued `feature/cisco-cybersecurity-path` from `f706f5f7fceb9b05e8fdb3fcd9fd2a74fd572001`. Added 10 federal, 10 technical cybersecurity and 10 emergency management modules, plus public provider and SANS references.
- FEMA IS-906 and IS-915 are retired without replacements, so the draft uses independent CISA-based awareness refreshers. Microsoft Defender XDR is the active Applied Skills selection. Provider listings and fallback references are in the training inventory.
- Local catalog generation, documentation check, unit/content scripts and the independent 409-item pool comparison passed. Verified that the previous 62 tracks and their source records are preserved.
- Next action: finish Chromium and GitHub Actions and confirm the draft is ready for a release decision.

- Combined expansion commit `facc35a63b1a4b4a8380e9cfd9e2a0939b2889fb` was pushed to PR #92. Incorporated main's mixed-quiz back navigation at `2dae31ac04fc354cb4883efe0b33ac658f60cc3e` and reran release checks against that base.

## Practice walkthrough prototype

- Started from main at `2dae31a`, on `feat/practice-walkthroughs`. Local code checkpoints are `de13acf` (shared stepper and traces) and `d218f37` (app wiring and tests).
- Added a keyboard and touch accessible walkthrough after a missed or skipped practice question. Existing feedback still shows the answer. Step 1 starts from the exercise setup, and the final step reports its result. Timed exams keep explanations for review.
- Added three synthetic app screenshots under `docs/screenshots/walkthroughs/`. The draft PR description records test status. See the prototype section of the task list for remaining coverage.

## PR #93 main sync

- Integrated main at `4967439` into the walkthrough branch at `2ff8a3c`. Resolved conflicts in the project state, session history and standalone export browser test.
- Preserved main's catalog-derived course counts and Cisco entry check alongside the offline walkthrough check. The merged course catalog matches main.
- On a phone-width Chromium viewport, checked the hash lab's collision and final placement, independently calculated the quicksort pivot index, and verified the stack's three printed values against its C operations.

## 2026-12-08 — Reviewed Training Expansion provider sources

- Branched `docs/training-expansion-source-review` from the published PR #92 merge `4967439a36ddd0fa4a02666e2ae2f23839c824d6`. This is a draft follow-up to the catalog release.
- Aligned the PS113.16 label with CDSE, distinguished the historical DHS/CISA supply-chain title from two related current NICCS listings, and recorded the remaining AttackIQ, Qualys, and SANS verification gaps.
- Updated the catalog metadata, generated inventory, provider notes and title-search regression. Unit and content tests passed locally. Course IDs, lessons, question objects and the Technician pool match the published catalog.
- The public Wiki provider notes and supply-chain page were updated at `31ffa648a5f7d27c8e37d3f709ad141d06f9fb72`. Draft [PR #94](https://github.com/test3457890/StudyGOAT/pull/94) incorporates the walkthrough merge at `6dccabb` and keeps the independent module content unchanged.
- Next action: check the unit and Chromium reruns for the combined version and review the remaining signed-in source checks.

## 2026-12-08 — Verified provider listings and access policies

- Started the metadata follow-up from published PR #94 at `7245ef7`. Verified CISA’s course title on its public page, AttackIQ’s v19 sign-in route and badge requirements, Qualys Academy’s current access rules, and SANS eligibility.
- Updated catalog provider notes, source register, Training Expansion and supply-chain pages. The lessons, original questions and external question pool are preserved.
- The Training Expansion and supply-chain Wiki pages were synchronized at `45eaebef57db0796fc0e31a8c8ef69b907a41a80`. Catalog and unit checks and focused browser checks passed.
- Next action: review the full browser rerun on the provider-access draft. The provider-side launch and access limits and the outstanding SANS dates are documented on the Wiki.

## 2026-12-08 — Fixed CS 315 mixed practice control spacing

- Started `fix/control-spacing` at published `7245ef7`. Reproduced the zero gap after skipping a question and after closing the walkthrough.
- Put the actions in a shared row and kept the panel below it. Measured 54 rendered states at 320, 390, 768 and 1366 pixels. Added the diagnosis and regression workflow to [Lessons Learned](LESSONS_LEARNED.md).
- Next action: confirm the full Chromium and GitHub Actions checks on the layout draft.

## 2026-12-08 — Integrated the provider and spacing releases

- PR #95 merged at `0e4fab2` after its unit, Chromium, catalog and pool checks passed. Integrated that merge into `fix/control-spacing` without changing either feature’s code. Combined the shared handoff records.

- The pre-integration layout head `4edf6e3` passed the unit suite and all nine Chromium scripts. [PR #97](https://github.com/test3457890/StudyGOAT/pull/97) records the combined checks and live deployment verification.

## CS 315 walkthrough expansion

- Inventoried the built-in topic and exam lab questions, added data-driven traces only to CS 315, and preserved the separate assessment feedback timing.
- The new browser suite compares 240 samples per newly traced generator or graph mode with independent reference answers. It also checks earlier trace rendering, fixed lab answers, and keyboard navigation at 390 pixels.
- Fixed-entry coverage remains partial. See the inventory for the remaining prompts and their source IDs.

## 2026-12-08 Study navigation and answer feedback

- Grouped December 8 release notes under one date in the app and GitHub changelog. Added the backward navigation, feedback, and release checks to [Lessons Learned](LESSONS_LEARNED.md).
- Added backward navigation and answer replay to shared practice, mixed quizzes, Flashcards, Learn, Recall Sprint, Audio Recall, CS 315 labs, algorithm games, the Technician pool, and Build Exam. Blitz and Lightning can review completed items while the game clock is paused.
- Added a muted-by-setting review tone, text explanations, and on-demand speech for immediate feedback. Scored exam feedback remains deferred.
- Added the exact BST root-40 case as a visual trace. The final diagram uses 50 as the root and removes its old occurrence from the right subtree.

## 2026-12-08 Study navigation regression checklist

- Combined the school account and StudyGOAT review recommendations in [Lessons Learned](LESSONS_LEARNED.md). The checklist covers earlier save formats, malformed sessions, UI replay, timers, speech fallback, exact-question traces, and release verification. Changes in this checkpoint are limited to handoff documentation.
- Both `Verify study programs` workflows passed on app commit `7d3f66d543401f38a0e2883eb3f67461bb89c643`. [PR #98](https://github.com/test3457890/StudyGOAT/pull/98) remains in draft for review of the final candidate.

## 2026-12-09 — Added the Windows update launcher

- Started from published `28fb7e7`. Reused the existing Git fast-forward updater for clones and added a ZIP update path that keeps the app file at the existing address. The ZIP installer stages a commit-specific GitHub archive and can recover interrupted replacements.
- Tested updating a disposable older ZIP copy from the official GitHub repo, preserving a local backup and reporting the current revision on a second launch. Windows fixtures also exercised a locked-file rollback. Unit, catalog and Chromium checks passed locally.
- Next action: verify the GitHub check results on the updater draft and publish only with release approval.

## 2026-12-09 — Bounded the required updater PR check

- The push workflow passed the pool, catalog, unit, Chromium and Windows updater checks at `355e41d`. The required PR check on the same file tree stalled at the Chromium step.
- Set a 15-minute limit on the Linux verification job in `.github/workflows/verify.yml`. Next action: verify the new run on [PR #100](https://github.com/test3457890/StudyGOAT/pull/100), merge after the required checks pass, and confirm the GitHub Pages deployment.
- The PR workflow passed at `f2419ef`. The duplicate feature-branch push workflow kept the required `verify` check in progress. Run verification on pull requests and pushes to `main` so feature branches produce a single required check.

## 2026-12-09 — Fixed Windows revision lookup under rate limiting

- [PR #100](https://github.com/test3457890/StudyGOAT/pull/100) merged at `ef0811c`. The hosted update control was live. A disposable Windows copy kept the saved app when GitHub's anonymous REST API returned a rate-limit error.
- Reused the public Git reference endpoint without requiring Git on Windows. Added regression coverage for selecting the exact `main` reference and rejecting invalid or duplicate references.

## 2026-12-09 — CS 315 Windows offline prototype

- Started branch `feat/cs315-offline-practice` from `3baa085`. Added the exam practice entry point, two versioned templates, a resumable local quiz and an exercise editor. The editor keeps imports and exports independent of progress.
- Reused the existing probing and partition routines and stepper. Cold loading exposed a remote font request from the app shell. The extracted local file now uses bundled and system fonts.
- Next action: run the offline, browser, catalog and updater checks and open the unmerged draft.

## 2026-12-15 Technician picture guides

- Added T1 and T5 visual guides and six-question NCVEC drills on local branch `feat/technician-visual-study` from `4808d69`. The app saves the current guide step and sends checked answers to the existing pool progress.
- Adapted the Ham Cram teaching material and checked its pool references against the revised NCVEC PDF. The ARRL withdrawals page listed no Technician withdrawals at the time of review.
- Verified course entry, focused step navigation, answer replay, missed review, responsive controls, and standalone offline use on `e10f470`. See [test results](TEST_RESULTS.md). Use `git rev-parse HEAD` for the current checkpoint. Review the exact-head checks on the [Technician draft](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Afeat%2Ftechnician-visual-study).

## 2026-12-15 Expanded Technician picture guides

- Started `feat/technician-picture-guides` from `ec7e617`, which includes the initial T1 and T5 guides from PR #103 and all ten adaptive Ham Cram drills from PR #104.
- Added 47 steps and 48 curated question selections for the eight remaining topics. Each guide is linked from the existing Ham Cram picker. The T6 guide uses the embedded official schematic. The T0 guide focuses on exam concepts and hazard recognition.
- Verified the full topic set and standalone export on `1e7bdb2`. See [test results](TEST_RESULTS.md) and the [expansion draft](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Afeat%2Ftechnician-picture-guides) for the exact-head GitHub checks.
