@echo off
setlocal

cd /d "%~dp0"
title Director Avatar Dev Launcher

echo Director Avatar dev launcher
echo =============================
echo.

if not exist "node_modules\" (
  echo node_modules missing. Running npm install...
  call npm.cmd install --cache .\.npm-cache
  if errorlevel 1 goto fail
  echo.
)

echo Applying local D1 migrations...
call npm.cmd run db:migrate:local
if errorlevel 1 goto fail
echo.

echo Importing official data folder...
call npm.cmd run data:import:local
if errorlevel 1 goto fail
echo.

echo Starting dev servers...
echo Worker:   http://127.0.0.1:8787
echo Frontend: http://127.0.0.1:5173
echo.

start "Director Avatar Worker" /D "%~dp0" cmd /k "call npm.cmd run dev:worker"
start "Director Avatar Frontend" /D "%~dp0" cmd /k "call npm.cmd run dev:frontend"

echo Waiting for servers...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop';" ^
  "$deadline=(Get-Date).AddSeconds(30);" ^
  "do { try { Invoke-RestMethod 'http://127.0.0.1:8787/api/health' -TimeoutSec 2 | Out-Null; $worker=$true } catch { Start-Sleep -Milliseconds 500 } } until ($worker -or (Get-Date) -gt $deadline);" ^
  "if (-not $worker) { throw 'Worker did not respond on http://127.0.0.1:8787/api/health' };" ^
  "$deadline=(Get-Date).AddSeconds(30);" ^
  "do { try { Invoke-WebRequest 'http://127.0.0.1:5173/' -UseBasicParsing -TimeoutSec 2 | Out-Null; $front=$true } catch { Start-Sleep -Milliseconds 500 } } until ($front -or (Get-Date) -gt $deadline);" ^
  "if (-not $front) { throw 'Frontend did not respond on http://127.0.0.1:5173/' };" ^
  "Invoke-RestMethod 'http://127.0.0.1:5173/api/rules' -TimeoutSec 5 | Out-Null;" ^
  "Write-Host 'Smoke check passed: worker, frontend, API proxy.'"
if errorlevel 1 goto fail

echo.
echo Opening browser...
start "" "http://127.0.0.1:5173/"

echo.
echo Ready.
echo Test page:      http://127.0.0.1:5173/
echo Worker health:  http://127.0.0.1:8787/api/health
echo.
echo Close the two server windows to stop dev servers.
goto done

:fail
echo.
echo Failed. Check messages above.
exit /b 1

:done
endlocal
