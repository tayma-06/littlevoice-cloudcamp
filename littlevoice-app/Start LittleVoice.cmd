@echo off
setlocal
cd /d "%~dp0"
cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\Start-LittleVoice-All.ps1"
if errorlevel 1 echo LittleVoice or its local AI service could not start. Check .littlevoice\logs\.
pause
