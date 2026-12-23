@echo off
title Colliseam demo
cd /d "%~dp0"
echo Starting the Colliseam demo...
echo.
echo   Log in with:  shiny@colliseam.demo   password: demo1234
echo   (any email and password work, it's all made-up data)
echo.
echo   Keep this window open while you look around. Close it to stop.
echo.
node demo\setup.mjs >nul
start "Colliseam demo database" /min cmd /c "node demo\server.mjs"
cd nexus
start "" cmd /c "timeout /t 8 >nul && start http://localhost:3000/login"
npx next dev --turbopack -p 3000
