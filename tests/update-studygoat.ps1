$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '../scripts/update-studygoat-portable.ps1')
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Assert-Equal($Expected, $Actual, $Label) {
    if ($Expected -cne $Actual) { throw "$Label expected $Expected, got $Actual." }
}

$mainRef = 'a' * 40
$otherRef = 'b' * 40
$advertisement = "001e# service=git-upload-pack`n0000003e$otherRef refs/heads/other`n003d$mainRef refs/heads/main`n0000"
Assert-Equal $mainRef (Read-StudyGoatMainRevision $advertisement) 'Exact advertised main revision'
foreach ($invalid in @("0042$mainRef refs/heads/main-copy`n", "003d$mainRef refs/heads/main`n003d$otherRef refs/heads/main`n", 'invalid response')) {
    $rejected = $false
    try { Read-StudyGoatMainRevision $invalid | Out-Null }
    catch { $rejected = $true }
    if (-not $rejected) { throw 'Expected an invalid Git advertisement to be rejected.' }
}

$root = Join-Path ([IO.Path]::GetTempPath()) ('studygoat-test-' + [guid]::NewGuid().ToString('N'))
[IO.Directory]::CreateDirectory($root) | Out-Null
try {
    $app = Join-Path $root 'app'
    $state = Join-Path $app '.studygoat-update'
    $pending = Join-Path $state 'pending.txt'
    $zipRoot = Join-Path $root 'zip-source'
    $revision = 'a' * 40
    $source = Join-Path $zipRoot "StudyGOAT-$revision"
    foreach ($directory in $state,(Join-Path $source 'courses/sources'),(Join-Path $source 'assets'),(Join-Path $app 'courses')) {
        [IO.Directory]::CreateDirectory($directory) | Out-Null
    }
    Set-Content -LiteralPath (Join-Path $source 'StudyGOAT.html') -Value '<script src="courses/catalog.js?v=fixture"></script><script src="courses/integration.js"></script>'
    Set-Content -LiteralPath (Join-Path $source 'index.html') -Value 'new index'
    Set-Content -LiteralPath (Join-Path $source 'assets/studygoat-icon.png') -Value 'new icon'
    Set-Content -LiteralPath (Join-Path $source 'courses/integration.js') -Value 'new integration'
    Set-Content -LiteralPath (Join-Path $source 'courses/catalog.js') -Value 'new catalog'
    Set-Content -LiteralPath (Join-Path $source 'courses/sources/sample.pdf') -Value 'reference'
    Set-Content -LiteralPath (Join-Path $source 'README.md') -Value 'ignore this file'
    Set-Content -LiteralPath (Join-Path $app 'StudyGOAT.html') -Value 'old app'
    Set-Content -LiteralPath (Join-Path $app 'courses/catalog.js') -Value 'old catalog'
    Set-Content -LiteralPath (Join-Path $app 'my-study-backup.json') -Value '{"private":true}'

    $zip = Join-Path $root 'update.zip'
    [IO.Compression.ZipFile]::CreateFromDirectory($zipRoot, $zip)
    $work = Join-Path $root 'prepared'
    $files = Expand-StudyGoatRuntime $zip $revision $work
    Assert-Equal 6 $files.Count 'Runtime paths only'

    # Deny delete/replace while allowing the updater to hash and back up the file.
    $blocked = [IO.File]::Open((Join-Path $app 'courses/catalog.js'), 'Open', 'Read', 'Read')
    try {
        $failed = $false
        try { Install-StudyGoatRuntime $app $state $pending $work $files }
        catch { $failed = $true }
        if (-not $failed) { throw 'Expected replacement to fail for the locked catalog.' }
    } finally { $blocked.Dispose() }
    Assert-Equal 'old app' (Get-Content -LiteralPath (Join-Path $app 'StudyGOAT.html')) 'Restored original app'
    Assert-Equal 'old catalog' (Get-Content -LiteralPath (Join-Path $app 'courses/catalog.js')) 'Kept original catalog'
    Assert-Equal $false (Test-Path -LiteralPath (Join-Path $app 'assets/studygoat-icon.png')) 'Rolled back newly added asset'
    Assert-Equal $false (Test-Path -LiteralPath $pending) 'Cleared completed recovery'

    Install-StudyGoatRuntime $app $state $pending $work $files
    Assert-Equal 'new catalog' (Get-Content -LiteralPath (Join-Path $app 'courses/catalog.js')) 'Installed catalog'
    Assert-Equal 'reference' (Get-Content -LiteralPath (Join-Path $app 'courses/sources/sample.pdf')) 'Installed nested runtime file'
    Assert-Equal '{"private":true}' (Get-Content -LiteralPath (Join-Path $app 'my-study-backup.json')) 'Preserved local backup'
    Assert-Equal $false (Test-Path -LiteralPath (Join-Path $app 'README.md')) 'Ignored other repository files'

    $rejected = $false
    try { Get-StudyGoatPath $app 'courses/../../unsafe.txt' | Out-Null }
    catch { $rejected = $true }
    if (-not $rejected) { throw 'Expected an out-of-folder path to be rejected.' }
    Write-Host 'PASS: Git revision discovery, runtime-only changes, preserved backup, locked-file rollback and path validation.'
} finally {
    if ([IO.Path]::GetDirectoryName($root).TrimEnd('\') -eq [IO.Path]::GetTempPath().TrimEnd('\') -and
        (Split-Path $root -Leaf) -match '^studygoat-test-[0-9a-f]{32}$') {
        Remove-Item -LiteralPath $root -Recurse -Force
    }
}
