# Latest verified tests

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
