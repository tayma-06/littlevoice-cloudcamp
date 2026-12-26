@echo off
setlocal
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-LittleVoice-All.ps1"
if errorlevel 1 (
  echo Failed to start LittleVoice. Check .littlevoice\logs\
  pause
)
