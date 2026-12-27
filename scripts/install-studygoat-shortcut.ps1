# Create a per-user shortcut for an extracted Windows copy.
param([string]$Shortcut = (Join-Path ([Environment]::GetFolderPath('Programs')) 'StudyGOAT.lnk'))
$ErrorActionPreference = 'Stop'
$app = Split-Path $PSScriptRoot
if (Test-Path -LiteralPath (Join-Path $app '.git')) { throw 'Use open-studygoat.cmd for Git checkouts.' }
$updater = Join-Path $PSScriptRoot 'update-studygoat-portable.ps1'
$edge = (Get-Item 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe').GetValue('')
foreach ($file in $edge,$updater,(Join-Path $app 'StudyGOAT.html')) {
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file" }
}
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($Shortcut)
$link.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$link.Arguments = '-NoProfile -WindowStyle Hidden -File "' + $updater + '" -EdgeApp'
$link.WorkingDirectory = $app
$link.Description = 'Check for updates and open StudyGOAT'
$link.IconLocation = (Join-Path $app 'assets\goat-logo.ico') + ',0'
$link.Save()
