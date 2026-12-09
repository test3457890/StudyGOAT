# Project state

- Branch `feature/network-government-courses-status`
- Latest application commit `1f3be0a45bb5b27d3528c6aa3dc46d7bd9541970`
- Active [draft PR #90](https://github.com/test3457890/StudyGOAT/pull/90)
- Base main `74419f64f51e09a2c47dba8ede757dce26342cba`. The 24 dirty or untracked files from the previous Work snapshot matched initial draft head `d66d57042560e826d5cb9a524f3d8f6562db5b14` after line-ending normalization.
- Draft counts: 64 built-in courses (3 academic selectors and 61 tracks), 602 catalog lessons, 1,607 original catalog questions, and 409 separate NCVEC items. Published main has 57 catalog tracks, 568 catalog lessons, 1,534 original catalog questions, and 409 separate pool items.
- Four draft tracks are partial. Network+ has 25 mapped objective headings and 55 original questions. Each of the other tracks has three lessons and six original questions.
- Modified files are in `courses/`, `docs/`, `tests/`, `StudyGOAT.html`, `README.md`, `CHANGELOG.md`, `package.json`, the verification workflow, the three root agent guides and `.handoff/`. Run `git diff --name-only d66d570..HEAD` for the exact list.
- The public [Wiki preview](https://github.com/test3457890/StudyGOAT/wiki/Draft-Course-Preview) is live at Wiki commit `e140da051a7f2267a14220b7dca1daeda78930e1`. It points readers to the canonical published catalog and labels draft pages explicitly.
- Local verification is complete. See [latest tests](TEST_RESULTS.md) for the verified application SHA and GitHub Actions links.
- The [PR](https://github.com/test3457890/StudyGOAT/actions/runs/48202090362) and [push](https://github.com/test3457890/StudyGOAT/actions/runs/48202084381) verification runs passed at `2b36e53ec79097611a034a40fd09b9ffc0dd36c9`.
- Deferred additions and priorities are in the [next build notes](NEXT_BUILD_NOTES.md).
- Next action for the current draft: review the 25-row Network+ matrix and government course sources. For a later build, start with the Cisco career-path source and overlap check in the next build notes.
