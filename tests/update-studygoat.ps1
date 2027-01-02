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
    foreach ($directory in $state,(Join-Path $source 'courses/sources'),(Join-Path $source 'assets'),(Join-Path $source 'scripts'),(Join-Path $app 'courses')) {
        [IO.Directory]::CreateDirectory($directory) | Out-Null
    }
    Set-Content -LiteralPath (Join-Path $source 'StudyGOAT.html') -Value '<script src="courses/catalog.js?v=fixture"></script><script src="courses/integration.js"></script>'
    Set-Content -LiteralPath (Join-Path $source 'index.html') -Value 'new index'
    Set-Content -LiteralPath (Join-Path $source 'assets/studygoat-icon.png') -Value 'new icon'
    Set-Content -LiteralPath (Join-Path $source 'courses/integration.js') -Value 'new integration'
    Set-Content -LiteralPath (Join-Path $source 'courses/catalog.js') -Value 'new catalog'
    Set-Content -LiteralPath (Join-Path $source 'courses/sources/sample.pdf') -Value 'reference'
    Set-Content -LiteralPath (Join-Path $source 'scripts/update-studygoat-portable.ps1') -Value '# test launcher'
    Set-Content -LiteralPath (Join-Path $source 'scripts/not-a-launcher.ps1') -Value '# skip'
    Set-Content -LiteralPath (Join-Path $source 'README.md') -Value 'ignore this file'
    Set-Content -LiteralPath (Join-Path $app 'StudyGOAT.html') -Value 'old app'
    Set-Content -LiteralPath (Join-Path $app 'courses/catalog.js') -Value 'old catalog'
    Set-Content -LiteralPath (Join-Path $app 'my-study-backup.json') -Value '{"private":true}'

    $zip = Join-Path $root 'update.zip'
    [IO.Compression.ZipFile]::CreateFromDirectory($zipRoot, $zip)
    $work = Join-Path $root 'prepared'
    $files = Expand-StudyGoatRuntime $zip $revision $work
    Assert-Equal 7 $files.Count 'Runtime paths only'

    # An actual compressed oversized member must be rejected before extraction.
    $overZip = Join-Path $root 'oversized.zip'
    $overArchive = [IO.Compression.ZipFile]::Open($overZip, [IO.Compression.ZipArchiveMode]::Create)
    try {
        $overEntry = $overArchive.CreateEntry("StudyGOAT-$revision/assets/oversized.bin")
        $stream = $overEntry.Open()
        try {
            $buffer = New-Object byte[] (1MB)
            for ($i=0; $i -lt 128; $i++) { $stream.Write($buffer,0,$buffer.Length) }
            $stream.WriteByte(0)
        } finally { $stream.Dispose() }
    } finally { $overArchive.Dispose() }
    $oversizedWork = Join-Path $root 'oversized-prepared'
    $rejected = $false
    try { Expand-StudyGoatRuntime $overZip $revision $oversizedWork | Out-Null }
    catch { if ($_.Exception.Message -like '*128 MiB extraction limit*') { $rejected=$true } else { throw } }
    Assert-Equal $true $rejected 'Oversized member rejected before extraction'
    Assert-Equal $false (Test-Path -LiteralPath (Join-Path $oversizedWork 'assets/oversized.bin')) 'Oversized entry not extracted'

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

    Assert-Equal '# test launcher' (Get-Content -LiteralPath (Join-Path $app 'scripts/update-studygoat-portable.ps1')) 'Updated allowlisted launcher'
    Assert-Equal $false (Test-Path -LiteralPath (Join-Path $app 'scripts/not-a-launcher.ps1')) 'Ignored unlisted script'
    $script:denyRest = $false
    function Invoke-RestMethod($Uri, $TimeoutSec) {
        if ($script:denyRest) { throw 'Anonymous GitHub REST rate limit fixture' }
        if ($Uri -notlike '*/compare/*') { throw 'Unexpected REST request' }
        return $script:comparison
    }
    $script:comparison = @{status='ahead'; files=@(@{filename='docs/guide.md'},@{filename='README.md'})}
    Assert-Equal $true (Test-StudyGoatDocumentationOnly $otherRef $mainRef) 'Documentation-only changes'
    $script:comparison = @{status='ahead'; files=@(@{filename='docs/guide.md';previous_filename='courses/catalog.js'})}
    Assert-Equal $false (Test-StudyGoatDocumentationOnly $otherRef $mainRef) 'Renamed runtime path'
    $script:comparison = @{status='diverged'; files=@(@{filename='README.md'})}
    Assert-Equal $false (Test-StudyGoatDocumentationOnly $otherRef $mainRef) 'Divergence cannot skip'
    $script:comparison = @{status='ahead'; files=@(@{filename='README.md'}) * 300}
    Assert-Equal $false (Test-StudyGoatDocumentationOnly $otherRef $mainRef) 'Possibly truncated comparison cannot skip'

    # Exercise the launch flow without contacting GitHub or displaying a dialog.
    $script:prompts = 0
    $script:downloads = 0
    $script:offline = $false
    $script:accept = $false
    function Confirm-StudyGoatUpdate($Preview, [switch]$Desktop) {
        if (!$Desktop) { throw 'Expected desktop confirmation.' }
        $script:lastPreview = $Preview
        $script:prompts++
        return $script:accept
    }
    function Invoke-WebRequest($Uri, $TimeoutSec, [switch]$UseBasicParsing, $OutFile) {
        if ($script:offline) { throw 'Offline fixture' }
        if ($Uri -like '*/CHANGELOG.md') {
            $log = "## December 27`nBuild ``2026.12.27.1``.`n- New practice tools`n## Previous`n- Old feature"
            return @{RawContentStream = [IO.MemoryStream]::new([Text.Encoding]::UTF8.GetBytes($log))}
        }
        if ($OutFile) {
            $script:downloads++
            Copy-Item -LiteralPath (Join-Path $root 'update.zip') -Destination $OutFile
        } else {
            return @{RawContentStream = [IO.MemoryStream]::new([Text.Encoding]::ASCII.GetBytes($advertisement))}
        }
    }
    $launchCopy = Join-Path $root 'portable'
    [IO.Directory]::CreateDirectory($launchCopy) | Out-Null
    $entry = Join-Path $launchCopy 'StudyGOAT.html'
    $previous = '<span id="appVersion">2026.12.16.1</span>'
    # A same-build runtime/launcher revision still needs to update when GitHub's
    # optional commit-description REST endpoint is unavailable.
    $script:denyRest = $true
    Set-Content -LiteralPath $entry -Value '<span id="appVersion">2026.12.27.1</span>'
    [IO.Directory]::CreateDirectory((Join-Path $launchCopy '.studygoat-update')) | Out-Null
    Set-Content -LiteralPath (Join-Path $launchCopy '.studygoat-update/revision.txt') -Value $otherRef
    $sameBuildPreview = Get-StudyGoatPreview $launchCopy $mainRef
    Assert-Equal "Installed: 2026.12.27.1    Available: 2026.12.27.1 (aaaaaaa)`n`nGitHub revision changed. The commit description is unavailable." $sameBuildPreview 'Same-build preview survives REST failure'
    $script:accept = $true
    Update-StudyGoatCopy $launchCopy -Desktop
    Assert-Equal 1 $script:downloads 'Same-build revision installs with REST unavailable'
    Assert-Equal $mainRef (Get-Content (Join-Path $launchCopy '.studygoat-update/revision.txt')) 'Same-build installed revision recorded'
    $script:denyRest = $false
    $launchCopy = Join-Path $root 'portable-next-build'
    [IO.Directory]::CreateDirectory($launchCopy) | Out-Null
    $entry = Join-Path $launchCopy 'StudyGOAT.html'
    $script:prompts = 0
    $script:downloads = 0
    $script:accept = $false
    Set-Content -LiteralPath $entry -Value '<span id="appVersion">2027.01.01.1</span>'
    Update-StudyGoatCopy $launchCopy -Desktop
    Assert-Equal 0 $script:prompts 'Skip older releases'
    Set-Content -LiteralPath $entry -Value $previous
    Update-StudyGoatCopy $launchCopy -Desktop
    Assert-Equal 1 $script:prompts 'Prompt on new revision'
    Assert-Equal 0 $script:downloads 'Decline skips download'
    Assert-Equal "Installed: 2026.12.16.1    Available: 2026.12.27.1 (aaaaaaa)`n`n- New practice tools" $script:lastPreview 'Preview before confirmation'
    Assert-Equal $previous (Get-Content $entry) 'Decline keeps app'
    $script:accept = $true
    Update-StudyGoatCopy $launchCopy -Desktop
    Assert-Equal 2 $script:prompts 'Ask again on next launch'
    Assert-Equal 1 $script:downloads 'Accepted download'
    Assert-Equal 'new catalog' (Get-Content (Join-Path $launchCopy 'courses/catalog.js')) 'Accepted install'
    Update-StudyGoatCopy $launchCopy -Desktop
    $script:offline = $true
    Update-StudyGoatCopy $launchCopy -Desktop
    Assert-Equal 2 $script:prompts 'No current or offline prompts'
    Assert-Equal 1 $script:downloads 'No repeat install'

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
