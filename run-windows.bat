@echo off
REM Roshan's Home NOC / SOC Dashboard - Windows launcher
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  python app.py %*
) else (
  py app.py %*
)
pause
