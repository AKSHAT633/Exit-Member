@echo off
title PAKKA EEMS - Starting Servers...
color 0A

echo ============================================
echo   PAKKA Employee Exit Management System
echo ============================================
echo.
echo [1/2] Starting Backend Server (Port 5000)...
start "PAKKA Backend - Port 5000" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 4 /nobreak > nul

echo [2/2] Starting Frontend Server (Port 5173)...
start "PAKKA Frontend - Port 5173" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 6 /nobreak > nul

echo.
echo ============================================
echo   Both servers are starting up!
echo   Opening browser in 3 seconds...
echo ============================================
echo.
echo   Login Credentials (from tbl_employee):
echo   HR       : amit.tiwari@pakka.com       / em001#497
echo   Leader   : deepali.srivastava@pakka.com / parul@
echo   Employee : vivek.mishra@pakka.com       / E00749
echo   Employee : ujjwal.agarwal@pakka.com      / M00151
echo ============================================

timeout /t 3 /nobreak > nul

start "" "http://localhost:5173"

echo.
echo Done! Check the two server windows for logs.
echo Press any key to close this launcher...
pause > nul
