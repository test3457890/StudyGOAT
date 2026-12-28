# Download and use StudyGOAT

Open **What’s new** at the bottom of the **Main menu** to see the version you’re using and its release notes. Resume an unfinished mixed quiz, Quiz Prep quiz, or Practice Test from **Main menu** in the same browser. Timed Practice Tests keep counting down after you leave. If time expires, reopening the saved test grades the answers you entered. Starting with the first numbered release, versions use the date and a same-day release number, such as `2026.12.02.1`.

StudyGOAT works in a browser on Windows, macOS and Linux. There is no `.exe`, `.msi` or package installer in the repository. You can [open the hosted app](https://test3457890.github.io/StudyGOAT/StudyGOAT.html) without downloading anything, install that page as a browser app, or download the complete repository for a local copy. Built-in lessons, cards and games need no AI key. The hosted app receives published updates; a downloaded copy stays at the version you saved.

Use **Search all courses** on the main menu to find a class, certification, or driving program by name or code. Select **Search options** beside a dropdown to find one of its choices.

Use **Organize courses** in the class or certification list to move courses earlier or later, switch between grid and list, and hide or show courses. Select **Organize topics** inside a course to change its topic layout. In **Settings → Storage and course data**, see estimated sizes for the standalone app and the study data saved in that browser. The organizer can clear saved progress for an included course or delete a custom class and its uploads. Including a course in the app bundle takes space even when you hide it.

## Option A: Open the hosted app (easiest way to keep progress)

1. Open [StudyGOAT](https://test3457890.github.io/StudyGOAT/StudyGOAT.html) in a normal Firefox, Chrome, or Edge window. Bookmark that exact address. Avoid private or incognito browsing if you want results to stay saved.
     A GitHub Pages update does not reload a study session already open in your browser. Finish the question or activity you are doing before refreshing, and use Settings → Download full backup for a separate copy of your progress.
2. Choose a course from the library. The example below uses the built-in course library.

   [![Course library in StudyGOAT](screenshots/guide-course-library.png)](screenshots/guide-course-library.png)

3. Choose **Today** to see due cards, saved mistakes, a delayed recall measure and an estimate for your due reviews. The estimate learns from the time you spend on cards; it is not an exam grade.

   [![StudyGOAT Today dashboard](screenshots/guide-today.png)](screenshots/guide-today.png)

4. Use **Learn** for explanations, **Play** for flashcards and games, **Build exam** for a practice test, and the data structures and algorithms practice area. Tree and graph games now generate different examples. In **Audio recall playlist**, choose manual reveal or a 3, 5, or 10 second recall pause after the prompt finishes speaking; the choice saves with your progress. If speech is unavailable, use manual reveal.

   [![Games available in StudyGOAT](screenshots/guide-games.png)](screenshots/guide-games.png)

   [![Generated tree challenge with an accessible diagram](screenshots/guide-generated-tree.png)](screenshots/guide-generated-tree.png)

5. In **Breaks**, set a focus timer or choose a study time and one or more reminder days. Turn on **Remind me only if I haven’t studied** and choose how long to wait after that time. StudyGOAT skips the alert if you’ve studied during that window or have a focus timer running. Choose a course and activity under **Reminder opens**, and use **Test reminder** to try it. Use **Snooze 10 minutes** on a scheduled reminder to postpone it. **Enable browser notifications** asks for permission to show system alerts while the app is open. For alerts after closing StudyGOAT, import the calendar reminder into a calendar with alerts.

   [![Breaks and reminders in StudyGOAT](screenshots/guide-study-breaks.png)](screenshots/guide-study-breaks.png)

6. Your answers, scores, missed questions, game sessions and settings save as you work. Return to the **same bookmarked address in the same browser** and select **Resume lesson** to return to the last walkthrough step. Coding Teacher and Math Tutor reopen the latest chat for the course. The resume shortcut and tutor transcript are stored in that browser. In **Settings**, use **Check browser saving** and **Download my progress (.json)** to keep a private backup of your study progress.

   [![Progress backup and restore in Settings](screenshots/guide-progress-backup.png)](screenshots/guide-progress-backup.png)

### Install on Windows and pin to the taskbar

1. Open the [hosted StudyGOAT page](https://test3457890.github.io/StudyGOAT/StudyGOAT.html) in Microsoft Edge.
2. In Edge, choose **Settings and more (⋯) → More tools → Apps → Install this site as an app**, then select **Install**. Windows registers StudyGOAT as an app and Edge opens it in a separate window.
3. Select **Pin to taskbar** if the installation offers it. You can also choose **⋯ → Pin to taskbar** in the installed StudyGOAT window. In Edge’s [installed-app settings](https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge), open `edge://apps`, choose **StudyGOAT → Details**, and select **Pin to taskbar**.
4. Open the goat button from the taskbar and confirm it returns to the StudyGOAT window. If an earlier local launcher left a separate Chrome icon, check which window it opens before removing that pin.

The installed app uses the hosted address and the Edge profile you installed it from. If you studied in a different browser, profile, or a downloaded copy, use [the backup and restore steps](#moving-or-restoring-progress) to move your progress.

If you’re asking an AI to set it up, you can say “Open the official StudyGOAT site in Edge, install it as a Windows app, pin the StudyGOAT goat icon to my taskbar, and verify the pin opens the app window.”

## Prepare for a CS 315 exam

Open **Classes → CS 315 → CPSC 315 exam practice**.

1. Choose **Exam mode** for 25 questions with an optional timer. Hints, explanations, and your score appear when you finish. Open **Review again** for the questions you missed.
2. Use **Draw it** for tracing on screen. Choose **Print worksheet** for blank answer boxes and use **Check** to see the worked answer afterward.
3. Open **Cheat sheet**, tick the notes you want, then select **Print cheat sheet**. The preview is one landscape page, 10 inches wide by 8 inches tall. Use actual size in the print dialog to retain those dimensions. Choices reset after a reload.
4. Open **Hash table practice** for generated size-10 problems. Choose a probing method, chaining, deletion and search, or a mixed set. Enter the slot numbers and select **Check** for the worked trace.

[See the exam, worksheets, and cheat sheet in the screenshot gallery](screenshots/README.md#cs-315-exam-practice-and-paper-study).

## Option B: Download a ZIP and open it locally

1. Visit the [StudyGOAT GitHub repository](https://github.com/test3457890/StudyGOAT/tree/main). Select **Code → Download ZIP**. Save the ZIP, then extract it into a folder you will keep. On Windows, right-click the ZIP and choose **Extract All**; on macOS or Linux, use the system archive extractor. Do not study from inside the compressed ZIP.

   [![StudyGOAT repository page on GitHub](screenshots/guide-github-repository.png)](screenshots/guide-github-repository.png)
2. Open the extracted `StudyGOAT-main` folder. Confirm that **StudyGOAT.html** and the **courses** folder are next to each other. Keep the complete folder; copying only the HTML file leaves out course scripts and games. Do not run `npm install` unless you are developing or testing the app.
3. Double-click **StudyGOAT.html** and choose your normal browser. Built-in study works without a server. A browser may store `file:` page progress differently after you move or rename the folder, so use **Settings → Download full backup** and keep that file private.
4. For a stable local browser address, optionally start a small local server in the extracted folder. This step needs Python 3, installed separately. In Windows Command Prompt run `py -m http.server 8765`; on macOS or Linux run `python3 -m http.server 8765`. Open [http://localhost:8765/StudyGOAT.html](http://localhost:8765/StudyGOAT.html). Keep the terminal open while studying, and reuse the same port and browser later. This serves files only on your computer by default; it does not upload your progress.

The hosted URL, the local `file:` page and `localhost` are separate browser storage locations. Moving between them requires the backup and restore steps below.

### Try the Windows CS 315 offline practice prototype

Open the extracted `StudyGOAT.html` in Edge, then choose **CS 315 → CPSC 315 exam practice → Offline hash tables and quicksort**. Use **Resume offline quiz** after closing the browser. Keep the extracted folder and browser profile at the same location.

The six-question quiz alternates hash table insertion and quicksort partitioning. It saves each question's exact inputs, generator version, answers and open walkthrough step in your browser. **I don't know** opens the walkthrough. Answers, grading and steps run locally without AI. Downloaded copies use system fonts and the bundled OpenDyslexic option when offline.

Open **Exercise editor** to change the numbers, preview the walkthrough, or practice the exercise. **Save exercise locally** stores one editable exercise in this browser. **Export exercise JSON** saves the current exercise inputs and generator version. An imported exercise stays in the editor until you save it locally. The exercise file contains no quiz answers, scores or study progress. Editor storage is separate from progress codes and GitHub.

## Download only some courses

1. Open **Settings → Courses and storage → Download only the courses I choose**.
2. Open a category and tick courses. The estimated file size changes as you choose.
3. Select **Download this copy**. The file works offline by itself. Classes and study tools are always included.
4. Your progress is not in the file. Download a full backup and restore it in the new copy.

A smaller copy keeps saved progress for courses it does not include. To add or remove courses later, open the full app, choose again, and restore the same backup.

## Choose a goat icon

Open **Settings → Goat icon** and select a goat. The choice updates StudyGOAT’s mascot and the browser tab icon. Open StudyGOAT windows at the same address in the same browser profile share the choice.

Edge uses the icon stored when you installed the app for its window title bar and Windows taskbar button. Those two icons can look different from your selected goat in StudyGOAT.

For a Windows shortcut you created yourself, right-click the shortcut and choose **Properties → Shortcut → Change Icon**. Browse to StudyGOAT's `assets` folder and select `goat-classic.ico`, `goat-logo.ico`, `goat-gold.ico`, or `goat-alpine.ico`. Windows stores this shortcut icon separately. To match a new goat selection, change the shortcut icon again.

## Update a downloaded Windows copy

Keep your StudyGOAT folder in the same place. Finish your session, use **Settings → Download full backup**, and close the app. To switch to the updater, download and extract a fresh [official StudyGOAT ZIP](https://github.com/test3457890/StudyGOAT/archive/refs/heads/main.zip) and copy its `scripts` folder into your existing StudyGOAT folder. Open `scripts\open-studygoat.cmd` to check GitHub and launch StudyGOAT.

- With a ZIP copy, the launcher checks GitHub before opening the app. Confirm an available update to replace app files in place. If GitHub is unreachable, it opens the saved copy. The launcher keeps the previous files it replaced under `.studygoat-update`.
- With a Git clone, the launcher uses the existing confirmed, fast-forward-only updater. Updating in the existing folder keeps the same app address. The launcher opens your default browser. If you usually study in another browser or profile, reopen the updated file there to keep using its saved progress.
- If you use the hosted app or installed it from Edge, open **What’s new → Check for updates**. Finish your session before refreshing. The hosted copy receives updates from GitHub Pages.

### Set up a Git checkout (optional)

If you want an update button, install [Git for Windows](https://git-scm.com/download/win) and clone the repository once into a permanent folder:

```powershell
git clone https://github.com/test3457890/StudyGOAT.git
```

Open `StudyGOAT/scripts/open-studygoat.cmd` on Windows. The Git updater checks for changes and uses fast-forward-only updates from the official repo. On macOS or Linux, close StudyGOAT and run `git pull --ff-only origin main` from a clean clone.

## Moving or restoring progress

Use the **This browser** save badge to transfer one course between computers. Use **Search export courses** to select the course, then download its JSON file. On the other computer, open the same dialog, choose the file, and check the preview before importing. Newer graded answers merge by unique ID, so importing the same file again does not duplicate those answers. Select **Include saved mistakes as text** to take the questions, answer choices and explanations from your Mistakes deck. **Undo last import** is available while the imported course’s transferable progress is unchanged.

- Course files include answer totals, completed lessons, flashcard mastery, reading checks, and course practice-test scores. The receiving computer needs the matching course and lesson version.
- Completed work is combined, and duplicate scores are skipped. When both computers have different answer totals for the same topic, choose which totals to keep. StudyGOAT never adds the two totals because some answers may be shared.
- After an import, **Download pre-import copy** saves the earlier course progress from the receiving browser. Use a full progress backup for broader data such as your Mistakes deck, XP, streaks, and settings.

For a full progress backup, use the Settings flow below.

1. For progress plus custom course material, open **Settings → Download full backup**. Keep a dated copy on a private removable drive or another device. A file stored only on this PC can be lost along with its browser data.
2. On the receiving copy, open **Settings → Restore full backup** and select that file. If you used **Download my progress (.json)** instead, use **Choose a StudyGOAT backup** and **Restore backup and replace current progress**. Back up the receiving copy first because either restore replaces its progress.
3. Reopen **Today** and check your due count and recent results. The hosted site and `localhost` are separate browser origins, so they need a manual backup and restore when you move between them.

The full backup includes main progress and custom course data. Separate browser records, such as unfinished regular quizzes or Practice Tests and saved tutor transcripts, are outside that full backup. The public app has no account or remote recovery. Lock your computer when stepping away to protect access to the active browser profile.

## What notifications can and cannot do

An ordinary page can show reminders and browser notifications while it remains open and permission is granted. It cannot promise a notification after every browser tab and the computer are closed. The downloadable calendar file offers a separate reminder after import into a compatible calendar. Audio uses browser voices; results and feedback remain local unless you choose to export or share them.

For USB updates and going back to an earlier version, see [Updates and Recovery](Updates%20and%20Recovery.md).

For maintainers: see [Product Position and AI Handoff](Product%20Position%20and%20AI%20Handoff.md). For screenshots of the other modes, see [the gallery](screenshots/README.md).

## New December 2026 study paths

- [CompTIA Network+ N10-009](https://github.com/test3457890/StudyGOAT/blob/main/docs/wiki/Network-Plus.md)
- [DoD Mandatory Controlled Unclassified Information (CUI) Training prep](https://github.com/test3457890/StudyGOAT/blob/main/docs/wiki/DoD-CUI-Training-Prep.md)
- [DoD Cyber Awareness Challenge prep](https://github.com/test3457890/StudyGOAT/blob/main/docs/wiki/DoD-Cyber-Awareness-Prep.md)
- [Cyber Supply Chain Risk Management prep](https://github.com/test3457890/StudyGOAT/blob/main/docs/wiki/Cyber-Supply-Chain-Risk-Prep.md)

The government modules are supplemental prep. Complete the official training with the issuing provider to receive credit. Cyber Supply Chain Risk Management uses a topic name. CISA Learning replaced FedVTE, and a current listing for the exact course remains unconfirmed.
