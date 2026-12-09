# Project state

- Current branch `feature/cisco-cybersecurity-path` and draft build `2026.12.08.4`. Latest application commit `578c6850c3448c4400697f5441651a29d47c872e`. Run `git rev-parse HEAD` to resolve the latest handoff commit.
- Active [draft PR #92](https://github.com/test3457890/StudyGOAT/pull/92).
- Base and published `main` are at `2b6b03547667c5bf26e5ee7b30b0356aa5a8bcc4`, build `2026.12.08.3`. [Release PR #90](https://github.com/test3457890/StudyGOAT/pull/90) records the live deployment.
- The Cisco draft adds 12 guided lessons, three interactive cases and 36 original questions mapped to six public NetAcad areas. The source and [Network+ overlap](../docs/wiki/Cisco-Junior-Cybersecurity-Analyst.md#coverage-and-overlap) are documented. Cisco awards the official path completion and any CCST 100-160 credential.
- Draft catalog has 65 built-in courses (3 academic selectors and 62 catalog tracks), 631 catalog lessons, 1,692 original catalog questions and 409 separate NCVEC items. The lesson and original question totals exclude academic modules. All 61 previous track objects and the NCVEC pool match main.
- Modified files are the catalog source and generated browser data, release and coverage documentation, the app changelog, content and browser checks, and these handoff files. Use `git diff --name-only origin/main...HEAD` for the exact list.
- See [test results](TEST_RESULTS.md) for local results and the linked GitHub Actions checks.
- Keep this build in draft pending separate release authorization. The next backlog task is to verify AttackIQ's current Foundations of Operationalizing MITRE ATT&CK offering and compare its defensive threat-intelligence scope with Cisco and Security+.
