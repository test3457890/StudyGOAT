# Flight-test modernization: staged development

Owner feedback, December 27, 2026. StudyGOAT must remain genuinely useful in airplane mode. Existing courses, exact question IDs/answers, browser progress, standalone HTML export, ZIP downloads, original launchers and portable updater are the compatibility baseline.

## Current draft

| Work | Draft implementation | Evidence still needed |
| --- | --- | --- |
| Explanations | Shared inert-template allowlist renderer; preserve HTTPS citations and readable formatting, show honest missing-explanation messages | Browser regression across practice, flashcards, exams, missed review, games and malformed backups; pedagogical coverage review |
| Catalog | Consistent category registry, metadata/alias search, conservative typo fallback; preserve hidden/ordered preferences | Directory and search regression across all 95 courses; existing browser tests |
| Ethical hacking | Subject-specific Study teacher, course-specific prompts, per-chapter supplemental instructor library and searches | Individual video link/coverage review; CEH/instructor syllabus alignment remains partial |
| Fonts | OpenDyslexic plus bundled Atkinson Hyperlegible (regular/bold) and Lexend (variable), device-font alternatives | Cold offline browser export test for all bundled fonts; OS font availability varies |
| AI | Explicit Auto, Claude, Gemini, Local, Off; discovery without generation; manual model id and pinned selection; no cloud fallback from Local/Off/Travel; bounded recent context | Real provider credentials and local runtime not exercised; in-flight requests cannot be recalled |
| Local knowledge | Search current course notes without AI; editable tutor preference/language fields | More precise indexed retrieval, bounded persisted summaries and course-scope citations |
| Local model candidates | Loopback-only Ollama text adapter, explicit install commands and model-tag availability test | Pin verified artifacts/digests and model licenses; local runtime hardware acceptance; no mobile claim |
| Voice/languages | Browser voice language selection and local-only voices in Travel Mode | OS/browser voice acceptance; natural voice packs, UI translations and translated course content deferred |
| Local authoring | One starter topic via form; versioned multi-topic JSON template with review/validate/apply; new IDs, no overwrites | Regression for incomplete, malformed, duplicate and hostile packages; broader authoring and authorized source imports |
| Progress | Existing JSON/full backup and transfer retained; optional authenticated encrypted progress file; local restore verifies written progress | Browser Web Crypto tests; manual recovery and larger backups; full session/custom backup still separate |
| Settings | Section jump menu without changing existing modal behavior | Responsive/keyboard browser regression; later dedicated section redesign |
| Updates | Longer previews and backup guidance in hosted and Windows update prompts | Exact-head Windows tests; offline USB installer must verify trusted package authenticity |
| First-run | Existing guided tour expanded to cover government training and search | Selective install/download packs, readiness checks, onboarding profile |
| Cross-device accounts | No new backend, no public progress repo and no shared credential | Design authenticated user-owned service, per-account isolation, encrypted snapshots, conflicts, deletion/export, quotas, signed data migration |

## Local AI setup (optional, not required to study)

On a supported desktop computer: read the Ollama quickstart and the model terms, install the runtime from https://ollama.com/download, and download a selected candidate while online. For example, `ollama pull gemma3:1b`. These are model candidates, not audited or bundled model artifacts. StudyGOAT allows only listed exact tags and does not invoke a pull endpoint. Ollama model tags can be replaced; a tag is not proof of provenance. Never expose the local server on the public network, allow arbitrary browser origins, or install an unverified third-party runtime. On a compatible local system, serve the extracted app from its directory via `python -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/StudyGOAT.html`. Browser local-network policy and runtime CORS policy may require platform-specific configuration; do not disable browser security. Use a narrowly scoped origin configuration only. Keep the same app URL and back up progress first, since a new origin has separate storage.

Settings → AI → Local AI (Ollama); choose a model, click Check installed local model, then test an ordinary tutor question. No cloud fallback occurs. The status check confirms a tag is installed, not that inference or model integrity has been verified. Text-only integration with a bounded context. Small models may be slower or less accurate than cloud models. This is not a native app for iOS or Android and model downloads on all devices are not guaranteed. Travel Mode suppresses cloud AI, connected-account background saves and hosted update checks; external hyperlinks remain available at the student's explicit choice. A Windows startup launcher can still check before the browser opens; open the existing HTML directly when traveling.

Model documentation:
- https://docs.ollama.com/quickstart
- https://docs.ollama.com/faq
- https://docs.ollama.com/capabilities/structured-outputs
- https://ollama.com/library/gemma3 (US; 1B 806 MB, 4B 3.4 GB approximate weights)
- https://ollama.com/library/mistral:7b (France; approx 4.4 GB weights)
- Gemma terms accompany model downloads; Mistral model license must be reviewed at the exact artifact revision. No claim that a license text grants unrestricted use.

## Course authorship and safety

Read [Course Authoring](Course%20Authoring.md). For CISE 320, the supplemental instructor link is Professor Messer's free Security+ video index (https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-comptia-security-plus-course/). Targeted searches support each chapter; they are not verified CEH course videos, and no recordings have been copied or bundled. Keep official NCVEC bank independent of generated practice.

## Cloud data contract and future work

Progress is private. No learner files, tutor memory, credentials, or logs go into GitHub. GitHub remains the app/course release distribution channel. An optional encrypted export uses browser Web Crypto, PBKDF2-SHA256 with a random 16-byte salt and 600,000 iterations, AES-GCM with random 12-byte IV, and authenticated schema marker. The student's passphrase is not persisted. Losing it makes encrypted progress unrecoverable. The progress JSON contains the same progress object as the legacy export, not custom data, active quiz/test browser keys or cloud credentials. The user can move the encrypted file through their own cloud provider or USB manually; not live synchronization.

Automatic synchronization requires a separate service design: individual authentication, per-account access control, least privilege, rate limits, migration/recovery, revision/conflict detection, deletion and data export. Do not embed shared service credentials or use public GitHub issues, repositories or commits as a student database. A private shared repository is not a substitute for per-user authorization. Free-tier limits and ongoing maintenance must be confirmed before deployment. Candidate paths: user-owned encrypted drive files with OAuth or independent authenticated storage with explicit data retention policy.

## Offline manual updates

Keep the existing commit-pinned HTTPS portable installer and manual ZIP procedure. Preserve the old installed folder, use the same app path for progress, export the full backup first. If GitHub is unavailable, retain a complete previously downloaded known-good ZIP and copy it from a USB drive when needed. Do not introduce an automatic arbitrary offline ZIP executor. A future signed package format must verify a pinned trusted signing key before extraction, check exact file digests and allowed paths, validate versions and dependencies, back up app files, and roll back atomically. Signed production package provisioning is a distinct owner/release decision.

## Completion gates for future releases

1. Preserve all question ids, source data, and selected correct answers; compare the independent official PDF.
2. Exercise cold offline startup, exact course registry parity, every answer presentation, missed and saved-session replay, local model denial and no cloud requests, voice fallback, encrypted backup invalid passphrase and tamper rejection, and malformed course packages.
3. Verify Windows portable updater, ZIP and standalone downloads, responsive large-font UI, keyboard operation, and real hardware provider use. Distinguish simulated API tests from live service tests.
4. Keep draft PR until release is authorized and checks pass on the exact head. No green status for an unrun test.
