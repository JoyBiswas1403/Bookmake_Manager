@echo off
echo Starting Bookmark Manager...
echo.
echo Starting Backend Server...
start "Backend" cmd /c "cd /d E:\BookMaker\bookmark-manager\backend && npm run dev"
timeout /t 2 /nobreak > nul
echo Starting Frontend Dev Server...
start "Frontend" cmd /c "cd /d E:\BookMaker\bookmark-manager\frontend && npm run dev"
echo.
echo Both servers are starting!
echo Backend:  http://localhost:3001
echo Frontend: http://localhost:5173
