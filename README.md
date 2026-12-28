# StudyGOAT

StudyGOAT is an independent browser-based learning platform with lessons, quizzes, flashcards, games, mistake review, and saved progress. Its learning library includes data structures and algorithms, discrete mathematics, ethical hacking, certification preparation, and selected driving topics for all 50 states and DC. Built-in lessons and practice work without an AI key.

## Lightweight and space-saving by design

StudyGOAT keeps your device storage free by running as a compact browser app instead of a heavy desktop installer:

- **No gigabytes of bundled video:** Video lessons stream on demand from YouTube links instead of downloading large MP4 files onto your computer.
- **Fast, lightweight updates:** The hosted app stays current when refreshed and includes built-in update checking in **What's new**, so new lessons and video libraries arrive without reinstalling anything.
- **Tiny local footprint:** Only your study progress and notes are saved locally in your browser, with an optional lightweight JSON backup export.

## Independence and responsible use

StudyGOAT is not an official university course or an endorsed institutional resource. It supports independent learning and does not award academic credit or credentials. Some original academic modules were developed with reference to university course materials, including supplied lecture material and quiz examples; see the content notes and changelog for provenance. Redistribution permissions for those inputs have not been independently verified. Use only materials you are authorized to share or upload, and follow applicable academic integrity and intellectual property policies. Do not use the application to obtain unauthorized assistance on graded work.

[Open StudyGOAT](https://test3457890.github.io/StudyGOAT/StudyGOAT.html), follow the [illustrated download and study guide](docs/Download%20and%20Study%20Guide.md), or [check coverage by course](docs/wiki/Coverage-Checklist.md). The hosted app receives published updates when reopened or refreshed. Downloaded local copies require a new download to update.

Choose **Take a tour** from the main menu for a guided walkthrough that highlights controls and waits for you to use them. Course navigation is grouped by task, and existing study areas in Upload & build are grouped into classes, certifications and driving prep. **Feedback** saves a local copy and opens an email draft addressed to `techtipsalwaysoutside@protonmail.com`; you must press Send in your mail app. The static site cannot deliver email in the background.

## Development approach and test libraries

CAP study content offers a familiar subject area for checking Quizlet-style study tools. Reviewing question-to-answer links, duplicates and category placement here helps expose problems in the shared study workflow. Source checks and repeatable tests are still needed before treating any answer as reliable.

The driving-preparation library provides a broader test case for jurisdiction-specific variations, course search, content loading and progress tracking. Use these modules and synthetic fixtures for regression tests before changing shared study code. A passing test does not establish that every question is accurate.

CAP study content is based on public references and original practice material; it does not reproduce controlled tests, grant official credit, or imply CAP approval. Prior familiarity with the subject is useful for spotting errors but is not a substitute for source checks.

### Why all 50 states and DC?

The driving-preparation library also serves as a broad regression-testing surface. Its many jurisdiction-specific modules exercise course selection, search, content loading, quiz delivery, and progress tracking across different datasets. The development goal is to reproduce and diagnose bugs using these modules before making changes to the academic and certification study banks relied on for day-to-day learning. This reduces the need to edit core study material during testing; it does not guarantee isolation or eliminate the need for backups and regression checks. Driving content remains a partial educational resource, not an official licensing course.

## Screenshots

Screenshots use fresh browser profiles and built-in study material. See the [CS 315 exam tools](docs/screenshots/README.md#cs-315-exam-practice-and-paper-study) and [full gallery](docs/screenshots/README.md).

| Course library | Guided finite-state machine lesson |
| --- | --- |
| [![Course library](docs/screenshots/course-library.webp)](docs/screenshots/course-library.webp) | [![Guided finite-state machine lesson](docs/screenshots/guided-lesson.webp)](docs/screenshots/guided-lesson.webp) |

| Multiple-choice practice quiz | Course library on a phone-width screen |
| --- | --- |
| [![Multiple-choice practice quiz](docs/screenshots/practice-quiz.webp)](docs/screenshots/practice-quiz.webp) | [![Course library on a phone-width screen](docs/screenshots/phone-course-library.webp)](docs/screenshots/phone-course-library.webp) |

| Today dashboard | Tree Traversal |
| --- | --- |
| [![Today dashboard](docs/screenshots/daily-review.png)](docs/screenshots/daily-review.png) | [![Tree Traversal](docs/screenshots/tree-traversal-game.png)](docs/screenshots/tree-traversal-game.png) |

| “I don't know” answer review | Paused Blitz game |
| --- | --- |
| [![A missed quiz answer saved for review](docs/screenshots/quiz-unknown-review.png)](docs/screenshots/quiz-unknown-review.png) | [![Blitz timer paused](docs/screenshots/blitz-pause.png)](docs/screenshots/blitz-pause.png) |

## Ethical hacking and penetration testing

The ethical hacking learning module contains 11 chapter topics, guided lessons, 22 flashcards and 44 original questions aligned to the chapter structure of Santos and Gregg's *CEH Certified Ethical Hacker Cert Guide*, fifth edition (© 2026). Use **Learn**, **Practice**, **Today**, **Recall Sprint** and **Build exam**; progress and backups work the same way as other courses. [Chapter coverage and study steps](docs/wiki/CISE-320-Ethical-Hacking.md) explain what is included and what remains unverified against the original course syllabus. These are original introductory questions, not textbook or instructor test questions.

## CS 315 data structures and algorithms practice

Open **Classes → CS 315 → CPSC 315 exam practice**. Choose a focused topic, a mixed set, or a 25-question cumulative review. The original study prompts cover Big O, hashing, stacks and queues, linked lists, sorting, recursion, trees, graphs, and the remaining final review topics.

**Write C code** provides short C function prompts and reference solutions in a rule-and-example format informed by supplied university study sheets. Drafts save as you type. There is no C compiler or automatic grading; compare your code to the reference and test the listed edge cases. A discrete mathematics study sheet informed the explanation format, not the algorithms subject matter.

- **Exam mode** combines multiple choice and Draw it with an optional timer. Get a score out of 100, explanations, and a **Review again** list after finishing.
- **Kahoot-style speed round** mixes four question types in three minutes.
- **Draw it** checks answers, shows the worked steps, and prints a blank one-page worksheet for pencil practice.
- **Cheat sheet** builds a printable 10-inch-wide by 8-inch-tall landscape page from the notes you select.

Use **Final Cram** to revisit misses, or **Completed attempts** to reopen saved results. The separate **Practice Test** uses **Completed tests**. Under **Videos**, search for Sorting, Hash Tables, B-Trees, or Sets to find the updated resources. [CS 315 study steps](docs/Download%20and%20Study%20Guide.md#prepare-for-a-cs-315-exam).

Browser progress belongs to the browser profile and page address. **Settings → Download full backup** saves progress and custom course material. Keep a private copy on another drive or device so it survives loss of this PC or its browser data. The public app has no StudyGOAT sign-in. [Backup and restore guide](docs/Download%20and%20Study%20Guide.md#moving-or-restoring-progress)

## Study upgrades

Open **Settings → Readability** to preview and choose a font, theme, text size, or spacing. The original dark theme is the default. The optional **Show extra lesson formats for CS 315 tree traversals** setting adds a short summary, a described diagram, and a worked example to the Preorder, Inorder, and Postorder lessons.

Walkthrough lessons now show a title, goal, step progress, and optional **Read this step** controls. Practice prompts, Learn prompts, and flashcards have their own read aloud button. Playback uses your browser's speech synthesis voices, with pause, stop, voice selection when available, and a saved reading speed. Audio starts only when you ask for it.

In **Play**, try **Recall Sprint**: answer from memory, reveal the answer, then self grade. Remembered cards return after 1, 3, 7, and 14 days; missed cards are available again immediately. This mode uses the existing saved progress and works in the app's single HTML export. [See the research and prioritized feature roadmap](docs/Study%20Strategy%20Roadmap.md).

## Daily review and new study modes

Use **Today** in a course for due cards, new cards, saved mistakes, weak topics, and an audio playlist. **Build exam** lets you choose 5, 10, or 20 questions and include multiple choice, select-all, and written answers where those formats exist. It saves an unfinished session and explains the answers after submission. Written answers currently use strict matching, and select-all questions require the complete correct set.

In **Play**, use **Tree Traversal**, **Graph Explorer**, and **Sorting Steps** to practice algorithm order, or **Audio Recall** to hear a question, recall the answer, then reveal it. After a missed question, choose a reason and optionally save a private note. **Feedback** lets you save product suggestions locally and download a JSON file to share intentionally. [Product position and AI handoff](docs/Product%20Position%20and%20AI%20Handoff.md) describes competitors, current features, known limits, and the next steps for maintainers.

## Saved results, breaks, and reviewed practice

**Settings** checks browser saving and downloads a private JSON backup that you can restore in another browser. Stay on the same hosted URL in the same regular browser for automatic saved progress across restarts. File URLs and private browsing can store results differently; follow the [guide](docs/Download%20and%20Study%20Guide.md) for reliable downloaded use.

**Breaks** has saved focus and rest timers, an optional daily reminder while StudyGOAT is open, and an optional calendar file for reminders after closing it. Browser notifications need permission and an open compatible secure page. **Today** shows delayed self-graded recall and a time estimate based on the time spent on cards. Tree, graph and sorting challenges use generated examples checked against independent references. **Build exam** includes additional curated questions, listed written equivalents, and a labeled tree diagram. [Content reporting](docs/Content%20Review%20and%20Reporting.md) is opt-in.

## Download and install

On Windows, open the [hosted StudyGOAT app](https://test3457890.github.io/StudyGOAT/StudyGOAT.html) in Microsoft Edge. Choose **Settings and more (⋯) → More tools → Apps → Install this site as an app** for a separate window. From that window’s menu, choose **Pin to taskbar** to get a StudyGOAT button with the goat icon. See [the Windows setup guide](docs/Download%20and%20Study%20Guide.md#install-on-windows-and-pin-to-the-taskbar) for the full steps. The hosted copy receives published updates when reopened or refreshed.

For an offline copy, use **Code → Download ZIP** on [GitHub](https://github.com/test3457890/StudyGOAT), extract the whole ZIP to a permanent folder, and open `StudyGOAT.html`. Keep its `courses` folder beside it. On Windows, right-click the ZIP and choose **Extract All**; on macOS or Linux, use the system archive extractor. There is no Node, Python, account, or AI key requirement for built-in study. Downloading just `StudyGOAT.html` leaves out the course scripts.

### Windows startup checks

For an extracted ZIP on Windows with Microsoft Edge, run `scripts/install-studygoat-shortcut.ps1` from PowerShell to create or replace the **StudyGOAT** Start menu shortcut. Open that shortcut to check GitHub on each launch. For a new revision on `main`, review the installed and incoming versions and the latest release highlights before you choose. For same-version changes, the prompt shows the latest GitHub commit title. Choose **No** to open the saved copy and ask again next time. If GitHub is unavailable, the saved copy opens automatically. A first launch without a recorded revision may offer to sync the current copy.

Close other StudyGOAT windows before accepting. The portable updater backs up replaced files and updates the app and course files only. Opening `StudyGOAT.html` directly skips the launcher. **What’s new → Check for updates** can still preview a newer published build. The hosted app checks at startup and asks before refreshing. For Git checkouts, use `scripts/open-studygoat.cmd`.

For reliable progress in a downloaded copy, use the same browser and app address each time. [Step-by-step download, local server, backup, and update instructions](docs/Download%20and%20Study%20Guide.md) cover ZIP and Git installs. On Windows, launch downloaded copies with `scripts/open-studygoat.cmd` to check GitHub before opening the app. Back up progress in **Settings** before moving to a different browser, folder, or address. `index.html` redirects to the app on static hosting.

## Study program status

<!-- STUDYGOAT TABLE START -->
Catalog updated 2026-12-08. 95 built-in courses: 3 academic selectors plus 92 catalog tracks. The catalog tracks have 691 guided lessons and 1,812 original questions. These two totals exclude academic modules and the separate NCVEC pool. Partial driving tracks cover 50 states and DC, with shared national foundations counted once. Full-manual reading checklists are listed in the driving directory. Technician includes 409 public-domain NCVEC questions in a separate pool. Certification, government and driving materials have partial instructional coverage. Official credit or licensing comes from the issuing provider.

### Academic courses

| Course | Built-in material |
| --- | --- |
| CS 315 | Nine core algorithm topics with guided examples, practice and the separate final exam lab |
| CPSC 222 | Discrete structures, including eight FSM topics with 16 lessons and 64 original questions |
| CISE 320 | Eleven ethical hacking chapters with 11 lessons, 11 tabletop labs and 44 original questions |

### Certification and licensing prep

| Track | Lessons | Original questions | Coverage |
| --- | ---: | ---: | --- |
| Security+ SY0-701 | 53 | 172 | Selected foundations mapped to all 28 SY0-701 objectives; every objective remains partial |
| CompTIA Network+ N10-009 | 30 | 80 | 25/25 objective headings mapped; five interactive cases and weighted practice; selected practical coverage |
| FAA Part 107 | 61 | 210 | 17-task/176-code ACS inventory with detailed search and historical Figure 59 practice; selected rules, weather and operations |
| CAP Cadet Study | 52 | 212 | Selected lessons in 16 Learn to Lead chapters and seven aerospace foundation banks |
| Wilderness First Aid | 12 | 36 | Provider-neutral scene safety, heat/cold, lightning and altitude recognition |
| Amateur Radio Technician | 78 | 106 | All 35 groups have guided lessons; all 409 pool items have explanations, with diagrams and 35-group practice exams |
| Cisco Junior Cybersecurity Analyst prep | 12 | 36 | All six Cisco path areas mapped to selected defensive skills; three interactive cases with synthetic evidence |
| Cisco Networking Basics prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Cisco Endpoint Security prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Cisco Network Defense prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Cisco Cyber Threat Management prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| IBM Cybersecurity Fundamentals prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| AttackIQ MITRE ATT&CK Foundations prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| OPSWAT Introduction to Critical Infrastructure Protection prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Blue Team Junior Analyst Pathway prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Qualys Vulnerability Management and VMDR prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Microsoft Applied Skills Defender XDR prep | 2 | 4 | Independent supplemental practice for the listed provider course. |

### Government training prep (supplemental)

| Track | Lessons | Original questions | Coverage |
| --- | ---: | ---: | --- |
| DoD Mandatory CUI Training prep | 7 | 14 | Seven topic lessons and original scenarios; supplemental study |
| DoD Cyber Awareness Challenge prep | 7 | 14 | Seven topic lessons and original scenarios; supplemental study |
| Cyber Supply Chain Risk Management prep | 7 | 14 | Seven topic lessons and original scenarios; supplemental study |
| Counterintelligence Awareness and Reporting prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Insider Threat Awareness prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| DoD OPSEC Awareness prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Introduction to Industrial Security prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Introduction to Information Security prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Introduction to Physical Security prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Introduction to National Security for Security Practitioners PS113.16 prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Unauthorized Disclosure and CUI prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| DoD PII Safeguarding prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Introduction to Risk Management Framework prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-100.c Incident Command System prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-200.c Initial Response ICS prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-700.b NIMS prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-800.d National Response Framework prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-230.e Emergency Management Fundamentals prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-120.c Introduction to Exercises prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-130.a Exercise Evaluation prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| FEMA IS-907.a Active Shooter Awareness prep | 2 | 4 | Independent supplemental practice for the listed provider course. |
| Workplace Security Awareness | 2 | 4 | Retired FEMA course. Independent CISA-based topic refresher. |
| Critical Infrastructure Insider Threat Awareness | 2 | 4 | Retired FEMA course. Independent CISA-based topic refresher. |

### Driving programs

| Track | Lessons | Original questions | Coverage |
| --- | ---: | ---: | --- |
| Driving Safety Foundations | 4 | 16 | Shared national safety principles; not state-specific permit prep |

51 state and DC tracks with 308 selected lessons and 782 original questions. National foundations are counted once. See the [complete state and DC driving directory](docs/wiki/Coverage-Checklist.md#state-by-state-availability) for every jurisdiction and its partial coverage.
<!-- STUDYGOAT TABLE END -->

See the [Network+ objective coverage matrix](docs/wiki/Network-Plus.md#objective-coverage-matrix) for worked lessons, practice mappings and remaining gaps. Maintainers can run `npm run catalog:stats` for the source-derived totals and `npm run catalog:check` to verify the generated documentation.

The [Cisco Junior Cybersecurity Analyst prep guide](docs/wiki/Cisco-Junior-Cybersecurity-Analyst.md#coverage-and-overlap) maps the six course areas and shows where Network+ already covers the fundamentals.

See the [federal, cybersecurity and emergency management guide](docs/wiki/Training-Expansion.md) for the new modules, provider links and SANS application information.

New tracks include source links, objective or theme mappings, coverage gaps, glossary cards, worked scenarios and original practice. Practice-test size depends on the available bank; shorter supplemental modules have six questions each. Timers are optional practice pacing. Raw scores do not reproduce official scoring or establish readiness.

Current CompTIA V7/V8 pages returned 403. The accessible SY0-701 objectives document is version 6.0; latest revision and exam availability require rechecking. No SY0-801 track is offered.

Technician includes all 409 NCVEC public-domain pool questions and three diagrams from the revised release hosted by KP4ARA Laurel VE Team. Separate 35-question practice exams sample one question per official group. The teaching course now includes 70 guided lessons across all 35 published groups, in addition to its eight earlier lessons. Independent review and practical instruction remain pending. WFA is provider-neutral and excludes treatment algorithms, medication doses and evacuation thresholds pending provider and clinical review. CAP content uses public national pages and excludes controlled exams. StudyGOAT awards no credentials or official credit and has no affiliation with the named providers.

## Documentation

- [Detailed coverage checklist](docs/wiki/Coverage-Checklist.md)
- [Source register](docs/Source%20Register.md)
- [Coverage and development roadmap](docs/wiki/Roadmap.md)
- [Changelog](CHANGELOG.md)
- [Developer guide](docs/wiki/Developer-Guide.md)
- [Download and installation guide](docs/Download%20and%20Study%20Guide.md)
- [Wiki source pages](docs/wiki)
- [Publication status](docs/Publication%20Status.md)

## Progress and optional AI

Existing progress keys are preserved. Progress saves in this browser's local storage. Clearing storage or changing browsers can remove or separate it. Use Settings backups before moving devices.

Custom classes and topics built by AI or restored from a backup are treated as untrusted input. Class and topic labels are displayed as text, color is limited to a six-digit hex value, and restored identifiers must use the app's generated `u` prefix and safe characters. Invalid identifiers are retained in the backup data and reported on the main menu, but cannot be opened. Keep backups private because they can contain personal study material. Review any backup from another person before importing it.

For the owner's Windows browser and visual review, use the [Windows test checklist](docs/Windows%20Test%20Checklist.md). Its boxes are pending manual tests.

The original academic learning modules and custom-course tools retain optional Gemini and Claude integrations. They require configuration and do not automatically work on GitHub Pages. Gemini keys are stored in local storage, not a secure vault. Never publish keys, private records, employer files or controlled test material.

The new built-in tracks use checked static content. Their navigation omits AI generation controls, and registration restores their sourced banks after custom-course updates so generated additions are not silently treated as verified.

## Development checks

```sh
npm install
npx playwright install chromium
npm run test:pool
npm test
npm run test:browser
```

The pool comparison requires Python 3 and Poppler's `pdftotext` command (on Ubuntu, install `poppler-utils`). Set `CHROMIUM_PATH` if using a system Chromium. To edit content, change `courses/catalog.json`, run `node courses/build.cjs`, and rerun checks. GitHub Actions runs the browser suite on Ubuntu 24.04.

The FAA course also has a detailed searchable 176-code ACS reference and six original questions using the FAA's published historical Figure 59 testing chart. Related lessons remain partial; the chart is not for navigation.

## Hosting and Wiki

The [live StudyGOAT application](https://test3457890.github.io/StudyGOAT/StudyGOAT.html) is published over HTTPS from the root of `main` on GitHub Pages. Open **What’s new** from the main menu to check the running build.

The [live Wiki](https://github.com/test3457890/StudyGOAT/wiki) provides study guides and navigation. Use the [versioned documentation](docs/wiki/README.md) for the coverage and development guides that ship with this branch. The Wiki is published separately.

The repository has no project license. No license was added.

## Academic learning modules and recent content

The discrete mathematics module includes eight added finite-state-machine topics, 16 lessons, 64 questions and an interactive turnstile/DFA/keypad lab. Moore state outputs, Mealy transition actions, Petri-net resources and the 3, 1, 4, 1 keypad model extend the earlier FSM material. Source lecture files and professor names are not published.

The November 12 driving batch adds selected Alabama, Alaska, Arkansas, Colorado and Connecticut content. Coverage remains incomplete. See the coverage checklist for source editions and the remaining state-by-state inventory.

The next November 12 batch adds selected Delaware, Georgia, Hawaii, Idaho, Illinois, Indiana, Iowa and Kansas lessons. The generated inventory above reflects actual courses, not just directory entries. Source dates and unresolved edition checks remain explicit.

November 12 continuation: Kentucky, Louisiana, Maine and Maryland now each have four selected lessons and eight original questions. These partial courses do not replace complete current manuals or licensing checks. Exact state names and postal abbreviations take priority over substring alternatives in driving search.

November 12 Technician completion: all 409 public-domain NCVEC questions, all three diagrams, four published corrections, group/ID search and saved missed-only review. Practice exams sample one question from each of 35 groups and reveal the answer key after submission. An optional 45-minute study timer is a StudyGOAT choice, not an official time limit. Original StudyGOAT explanations now cover all 409 questions, with worked calculations, diagram-symbol descriptions and study/post-exam feedback. All 35 published groups now have guided teaching sequences; independent review and practical instruction remain pending. See the [Technician Wiki](https://github.com/test3457890/StudyGOAT/wiki/Amateur-Radio-Technician).

November 12 FAA operating-rules expansion adds 16 lessons and 64 original questions on night/twilight, Categories 1-4 over people, moving vehicles, preflight, reporting and waiver limits. FAA totals are 35 lessons and 146 questions. This remains partial drone-certificate preparation, with full ACS/chart coverage and independent review pending.


November 12 all-state expansion: the remaining 27 states and DC now have four selected lessons and eight original questions each. Every state and DC has its own source-linked introductory course, alongside the once-counted national foundations. This adds 112 lessons and 224 original questions. Full manuals, licensing requirements, law updates and independent instructor review remain pending. See [All State Driving Prep](https://github.com/test3457890/StudyGOAT/wiki/All-State-Driving-Prep) and [Driving Source Review](docs/Driving%20Source%20Review.md).


## Saved study paths and applied exercises

Use Open saved study path on a course home screen. The paths cover all 28 Security+ objective areas, 17 FAA ACS tasks, 16 CAP leadership chapters and seven aerospace module reading assignments, nine WFA provider-follow-up topics, all 35 Technician groups, and 13 manual-reading areas for each state and DC. Reading checks persist in existing progress and Settings backups. They record personal preparation, not graded mastery or official eligibility.

Security+ includes access review plus fictional log-triage, allowlist and baseline exercises. Part 107 adds a synthetic altitude-reference chart lab. The Technician study path links both guided group lessons and practice for the exact published group. See [Completion Review](docs/Completion%20Review.md) for remaining curriculum and independent-review requirements.


The current release adds selected lighting/night-visibility study across 50 states, seven CAP aerospace foundation banks, and weighted 90-question Security+ / 60-question Part 107 multiple-choice practice with raw study-area results. These selected banks do not establish full curriculum completion. See [completion review](docs/Completion%20Review.md).
