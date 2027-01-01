# StudyGOAT course authoring

The built-in catalog uses `courses/catalog.json`. Run `npm run catalog:build` and `npm run catalog:check` after a reviewed catalog change. Academic, official pool and original practice sources have separate provenance contracts. Never use a course package to change an existing built-in course or official answer key.

A normal learner may open Upload & build, choose Create or import a course without AI, and fill in the form, paste a text outline, or import the example JSON template. Preview the content, and apply it as a new local course. The template schema is `studygoat-course-v1` and shares the existing app topic validator. A course contains code, name, kind (code/math/other), optional tags and 1 to 50 topics. Each topic needs a name, source note (lec), notes, worked lesson steps, and unique four-option questions. Glossary terms and additional lessons are optional. Packages are bounded to 2 MB in the import picker. The importer generates new IDs rather than accepting external IDs, so it cannot overwrite built-in content. It does not import executable scripts, learner progress, or credentials. Imported material is not independently endorsed or fact checked.

## Text outline

**Create a course without AI** also accepts a plain text outline. People and AI can write it in any editor. Every error names its line.

```text
Course: DEMO 101 | Example course
Type: other
Tags: example, units

# Unit conversion
Source: Original author example

## Notes
- One kilometre equals 1,000 metres.

## Lesson: Convert kilometres to metres
- Multiply kilometres by 1,000.

## Flashcards
Kilometre :: 1,000 metres

## Questions
Q: How many metres equal 2 kilometres?
A: 2000
- 200
- 20
- 1002
Why: Multiply 2 by 1,000 because one kilometre has 1,000 metres.
```

`Type` is `code`, `math` or `other`. Use one `#` heading for each topic. The `A:` line is the correct answer and the three lines after it are wrong answers. The form, outline and JSON file share the same checks and preview. The preview lists questions that already exist in any course. It does not check facts. Topics can be added to an existing custom course. **Share one of my courses** saves course content as JSON without progress.

## Required review

- Use only authorized material; record the actual source, version and page/section.
- Correct option is always index zero in the original bank. The engine shuffles display choices. Never rewrite historic answer mappings. Check every answer and explanation independently.
- Keep choices distinct, plausible and matching the question type. For a numeric count, use plausible numeric alternatives. Do not invent unrelated fillers.
- Explain the decisive rule and common misconception. Missing explanations should be honestly marked for review, never fabricated. Use plain text or the supported limited markup; no executable HTML, scripts, external embeds, or generated links without verification.
- General subjects use Study teacher, math uses Math tutor, and coding classes use Coding teacher. Avoid forcing coding lessons into unrelated subjects.
- Add topic-relevant resources, tags and verified links. Searches are clearly searches, not claims that a particular video exists.
- Explain partial coverage. Never claim an official credential or course completion based on private self-study.
- Tests must cover malformed imports, duplicate questions, answer mapping, category visibility, source citations, and standalone export. All new data must remain usable without AI.

For AI development, the canonical in-app topic JSON template is in `StudyGOAT.html` at `sg-build-spec`. Human and AI contributions share the same validation and review rules. Changing the template or renderer requires a matching regression test and updates to this document.
