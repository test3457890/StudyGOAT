# Latest verified tests

## Application commit `1f3be0a45bb5b27d3528c6aa3dc46d7bd9541970`

- Passed locally on the final code tree: catalog build, repeat-build hashes for the generated app catalog/README/Network+ matrix, generated documentation consistency, and all eight `npm test` scripts.
- Passed a negative test: changing the generated README count caused `npm run catalog:check` to fail. Restored and rechecked the README.
- Passed `npm run test:pool` on Windows with a checksum-verified portable Poppler and UTF-8 enabled. All 409 prompts, choices and keys match the source PDF.
- Verified that the updated public Wiki shows the draft labels and points to the intended course catalog.
- Final Chromium and GitHub Actions results are pending. No manual assistive-technology or cross-browser review was performed.

## Initial draft `d66d57042560e826d5cb9a524f3d8f6562db5b14`

- Local `npm test` passed.
- GitHub Actions passed [push](https://github.com/test3457890/StudyGOAT/actions/runs/48189835657) and [PR](https://github.com/test3457890/StudyGOAT/actions/runs/48189828538) verification, covering the pool, unit suite and Chromium browser suite.
