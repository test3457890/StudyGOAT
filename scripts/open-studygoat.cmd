@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-studygoat-portable.ps1" -Launch
if errorlevel 1 pause
