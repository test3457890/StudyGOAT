# Cross-device sync: options and owner decisions

Status on December 28, 2026: **not built**. StudyGOAT has no account system and no server. This page records what was checked, the recommended order, and what only the owner can do.

Until then, use a full backup, an encrypted progress backup, or a course transfer file. All three work without an account.

## Rules any design must meet

- Off by default. Studying never needs an account or a payment.
- The device encrypts progress before it leaves. The service stores only ciphertext. The passphrase is never sent or stored.
- One student cannot read or list another student's data. A shared GitHub account or private repository does not meet this rule.
- No shared secret in the app. Anything in the HTML file is public.
- Travel Mode and **Pause background saving** stop all sync traffic.
- A student can export, delete, and see when data was last saved.
- A lost passphrase cannot be recovered. The app must say so before sync is turned on.

## Options

| Option | Cost and upkeep | Isolation | Limits |
| --- | --- | --- | --- |
| A. Encrypted file in a folder the student already syncs, such as OneDrive or iCloud Drive | None | The student's own drive | Manual today. Automatic writing needs a browser with folder access, mainly Chrome and Edge on a computer |
| B. Encrypted file in the app's hidden Google Drive folder | No server. The owner needs a Google Cloud project and an OAuth client | Google account per student | Hosted app only. Not a `file:` copy. Needs a Google account |
| C. Hosted database with accounts, such as Supabase | A free plan exists. The owner runs the service and answers for its data | Depends on correct row-level rules | Free projects pause when unused. Needs a privacy notice, deletion process and abuse limits |

Google lists `drive.appdata` as a [recommended, non-sensitive scope](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), so it needs only basic app verification. Supabase [lists its free plan](https://supabase.com/pricing) at 500 MB of database and 50,000 monthly users, and pauses free projects after one week without activity. Check both pages again before deciding. A pause after one quiet week is a poor fit for school breaks.

**Recommendation:** A first, then B if students ask for automatic sync. Choose C only if the owner wants to run a service.

## Data format for A or B

The file reuses the encrypted progress format: PBKDF2-SHA256 with 600,000 iterations and AES-256-GCM. Add these fields inside the encrypted part:

```json
{"schema":"studygoat-sync-v1","device":"random id","revision":12,"parents":["hash of the revision this one replaced"],"saved":"2026-12-28T12:00:00Z","progress":{}}
```

- **Conflicts:** if the stored revision is not the parent of the local one, stop and show both dates. Use the course transfer rules: join finished work, never add two answer totals together, and let the student choose.
- **Offline queue:** keep one pending snapshot, not a list of changes.
- **History:** keep the last five snapshots so a bad save can be undone.
- **Limits:** refuse files over 5 MB. Wait at least one minute between uploads. After an error, wait longer each time.
- **Deletion:** one button removes every snapshot and signs out.

## Exact owner actions

For option A: approve the design. No account is needed.

For option B:

1. Create a Google Cloud project under an account you intend to keep.
2. Turn on the Google Drive API.
3. Set up the OAuth consent screen with the app name, support address, and a public privacy page.
4. Add only the `drive.appdata` scope.
5. Create a Web application OAuth client. Allow only `https://test3457890.github.io` as an origin. The client ID is public. Do not create or share a client secret.
6. Send the client ID and approve the privacy text.

For option C: choose the provider and region, accept its data terms, decide who may sign up, and approve a budget limit. Do this before any code is written.

## Tests required before release

Wrong passphrase, changed ciphertext, two devices offline at once, a stopped upload, deleted remote data, an expired sign-in, Travel Mode with no requests, and one account trying to read another account's data.
