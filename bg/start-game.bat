@echo off
rem ============================================================
rem  Double-click to play Dream City in the browser.
rem  Starts a small local web server for this folder, so every
rem  feature works (paint game, saving the card, music, ...).
rem  Uses Node.js when it is installed (fast, streams music/video),
rem  otherwise the built-in PowerShell server.
rem  Close the black window to stop it.
rem ============================================================
title Dream City - game server
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  node "%~dp0serve-phone.js" --open --local
  pause
  exit /b 0
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
