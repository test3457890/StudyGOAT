# Updates, recovery and signing

## What works now

| Copy | How it updates | How to go back |
| --- | --- | --- |
| Hosted page | Checks when it opens, shows the changes, then refreshes if you agree | The owner reverts the release on GitHub |
| Windows folder | `scripts/open-studygoat.cmd` or the shortcut shows the changes and asks first | Old files are kept under `.studygoat-update`. An interrupted update is undone at the next start |
| Git clone | Same launcher, fast-forward only | `git checkout` of an earlier commit |
| ZIP, USB or single HTML file | Replace the files yourself | Keep the earlier ZIP or file |

Progress stays in the browser and is not part of the app files. Keep the same folder path or web address, because browsers store progress by address. Download a full backup before every update.

Every update message shows the installed version, the available version and the release notes. The release notes must say what changed, what was fixed, security changes, known limits, the effect on progress, the size, and how to go back. `CHANGELOG.md` and the notes inside the app must match. A test checks that.

For every hosted release containing runtime changes, advance the numeric `appVersion` in `StudyGOAT.html` and update the matching release notes in `CHANGELOG.md`. The hosted update checker compares build numbers, so publishing changed files with the same number leaves installed browsers unaware of the release. The verification workflow checks that the build advances on pull requests targeting `main` and on pushes to `main`; documentation, tests and Windows-launcher-only changes can retain the hosted build number. The Windows launcher checks the immutable Git revision independently and can offer a revised launcher with the same app version even if GitHub's optional commit-description API is rate-limited.

## USB or fully offline update

1. On a connected computer, download the repository ZIP from the official GitHub page.
2. Copy the ZIP to the USB drive.
3. On the offline computer, download a full backup in StudyGOAT and close it.
4. Rename the old app folder instead of deleting it.
5. Extract the ZIP to the **original folder path**. Open the app and check the version and your progress.
6. Keep the old folder until you are sure.

StudyGOAT cannot yet prove that a ZIP on a USB drive is genuine. Only use a ZIP you downloaded yourself.

## Signed packages

The checker in `tools/portfolio-update` can already verify a signed package. It checks the signature, project, version, size and SHA-256. It never extracts or runs a package. The Windows updater does not use it. Current updates rely on HTTPS and an exact GitHub commit.

Nothing is signed today, because only the owner can create and protect the signing key. Owner steps:

1. On an offline computer, create an Ed25519 key pair. Store the private key on two encrypted drives. Never put it in GitHub, Actions secrets or a chat.
2. Publish the public key fingerprint in two places, such as the repository and another site you control.
3. Decide who signs releases, and what happens if the key is lost or stolen.
4. Approve a separate change that builds the package, signs it offline, and makes the updater refuse unsigned or older packages.

Windows also shows warnings for unsigned programs. Removing them needs a paid code-signing certificate. That is optional and separate from package signing.

## Windows taskbar icon

This has **not been fixed or tested on Windows**.

- The shortcut made by `scripts/install-studygoat-shortcut.ps1` sets its own icon. That covers the Start menu entry.
- When the app opens in an Edge app window, Edge decides the window and taskbar icon. The shortcut icon does not control it.
- Edge copies the icon when the page is installed as an app. Users in a [Microsoft forum thread](https://techcommunity.microsoft.com/discussions/edgeinsiderdiscussions/problem-with-pwa-icons-on-start-menu-on-edge-dev/1860066) report that reinstalling the app was needed to change it.
- The hosted page has no web app manifest. Adding one with 192 and 512 pixel icons is the likely next step. A local `file:` page cannot use a manifest.

To check on Windows: install the hosted page in Edge, pin it, restart Windows, and record the icon in the title bar, taskbar and Start menu. Repeat with the local shortcut. Add the result to the [Windows checklist](Windows%20Test%20Checklist.md).
