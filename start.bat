@echo off
echo ============================================
echo   JobJob - Starting local server...
echo   Applicant: http://localhost:3000/
echo   Employer:  http://localhost:3000/employer-modular/
echo ============================================
echo.
npx serve . -l 3000 --no-clipboard
pause
