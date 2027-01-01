# AI, memory and voice

## AI choices

| Choice | Where questions go | Falls back to another service |
| --- | --- | --- |
| Off | Nowhere. The tutor shows matching course notes | No |
| Local (Ollama) | This computer only | No |
| Gemini | Google, with the student's own key | No |
| Claude | Only inside Claude | No |
| Automatic | Claude inside Claude, otherwise Gemini if a key is saved | Never picks local AI or switches from it |

Travel Mode blocks cloud AI whatever the choice is. An optional daily limit counts Gemini requests in this browser. It is not a billing control.

The tutor searches the course on the device, sends the few parts that match, and shows them as sources. A citation means that text was supplied. It does not prove that the model used it correctly.

## Local models

Settings lists candidates from Google, Meta, Microsoft, NVIDIA and Mistral with approximate size, memory and license. StudyGOAT does not download, bundle or redistribute a model.

- **Checked:** publisher, listed size and license name from public listings. The Llama 3.2 license text still needs to be read at its source.
- **Not checked:** speed, answer quality and real memory use. No model was run during development. Automated tests use a simulated local server.
- Sizes and tags can change. The app shows the installed digest so it can be compared with the publisher's page.
- Phones and tablets are not supported for local AI.

## Memory

AI memory is a list the student controls. It holds up to 100 short entries. The student can view, edit, turn off, delete, export and import them. Matching entries are added to a request. Memory does not retrain a model. Entries that look like keys or passwords are refused.

## Safety limits

These are enforced in code, not only in the prompt:

- AI output is text. The app gives models no tools, files or network access.
- Imported documents, notes and memory are marked as data in the prompt. This lowers the risk of hidden instructions. It does not remove it.
- AI can propose additions only. They are checked, shown, and saved after the student agrees. Official questions and answers cannot be changed.
- Python examples run only when the student presses Run. They run in a separate worker that cannot see the page, saved progress or a saved key, and they stop after 30 seconds. They can still make web requests, so read unfamiliar code first.
- Uploads over 100 MB, and documents that unpack to more than 60 MB of text, are refused.

## Voices

Read aloud uses the voices that the browser and system provide. The list marks each voice as on this device or online, as the browser reports it. **Use only voices installed on this device** and Travel Mode never use an online voice. If no installed voice fits the language, nothing plays and the app says so.

Separate voice packages were considered and not added:

- A browser page cannot install a system voice. Students can add voices in Windows, macOS, Android or iOS settings at no cost.
- A bundled speech engine would add tens of megabytes for each voice, need a license check for each voice, and need testing on slow computers.
- If system voices prove too weak in real use, test one small open voice engine as an optional download in its own pull request.

## Languages

Menus and settings can appear in Spanish, French, German and Portuguese. These are previews. A native speaker has not reviewed them. To add or fix a label, edit the table in `courses/interface-language.js`. Lessons, questions and answers stay in their original wording because answer checks and official pools depend on it.
