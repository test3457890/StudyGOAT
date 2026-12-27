param([Parameter(Mandatory=$true)][string]$Revision)
$ErrorActionPreference='Stop'
if ($Revision -cnotmatch '^[a-f0-9]{40}$') { throw 'Valid immutable GitHub revision required.' }
. (Join-Path $PSScriptRoot '../scripts/update-studygoat-portable.ps1')
$root=Join-Path ([IO.Path]::GetTempPath()) ('studygoat-live-fixture-' + [guid]::NewGuid().ToString('N'))
try {
    $app=Join-Path $root 'app'
    $state=Join-Path $app '.studygoat-update'
    $work=Join-Path $root 'prepared'
    [void][IO.Directory]::CreateDirectory($state)
    [void][IO.Directory]::CreateDirectory((Join-Path $app 'scripts'))
    Set-Content -LiteralPath (Join-Path $app 'StudyGOAT.html') -Value 'old disposable fixture'
    Set-Content -LiteralPath (Join-Path $app 'scripts/update-studygoat-portable.ps1') -Value '# old disposable launcher'
    Set-Content -LiteralPath (Join-Path $app 'local-progress.json') -Value '{"fixture":"preserve"}'
    $zip=Join-Path $root 'revision.zip'
    $ProgressPreference='SilentlyContinue'
    Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/test3457890/StudyGOAT/zip/$Revision" -OutFile $zip -TimeoutSec 180
    $files=Expand-StudyGoatRuntime $zip $Revision $work
    foreach($launcher in 'scripts/open-studygoat.cmd','scripts/update-studygoat.cmd','scripts/update-studygoat-portable.ps1','scripts/install-studygoat-shortcut.ps1') {
        if (-not $files.ContainsKey($launcher)) { throw "Live archive lacks expected launcher: $launcher" }
    }
    $pending=Join-Path $state 'pending.txt'
    Install-StudyGoatRuntime $app $state $pending $work $files
    foreach($relative in $files.Keys) {
        if ((Get-StudyGoatFileHash (Get-StudyGoatPath $app $relative)) -ne $files[$relative]) { throw "Installed file mismatch: $relative" }
    }
    if ((Get-Content -LiteralPath (Join-Path $app 'local-progress.json')) -ne '{"fixture":"preserve"}') { throw 'Local progress marker changed' }
    if (Test-Path -LiteralPath $pending) { throw 'Recovery marker remained after success' }
    $backups=@(Get-ChildItem -LiteralPath $state -Directory -Filter 'backup-*')
    if ($backups.Count -ne 1) { throw 'Expected one backup' }
    if ((Get-Content -LiteralPath (Join-Path $backups[0].FullName 'scripts/update-studygoat-portable.ps1')) -ne '# old disposable launcher') { throw 'Previous launcher not preserved' }
    Install-StudyGoatRuntime $app $state $pending $work $files
    if (@(Get-ChildItem -LiteralPath $state -Directory -Filter 'backup-*').Count -ne 1) { throw 'Identical repeat unexpectedly created a backup' }
    if ((Test-Path (Join-Path $app 'docs')) -or (Test-Path (Join-Path $app 'tools'))) { throw 'Non-runtime folders were installed' }
    Write-Host "PASS: downloaded immutable revision $Revision, installed $($files.Count) approved paths, verified hashes and self-updater backup, preserved local marker, repeated install without changes."
} finally {
    if (Test-Path -LiteralPath $root) { Remove-Item -LiteralPath $root -Recurse -Force }
}
exit 0
