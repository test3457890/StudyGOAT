# Defensive Preparedness Supplement

`courses/defensive-preparedness.js` adds an optional, self-paced supplemental course (`COURSES.defprep`) loaded dynamically through `courses/integration.js` without modifying existing catalog tracks (`courses/catalog.json` / `courses/catalog.js`), course IDs, answer ordering, saved progress keys, or externally sourced pools.

## Scope and Separation

- **Supplemental educational practice only:** fictional scenarios and original questions.
- **No academic credit or credential claim:** strictly separate from official certifications, agency trainings, and external LMS courses.
- **Offline-first:** pure local JavaScript module with zero network calls or telemetry.

## Public Learning Objectives Mapping

| Unit ID | Title | Public Concept Reference | Original Questions | Drill ID |
| --- | --- | --- | --- | --- |
| `defprep1` | Cyber Hygiene and Account Resilience | CISA Cyber Essentials / NIST CSF 2.0 Protect | 5 | `drill-hygiene-01` |
| `defprep2` | Incident Recognition and Timely Reporting | NIST SP 800-61r3 / CISA reporting basics | 5 | `drill-reporting-02` |
| `defprep3` | Defensive Evidence Handling and Provenance | NIST SP 800-86 static handling and integrity | 5 | `drill-evidence-03` |
| `defprep4` | Continuity, Offline Readiness, and Recovery Drills | FEMA and NIST continuity/tabletop concepts | 5 | `drill-continuity-04` |

Total: 4 units, 4 guided lessons with worked fictional scenario drills, 12 glossary cards, and 20 original 4-choice questions.

## Verification

Run the existing repository validation plus the new unit test:

```bash
npm run test:pool
npm run catalog:check
npm test
```

`tests/defensive-preparedness.cjs` verifies course separation metadata, unit/question/glossary/lesson counts, distinct answer choices, provenance disclaimers, dynamic loading in `courses/integration.js`, and saved-course restoration (`S.course === 'defprep'`).

## Current draft integration

The supplemental program appears in Classes alongside other non-catalog study material, clearly described as supplemental with no official credit. It is included in full and smaller self-contained exports, like the existing built-in classes. `npm run test:browser -- defensive-preparedness-browser` exercises the visible directory, four scenario drills, grading, saved progress and offline export. Exact-head CI and manual accessibility review remain release requirements.
