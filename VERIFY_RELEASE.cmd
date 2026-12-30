@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js first. & exit /b 1)
call npm ci
if errorlevel 1 exit /b 1
call npm run lint
if errorlevel 1 exit /b 1
call npm run build
if errorlevel 1 exit /b 1
call npm audit --audit-level=high
if errorlevel 1 exit /b 1
call npx playwright install chromium
if errorlevel 1 exit /b 1
call npx playwright test --reporter=line --workers=1
if errorlevel 1 exit /b 1
echo Verification complete. Review the release checklist before publication.
pause
