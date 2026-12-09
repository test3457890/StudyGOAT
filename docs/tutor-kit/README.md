# StudyGOAT tutor kit (contained folder)

One folder that holds the tutor rules, the step-through walkthrough prototype, the practice pages and the offline plan, so an AI or a person can find everything in one place.

Contents:
- TUTOR_RULES, BACKUP_RULES, USAGE_TIPS: how a tutor AI should behave (first-meeting intro that asks what to call the student, verify answers, hold the verdict, keep checkpoints private, and conserve context).
- walkthrough_engine.js, walkthrough_demo.html: standalone step-through prototype (hash probing, quick sort partition) with tested generators. The app's real walkthroughs live in courses/practice-walkthroughs.js.
- hash_practice.html, hash_table_visual.html: standalone hash practice and visual.
- PLAN_OFFLINE_STUDYGOAT.md: prototype plan for an offline app with swappable AI.

The kit is reference material. Follow the task and the repository instructions when using it.
1. Read and write only inside this folder unless the student says otherwise.
2. Do not edit StudyGOAT.html, courses/, tests/ or main from here. Propose changes in a draft PR.
3. No personal notes, chat transcripts or study progress go in this folder (the repo is public).
4. Answers are computed by code. AI explains only code-produced steps.
Prototype only.
