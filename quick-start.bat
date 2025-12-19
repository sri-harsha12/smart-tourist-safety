@echo off
setlocal enabledelayedexpansion

echo ========================================================
echo Smart Tourist Safety Monitoring System - Quick Start
echo ========================================================
echo.

REM Check if Docker is installed
where docker >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Docker is installed
    set DOCKER_AVAILABLE=1
) else (
    echo [X] Docker is not installed
    set DOCKER_AVAILABLE=0
)

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo [OK] Node.js is installed (!NODE_VERSION!)
    set NODE_AVAILABLE=1
) else (
    echo [X] Node.js is not installed
    set NODE_AVAILABLE=0
)

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
    echo [OK] Python is installed (!PYTHON_VERSION!)
    set PYTHON_AVAILABLE=1
) else (
    echo [X] Python is not installed
    set PYTHON_AVAILABLE=0
)

echo.
echo Choose your setup method:
echo 1. Docker Compose (Recommended - requires Docker)
echo 2. Manual Setup (requires Node.js, Python, PostgreSQL, MongoDB, Redis)
echo 3. Backend Only (requires Node.js, PostgreSQL)
echo 4. Exit
echo.

set /p choice="Enter your choice (1-4): "

if "%choice%"=="1" goto docker_setup
if "%choice%"=="2" goto manual_setup
if "%choice%"=="3" goto backend_only
if "%choice%"=="4" goto exit_script
goto invalid_choice

:docker_setup
if %DOCKER_AVAILABLE% EQU 0 (
    echo.
    echo [X] Docker is not available. Please install Docker Desktop first.
    echo Download from: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

echo.
echo Starting with Docker Compose...
echo.

REM Check if .env file exists
if not exist .env (
    echo Creating .env file from template...
    (
        echo # Database Passwords
        echo POSTGRES_PASSWORD=tourist_safety_2024
        echo MONGO_PASSWORD=tourist_safety_2024
        echo.
        echo # JWT Secret (change in production!)
        echo JWT_SECRET=your_jwt_secret_key_min_32_characters_long
        echo.
        echo # External API Keys (add your own)
        echo MAPBOX_TOKEN=your_mapbox_token_here
        echo GOOGLE_MAPS_API_KEY=your_google_maps_key_here
        echo TWILIO_ACCOUNT_SID=your_twilio_sid_here
        echo TWILIO_AUTH_TOKEN=your_twilio_token_here
    ) > .env
    echo [OK] Created .env file
    echo [!] Please edit .env and add your API keys
    echo.
)

echo Starting all services...
docker-compose up -d

echo.
echo [OK] Services started!
echo.
echo Access the services at:
echo   - Backend API: http://localhost:5000
echo   - Dashboard: http://localhost:3000
echo   - AI Engine: http://localhost:8000
echo   - PostgreSQL: localhost:5432
echo   - MongoDB: localhost:27017
echo   - Redis: localhost:6379
echo.
echo To view logs: docker-compose logs -f
echo To stop: docker-compose down
echo.
pause
exit /b 0

:manual_setup
echo.
echo Manual Setup
echo.

if %NODE_AVAILABLE% EQU 0 (
    echo [X] Node.js is required. Please install it first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

if %PYTHON_AVAILABLE% EQU 0 (
    echo [X] Python is required. Please install it first.
    echo Download from: https://www.python.org/
    pause
    exit /b 1
)

echo This will set up:
echo   1. Backend API
echo   2. AI Engine
echo   3. Dashboard
echo.
echo [!] Make sure you have PostgreSQL, MongoDB, and Redis running!
echo.

set /p confirm="Continue? (y/n): "
if /i not "%confirm%"=="y" exit /b 0

REM Setup backend
echo.
echo Setting up Backend...
cd backend
call npm install
if not exist .env (
    copy .env.example .env
    echo [OK] Created backend\.env - Please configure it
)
cd ..

REM Setup AI engine
echo.
echo Setting up AI Engine...
cd ai-engine
python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt
cd ..

REM Setup dashboard
echo.
echo Setting up Dashboard...
cd dashboard
call npm install
cd ..

echo.
echo [OK] Setup complete!
echo.
echo To start services:
echo   Backend: cd backend ^&^& npm run dev
echo   AI Engine: cd ai-engine ^&^& venv\Scripts\activate ^&^& python src\app.py
echo   Dashboard: cd dashboard ^&^& npm run dev
echo.
pause
exit /b 0

:backend_only
if %NODE_AVAILABLE% EQU 0 (
    echo [X] Node.js is required
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo Setting up Backend Only...
echo.

cd backend
call npm install

if not exist .env (
    copy .env.example .env
    echo [OK] Created .env file
    echo [!] Please edit backend\.env with your database credentials
)

echo.
echo [OK] Backend setup complete!
echo.
echo To start: cd backend ^&^& npm run dev
echo API will be available at: http://localhost:5000
echo.
cd ..
pause
exit /b 0

:invalid_choice
echo Invalid choice
pause
exit /b 1

:exit_script
echo Exiting...
exit /b 0
