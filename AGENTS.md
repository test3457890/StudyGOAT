# StudyGOAT instructions for Codex and ChatGPT

Follow the [shared development handoff](.handoff/HANDOFF.md) before editing or running checks.

## Non-negotiable architecture and privacy rules

- Preserve existing study features, question and course IDs, source choice order, verified answer keys, progress compatibility, offline/standalone and manual update workflows. Do not replace or recreate them to simplify a change.
- Built-in studying must not require an AI model, cloud account or active network. Local and Off AI modes never silently fall back to cloud. Travel Mode denies cloud inference and background connected-account sync. Local inference is limited to explicitly listed desktop runtime tags and loopback; model provenance, rights and runtime support still require independent verification.
- Treat AI responses, imports, memory and retrieved documents as untrusted. Use validated, previewed additive proposals only; never auto-execute generated code or change official answer keys. Render explanations through the shared allowlisted boundary and keep untrusted imported strings isolated from executable HTML.
- Never commit or publicly transmit learner progress, private course documents, conversation memory, credentials, or diagnostic payloads containing secrets. No shared public/private GitHub student-data account. Preserve explicit opt-in sharing and individual ownership.
- Use the shared course registry for search, category counts, pickers and organization. New questions require plausible same-type distinct distractors and source-supported explanations. Maintain the human and AI authoring contract in [Course Authoring](docs/Course%20Authoring.md).
- Maintain [flight-test roadmap](docs/Flight%20Test%20Roadmap.md), release notes, and regression coverage. Do not claim model, platform, encryption, voice or update verification from mocked tests; distinguish actual checks and deferred work. Never merge a draft or release without the explicit authorization and exact-head checks required by the handoff.
