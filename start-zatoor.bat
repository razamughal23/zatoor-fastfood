@echo off
cd /d "%~dp0"
title Zatoor Fast Food - POS
echo ============================================
echo   Zatoor Fast Food - POS
echo ============================================
echo.
if not exist ".next\BUILD_ID" (
  echo Pehli dafa app build ho raha hai, thora intezaar karein...
  call npm run build
  echo.
)
echo App chalu ho raha hai. Ye window KHULI rakhein.
echo Band karna ho to isi window mein Ctrl + C dabayein.
echo Browser khud khul jayega: http://localhost:3000
echo.
start "" cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000"
call npm start
pause
