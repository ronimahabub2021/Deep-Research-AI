@echo off
start "Deep Research AI - Backend" cmd /k "%~dp0start-backend.bat"
start "Deep Research AI - Frontend" cmd /k "%~dp0start-frontend.bat"
timeout /t 8 >nul
start http://localhost:3000
