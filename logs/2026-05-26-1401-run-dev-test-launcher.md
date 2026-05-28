# Changelist: Run Dev Test Launcher

## Summary

- Updated `run-dev.bat` into a fuller local test launcher.

## Files Changed

- `run-dev.bat`
- `logs/2026-05-26-1401-run-dev-test-launcher.md`

## Behavior Changed

- Batch file installs dependencies if `node_modules/` is missing.
- Batch file applies local D1 migrations before starting servers.
- Batch file starts Worker and frontend in separate windows.
- Batch file polls Worker health, frontend root, and Vite API proxy before opening the page.
- Batch file prints test URLs and stop instructions.

## Tests/Checks Run

- Ran `cmd.exe /c run-dev.bat`; initial run stopped after migration because `.cmd` calls inside a batch file need `call`.
- Updated `npm.cmd` invocations to use `call`.
- Re-ran `cmd.exe /c run-dev.bat`; local migration check, Worker poll, frontend poll, and API proxy smoke passed.
- Follow-up check from this tool session showed server child windows did not remain running after the command returned; manual double-click/terminal run should keep the two `cmd /k` windows open.

## Known Gaps

- Batch file does not automatically stop old server windows already using ports `8787` or `5173`.
