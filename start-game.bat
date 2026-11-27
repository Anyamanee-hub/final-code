@echo off
rem ============================================================
rem  Double-click to play Dream City in the browser.
rem  Starts a small local web server for this folder, so every
rem  feature works (paint game, saving the card, ...).
rem  Close the black window to stop it.
rem ============================================================
title Dream City - game server
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
