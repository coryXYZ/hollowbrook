@echo off
title Building Hollowbrook.exe
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is needed to build the game. Install the LTS version from https://nodejs.org
  echo then double-click build.bat again.
  pause
  exit /b 1
)
if not exist three.min.js (
  echo Downloading the 3D engine...
  powershell -NoProfile -Command "Invoke-WebRequest https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js -OutFile three.min.js"
  if errorlevel 1 goto fail
)
echo Installing build tools (first time takes a few minutes)...
call npm install
if errorlevel 1 goto fail
echo Building Hollowbrook.exe...
call npm run build
if errorlevel 1 goto fail
echo.
echo Done! Your game is at dist\Hollowbrook-win32-x64\Hollowbrook.exe
start "" "dist\Hollowbrook-win32-x64"
pause
exit /b 0
:fail
echo.
echo Something went wrong. Copy the message above and send it to Claude.
pause
exit /b 1
