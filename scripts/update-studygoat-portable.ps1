param([switch]$Launch, [switch]$EdgeApp)

$ErrorActionPreference = 'Stop'

function Get-StudyGoatPath($Root, $Relative) {
    $path = $Root
    foreach ($part in ($Relative -split '/')) {
        if ($part -notmatch '^[A-Za-z0-9_.][A-Za-z0-9_. -]*$' -or $part -match '[. ]$' -or
            $part -match '^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)') {
            throw "Invalid update path: $Relative"
        }
        $path = Join-Path $path $part
        if ((Test-Path -LiteralPath $path) -and
            ((Get-Item -Force -LiteralPath $path).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw "Update path points to another location: $Relative"
        }
    }
    return $path
}

function Get-StudyGoatFileHash($File) {
    $stream = [IO.File]::OpenRead($File)
    $sha = [Security.Cryptography.SHA256]::Create()
    try {
        return [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-', '')
    } finally {
        $sha.Dispose()
        $stream.Dispose()
    }
}

function Expand-StudyGoatRuntime($Zip, $Revision, $Work) {
    if ($Revision -cnotmatch '^[0-9a-f]{40}$') { throw 'Invalid GitHub revision.' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [IO.Compression.ZipFile]::OpenRead($Zip)
    $prefix = "StudyGOAT-$Revision/"
    $files = @{}
    $total = 0L
    try {
        foreach ($entry in $archive.Entries) {
            $name = $entry.FullName.Replace('\', '/')
            if (-not $name.StartsWith($prefix, [StringComparison]::Ordinal)) {
                throw 'The update archive does not match the requested revision.'
            }
            $relative = $name.Substring($prefix.Length)
            if (-not $entry.Name -or $relative -cnotmatch '^(?:StudyGOAT\.html$|index\.html$|scripts/(?:open-studygoat\.cmd|update-studygoat\.cmd|update-studygoat-portable\.ps1|install-studygoat-shortcut\.ps1)$|(?:assets|courses)/[^/]+(?:/[^/]+)*$)') { continue }
            if ($entry.Length -gt 134217728) { throw 'An update file exceeds the 128 MiB extraction limit.' }
            $total += $entry.Length
            if ($total -gt 536870912 -or $files.Count -ge 10000) { throw 'Update archive exceeds extraction limits.' }
            if ($files.ContainsKey($relative)) { throw "Duplicate update file: $relative" }
            $file = Get-StudyGoatPath $Work $relative
            [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($file)) | Out-Null
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $file)
            $files[$relative] = (Get-StudyGoatFileHash $file)
        }
    } finally {
        $archive.Dispose()
    }
    foreach ($required in 'StudyGOAT.html','index.html','courses/catalog.js','courses/integration.js','assets/studygoat-icon.png') {
        if (-not $files.ContainsKey($required)) { throw "The update archive is missing $required." }
    }
    $html = Get-Content -LiteralPath (Join-Path $Work 'StudyGOAT.html') -Raw
    foreach ($match in [regex]::Matches($html, '<script\s+src="((?:courses|assets)/[^"]+)"')) {
        $dependency = ($match.Groups[1].Value -split '[?#]', 2)[0]
        if (-not $files.ContainsKey($dependency)) {
            throw "The update is missing an app dependency: $dependency"
        }
    }
    return $files
}

function Set-StudyGoatFile($Source, $Destination) {
    $directory = [IO.Path]::GetDirectoryName($Destination)
    [IO.Directory]::CreateDirectory($directory) | Out-Null
    $temporary = Join-Path $directory ('.sg-' + [guid]::NewGuid().ToString('N') + '.tmp')
    try {
        [IO.File]::Copy($Source, $temporary)
        if ([IO.File]::Exists($Destination)) {
            [IO.File]::Replace($temporary, $Destination, [NullString]::Value)
        } else {
            [IO.File]::Move($temporary, $Destination)
        }
    } finally {
        if ([IO.File]::Exists($temporary)) { [IO.File]::Delete($temporary) }
    }
}

function Restore-StudyGoatUpdate($App, $State, $Pending) {
    $backupName = (Get-Content -LiteralPath $Pending -Raw).Trim()
    if ($backupName -cnotmatch '^backup-[0-9a-f]{32}$') { throw 'Invalid pending update record.' }
    $backup = Get-StudyGoatPath $State $backupName
    $journal = Get-Content -LiteralPath (Join-Path $backup 'changes.json') -Raw | ConvertFrom-Json
    foreach ($entry in $journal) {
        if ($entry.Path -cnotmatch '^(?:StudyGOAT\.html$|index\.html$|scripts/(?:open-studygoat\.cmd|update-studygoat\.cmd|update-studygoat-portable\.ps1|install-studygoat-shortcut\.ps1)$|(?:assets|courses)/[^/]+(?:/[^/]+)*$)') {
            throw 'Invalid file in the update recovery record.'
        }
        $destination = Get-StudyGoatPath $App $entry.Path
        if ($entry.Existed) {
            $previous = Get-StudyGoatPath $backup $entry.Path
            if (-not [IO.File]::Exists($destination) -or
                (Get-StudyGoatFileHash $destination) -ne (Get-StudyGoatFileHash $previous)) {
                Set-StudyGoatFile $previous $destination
            }
        } elseif ([IO.File]::Exists($destination) -and (Get-StudyGoatFileHash $destination) -eq $entry.Hash) {
            [IO.File]::Delete($destination)
        }
    }
    [IO.File]::Delete($Pending)
}

function Install-StudyGoatRuntime($App, $State, $Pending, $Work, $Files) {
    $backupName = 'backup-' + [guid]::NewGuid().ToString('N')
    $backup = Get-StudyGoatPath $State $backupName
    $journal = @(
        foreach ($relative in ($Files.Keys | Sort-Object)) {
            $destination = Get-StudyGoatPath $App $relative
            if ([IO.Directory]::Exists($destination)) { throw "A local folder blocks $relative." }
            $exists = [IO.File]::Exists($destination)
            if ($exists -and (Get-StudyGoatFileHash $destination) -eq $Files[$relative]) { continue }
            if ($exists) {
                $previous = Get-StudyGoatPath $backup $relative
                [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($previous)) | Out-Null
                [IO.File]::Copy($destination, $previous)
            }
            [pscustomobject]@{ Path = $relative; Existed = $exists; Hash = $Files[$relative] }
        }
    )
    if (-not $journal.Count) { return }
    [IO.Directory]::CreateDirectory($backup) | Out-Null
    [IO.File]::WriteAllText((Join-Path $backup 'changes.json'), (ConvertTo-Json -InputObject $journal))
    [IO.File]::WriteAllText($Pending, $backupName)
    try {
        foreach ($entry in $journal) {
            Set-StudyGoatFile (Get-StudyGoatPath $Work $entry.Path) (Get-StudyGoatPath $App $entry.Path)
        }
        [IO.File]::Delete($Pending)
    } catch {
        Restore-StudyGoatUpdate $App $State $Pending
        throw
    }
    Write-Host "Updated app files. Previous files are in .studygoat-update\$backupName."
}

function Read-StudyGoatMainRevision([string]$Advertisement) {
    $refs = [regex]::Matches($Advertisement, '(?m)^[0-9a-f]{4}([0-9a-f]{40}) refs/heads/main\n')
    if ($refs.Count -ne 1) { throw 'GitHub did not advertise one valid main revision.' }
    return $refs[0].Groups[1].Value
}


function Test-StudyGoatDocumentationOnly($Previous, $Revision) {
    if ($Previous -cnotmatch '^[0-9a-f]{40}$' -or $Revision -cnotmatch '^[0-9a-f]{40}$') { return $false }
    try {
        $compare = Invoke-RestMethod -Uri "https://api.github.com/repos/test3457890/StudyGOAT/compare/$Previous...$Revision" -TimeoutSec 5
        $changed = @($compare.files)
        # GitHub compare may cap the result at 300 files. Never skip a partial or unknown comparison.
        if ($compare.status -ne 'ahead' -or $changed.Count -eq 0 -or $changed.Count -ge 300) { return $false }
        foreach ($file in $changed) {
            foreach ($name in @($file.filename, $file.previous_filename)) {
                if ($name -and $name -notmatch '^(?:docs/|\.handoff/|README\.md$|CHANGELOG\.md$|AGENTS\.md$|CLAUDE\.md$|GEMINI\.md$)') { return $false }
            }
            if (-not $file.filename) { return $false }
        }
        return $true
    } catch { return $false }
}

function Get-StudyGoatPreview($App, $Revision) {
    $local = Get-Content -Raw -LiteralPath (Join-Path $App 'StudyGOAT.html')
    $current = [regex]::Match($local, 'id="appVersion">([0-9.]+)<').Groups[1].Value
    $url = "https://raw.githubusercontent.com/test3457890/StudyGOAT/$Revision/CHANGELOG.md"
    $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 6
    $log = [Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray())
    $section = ($log -split '(?m)^## ')[1]
    $latest = [regex]::Match($section, 'Build .(\d{4}\.\d{2}\.\d{2}\.\d+)').Groups[1].Value
    if (!$latest) { throw 'Missing release version.' }
    if ($current -and [version]$latest -lt [version]$current) { return }
    $notes = @([regex]::Matches($section, '(?m)^- [^\r\n]+') | Select-Object -First 12 | ForEach-Object { $_.Value })
    if ($current -eq $latest -or !$notes.Count) {
        # The immutable Git revision and changelog were already obtained. The optional
        # commit description must not make an update depend on the unauthenticated REST quota.
        $notes = @('GitHub revision changed. The commit description is unavailable.')
        try {
            $commit = Invoke-RestMethod -Uri "https://api.github.com/repos/test3457890/StudyGOAT/commits/$Revision" -TimeoutSec 5
            if ($commit.commit.message) {
                $notes = @('Latest GitHub change: ' + ($commit.commit.message -split '\r?\n')[0])
            }
        } catch { }
    }
    if (!$current) { $current = 'unknown' }
    $summary = ($notes -join "`n") -replace '[\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]', ''
    if ($summary.Length -gt 1800) { $summary = $summary.Substring(0,1797) + '...' }
    return "Installed: $current    Available: $latest ($($Revision.Substring(0,7)))`n`n$summary"
}

function Confirm-StudyGoatUpdate($Preview, [switch]$Desktop) {
    if (!$Desktop) {
        Write-Host $Preview
        Write-Host 'Download a full backup in StudyGOAT Settings, then finish your quiz and close StudyGOAT before updating.'
        return (Read-Host 'Install update in this folder? [y/N]') -in @('y','yes')
    }
    Add-Type -AssemblyName System.Windows.Forms
    $message = "$Preview`n`nInstall this update from GitHub now?`nExport a progress backup and close other StudyGOAT windows first. Choose No to ask again next time."
    return [Windows.Forms.MessageBox]::Show($message, 'StudyGOAT update', 'YesNo', 'Question', 'Button2') -eq 'Yes'
}

function Update-StudyGoatCopy($App, [switch]$Desktop) {
    $state = Get-StudyGoatPath $App '.studygoat-update'
    [IO.Directory]::CreateDirectory($state) | Out-Null
    $pending = Get-StudyGoatPath $state 'pending.txt'
    $revisionFile = Get-StudyGoatPath $state 'revision.txt'
    $lock = [IO.File]::Open((Get-StudyGoatPath $state 'update.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    try {
        if (Test-Path -LiteralPath $pending) {
            if ($Desktop) {
                Add-Type -AssemblyName System.Windows.Forms
                $recover = [Windows.Forms.MessageBox]::Show('Close StudyGOAT before recovering an interrupted update. Recover now?', 'StudyGOAT', 'YesNo') -eq 'Yes'
            } else {
                $recover = (Read-Host 'Close StudyGOAT before recovering an interrupted update. Recover now? [y/N]') -in @('y','yes')
            }
            if (!$recover) {
                throw 'Recovery is required before launching this copy.'
            }
            Restore-StudyGoatUpdate $App $state $pending
            Write-Host 'Recovered the previous app files.'
        }
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        $refUrl = 'https://github.com/test3457890/StudyGOAT.git/info/refs?service=git-upload-pack'
        $ProgressPreference = 'SilentlyContinue'
        $reply = Invoke-WebRequest -UseBasicParsing -Uri $refUrl -TimeoutSec 5
        $advertisement = [Text.Encoding]::ASCII.GetString($reply.RawContentStream.ToArray())
        $revision = Read-StudyGoatMainRevision $advertisement
        if (Test-Path -LiteralPath $revisionFile) {
            $previousRevision = (Get-Content -LiteralPath $revisionFile -Raw).Trim()
            if ($previousRevision -eq $revision) { Write-Host 'StudyGOAT is up to date.'; return }
            if (Test-StudyGoatDocumentationOnly $previousRevision $revision) {
                [IO.File]::WriteAllText($revisionFile, $revision)
                Write-Host 'No app or launcher changes in this revision.'
                return
            }
        }
        Write-Host "Published StudyGOAT revision: $($revision.Substring(0,7))."
        $preview = Get-StudyGoatPreview $App $revision
        if (!$preview) { Write-Host 'This copy is newer than the published version.'; return }
        if (!(Confirm-StudyGoatUpdate $preview -Desktop:$Desktop)) { return }
        $scratch = Get-StudyGoatPath $state ('download-' + [guid]::NewGuid().ToString('N'))
        [IO.Directory]::CreateDirectory($scratch) | Out-Null
        try {
            $zip = Join-Path $scratch 'app.zip'
            $ProgressPreference = 'SilentlyContinue'
            Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/test3457890/StudyGOAT/zip/$revision" -OutFile $zip -TimeoutSec 60
            $incoming = Join-Path $scratch 'files'
            [IO.Directory]::CreateDirectory($incoming) | Out-Null
            $files = Expand-StudyGoatRuntime $zip $revision $incoming
            Install-StudyGoatRuntime $App $state $pending $incoming $files
            [IO.File]::WriteAllText($revisionFile, $revision)
        } finally {
            # The scratch directory was created here, beneath the verified update state directory.
            if ([IO.Path]::GetDirectoryName($scratch) -eq $state -and (Split-Path $scratch -Leaf) -match '^download-[0-9a-f]{32}$') {
                Remove-Item -LiteralPath $scratch -Recurse -Force -ErrorAction SilentlyContinue
            }
        }
    } catch {
        if (Test-Path -LiteralPath $pending) { throw }
        if ($Desktop -and $scratch) {
            Add-Type -AssemblyName System.Windows.Forms
            [Windows.Forms.MessageBox]::Show('Update failed. Opening your saved copy.', 'StudyGOAT') | Out-Null
        }
        Write-Warning "Update unavailable. Keeping the saved copy. $($_.Exception.Message)"
    } finally {
        $lock.Dispose()
    }
}

if ($MyInvocation.InvocationName -ne '.') {
    $directory = Get-Item -LiteralPath (Join-Path $PSScriptRoot '..')
    if ($directory.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Use the actual StudyGOAT folder to install updates.' }
    $app = $directory.FullName
    $appFile = Get-StudyGoatPath $app 'StudyGOAT.html'
    if (-not [IO.File]::Exists($appFile)) { throw 'Put both launcher files in the scripts subfolder of your StudyGOAT folder.' }
    if ($EdgeApp) {
        if (Test-Path -LiteralPath (Join-Path $app '.git')) { throw 'Use open-studygoat.cmd for Git checkouts.' }
        try {
            Update-StudyGoatCopy $app -Desktop
        } catch {
            Add-Type -AssemblyName System.Windows.Forms
            [Windows.Forms.MessageBox]::Show("Cannot safely open StudyGOAT. Close any other updater and retry.`n$($_.Exception.Message)", 'StudyGOAT') | Out-Null
            exit 1
        }
        $edge = (Get-Item 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe').GetValue('')
        Start-Process -FilePath $edge -ArgumentList ('--app="' + ([uri]$appFile).AbsoluteUri + '"')
        return
    }
    if (Test-Path -LiteralPath (Join-Path $app '.git')) {
        $env:STUDYGOAT_NO_PAUSE = '1'
        & (Join-Path $PSScriptRoot 'update-studygoat.cmd')
        if ($LASTEXITCODE -ne 0) { Write-Warning 'The Git update did not install. Keeping the saved copy.' }
    } else {
        Update-StudyGoatCopy $app
    }
    if ($Launch) { Start-Process -FilePath $appFile }
}
