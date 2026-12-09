# Project state

- Current branch `docs/training-expansion-source-review` follows up on [published PR #92](https://github.com/test3457890/StudyGOAT/pull/92). Run `git rev-parse HEAD` to resolve the current checkpoint, and see [draft PRs for this branch](https://github.com/test3457890/StudyGOAT/pulls?q=is%3Apr+head%3Adocs%2Ftraining-expansion-source-review).
- Base `main` is `4967439a36ddd0fa4a02666e2ae2f23839c824d6`, published as build `2026.12.08.4`.
- The Cisco draft adds 12 guided lessons, three interactive cases and 36 original questions mapped to six public NetAcad areas. The source and [Network+ overlap](../docs/wiki/Cisco-Junior-Cybersecurity-Analyst.md#coverage-and-overlap) are documented. Cisco awards the official path completion and any CCST 100-160 credential.
- The [training expansion](../docs/wiki/Training-Expansion.md) adds 30 provider-linked or topic-based modules, 60 lessons and 120 original questions across federal security, technical cybersecurity, and emergency management. It also records the SANS application opportunity.
- Draft catalog has 95 built-in courses (3 academic selectors and 92 catalog tracks), 691 catalog lessons, 1,812 original catalog questions and 409 separate NCVEC items. The lesson and original question totals exclude academic modules. All 62 previous draft tracks, their source records and the NCVEC pool match the prior checkpoint.
- Modified files are the catalog source and generated browser data, release and coverage documentation, the app changelog, content and browser checks, and these handoff files. Use `git diff --name-only origin/main...HEAD` for the exact list.
- See [test results](TEST_RESULTS.md) for local results and the linked GitHub Actions checks.
- Next action: review the provider-source corrections and the follow-up draft checks. Keep the changes out of `main` until explicitly authorized.
