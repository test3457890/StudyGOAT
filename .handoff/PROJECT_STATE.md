# Project state

## 2027-01-02 updater reliability follow-up

Branch `fix/future-updater-verification-2027-01-02` starts from main `0fc0610075a7b67638fa29261b3d41df2abd0cbe`; see the [follow-up PR](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Afix%2Ffuture-updater-verification-2027-01-02) for exact-head checks and merge status. The Windows downloaded-copy launcher can preview and install a same-build Git revision even when GitHub's optional REST commit description is unavailable. Hosted runtime releases must advance the build number; the existing required `verify` CI job now checks this on main-targeted pull requests and main pushes. The browser regression accepts simulated future builds through both manual and startup update prompts and compares saved progress and the unfinished quiz afterward. The hosted release remains `2026.12.30.1`, as its runtime files did not change.

## 2026-12-30 application-wide stabilization release

Build `2026.12.30.1` was authorized by the owner and released on January 2, 2027. [PR #123](https://github.com/test3457890/StudyGOAT/pull/123) merged exact checked head `39182a32fe6bbddcaba7474824c8c08bb53901fd` into main at `7dd8ecfb685a95735c23823f174e617a3d21e616`. [GitHub Pages](https://test3457890.github.io/StudyGOAT/StudyGOAT.html) deployed that build. The existing Windows Edge installed hosted app successfully detected, installed and rechecked the update. Private local backups were verified before updating and the existing progress and active study records matched afterwards.

- `StudyGOAT.html` has a `safetyCopy` of progress and built classes in IndexedDB. It is on the same device, holds no keys or chats, and is used only when the main record is missing, unreadable or older.
- `repairProgress` replaces only the damaged parts of a saved record. `readSaved` keeps the original under `studygoat-unreadable-progress` or `studygoat-unreadable-classes`.
- `tests/stability.cjs` has one check per defect. `tests/random-study.cjs` studies at random from a seed. Both run in Chromium with the other suites and in Firefox and WebKit in a separate job.
- Question banks, answers, IDs and the progress format did not change.

## 2026-12-28 modernization release

The owner approved the release. Pull requests #116 to #120 are merged into `main` in order, ending at `fdad013`, build `2026.12.28.1`. Tests, the Windows updater checks, code scanning and the hosted page deployment passed on that commit.

| Order | Pull request | Branch | Content |
| --- | --- | --- | --- |
| 1 | [#116](https://github.com/test3457890/StudyGOAT/pull/116) | `feat/flight-test-stabilization-2026-12-27` | Stabilization |
| 2 | [#117](https://github.com/test3457890/StudyGOAT/pull/117) | `feat/ai-memory-retrieval-safety` | Content search, AI memory, limits, local model list |
| 3 | [#118](https://github.com/test3457890/StudyGOAT/pull/118) | `feat/settings-accessibility-language` | Settings sections, setup, accessibility, connections, menu languages |
| 4 | [#119](https://github.com/test3457890/StudyGOAT/pull/119) | `feat/selective-downloads-course-builder` | Smaller copies, course creation |
| 5 | [#120](https://github.com/test3457890/StudyGOAT/pull/120) | `feat/update-preview-docs-handoff` | Build `2026.12.28.1`, offline document readers, isolated Python, documentation |

Start new work from `main` on a new branch. Never force-push. Course banks, answers, IDs and the progress format did not change.

New modules: `study-ai.js` (search, memory, citations), `interface-language.js` (menu words), `settings-center.js` (sections, setup, voices, connections), `course-authoring.js` (form, outline, sharing), `course-downloads.js` (smaller copies). `assets/vendor` holds the document readers.

## 2026-12-28 stabilization

[PR #116](https://github.com/test3457890/StudyGOAT/pull/116) on `feat/flight-test-stabilization-2026-12-27` was merged on December 28. Both failing browser suites are fixed. Explanations keep diagrams, restored progress is cleaned at one boundary (`normalizeProgress`), CISE 320 has labs and references, and course search tolerates small typos. Larger features continue in separate pull requests based on this branch.

## 2026-12-27 flight-test modernization draft

Branch `feat/flight-test-stabilization-2026-12-27` from main `6396f202a078d168dbd02ad2d9b8612af569c4f0`. Flight feedback led to shared explanation, course registry, offline fonts, AI routing, local tutoring memory, manual course import, encrypted progress and release-preview improvements. See [roadmap](../docs/Flight%20Test%20Roadmap.md). Existing course bank and NCVEC files unchanged. Draft only. Use `git rev-parse HEAD` for exact checkpoint. Next: verify exact draft CI; no publication without release authorization.

## 2026-12-27 portfolio updater release review

PR #115 is explicitly authorized for main after verification. Exact code head `17f724f7ac78fbb54cdf1bdc176d06a5d6a12dcb` passed both StudyGOAT application and Windows updater jobs plus shared fixture CI. New tests cover the oversized-member extraction limit and a real immutable GitHub ZIP in a disposable installation, with no changes to existing course content or launcher trust model. Wait for exact-head CI before merging. Signed-package production provisioning remains separate and unresolved.

## 2026-12-27 portfolio updater draft

Branch `feat/portfolio-update-standard-2026-12-27` from main `f140d3f`: staged allowlisted launcher updates, limited archive extraction, and conservative documentation-only revision detection. The shared release verifier is maintenance tooling, not a new automatic installer.

## 2026-12-27 Windows startup checks

Build `2026.12.27.1` includes update previews and a hosted startup check.

Windows portable copies can use the Edge Start menu launcher for a GitHub check before each launch. Branch `codex/startup-update-prompt` is based on `6b3ae63`.


## Technician Ham Cram

[PR #104](https://github.com/test3457890/StudyGOAT/pull/104) added ten topic videos, recall prompts and group-balanced short drills to Technician Topics. It merged at `ec7e617`.

## Technician picture guides

- Branch `feat/technician-picture-guides` starts from `main` at `ec7e617`. It adds 47 steps across T2, T3, T4, T6, T7, T8, T9, and T0. The locally verified app commit is `1e7bdb2`. Check the [expansion draft](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Afeat%2Ftechnician-picture-guides) for GitHub verification.
- Ham Cram opens a picture guide for any of the ten subelements. The guides use the shared stepper and save one position per topic. Each opens a six-question drill from the existing NCVEC bank. Checked answers use the existing pool progress and missed-question review. The standalone export includes the guides, drills, and official T6 schematic.

## CS 315 Windows offline prototype

- Branch `feat/cs315-offline-practice` starts from `main` at `3baa085`. Use `git rev-parse HEAD` for its current checkpoint and find the [prototype draft](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Afeat%2Fcs315-offline-practice).
- The exam practice screen opens a separate local six-question quiz for hash insertion and quicksort partitioning. The quiz stores exact inputs, generator version, responses and the open walkthrough step. Existing quiz and exam saves retain their storage keys. The local editor exports only an exercise record.
- Changes are in `courses/cs315-offline.js`, the lab and stepper adapters, local app styles, the browser suite, and the download guide. Next action: verify the draft's checks against its exact head. Editor sync and AI engines are deferred.

## Windows updater

- Branch `feat/studygoat-windows-updates` starts from `28fb7e7`. Review the [Windows updater PR](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Afeat%2Fstudygoat-windows-updates) and use `git rev-parse HEAD` for its checkpoint.
- The ZIP launcher checks GitHub before opening the same app path. It asks before installation and saves previous app files for recovery. Git clones reuse the existing fast-forward updater. The hosted app checks its published build from What’s new.
- [PR #100](https://github.com/test3457890/StudyGOAT/pull/100) merged at `ef0811c` after GitHub passed the catalog, unit, browser and Windows updater checks. Confirmed the update control on GitHub Pages.
- The first live Windows check encountered GitHub REST's anonymous rate limit and preserved the saved app. Branch `fix/studygoat-launcher-discovery` switches to GitHub's public Git reference endpoint. Use `git rev-parse HEAD` for the checkpoint and verify the follow-up PR and a real ZIP update before marking the launcher ready.

- `fix/control-spacing` includes the provider-source merge [PR #95](https://github.com/test3457890/StudyGOAT/pull/95) at `0e4fab2`. [PR #97](https://github.com/test3457890/StudyGOAT/pull/97) carries the combined layout fix. Run `git rev-parse HEAD` to resolve the current checkpoint.
- The CS 315 mixed practice walkthrough and advance controls use a shared wrapping row. The expanded audit covers 54 rendered states at four widths. See [lessons learned](LESSONS_LEARNED.md).
- The [provider verification notes](../docs/wiki/Training-Expansion.md#provider-verification-and-open-items) record CISA’s exact public title, AttackIQ Academy enrollment and badge criteria, Qualys Academy access rules, and the SANS program eligibility policy.
- The published Cisco track includes 12 guided lessons, three interactive cases and 36 original questions mapped to six public NetAcad areas. The source and [Network+ overlap](../docs/wiki/Cisco-Junior-Cybersecurity-Analyst.md#coverage-and-overlap) are documented. Cisco awards the official path completion and any CCST 100-160 credential.
- The [training expansion](../docs/wiki/Training-Expansion.md) adds 30 provider-linked or topic-based modules, 60 lessons and 120 original questions across federal security, technical cybersecurity, and emergency management. It also records the SANS application opportunity.
- The catalog has 95 built-in courses (3 academic selectors and 92 catalog tracks), 691 catalog lessons, 1,812 original catalog questions and 409 separate NCVEC items. The lesson and original question totals exclude academic modules. All 62 previous draft tracks, their source records and the NCVEC pool match the prior checkpoint.
- Changes are in the walkthrough and CS 315 renderers, shared page styles, the browser spacing test and these handoff files. Use `git diff --name-only origin/main...HEAD` for the exact list.
- See [test results](TEST_RESULTS.md) for local results and the linked GitHub Actions checks.
- Next action: use PR #97 and its GitHub Actions to verify the merged layout and Pages deployment. Provider-side launch, account-specific access and day-level SANS dates remain open.

## Practice walkthrough prototype

- [PR #93](https://github.com/test3457890/StudyGOAT/pull/93) uses branch `feat/practice-walkthroughs`. Its pre-sync head was `2ff8a3c`.
- The branch integrated `main` at `4967439`, including the Cisco track and the training expansion. The standalone export test covers both the expanded directory and the offline stepper.
- PR #93 merged into `main`. Additional question-specific diagrams remain future work.

## CS 315 walkthrough coverage

- Branch `feat/cs315-walkthrough-coverage` starts from `main` at `6dccabb`. See [draft PR #96](https://github.com/test3457890/StudyGOAT/pull/96). Run `git rev-parse HEAD` for the latest checkpoint.
- The [inventory](../docs/CS315-Walkthrough-Inventory.md) records the original and current topic generator coverage, every fixed topic prompt, and the exam lab question IDs.
- Before merge, review the new visual traces and use the inventory to plan the remaining fixed prompts. No course catalog or saved progress format changes are included.

## Study navigation and answer feedback

- The latest follow-up combines the shared Previous controls, distinct reveal chime, and read-aloud explanation controls with the December 8 release-note cleanup.
- [Lessons Learned](LESSONS_LEARNED.md) documents the regression cases for navigation, timing, audio and release notes. The CS 315 inventory now includes the BST root-deletion trace as the 141st visual exam lab entry.
- Browser speech uses the installed voices. Exams that withhold feedback still show explanations after submission.
- [Draft PR #98](https://github.com/test3457890/StudyGOAT/pull/98) records the expanded regression checklist. The `Verify study programs` push and pull request workflows passed on app commit `7d3f66d543401f38a0e2883eb3f67461bb89c643`. Use `git rev-parse HEAD` for the documentation checkpoint and check that revision before release.
