@echo off
echo ========================================
echo  Pharmacy Management System - Frontend
echo ========================================
echo.

echo Installing dependencies...
call npm install

if %errorlevel% neq 0 (
    echo Error: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Starting development server...
echo.
echo Frontend will be available at: http://localhost:3000
echo Backend should be running at: http://127.0.0.1:8000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev