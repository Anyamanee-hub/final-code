@echo off
rem ============================================================
rem  Double-click to play Dream City on a PHONE (same Wi-Fi).
rem  Shows the link to type on the phone. Needs Node.js.
rem  Close the black window to stop.
rem ============================================================
title Dream City - phone server
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get it from https://nodejs.org then try again.
  pause
  exit /b 1
)
node "%~dp0serve-phone.js"
pause
