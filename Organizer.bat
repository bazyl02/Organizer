@echo off
title Organizer Startup

set "PROJECT_DIR=%~dp0"
set "FRONTEND_DIR=%PROJECT_DIR%frontend"
set "BACKEND_DIR=%PROJECT_DIR%backend"

set "PG_SERVICE=postgresql-x64-17"

echo =================================
echo       Starting Organizer
echo =================================

sc query "%PG_SERVICE%" | find "RUNNING" >nul


if errorlevel 1 (
    echo Starting PostgreSQL...
    net start "%PG_SERVICE%"

    if errorlevel 1 (
        echo ERROR: Could not start PostgreSQL.
        echo Check the service name and permissions.
        pause
        exit /b 1
    )
) else (
    echo PostgreSQL is already running.
)

echo Starting Spring Boot backend...

start "Organizer Backend" cmd /k "cd /d ""%BACKEND_DIR%"" && .\mvnw.cmd spring-boot:run"

echo Starting React frontend...

start "Organizer Frontend" cmd /k "cd /d ""%FRONTEND_DIR%"" && npm.cmd run dev"

echo Waiting for servers to initialize...
timeout /t 8 /nobreak >nul

echo Opening application...
start "" http://localhost:5173

echo.
echo Organizer startup commands completed.
echo You can close this window.
timeout /t 3 >nul
exit