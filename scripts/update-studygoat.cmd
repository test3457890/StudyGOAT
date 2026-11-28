@echo off
setlocal
set "APPDIR=%~dp0.."

where git >nul 2>nul
if errorlevel 1 (
  echo Git is needed for one-click updates. Install Git or use the hosted StudyGOAT app.
  goto fail
)

for /f "delims=" %%U in ('git -C "%APPDIR%" remote get-url origin 2^>nul') do set "REMOTE=%%U"
if /i "%REMOTE%"=="https://github.com/test3457890/StudyGOAT.git" goto remote_ok
if /i "%REMOTE%"=="https://github.com/test3457890/StudyGOAT" goto remote_ok
echo Update stopped: the Git remote is not the official StudyGOAT repository.
goto fail

:remote_ok
for /f "delims=" %%B in ('git -C "%APPDIR%" branch --show-current') do set "BRANCH=%%B"
if not "%BRANCH%"=="main" (
  echo Update stopped: this copy is not on the main branch.
  goto fail
)
git -C "%APPDIR%" diff --quiet
if errorlevel 1 goto dirty
git -C "%APPDIR%" diff --cached --quiet
if errorlevel 1 goto dirty

echo Checking StudyGOAT on GitHub...
git -C "%APPDIR%" fetch --quiet origin main
if errorlevel 1 (
  echo Update check failed. Check your internet connection and try again.
  goto fail
)
for /f %%H in ('git -C "%APPDIR%" rev-parse HEAD') do set "CURRENT=%%H"
for /f %%H in ('git -C "%APPDIR%" rev-parse FETCH_HEAD') do set "LATEST=%%H"
if "%CURRENT%"=="%LATEST%" (
  echo StudyGOAT is already up to date.
  goto done
)
git -C "%APPDIR%" merge-base --is-ancestor HEAD FETCH_HEAD
if errorlevel 1 (
  echo Update stopped: GitHub is not a fast-forward from this copy.
  goto fail
)

echo An update is available.
choice /C YN /M "Install the StudyGOAT update"
if errorlevel 2 (
  echo Update skipped.
  goto done
)
git -C "%APPDIR%" merge --ff-only FETCH_HEAD
if errorlevel 1 (
  echo Update failed. Your previous version remains in place.
  goto fail
)
echo Update complete. Close and reopen StudyGOAT to see it.
goto done

:dirty
echo Update stopped: local app files have changes. Back them up or restore them before updating.
goto fail

:fail
if not "%STUDYGOAT_NO_PAUSE%"=="1" pause
exit /b 1

:done
if not "%STUDYGOAT_NO_PAUSE%"=="1" pause
exit /b 0
