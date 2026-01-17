@echo off
echo ========================================
echo   My Notes Application Setup
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not running or not installed.
    echo Please install Docker Desktop from: https://docs.docker.com/get-docker/
    echo.
    pause
    exit /b 1
)

echo [OK] Docker is running
echo.

REM Create .env file for backend if it doesn't exist
if not exist backend\.env (
    echo Creating backend .env file...
    copy backend\.env.example backend\.env >nul

    echo [OK] Backend .env file created
    echo.
    echo IMPORTANT: Edit backend\.env and change JWT_SECRET to a random string
    echo.
) else (
    echo [SKIP] Backend .env file already exists
    echo.
)

echo Building and starting Docker containers...
echo This may take a few minutes on first run...
echo.
docker-compose up -d --build

if errorlevel 1 (
    echo.
    echo [ERROR] Failed to start Docker containers
    pause
    exit /b 1
)

echo.
echo Waiting for database to be ready...
timeout /t 15 /nobreak >nul

echo.
echo Running database migrations...
docker exec notes-backend npm run migrate

if errorlevel 1 (
    echo.
    echo [WARNING] Migration might have failed. Check logs with: docker-compose logs backend
)

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Your notes application is running!
echo.
echo Access the app at: http://localhost
echo Backend API at: http://localhost:5000
echo.
echo Next steps:
echo 1. Open http://localhost in your browser
echo 2. Create an account
echo 3. Start taking notes!
echo.
echo To stop the application:
echo   docker-compose down
echo.
echo To view logs:
echo   docker-compose logs -f
echo.
pause
