@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo LittleVoice needs Node.js 24.18 or newer.
  pause
  exit /b 1
)
if not exist node_modules\.bin\vite.cmd (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
call npm.cmd run build
if errorlevel 1 goto failed
set PORT=4173
echo Open http://127.0.0.1:4173 in your browser.
echo Leave this window open while using LittleVoice. Press Ctrl+C to stop.
node.exe server/index.mjs
if errorlevel 1 goto failed
exit /b 0
:failed
echo LittleVoice could not start. See the error above.
pause
exit /b 1
