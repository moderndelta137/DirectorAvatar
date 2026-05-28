# Changelist: GitHub Pages Deploy Workflow

## Summary

- Added GitHub Actions workflow for GitHub Pages frontend deployment.
- Added frontend API base URL support for static hosting.

## Files Changed

- `.github/workflows/deploy-github-pages.yml`
- `frontend/vite.config.js`
- `frontend/src/main.jsx`
- `package.json`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-2028-github-pages-deploy-workflow.md`

## Behavior Changed

- Pushes to `main` can build and deploy the Vite frontend to GitHub Pages.
- Added `npm run build:pages`.
- Vite now supports `VITE_BASE_PATH` for static asset paths.
- Frontend API calls now support `VITE_API_BASE_URL`.
- If `VITE_API_BASE_URL` is empty, local relative `/api` behavior remains unchanged.
- GitHub Pages workflow reads `VITE_API_BASE_URL` from GitHub repository variables.

## Tests/Checks Run

- Ran `npm.cmd run build:pages`; Vite production build passed.
- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- GitHub Pages hosts frontend only.
- Cloudflare Worker/D1 still must be deployed separately.
- GitHub repo variable `VITE_API_BASE_URL` must be set to the deployed Worker URL before the Pages site can use live API data.
