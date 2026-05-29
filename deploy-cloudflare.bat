@echo off
setlocal

cd /d "%~dp0"
title Director Avatar Cloudflare Deploy

echo Director Avatar Cloudflare deploy
echo =================================
echo.

if not exist "node_modules\" (
  echo node_modules missing. Running npm install...
  call npm.cmd install --cache .\.npm-cache
  if errorlevel 1 goto fail
  echo.
)

echo Checking Worker TypeScript...
call npm.cmd run check:worker
if errorlevel 1 goto fail
echo.

echo Building frontend assets...
call npm.cmd run build:frontend
if errorlevel 1 goto fail
echo.

echo Applying remote D1 migrations...
call npm.cmd run db:migrate:remote
if errorlevel 1 goto fail
echo.

choice /C YN /N /M "Import current data folder into remote D1 before deploy? [Y/N] "
if errorlevel 2 goto skip_import

echo.
echo Importing official data folder into remote D1...
call npm.cmd run data:import:remote
if errorlevel 1 goto fail
echo.
goto deploy

:skip_import
echo.
echo Skipping remote data import.
echo.

:deploy
echo Deploying Worker and frontend assets...
call npm.cmd run deploy:worker
if errorlevel 1 goto fail
echo.

echo Deploy complete.
echo Live URL:
echo https://director-avatar.steam-analyzer.workers.dev
echo.
echo If documents changed, open the app and run API - Sync Changed D1 Data.
goto done

:fail
echo.
echo Deploy failed. Check messages above.
exit /b 1

:done
endlocal
