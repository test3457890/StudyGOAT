# Project state

- Branch `feature/network-government-courses-status`
- Latest application commit `1f3be0a45bb5b27d3528c6aa3dc46d7bd9541970`
- Active [draft PR #90](https://github.com/test3457890/StudyGOAT/pull/90)
- Base main `74419f64f51e09a2c47dba8ede757dce26342cba`. The 24 dirty or untracked files from the previous Work snapshot matched initial draft head `d66d57042560e826d5cb9a524f3d8f6562db5b14` after line-ending normalization.
- Build `2026.12.08.3` has 64 built-in courses (3 academic selectors and 61 tracks), 619 catalog lessons, 1,656 original catalog questions, and 409 separate NCVEC items.
- Network+ has 30 guided lessons, five interactive cases, 80 original questions and a 50-question weighted practice option. Each government or supply-chain module has seven lessons and 14 questions.
- Modified files are in `courses/`, `docs/`, `tests/`, `StudyGOAT.html`, `README.md`, `CHANGELOG.md`, `package.json`, the verification workflow, the three root agent guides and `.handoff/`. Run `git diff --name-only d66d570..HEAD` for the exact list.
- The public [Wiki preview](https://github.com/test3457890/StudyGOAT/wiki/Draft-Course-Preview) is live at Wiki commit `e140da051a7f2267a14220b7dca1daeda78930e1`. It points readers to the canonical published catalog and labels draft pages explicitly.
- Local verification is complete. See [latest tests](TEST_RESULTS.md) for the verified application SHA and GitHub Actions links.
- The [PR](https://github.com/test3457890/StudyGOAT/actions/runs/48202090362) and [push](https://github.com/test3457890/StudyGOAT/actions/runs/48202084381) verification runs passed at `2b36e53ec79097611a034a40fd09b9ffc0dd36c9`.
- Deferred additions and priorities are in the [next build notes](NEXT_BUILD_NOTES.md).
- Release to `main` and GitHub Pages was explicitly authorized. Verify the release candidate and final published build before starting the next course segment.
- Next action after publication: verify the Cisco Junior Cybersecurity Analyst Career Path and map overlap with Network+ using the next-build notes.
