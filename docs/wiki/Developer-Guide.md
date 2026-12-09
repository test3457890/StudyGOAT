# Developer Guide

StudyGOAT is currently a browser-based application written primarily as a single HTML document with embedded CSS and JavaScript. The repository also contains a small static hosting entry point.

## Repository files

- `StudyGOAT.html`: main application, course data, study modes, styles, and optional AI integration code.
- `index.html`: redirects static website visitors to `StudyGOAT.html`.
- `README.md`: repository overview and setup notes.
- `.gitignore`: ignores local-only files.
- `docs/wiki/`: source documents prepared for the GitHub Wiki.

## Run locally

Clone or download the repository. Open `StudyGOAT.html` in a current web browser. No Node.js installation or package build is required for built-in study modes.

## How the application is organized

The source includes several content collections and helper functions:

- `COURSES`: built-in course definitions, including CS 315 and CPSC 222.
- `TOPICS`: study topic metadata and question generators.
- `LESSONS`: guided lessons and examples.
- `BANK` and `GLOSS`: questions and term-definition content.
- Study screens for learning, quizzes, exams, games, and review.
- `CUSTOM`: dynamically created course and topic data.
- Browser local storage for progress and relevant settings.
- Optional Claude environment and Gemini API integration paths.

The HTML includes an embedded StudyGOAT build specification. Read it before changing the data formats or course builder behavior.

## Finding study material

**Topics → Search topics** filters the open course by name, lesson, lecture, or objective code. In **CPSC 315 exam practice**, use **Search practice topics** or **Final Cram → Search Final Cram topics**. Enter selects the first match. Start the round with the button below the picker.

**Practice Test**, **Quiz Prep**, and **Play** have topic filters that keep your selections. **Upload & build → Search existing courses** finds a class, certification, or driving prep course to add documents to. The in-app tutor uses these screen names when giving navigation help.

Long dropdowns now show an inline search automatically when they reach 10 options. This covers course selection in **Transfer course progress** and **Test Review**, plus long topic and settings pickers. Matching-question answer controls stay separate. The **Learning path**, **Videos**, **Organize courses/topics**, certification coverage and reading lists, and longer saved reviews and CS 315 histories also have filters.

## How to build a course from documents

The **Build a new class from your documents** screen creates a browser-saved course shell with a code, name, class type, and optional language. **Add docs** in a course sends new material to that course. Both paths use the same three steps.

1. **Read a batch.** Use readable lecture slides, notes, code, or text-bearing PDFs. Include the lecture number, section, and the instructor's notation where available. For a scanned PDF without a text layer, use a text export or upload clear page images. The app sends the selected material to the configured AI provider and keeps the digest. The digest should record source filenames and page or slide markers, worked examples, rules, and points of uncertainty.
2. **Plan the study areas.** Use only references from the uploaded digest. Group related examples in teaching order, keep the class's actual conventions, and skip areas already covered. A batch can support a single topic. Insufficient material does not count as a completed build.
3. **Build and validate one area at a time.** Follow the JSON template in `sg-build-spec` in `StudyGOAT.html`. Every new area needs notes, a worked lesson with usable steps, and practice questions with an explanation and four distinct choices. The first choice in the JSON is the answer. The app shuffles the choices at display time. Use flashcards for concise terms and definitions. Put traceable C or Python snippets in the question or lesson code field so indentation survives.

For effective practice, write questions with new inputs or scenarios. Ask students to trace a loop, choose the next algorithm step, diagnose a mistake, or compare plausible strategies. Work out each answer and distractor independently. Use an example from the documents to teach the procedure, then vary the numbers or structure in the practice question. Only use the optional runnable code panel for C or Python. Keep source notes separate from generated examples and preserve course-specific conventions.

The upload screen saves successful areas as it goes. If one area fails, its batch stays available for retry, and topics already saved are skipped by name. Refreshing topics built from documents stages the replacements and only applies them after a complete build. A matching title keeps the existing topic ID. **AI Builder** adds proposed questions, lessons, flashcards, and notes to selected existing topics when appropriate. It checks the action and question formats and saves a proposal only after **Apply**.

Uploaded courses and AI additions are personal browser data. Publishing StudyGOAT to GitHub publishes its builder and built-in course content. To create a sourced built-in course, follow the catalog model below and independently verify its citations, objectives, and answer keys.

Run `node tests/course-builder.cjs` with Playwright to check a disposable build from upload through reload. It uses a simulated Gemini response and covers bad source references, a partial failure and retry, failed refresh, code formatting, and proposals to an existing course. For a live provider check, use a small non-private sample and verify the generated lesson and answers against it. A valid output format alone cannot establish factual correctness.

## Adding or editing content

1. Create a branch.
2. Review the build specification inside the HTML file.
3. Change only the intended content or feature.
4. Check that generated questions have a clear, correct answer.
5. Run relevant examples and check for syntax errors.
6. Test study activities and settings in a browser.
7. Open a pull request describing the change.

## Important development considerations

- Keep API keys, tokens, and private records out of the repository.
- Do not add copyrighted exam dumps or restricted course materials.
- Keep the app readable, keyboard-friendly, and usable on smaller screens.
- Test generated answers and random question logic.
- Avoid promising that AI-generated content is always correct.
- GitHub Actions runs content and browser regression checks. GitHub Pages deployment must also be verified.

## Deployment

For GitHub Pages, enable Settings > Pages, choose Deploy from a branch, and select `main` with `/(root)`. Deployment state should be confirmed in GitHub before advertising a live URL.

If you propose architecture changes, document the migration and how existing browser progress will be preserved.


## Sourced content model and adapter

`courses/catalog.json` is the authoring source. `courses/build.cjs` generates `catalog.js`, a classic script that works with both file URLs and static hosting. `courses/integration.js` adapts data to the existing COURSES, TOPICS, BANK, GLOSS and LESSONS objects. It reuses grading, timers, progress and mistake review. The existing `cs315trainer` and `sg_custom` keys are preserved.

Every topic, lesson and question has objective IDs and source/section pairs. The source register includes publisher, title, URL, version, effective date, check date, review deadline, rights and status. Unresolved sources are marked needs-review and cannot support a verified question. Glossary and topic notes inherit their topic references. Coverage is partial even where an objective is listed.

Run `npm run catalog:build`, `npm run catalog:check`, `npm test`, then `npm run test:browser`. Use `npm run catalog:stats` to read the counts directly from source. Content checks validate ID uniqueness, four distinct answers, citation resolution, review dates, objective mapping and generated-data parity. They cannot prove subject-matter accuracy; review each answer against its cited section. Browser tests exercise original and new courses, grading, walkthrough completion, game access, source screens, duplicate-free tests, timeout, missed answers, persistence, keyboard entry and mobile width.

Current known limits: general source dates need recurring review; new tracks are introductory; no full official-pool exam is enabled; no provider-specific WFA protocols; no controlled CAP content. Current CompTIA availability is unconfirmed. A source failure blocks dependent content, not unrelated original courses.

To synchronize Wiki drafts after enabling and initializing the separate Wiki, use `node tools/sync-wiki.cjs` with authenticated Git access. The script only copies managed Markdown pages and verifies the remote commit after push. It does not create credentials or change repository settings.


## Generated status documentation

`node courses/build.cjs` also refreshes marked status tables, summaries and the state directory using `courses/status.cjs`. Edit the source catalog and keep the marked blocks generated. The catalog `updated` date is a content-release date; individual sources retain their own check dates. Counts exclude the original academic learning modules and count shared national material once. Update the short coverage descriptions in `status.cjs` when a track's scope changes. Status checks fail if the committed documentation is stale.
