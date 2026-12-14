@echo off
cd /d "%~dp0"
node -e "require('node:sqlite')" || (echo Install Node.js 24 from nodejs.org & pause & exit /b 1)
start "" /b node server.cjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:3791
echo Close this window to stop PianoLab.
pause
