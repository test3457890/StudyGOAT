# Project state

- Current branch `docs/training-expansion-source-review` follows up on [published PR #92](https://github.com/test3457890/StudyGOAT/pull/92). See [draft PR #94](https://github.com/test3457890/StudyGOAT/pull/94) and run `git rev-parse HEAD` to resolve the current checkpoint.
- The draft includes `main` through `6dccabbd9e6fb0e1bec24b9e60a9cce9541b76ce`, which merged [PR #93](https://github.com/test3457890/StudyGOAT/pull/93). PR #92 shipped the catalog in build `2026.12.08.4`.
- The published Cisco track includes 12 guided lessons, three interactive cases and 36 original questions mapped to six public NetAcad areas. The source and [Network+ overlap](../docs/wiki/Cisco-Junior-Cybersecurity-Analyst.md#coverage-and-overlap) are documented. Cisco awards the official path completion and any CCST 100-160 credential.
- The [training expansion](../docs/wiki/Training-Expansion.md) adds 30 provider-linked or topic-based modules, 60 lessons and 120 original questions across federal security, technical cybersecurity, and emergency management. It also records the SANS application opportunity.
- The catalog has 95 built-in courses (3 academic selectors and 92 catalog tracks), 691 catalog lessons, 1,812 original catalog questions and 409 separate NCVEC items. The lesson and original question totals exclude academic modules. All 62 previous draft tracks, their source records and the NCVEC pool match the prior checkpoint.
- Modified files are the catalog source and generated browser data, provider and publication documentation, content and browser checks, and these handoff files. Use `git diff --name-only origin/main...HEAD` for the exact list.
- See [test results](TEST_RESULTS.md) for local results and the linked GitHub Actions checks.
- Next action: review the provider-source corrections and the follow-up draft checks. Keep the changes out of `main` until explicitly authorized.

## Practice walkthrough prototype

- [PR #93](https://github.com/test3457890/StudyGOAT/pull/93) uses branch `feat/practice-walkthroughs`. Its pre-sync head was `2ff8a3c`.
- The branch integrated `main` at `4967439`, including the Cisco track and the training expansion. The standalone export test covers both the expanded directory and the offline stepper.
- PR #93 merged into `main`. Additional question-specific diagrams remain future work.

## CS 315 walkthrough coverage

- Branch `feat/cs315-walkthrough-coverage` starts from `main` at `6dccabb`. See [draft PR #96](https://github.com/test3457890/StudyGOAT/pull/96). Run `git rev-parse HEAD` for the latest checkpoint.
- The [inventory](../docs/CS315-Walkthrough-Inventory.md) records the original and current topic generator coverage, every fixed topic prompt, and the exam lab question IDs.
- Before merge, review the new visual traces and use the inventory to plan the remaining fixed prompts. No course catalog or saved progress format changes are included.
