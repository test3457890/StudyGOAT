# Project state

- `main` includes [PR #92](https://github.com/test3457890/StudyGOAT/pull/92) at `4967439` and carries catalog build `2026.12.08.4`.
- Merged `main` through `2dae31ac04fc354cb4883efe0b33ac658f60cc3e`, which adds the mixed-quiz Previous control. [Release PR #90](https://github.com/test3457890/StudyGOAT/pull/90) records the last catalog release, build `2026.12.08.3`.
- The Cisco track includes 12 guided lessons, three interactive cases and 36 original questions mapped to six public NetAcad areas. The source and [Network+ overlap](../docs/wiki/Cisco-Junior-Cybersecurity-Analyst.md#coverage-and-overlap) are documented. Cisco awards the official path completion and any CCST 100-160 credential.
- The [training expansion](../docs/wiki/Training-Expansion.md) adds 30 provider-linked or topic-based modules, 60 lessons and 120 original questions across federal security, technical cybersecurity, and emergency management. It also records the SANS application opportunity.
- The catalog has 95 built-in courses (3 academic selectors and 92 catalog tracks), 691 catalog lessons, 1,812 original catalog questions and 409 separate NCVEC items. The lesson and original question totals exclude academic modules. All 62 previous draft tracks, their source records and the NCVEC pool match the prior checkpoint.
- Modified files are the catalog source and generated browser data, release and coverage documentation, the app changelog, content and browser checks, and these handoff files. Use `git diff --name-only origin/main...HEAD` for the exact list.
- See [test results](TEST_RESULTS.md) for local results and the linked GitHub Actions checks.

## Practice walkthrough prototype

- [PR #93](https://github.com/test3457890/StudyGOAT/pull/93) uses branch `feat/practice-walkthroughs`. Its pre-sync head was `2ff8a3c`.
- The branch integrates `main` at `4967439`, including the Cisco track and the training expansion. The standalone export test covers both the expanded directory and the offline stepper.
- Next action after local verification is review of PR #93. Additional question-specific diagrams remain future work.

## CS 315 walkthrough coverage

- Branch `feat/cs315-walkthrough-coverage` starts from `main` at `6dccabb`. See [draft PR #96](https://github.com/test3457890/StudyGOAT/pull/96). Run `git rev-parse HEAD` for the latest checkpoint.
- The [inventory](../docs/CS315-Walkthrough-Inventory.md) records the original and current topic generator coverage, every fixed topic prompt, and the exam lab question IDs.
- Before merge, review the new visual traces and use the inventory to plan the remaining fixed prompts. No course catalog or saved progress format changes are included.
