@echo off
REM Court Rules India - Setup Script for Windows

color 0A
cls

echo ========================================
echo Court Rules India - Setup Guide
echo ========================================
echo.

echo Installing dependencies...
call npm install

if errorlevel 1 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)
echo [OK] Dependencies installed
echo.

echo Creating .env file...
if not exist ".env" (
    copy .env.example .env
    echo [OK] .env file created
    echo [WARNING] Please update .env with your PostgreSQL credentials
) else (
    echo [OK] .env file already exists
)
echo.

echo Running database migrations...
call npx prisma migrate dev --name init

if errorlevel 1 (
    echo [ERROR] Failed to run migrations
    pause
    exit /b 1
)
echo [OK] Database migrations completed
echo.

echo Seeding sample data...
call npm run seed

if errorlevel 1 (
    echo [ERROR] Failed to seed data
    pause
    exit /b 1
)
echo [OK] Sample data seeded
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Start the server with: npm run dev
echo Then visit: http://localhost:3000
echo.
pause
