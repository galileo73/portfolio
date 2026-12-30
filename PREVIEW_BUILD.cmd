@echo off
cd /d "%~dp0"
where python >nul 2>nul || (echo Python 3 is required for this offline preview. Use START_PREVIEW.cmd instead. & pause & exit /b 1)
if not exist dist\index.html (echo Build missing. Run BUILD.cmd first. & pause & exit /b 1)
start "" http://127.0.0.1:4173/
python -m http.server 4173 --bind 127.0.0.1 --directory dist
pause
