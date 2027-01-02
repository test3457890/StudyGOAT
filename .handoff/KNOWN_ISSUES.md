# Known issues and limitations

## 2026-12-30 stabilization

- Low: after a few actions, such as closing some messages, keyboard focus returns to the start of the page.
- Low: Reset all progress keeps the separate CS 315 offline quiz and exercise.
- The safety copy is written within half a second. An answer given in the last moment before a crash can still be lost.
- The safety copy is on the same device. Clearing browser data removes both records, so a downloaded backup is still needed.
- Playwright's WebKit is close to Safari but is not Safari. Windows Edge hosted app update and saved-state preservation were verified on January 2, 2027. Other real-device workflows, phones, tablets, Safari, screen readers, installed voices, live Gemini and local models remain unverified.

## 2026-12-28 modernization stack

- Not run by anyone yet: live Gemini, a real local model, installed offline voices, screen readers, phones, tablets, Safari, Firefox, and the Windows taskbar icon.
- Menu translations are a preview without native speaker review. Lessons and questions are English only.
- A smaller copy cannot add courses. Build a new copy from the full app.
- Python examples download Pyodide 0.26.2 from jsDelivr without an integrity check. They run in a worker without access to saved data. The worker can still make web requests.
- Single-file copies download the document readers from cdnjs with a hash check. Full copies use `assets/vendor`.
- The Gemini key is stored in the browser without encryption.
- No account sync, signed packages, or voice packs. See [sync design](../docs/Sync%20Design.md), [updates](../docs/Updates%20and%20Recovery.md) and [AI and voice](../docs/AI%20and%20Voice%20Guide.md).
- The repository has no project license. Third-party files keep their own licenses in `assets/vendor` and `assets/opendyslexic.js`.

## 2026-12-27 flight-test draft

Desktop loopback AI needs external Ollama runtime and browser-origin permission; model tags and response behavior are not audited. No automatic model downloads, mobile inference, background sync, complete translation or signed USB update feature. Encrypted exports contain progress only; use existing full backup for custom material. Existing browser taskbar icon remains controlled by Edge installation. See roadmap for unverified features.

## 2026-12-27 portfolio updater draft

Existing downloaded launchers must be refreshed manually once to obtain the new self-update-capable launcher. Documentation-only skipping uses optional GitHub compare metadata; unavailable or potentially incomplete comparisons fall back to the existing confirmation. Portable main archive remains HTTPS/commit-pinned, not signed release verification. No signing key is provisioned.

## 2026-12-27 Windows startup checks

The Windows prompt tracks main revisions, including documentation changes. Opening the HTML file directly skips the Windows launcher.


- The Windows offline prototype covers hash table insertion and quicksort partitioning. It stores the offline quiz and one editor exercise in its own browser keys. The exercise JSON transfers its template and inputs. GitHub sync, shared progress backup, other templates and optional AI engines remain future work.
- Keep version 1 probing and partition conventions and their visible walkthroughs compatible with saved version 1 inputs. Register a new generator version before changing that contract.

- The DoD modules provide supplemental study. Learners use the assigned official training for credit.
- Network+ maps all 25 N10-009 objective headings and includes five synthetic interactive cases. The [matrix](../docs/wiki/Network-Plus.md#objective-coverage-matrix) shows remaining practical work. Live equipment practice and independently audited bullet-by-bullet coverage remain open.
- CISA lists **Cyber Supply Chain Risk Management for the Public**. Direct launch, guest access and any provider completion record remain unverified. See the [provider verification notes](../docs/wiki/Training-Expansion.md#provider-verification-and-open-items).
- AttackIQ’s signed-in module list and simulator launch, Qualys account-specific lab and exam access and passing score, and exact SANS dates and individual admission remain open. StudyGOAT provides independent prep and awards no credentials or official credit.
- Chromium automation covers navigation, keyboard use and the browser accessibility tree for selected flows. Manual screen reader and cross-browser audits remain open.

- Practice walkthroughs are a prototype. Some variants use a short explanation sequence instead of a question-specific animated state. Exact traces are in memory, so a restored saved quiz can show the explanation sequence for an older question.
